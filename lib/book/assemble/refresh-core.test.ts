// Чат T (флаг chapter_fast): правила очереди пересборки главы — на хранилище в памяти (то же сверяет с SQL-функциями
// миграции refresh-sql.test.ts). Время — своё, без таймеров; сборка — счётчик шагов.
import { describe, expect, it } from "vitest";
import {
  REFRESH_MAX_AGE_MS,
  REFRESH_CEILING_MS,
  REFRESH_LEASE_MS,
  REFRESH_PARK_MS,
  REFRESH_STALE_MS,
  REFRESH_WINDOW_MS,
  fastView,
  markTimer,
  memoryRefreshStore,
  refreshMaxAgeMs,
  refreshTick,
  windowFor,
  type RefreshKey,
  type RefreshStore,
  type StepOutcome,
} from "./refresh-core";

const KEY: RefreshKey = { familyId: "fam", storytellerId: "st", block: "roots" };
const at = (s: number) => 1_000_000 + s * 1000;

/** Все, кто запускает (after() после каждой отметки, опрос страницы, таймер), пробуют захват в момент t. */
async function tryClaim(store: RefreshStore, t: number, runs: string[]): Promise<boolean> {
  const id = `run-${runs.length + 1}`;
  const won = await store.claim(KEY, id, t);
  if (won) runs.push(id);
  return won;
}

describe("chapter_fast: отметки и окно тишины", () => {
  it("5 отметок за 60 с → 1 захват (окно 20 с скользит, потолок 90 с)", async () => {
    const store = memoryRefreshStore();
    const runs: string[] = [];
    const marks = [0, 15, 30, 45, 60];
    for (const s of marks) {
      const row = await store.mark(KEY, "decision", REFRESH_WINDOW_MS, at(s));
      expect(row.dueAt).toBe(Math.min(at(s) + REFRESH_WINDOW_MS, at(0) + REFRESH_CEILING_MS));
      // каждая отметка будит запуск сразу и через окно — до конца окна захвата нет
      expect(await tryClaim(store, at(s), runs)).toBe(false);
      expect(await tryClaim(store, at(s) + 5_000, runs)).toBe(false);
    }
    // опрос страницы каждые 5 с с 60-й по 120-ю секунду
    for (let s = 60; s <= 120; s += 5) await tryClaim(store, at(s), runs);
    expect(runs).toHaveLength(1);
    expect((await store.get(KEY))!.runningUntil).toBe(at(80) + REFRESH_LEASE_MS);
  });

  it("потолок 90 с: отметки каждые 10 с без конца — захват не позже 90 с от первой", async () => {
    const store = memoryRefreshStore();
    const runs: string[] = [];
    for (let s = 0; s <= 200; s += 10) {
      if (await tryClaim(store, at(s), runs)) break;
      await store.mark(KEY, "edit", REFRESH_WINDOW_MS, at(s));
    }
    expect(runs).toHaveLength(1);
    // отметки в 0..80 сдвигали окно, но не дальше 0 + 90 с; в 90 с — захват
    expect((await store.get(KEY))!.runningUntil).toBe(at(90) + REFRESH_LEASE_MS);
  });

  it("раздел закрыт — сразу; правка — окном тишины", async () => {
    expect(windowFor("closed")).toBe(0);
    expect(windowFor("ready")).toBe(0);
    expect(windowFor("timer")).toBe(0);
    expect(windowFor("decision")).toBe(REFRESH_WINDOW_MS);
    expect(windowFor("edit")).toBe(REFRESH_WINDOW_MS);
    const store = memoryRefreshStore();
    const row = await store.mark(KEY, "closed", windowFor("closed"), at(0));
    expect(row.dueAt).toBe(at(0));
    expect(await store.claim(KEY, "r1", at(0))).toBe(true);
  });
});

