// #651: оплаченная «Сказка 2.0» дописывается на сервере, если семья закрыла вкладку между шагами задания; страница и
// сервер один шаг дважды не делают (лок по строке сказки). Память процесса, ИИ — заглушка (AI_MODE=mock).
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
// порт базы сказок: null — без базы (память), иначе подставленный объект (А3-6)
let backend: object | null = null;
vi.mock("@/lib/db/tale", () => ({ taleDb: () => backend }));
import type { AiStep } from "@/lib/ai/types";
import { DEMO_STORIES } from "@/lib/book/pdf/demo";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import type { Story } from "@/lib/types";
import { grantTaleAccess } from "./access";
import { fireTale, TALE_CHAIN_HEADER, writingTales2 } from "./fire";
import { buyTale, continueTale2, dueTales2, getTaleView, TALE2_SERVER_GRACE_MS, writeTale, writeTaleSteps } from "./index";

const ENV = { ...process.env };
afterEach(() => {
  process.env = { ...ENV };
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const flags = (only = "") => {
  process.env.VERCEL_ENV = "production";
  process.env.FLAGS_ON = only || "none"; // как Production: окружением не включено ничего (флаги языков — у всех)
};

async function family(chapters = 12) {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family, storyteller } = await store.createFamily({
    name: "Семья Ким",
    gift_date: null,
    contact: null,
    storyteller: { name: "Ким Чер Су", name_ko: "김철수", birth_year: 1940, birth_place: "Уштобе" },
    photo: null,
  } as Parameters<MemoryFamilyStore["createFamily"]>[0]);
  for (let i = 0; i < chapters; i++) {
    const d = DEMO_STORIES[i % DEMO_STORIES.length]!;
    const story: Story = { ...d, id: crypto.randomUUID(), family_id: family.id, storyteller_id: storyteller.id, session_id: null, question_id: null, audio_url: null, duration_sec: 300, transcript: d.text_ru, facts: [], followups: [], error: null, updated_at: d.created_at };
    store.stories.set(story.id, story);
  }
  return family.id;
}

/** Только часы (Date): таймеры и промисы — настоящие */
const clock = () => vi.useFakeTimers({ toFake: ["Date"] });
const later = (ms: number) => vi.setSystemTime(Date.now() + ms);

async function spyAi() {
  const { ai } = await import("@/lib/ai");
  const spy = vi.spyOn(ai, "run");
  const calls = (step: AiStep) => spy.mock.calls.filter((c) => c[0] === step).length;
  return { ai, spy, calls };
}

/** Цепочка /api/cron/tale: первый заход — подхват таймером, дальше — пока есть следующий шаг */
async function serverChain(id: string): Promise<string[]> {
  const steps: string[] = [];
  for (let depth = 0; depth < 8; depth++) {
    const res = await continueTale2(id, { first: depth === 0 });
    steps.push(`${res.step ?? "—"}→${res.status}${res.skipped ? `(${res.skipped})` : ""}`);
    if (!res.more) break;
  }
  return steps;
}

describe("#651: сервер дописывает «Сказку 2.0» без открытой страницы", () => {
  it("вкладку закрыли после шага «план» → таймер находит сказку через 30 с и цепочка дописывает её; модель зовём по разу на шаг", async () => {
    flags("tales_v2");
    clock();
    const id = await family();
    await buyTale(id);
    const { calls } = await spyAi();
    // страница сделала первый шаг и закрылась
    expect(await writeTale(id, { kind: "tale2" })).toMatchObject({ status: "writing", stage: "text", resume: true });
    // сразу сервер не вмешивается: открытая страница шлёт следующий шаг сама
    expect(await dueTales2()).toEqual([]);
    expect(await continueTale2(id, { first: true })).toEqual({ step: null, status: "writing", more: false, skipped: "grace" });
    expect(calls("tale_v2")).toBe(0);
    later(TALE2_SERVER_GRACE_MS + 1000);
    expect(await dueTales2()).toEqual([id]);
    expect(await serverChain(id)).toEqual(["text→ready"]);
    expect(calls("tale_plan")).toBe(1);
    expect(calls("tale_v2")).toBe(1);
    const view = await getTaleView(id, "tale2");
    expect(view).toMatchObject({ status: "ready" });
    expect(view.pages).toHaveLength(10);
    // готова — таймеру больше нечего делать
    expect(await dueTales2()).toEqual([]);
    expect(await continueTale2(id)).toEqual({ step: null, status: "ready", more: false });
  });

  it("сервер проходит все шаги сам: план с нарушением → повтор плана → текст", async () => {
    flags("tales_v2");
    clock();
    const id = await family();
    await buyTale(id);
    const { ai, calls } = await spyAi();
    const real = ai.run.bind(ai);
    let plans = 0;
    // первый план — по порядку жизни (нарушение проверки кода), повтор — как у заглушки
    vi.spyOn(ai, "run").mockImplementation((async (step: AiStep, input: unknown, opts: unknown) => {
      const out = await real(step as never, input as never, opts as never);
      if (step !== "tale_plan" || plans++ > 0) return out;
      const plan = out as { steps: { story: string | null }[] };
      const ids = (input as { stories: { id: string }[] }).stories.map((s) => s.id);
      return { ...plan, steps: plan.steps.map((s, i) => ({ ...s, story: i < plan.steps.length - 1 ? ids[Math.min(i, ids.length - 1)]! : null })) };
    }) as never);
    // страница успела только начать задание: первый шаг завис (функцию убили) — имитируем: задание создано, шаг не сделан
    const mem = (globalThis as { __taleMemory?: Map<string, { extra: { data: { job?: { next: string; runningSince: string | null; tries: number; attempts: unknown[] } } } }> }).__taleMemory!;
    await writeTale(id, { kind: "tale2" });
    const job = mem.get(`${id}:tale2`)!.extra.data.job!;
    Object.assign(job, { next: "plan", attempts: [], runningSince: new Date().toISOString(), tries: 1 });
    plans = 0;
    // шаг «выполняется» — сервер ждёт; через 70 с шаг считается зависшим, таймер берёт его
    expect(await continueTale2(id, { first: true })).toMatchObject({ step: null, skipped: "busy" });
    later(80_000);
    expect(await dueTales2()).toEqual([id]);
    expect(await serverChain(id)).toEqual(["plan→writing", "plan_retry→writing", "text→ready"]);
    expect(calls("tale_v2")).toBe(1);
    expect(await getTaleView(id, "tale2")).toMatchObject({ status: "ready" });
  });

  it("лок по строке: страница и сервер взяли один шаг одновременно → шаг делает один, второй получает «уже пишется»", async () => {
    flags("tales_v2");
    const id = await family();
    await buyTale(id);
    await writeTale(id, { kind: "tale2" }); // план готов, следующий шаг — текст
    const { ai } = await spyAi();
    const real = ai.run.bind(ai);
    let texts = 0;
    vi.spyOn(ai, "run").mockImplementation((async (step: AiStep, input: unknown, opts: unknown) => {
      if (step === "tale_v2") {
        texts++;
        await new Promise((r) => setTimeout(r, 30)); // модель «думает» — оба запроса успевают прочитать строку
      }
      return real(step as never, input as never, opts as never);
    }) as never);
    const [page, server, page2] = await Promise.allSettled([writeTale(id, { kind: "tale2" }), continueTale2(id), writeTale(id, { kind: "tale2" })]);
    expect(texts).toBe(1);
    const busy = [page, page2].filter((r) => r.status === "rejected" && (r.reason as { code?: string }).code === "busy").length;
    const skipped = server.status === "fulfilled" && server.value.skipped === "busy" ? 1 : 0;
    // из трёх запросов шаг сделал ровно один
    expect(busy + skipped).toBe(2);
    const view = await getTaleView(id, "tale2");
    expect(view).toMatchObject({ status: "ready" });
    expect(view.pages).toHaveLength(10);
  });

  it("шаг завис и начат заново: запоздавший первый запуск не перетирает готовую сказку и не возвращает попытку второй раз", async () => {
    flags("tales_v2");
    clock();
    const id = await family();
    await buyTale(id);
    const first = await writeTaleSteps(id, { kind: "tale2" });
    expect(first.status).toBe("ready");
    // «Написать заново»: план готов, текст первого запуска повисает
    await writeTale(id, { kind: "tale2", again: true });
    expect((await getTaleView(id, "tale2")).access?.rewritesLeft).toBe(0);
    const { ai } = await spyAi();
    const real = ai.run.bind(ai);
    let release: (() => void) | null = null;
    let texts = 0;
    vi.spyOn(ai, "run").mockImplementation((async (step: AiStep, input: unknown, opts: unknown) => {
      if (step === "tale_v2" && texts++ === 0) {
        await new Promise<void>((r) => (release = r));
        throw new Error("функцию убили бы по лимиту — а она дожила и упала");
      }
      return real(step as never, input as never, opts as never);
    }) as never);
    const slow = writeTale(id, { kind: "tale2" }).catch((e: unknown) => e);
    await vi.waitFor(() => expect(release).not.toBeNull());
    later(80_000);
    // сервер берёт зависший шаг и дописывает сказку
    expect(await serverChain(id)).toEqual(["text→ready"]);
    const done = await getTaleView(id, "tale2");
    expect(done).toMatchObject({ status: "ready" });
    // первый запуск «очнулся» и упал: строка уже не его — сказка остаётся готовой, попытка не возвращается
    release!();
    expect(await slow).toMatchObject({ code: "not_ready" });
    const view = await getTaleView(id, "tale2");
    expect(view).toMatchObject({ status: "ready", updatedAt: done.updatedAt });
    expect(view.access?.rewritesLeft).toBe(0);
  });

  it("флаг tales_v2 выключен (киоск) — сервер сказку не трогает; «История» в списке «пора» не появляется", async () => {
    flags();
    const id = await family(3);
    // чат 2C-7: «v1» больше не выключает флаги языков — выключаем источником, как у киоска (lib/source-rules.ts)
    (getFamilyStore() as MemoryFamilyStore).families.get(id)!.source = "kiosk";
    await grantTaleAccess(id, "little", "gift");
    await writeTale(id, { childName: "Алиса" });
    expect(await dueTales2()).toEqual([]);
    expect(await continueTale2(id)).toEqual({ step: null, status: "off", more: false });
  });
});

describe("#651: запуск /api/cron/tale", () => {
  it("fireTale: POST с секретом таймера, семья и глубина цепочки; без семьи — «найди, каким пора»; сбой сети не бросает", async () => {
    const fetchMock = vi.fn(async () => new Response("{}"));
    vi.stubGlobal("fetch", fetchMock);
    await fireTale("https://app.test", "s3cret", "fam-1", 2);
    await fireTale("https://app.test", "s3cret");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://app.test/api/cron/tale");
    expect(init.method).toBe("POST");
    expect(init.headers).toMatchObject({ authorization: "Bearer s3cret", [TALE_CHAIN_HEADER]: "2" });
    expect(init.body).toBe(JSON.stringify({ family: "fam-1" }));
    expect((fetchMock.mock.calls[1] as unknown as [string, RequestInit])[1].body).toBe("{}");
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("timeout"))));
    await expect(fireTale("https://app.test", "s3cret", "fam-1")).resolves.toBeUndefined();
  });

  it("writingTales2: один запрос-счётчик по extras (type = tale2, status = writing); база — через lib/db/tale", async () => {
    const seen: unknown[] = [];
    const set = (count: number | null, message?: string) => {
      backend = {
        countExtras: async (type: string, status: string) => {
          seen.push([type, status]);
          if (message) throw new Error(message);
          return count ?? 0;
        },
      };
    };
    set(2);
    expect(await writingTales2()).toBe(2);
    expect(seen[0]).toEqual(["tale2", "writing"]);
    set(null);
    expect(await writingTales2()).toBe(0);
    set(null, "нет связи");
    await expect(writingTales2()).rejects.toThrow("нет связи");
    backend = null; // без базы — ноль
    expect(await writingTales2()).toBe(0);
  });
});