describe("chapter_fast: захват", () => {
  it("два параллельных захвата → один", async () => {
    const store = memoryRefreshStore();
    await store.mark(KEY, "closed", 0, at(0));
    const got = await Promise.all([store.claim(KEY, "a", at(1)), store.claim(KEY, "b", at(1)), store.claim(KEY, "c", at(1))]);
    expect(got.filter(Boolean)).toHaveLength(1);
    expect((await store.get(KEY))!.runId).toBe(["a", "b", "c"][got.indexOf(true)]);
  });

  it("аренда истекла (функцию убили) — захватывает другой; шаг прежнего исполнителя уже не продлевает", async () => {
    const store = memoryRefreshStore();
    await store.mark(KEY, "closed", 0, at(0));
    expect(await store.claim(KEY, "old", at(0))).toBe(true);
    expect(await store.claim(KEY, "new", at(0) + REFRESH_LEASE_MS - 1)).toBe(false);
    expect(await store.claim(KEY, "new", at(0) + REFRESH_LEASE_MS)).toBe(true);
    expect(await store.extend(KEY, "old", at(200))).toBe(false);
    expect(await store.extend(KEY, "new", at(200))).toBe(true);
  });

  it("на семью — не больше 2 разделов одновременно; освободилось место — третий захватывается", async () => {
    const store = memoryRefreshStore();
    const k = (block: RefreshKey["block"]): RefreshKey => ({ ...KEY, block });
    for (const b of ["roots", "childhood", "youth"] as const) await store.mark(k(b), "closed", 0, at(0));
    await store.mark({ ...KEY, familyId: "other", block: "youth" }, "closed", 0, at(0));
    expect(await store.claim(k("roots"), "r1", at(1))).toBe(true);
    expect(await store.claim(k("childhood"), "r2", at(1))).toBe(true);
    expect(await store.claim(k("youth"), "r3", at(1))).toBe(false);
    expect(await store.claim({ ...KEY, familyId: "other", block: "youth" }, "o1", at(1))).toBe(true); // другая семья — своя квота
    expect(await store.finish(k("roots"), "r1", at(30))).toBeNull();
    expect((await store.due(at(31), { familyId: "fam" })).map((r) => r.block)).toEqual(["youth"]);
    expect(await store.claim(k("youth"), "r3", at(31))).toBe(true);
  });
});

/** Сборка раздела: шаги цепочкой, как /api/cron/assemble (каждый — своя функция со своим runId). */
async function driveRun(store: RefreshStore, t: { now: number }, steps: StepOutcome[], o: { during?: () => Promise<void> } = {}) {
  let runId: string | null = null;
  let n = 0;
  const log: string[] = [];
  for (;;) {
    const i = n;
    const tick = await refreshTick(store, KEY, {
      runId,
      newRunId: () => `run-${t.now}`,
      now: () => t.now,
      step: async () => {
        n += 1;
        if (i === 0) await o.during?.();
        return steps[i] ?? { more: false };
      },
    });
    log.push(tick.kind);
    t.now += 10_000;
    if (tick.kind !== "next") return { tick, steps: n, log };
    runId = tick.runId;
  }
}

describe("chapter_fast: отметка во время сборки → ровно одна пересборка", () => {
  it("три отметки во время сборки — одна пересборка, потом строки нет", async () => {
    const store = memoryRefreshStore();
    const t = { now: at(0) };
    await store.mark(KEY, "closed", 0, t.now);
    const first = await driveRun(store, t, [{ more: true }, { more: true }, { more: false }], {
      during: async () => {
        for (const d of [0, 1, 2]) await store.mark(KEY, "decision", REFRESH_WINDOW_MS, t.now + d * 1000);
      },
    });
    expect(first.log).toEqual(["next", "next", "rerun"]);
    expect(first.steps).toBe(3);
    // второй запуск, пока окно не вышло, — не захватывает
    expect(await store.claim(KEY, "early", t.now - 30_000)).toBe(false);
    t.now = Math.max(t.now, (await store.get(KEY))!.dueAt);
    const second = await driveRun(store, t, [{ more: false }]);
    expect(second.log).toEqual(["done"]);
    expect(await store.get(KEY)).toBeNull();
    // больше захватывать нечего
    expect(await store.claim(KEY, "late", t.now + 60_000)).toBe(false);
  });

  it("без отметок во время сборки — пересборки нет", async () => {
    const store = memoryRefreshStore();
    const t = { now: at(0) };
    await store.mark(KEY, "closed", 0, t.now);
    expect((await driveRun(store, t, [{ more: true }, { more: false }])).log).toEqual(["next", "done"]);
    expect(await store.get(KEY)).toBeNull();
  });

  it("истории раздела ещё в конвейере — отметка остаётся (park), готовая история будит сразу", async () => {
    const store = memoryRefreshStore();
    const t = { now: at(0) };
    await store.mark(KEY, "closed", 0, t.now);
    const parked = await driveRun(store, t, [{ more: false, waiting: true }]);
    expect(parked.tick).toEqual({ kind: "parked", dueAt: at(0) + REFRESH_PARK_MS });
    const row = (await store.get(KEY))!;
    expect([row.runningUntil, row.runId]).toEqual([null, null]);
    // история готова раньше, чем через REFRESH_PARK_MS: отметка «ready» — сразу
    await store.mark(KEY, "ready", 0, at(12));
    expect(await store.claim(KEY, "r", at(12))).toBe(true);
  });

  it("шаг упал — захват снят на потом, ошибка видна", async () => {
    const store = memoryRefreshStore();
    await store.mark(KEY, "closed", 0, at(0));
    await expect(refreshTick(store, KEY, { newRunId: () => "r", now: () => at(1), step: async () => Promise.reject(new Error("ИИ недоступен")) })).rejects.toThrow("ИИ недоступен");
    const row = (await store.get(KEY))!;
    expect(row.runningUntil).toBeNull();
    expect(row.dueAt).toBe(at(1) + REFRESH_PARK_MS);
  });

  it("проиграл захват — шага нет", async () => {
    const store = memoryRefreshStore();
    await store.mark(KEY, "closed", 0, at(0));
    expect(await store.claim(KEY, "other", at(0))).toBe(true);
    let steps = 0;
    const tick = await refreshTick(store, KEY, { newRunId: () => "me", now: () => at(1), step: async () => ((steps += 1), { more: false }) });
    expect(tick).toEqual({ kind: "lost" });
    expect(steps).toBe(0);
  });
});

describe("chapter_fast: страница раздела", () => {
  const ch = (lang: string, status: string, updated_at = "2026-12-05T10:00:00Z") => ({ lang, status, updated_at });
  const mark = (reasons: string[], o: { running?: boolean; first?: number } = {}) => ({ firstMarkedAt: o.first ?? at(0), dueAt: at(0), runningUntil: o.running ? at(0) + REFRESH_LEASE_MS : null, reasons });

  it("отметка до сборки — «собираем», впервые", () => {
    expect(fastView({ refresh: mark(["closed"]), chapters: [] }, at(5))).toMatchObject({ state: "busy", kind: "first", stage: "assemble" });
  });
  it("этапы по строкам главы: собираем → проверяем → переводим", () => {
    const r = mark(["closed"], { running: true });
    expect(fastView({ refresh: r, chapters: [ch("ru", "assembling")] }, at(5)).stage).toBe("assemble");
    expect(fastView({ refresh: r, chapters: [ch("ru", "checking")] }, at(5)).stage).toBe("check");
    expect(fastView({ refresh: r, chapters: [ch("ru", "ready"), ch("ko", "translating")] }, at(5)).stage).toBe("translate");
  });
  it("после правки — «обновляем»; отметки нет и ничего не собирается — idle; версия меняется с главой", () => {
    expect(fastView({ refresh: mark(["closed", "decision"]), chapters: [ch("ru", "ready")] }, at(5)).kind).toBe("update");
    const idle = fastView({ refresh: null, chapters: [ch("ru", "ready")] }, at(5));
    expect(idle.state).toBe("idle");
    expect(fastView({ refresh: null, chapters: [ch("ru", "ready", "2026-12-05T10:01:00Z")] }, at(5)).version).not.toBe(idle.version);
  });
  it("Ф1: книга на одном языке — без «переводим»: готовая после отметки глава — сразу idle (заход дописывает хвост)", () => {
    const r = mark(["closed"], { running: true });
    const after = new Date(at(1)).toISOString();
    // сборка идёт — проверяем; глава готова после отметки — готово, хотя замок захода ещё держится
    expect(fastView({ refresh: r, chapters: [ch("ru", "checking", after)], multi: false }, at(5))).toMatchObject({ state: "busy", stage: "check" });
    expect(fastView({ refresh: r, chapters: [ch("ru", "ready", after)], multi: false }, at(5)).state).toBe("idle");
    // прошлая готовая глава, а заход уже взял новую отметку — ещё busy, этап не «переводим»
    const old = fastView({ refresh: r, chapters: [ch("ru", "ready", new Date(at(0) - 60_000).toISOString())], multi: false }, at(5));
    expect(old).toMatchObject({ state: "busy" });
    expect(old.stage).not.toBe("translate");
    // отметка стоит, сборка не началась — «собираем»
    expect(fastView({ refresh: mark(["edit"]), chapters: [ch("ru", "ready", after)], multi: false }, at(5))).toMatchObject({ state: "busy", stage: "assemble" });
    // книга на двух языках — как было: готовая RU при идущем заходе — «переводим»
    expect(fastView({ refresh: r, chapters: [ch("ru", "ready", after)] }, at(5)).stage).toBe("translate");
  });
  it("отметка зависла без сборки дольше REFRESH_STALE_MS — страница не держит «Собираем»", () => {
    expect(fastView({ refresh: mark(["closed"]), chapters: [] }, at(0) + REFRESH_STALE_MS + 1).state).toBe("idle");
  });
  it("глава из казахского оригинала — этап по казахской строке", () => {
    const r = mark(["closed"], { running: true });
    expect(fastView({ refresh: r, chapters: [ch("kk", "checking"), ch("ru", "translating")], base: "kk" }, at(5)).stage).toBe("check");
  });
});

describe("чат 1D: таймер не перевзводит, предохранитель закрывает вечные записи", () => {
  const H = 60 * 60_000;

  it("таймер без новой причины не трогает стоящую отметку: reasons, due_at, first_marked_at прежние", async () => {
    const store = memoryRefreshStore();
    const first = await markTimer(store, KEY, at(0));
    expect(first.marked).toBe(true);
    expect(first.row.reasons).toEqual(["timer"]);
    // заход упал — строка «на потом» (как в проде: due_at = +30 с, run_id = null)
    await expect(refreshTick(store, KEY, { newRunId: () => "r1", now: () => at(1), step: async () => { throw new Error("book_chapters: null value"); } })).rejects.toThrow(/null value/);
    const parked = (await store.get(KEY))!;
    expect(parked).toMatchObject({ runId: null, runningUntil: null, dueAt: at(1) + REFRESH_PARK_MS });
    const touchedBefore = store.touched.get("fam|st|roots");
    // следующие заходы таймера (каждые 5 мин) — строка та же, причина «timer» не дописывается, updated_at не двигается
    for (const m of [5, 10, 15]) {
      const again = await markTimer(store, KEY, at(m * 60));
      expect(again.marked).toBe(false);
      expect(await store.get(KEY)).toEqual(parked);
    }
    expect(store.touched.get("fam|st|roots")).toBe(touchedBefore);
    // настоящая причина — по-прежнему отметка
    await store.mark(KEY, "decision", REFRESH_WINDOW_MS, at(20 * 60));
    expect((await store.get(KEY))!.reasons).toEqual(["timer", "decision"]);
  });

  it("строки нет — таймер ставит отметку «сразу»; сборка без дела (готово) — строка удалена", async () => {
    const store = memoryRefreshStore();
    expect((await markTimer(store, KEY, at(0))).row.dueAt).toBe(at(0));
    expect(await refreshTick(store, KEY, { newRunId: () => "r1", now: () => at(0), step: async () => ({ more: false }) })).toEqual({ kind: "done" });
    expect(await store.get(KEY)).toBeNull();
  });

  it("шаг падает: моложе порога — «на потом» и ошибка дальше; старше — запись закрыта, ошибка не летит", async () => {
    const store = memoryRefreshStore();
    await markTimer(store, KEY, at(0));
    const boom = async (): Promise<StepOutcome> => {
      throw new Error("book_chapters: null value in column source_hash");
    };
    await expect(refreshTick(store, KEY, { newRunId: () => "a", now: () => at(0) + 5 * H, step: boom })).rejects.toThrow();
    expect(await store.get(KEY)).not.toBeNull();
    const t = at(0) + REFRESH_MAX_AGE_MS + 60_000;
    const res = await refreshTick(store, KEY, { newRunId: () => "b", now: () => t, step: boom });
    expect(res).toMatchObject({ kind: "closed", why: "error", ageMs: REFRESH_MAX_AGE_MS + 60_000 });
    expect((res as { error?: string }).error).toBe("internal: Error"); // хвост А1в: код, без текста исключения (в нём бывают значения полей)
    expect(await store.get(KEY)).toBeNull();
  });

  it("истории раздела не готовы дольше порога — запись закрыта (waiting); моложе — parked", async () => {
    const store = memoryRefreshStore();
    await store.mark(KEY, "closed", 0, at(0));
    const wait = async (): Promise<StepOutcome> => ({ more: false, waiting: true });
    expect((await refreshTick(store, KEY, { newRunId: () => "a", now: () => at(0) + H, step: wait })).kind).toBe("parked");
    const res = await refreshTick(store, KEY, { newRunId: () => "b", now: () => at(0) + 7 * H, step: wait, maxAgeMs: 6 * H });
    expect(res).toMatchObject({ kind: "closed", why: "waiting" });
    expect(await store.get(KEY)).toBeNull();
  });

  it("новая причина во время сборки — предохранитель не закрывает: отметка начинает новую волну и ждёт пересборки", async () => {
    const store = memoryRefreshStore();
    await store.mark(KEY, "timer", 0, at(0));
    const t = at(0) + 7 * H;
    const run = refreshTick(store, KEY, {
      newRunId: () => "a",
      now: () => t,
      step: async () => {
        await store.mark(KEY, "decision", REFRESH_WINDOW_MS, t);
        throw new Error("упал");
      },
    });
    await expect(run).rejects.toThrow("упал");
    expect(await store.get(KEY)).toMatchObject({ runId: null, firstMarkedAt: t, reasons: ["timer", "decision"] });
  });

  it("sweep: брошенная (не трогали дольше порога) — закрыта; тронутая недавно, идущая сборка, rerun — остаются", async () => {
    const store = memoryRefreshStore();
    const k2: RefreshKey = { ...KEY, block: "youth" };
    const k3: RefreshKey = { ...KEY, block: "love" };
    await store.mark(KEY, "timer", 0, at(0));
    await store.mark(k2, "timer", 0, at(0));
    await store.mark(k3, "timer", 0, at(0));
    await store.claim(k2, "r2", at(0) + 6 * H + 10_000); // идёт сборка (тронута недавно, аренда жива)
    await store.mark(k3, "edit", REFRESH_WINDOW_MS, at(0) + 5 * H); // недавняя правка
    const gone = await store.sweep(at(0) + 6 * H + 20_000, REFRESH_MAX_AGE_MS);
    expect(gone.map((r) => r.block)).toEqual(["roots"]);
    expect(await store.get(KEY)).toBeNull();
    expect(await store.get(k2)).not.toBeNull();
    expect(await store.get(k3)).not.toBeNull();
  });

  it("порог из окружения: часы (в т.ч. дробные); пусто / мусор / ≤ 0 — 6 ч", () => {
    expect(refreshMaxAgeMs(undefined)).toBe(6 * H);
    expect(refreshMaxAgeMs("")).toBe(6 * H);
    expect(refreshMaxAgeMs("abc")).toBe(6 * H);
    expect(refreshMaxAgeMs("0")).toBe(6 * H);
    expect(refreshMaxAgeMs("2")).toBe(2 * H);
    expect(refreshMaxAgeMs("1,5")).toBe(1.5 * H);
  });
});
