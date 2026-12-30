// Ц4 (docs/v3/CENTERS.md §14.3): планшет центра от кода подключения до отключения — ручки настоящие, хранилище в памяти, имена выдуманы.
// 5 ошибок и пауза; одинаковый код в двух центрах и код чужого центра; режим «Показ» закрывает запись; отзыв согласия — книги в ответе нет;
// отключили планшет — следующий же запрос закрыт; ссылка семьи на планшет не уходит ни в каком виде.
import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/book/view/audience", () => ({ loadViews: async () => new Map() }));
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
  headers: async () => new Headers(),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`→ ${to}`);
  },
  notFound: () => {
    throw new Error("404");
  },
}));
const inner = vi.hoisted(() => ({ calls: [] as { url: string; token: string | null; body: Record<string, unknown> }[] }));
vi.mock("@/app/api/sessions/route", () => ({
  POST: async (req: Request) => {
    inner.calls.push({ url: new URL(req.url).pathname, token: req.headers.get("x-family-token"), body: (await req.json()) as Record<string, unknown> });
    return Response.json({ sessionId: "s1" });
  },
}));

const letters = vi.hoisted(() => [] as { org: string; kind: string; vars?: Readonly<Record<string, string>> }[]);
vi.mock("@/lib/centers/mail-account", async (real) => ({
  ...(await real<object>()),
  mailManagers: async (org: { id: string }, p: { kind: string; vars?: Readonly<Record<string, string>> }) => letters.push({ org: org.id, kind: p.kind, ...(p.vars ? { vars: p.vars } : {}) }),
}));

import KioskNewPage from "@/app/kiosk/new/page";
import KioskSessionPage from "@/app/kiosk/session/[id]/page";
import KioskShowPage from "@/app/kiosk/show/page";
import KioskArchivePage from "@/app/kiosk/archive/page";
import { TABLET_COOKIE } from "@/lib/centers/cookies";
import { createBookIn } from "@/lib/centers/create";
import { AKNC } from "@/lib/centers/ids";
import { dayStart } from "@/lib/centers/kiosk/day";
import { nightJobs } from "@/lib/centers/jobs/night";
import { codeKey, newTabletCode, tabletCodeHmac, volunteerCodeHmac } from "@/lib/centers/kiosk/codes";
import { tabletPass } from "@/lib/centers/kiosk/pass";
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { memoryCenterStore } from "@/lib/db/centers";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { requireHandoverStore } from "@/lib/db/centers/handover";
import { memoryTabletStore } from "@/lib/db/centers/kiosk";
import { memoryMoneyStore } from "@/lib/db/centers/money";
import { DELETE as endDay, POST as openDay } from "../day/route";
import { POST as login } from "../login/route";
import { POST as setMode } from "../mode/route";
import { GET as alive } from "../show/alive/route";
import { GET as covers } from "../show/covers/route";
import { POST as relay } from "../tablet/do/[...path]/route";
import { POST as pair } from "../tablet/pair/route";
import { DELETE as dropBook, GET as ping, POST as takeBook } from "../tablet/route";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import type { SpokenLang, Story } from "@/lib/types";
import { kioskEntry } from "./session";
import { getKioskStore } from "./store";

const ENV = { FLAGS_ON: "centers_v1,design_v3,i18n_v1", KIOSK_PIN: "4321", TOKEN_PEPPER: "flow-test-token-pepper-0123456789abcdef", AUTH_PEPPER: "flow-test-auth-pepper-0123456789abcdef", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "", CRON_SECRET: "" };
const boss = { kind: "manager" as const, ref: "acc" };
let ip = 0;
const req = (body: unknown = {}, headers: Record<string, string> = {}, path = "x") =>
  new Request(`http://x/api/${path}`, { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `198.51.100.${ip}`, ...headers }, body: JSON.stringify(body) });
const json = async (r: Response): Promise<{ status: number } & Record<string, unknown>> => ({ status: r.status, ...((await r.json()) as Record<string, unknown>) });

async function volunteer(org: string, name: string, code: string): Promise<string> {
  const store = memoryTabletStore()!;
  const id = randomUUID().slice(0, 6);
  await store.addVolunteer(org, `${name} ${id}`, volunteerCodeHmac(codeKey()!, org, code), boss);
  return (await store.volunteers(org)).find((v) => v.name === `${name} ${id}`)!.id;
}
const newCode = (code: string) => ({ name: "Зал", codeHmac: tabletCodeHmac(codeKey()!, code), createdBy: null, expiresAt: new Date(Date.now() + 600_000).toISOString(), actor: boss });
async function connect(org: string) {
  const code = newTabletCode();
  await memoryTabletStore()!.addTabletCode(org, newCode(code));
  return json(await pair(req({ code: `${code.slice(0, 4).toLowerCase()} ${code.slice(4)}` })));
}
async function book(org: string, screen = true, spokenLangs?: SpokenLang[]) {
  const made = await createBookIn(memoryCenterStore()!, org, {
    family: { name: "Семья Выдуманных", gift_date: null, contact: null, photo: null, storyteller: { name: "Анна Выдуманная", name_ko: null, birth_year: 1940, birth_place: "Город" }, ...(spokenLangs ? { spokenLangs } : {}) },
    origin: "kiosk",
    actor: { kind: "tablet" },
    show: { staff: true, screen },
  });
  if (made.repeated) throw new Error("повтор");
  return made;
}
const enter = async (code: string) => json(await openDay(req({ code })));

beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  jar.clear();
  inner.calls.length = 0;
  ip++;
  vi.spyOn(console, "info").mockImplementation(() => undefined);
});

describe("подключение и код волонтёра", () => {
  it("код из кабинета подключает планшет один раз; секрет — только в cookie", async () => {
    const code = newTabletCode();
    await memoryTabletStore()!.addTabletCode(A, newCode(code));
    const r = await json(await pair(req({ code })));
    expect(r.status).toBe(200);
    expect(JSON.stringify(r)).not.toContain(jar.get(TABLET_COOKIE)!);
    expect(await kioskNow()).toMatchObject({ kind: "tablet", orgId: A, mode: "work", day: null });
    jar.clear();
    expect((await json(await pair(req({ code })))).status).toBe(401);
  }, 20_000);

  it("чужие коды подбирать нельзя: после пяти неверных с одного адреса — пауза даже для верного", async () => {
    const seen: unknown[] = [];
    for (let i = 0; i < 5; i++) seen.push((await json(await pair(req({ code: "ABCD2345" })))).status);
    expect(seen.at(-1)).toBe(429);
    expect((await connect(A)).status).toBe(429);
  }, 20_000);

  it("одинаковый код в двух центрах открывает только свой; код чужого центра не подходит; 5 ошибок — пауза и для верного", async () => {
    await volunteer(A, "Альфа", "4829");
    await volunteer(B, "Бета", "4829");
    await volunteer(B, "Гамма", "7316");
    await connect(A);
    expect(String((await enter("4829")).volunteer)).toMatch(/^Альфа/);
    const wrong = [];
    for (let i = 0; i < 5; i++) wrong.push(await enter("7316"));
    expect(wrong[0]).toMatchObject({ status: 422, error: "wrong", left: 4 });
    expect(wrong[4]).toMatchObject({ status: 429, error: "paused", minutes: 15 });
    expect(await enter("4829")).toMatchObject({ status: 429, error: "paused" });
  });

  it("#1840 (У5): больше 20 неверных кодов за день — одно письмо руководителям, на следующий день счёт с нуля", async () => {
    letters.length = 0;
    const noon = (days: number) => dayStart(new Date(Date.now() + days * 86_400_000), "Asia/Almaty").getTime() + 9 * 3_600_000;
    const days = [noon(1), noon(2)];
    vi.useFakeTimers({ now: days[0]!, toFake: ["Date"] });
    try {
      await volunteer(B, "Лямбда", "9513");
      await connect(B);
      const pauses = async (at: number, n: number) => {
        for (let p = 0; p < n; p++) {
          vi.setSystemTime(at + p * 16 * 60_000);
          for (let i = 0; i < 5; i++) await enter("0000");
          expect(await enter("0000")).toMatchObject({ status: 429 }); // во время паузы ошибки не считаются и писем нет
        }
      };
      await pauses(days[0]!, 4);
      expect(letters).toEqual([]);
      await pauses(days[0]! + 2 * 3_600_000, 3);
      expect(letters).toEqual([{ org: B, kind: "bad_codes", vars: { n: "25" } }]);
      await pauses(days[1]!, 4);
      expect(letters).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
  }, 20_000);

  it("без кода — ни очереди, ни записи: только экран кода; «Завершить день» спрашивает код снова", async () => {
    await volunteer(A, "Дельта", "5173");
    await connect(A);
    expect(await kioskEntry("kiosk")).toEqual({ to: "/kiosk/code" });
    await enter("5173");
    expect(await kioskEntry("kiosk")).toEqual({ orgId: A });
    expect((await endDay()).status).toBe(200);
    expect(await kioskEntry("kiosk")).toEqual({ to: "/kiosk/code" });
    expect((await kioskNow()).kind).toBe("tablet"); // планшет остаётся подключённым
  });
});

describe("«Показ» и «Чтение»", () => {
  it("режим закрывает запись даже при открытом дне; обратно — только код", async () => {
    await volunteer(A, "Эпсилон", "6241");
    await connect(A);
    await enter("6241");
    for (const mode of ["show", "read"]) {
      expect((await setMode(req({ mode }))).status).toBe(200);
      expect(await kioskEntry("kiosk")).toEqual({ to: "/kiosk/code" });
      expect(await kioskEntry("kiosk_show")).toEqual({ orgId: A });
    }
    expect((await setMode(req({ mode: "work" }))).status).toBe(400);
    await enter("6241");
    expect(await kioskEntry("kiosk")).toEqual({ orgId: A });
  });

  it("дня и кода не нужно; согласие отозвали — книги в ответе нет; чужой центр её не видит", async () => {
    const yes = await book(A);
    const no = await book(A, false);
    const foreign = await book(B);
    await connect(A);
    const ids = async () => {
      const r = await json(await alive());
      expect(r).toMatchObject({ status: 200 });
      return r.ids as string[];
    };
    const first = await ids();
    expect(first).toContain(yes.family.id);
    expect(first).not.toContain(no.family.id);
    expect(first).not.toContain(foreign.family.id);
    await memoryCenterStore()!.setShow(A, yes.family.id, { staff: true, screen: false, by: "center_off", actor: boss });
    expect(await ids()).not.toContain(yes.family.id);
    expect((await alive()).headers.get("cache-control")).toBe("no-store");
  });

  it("#1840: обложки заставки — те же книги, что в «Показе», без текстов глав; согласие отозвали — обложки нет", async () => {
    const [yes, no, foreign] = [await book(A), await book(A, false), await book(B)];
    const stories = (getFamilyStore() as unknown as MemoryFamilyStore).stories;
    for (const b of [yes, no, foreign])
      stories.set(`s-${b.family.id}`, { id: `s-${b.family.id}`, family_id: b.family.id, storyteller_id: b.storyteller.id, block: "roots", title: "Глава", text_ru: "Выдуманный текст главы.", status: "ready", parent_story_id: null, created_at: "2026-12-01T10:00:00Z" } as unknown as Story);
    await connect(A);
    const shown = async () => {
      const r = await json(await covers());
      expect(r.status).toBe(200);
      expect(JSON.stringify(r)).not.toContain("Выдуманный текст");
      return (r.books as { id: string }[]).map((b) => b.id);
    };
    const first = await shown();
    expect(first).toContain(yes.family.id);
    expect(first).not.toContain(no.family.id);
    expect(first).not.toContain(foreign.family.id);
    await memoryCenterStore()!.setShow(A, yes.family.id, { staff: true, screen: false, by: "center_off", actor: boss });
    expect(await shown()).not.toContain(yes.family.id);
    jar.clear();
    expect((await covers()).status).toBe(401);
  });

  it("общий PIN АКНЦ: из «Показа» к записи — только PIN ещё раз", async () => {
    expect((await login(req({ pin: "4321" }))).status).toBe(200);
    expect(await kioskEntry("kiosk")).toEqual({ orgId: AKNC });
    await setMode(req({ mode: "show" }));
    expect(await kioskEntry("kiosk")).toEqual({ to: "/kiosk/code" });
    expect((await alive()).status).toBe(200);
    await login(req({ pin: "4321" }));
    expect(await kioskEntry("kiosk")).toEqual({ orgId: AKNC });
  });

  it("прежний архив планшету не открываем: там нет проверки перед каждой книгой", async () => {
    await connect(A);
    await expect(KioskArchivePage({ searchParams: Promise.resolve({}) })).rejects.toThrow("→ /kiosk/read");
  });
});

describe("запись без ссылки семьи", () => {
  const page = (id: string) => KioskSessionPage({ params: Promise.resolve({ id }) });
  const call = (id: string, body: object = {}) => relay(req(body, { "x-family-token": tabletPass(id) }, "kiosk/tablet/do/sessions"), { params: Promise.resolve({ path: ["sessions"] }) });

  it("на экран уходит только id книги; ключ подставляет сервер и только для книги, которую записывают", async () => {
    const who = await volunteer(A, "Дзета", "9358");
    const mine = await book(A);
    const other = await book(A);
    const foreign = await book(B);
    const token = mine.family.access_token;
    await connect(A);
    await enter("9358");

    const el = JSON.stringify(await page(mine.family.id));
    expect(el).toContain(tabletPass(mine.family.id));
    expect(el).not.toContain(token);
    expect(el).not.toContain("/f/");

    expect((await call(mine.family.id)).status).toBe(401); // книгу ещё не назвали
    expect((await takeBook(req({ book: foreign.family.id }))).status).toBe(404);
    expect((await takeBook(req({ book: mine.family.id }))).status).toBe(200);
    const r = await call(mine.family.id, { familyId: other.family.id, volunteerId: "чужой", token: "подмена" });
    expect(r.status).toBe(200);
    expect(await r.text()).not.toContain(token);
    expect(inner.calls).toEqual([{ url: "/api/sessions", token, body: { familyId: mine.family.id, volunteerId: who } }]);
    expect((await call(other.family.id)).status).toBe(401);
    expect((await relay(req({}, { "x-family-token": tabletPass(mine.family.id) }), { params: Promise.resolve({ path: ["families"] }) })).status).toBe(404);

    expect((await dropBook()).status).toBe(200);
    expect((await call(mine.family.id)).status).toBe(401);
  });

  it("#1840: вопросы звучат на языке рассказа, корейская строка — только у книги с корейским; общий PIN АКНЦ — как раньше", async () => {
    vi.stubEnv("FLAGS_ON", `${ENV.FLAGS_ON},spoken_en,interview_lang_full`);
    const ask = async (id: string) => {
      const el = JSON.stringify(await page(id), (k, v: unknown) => (k === "type" || k === "_owner" ? undefined : v));
      return /"ask":(\{.*?\})/.exec(el)?.[1] ?? null;
    };
    await volunteer(A, "Каппа", "7316");
    await connect(A);
    await enter("7316");
    expect(await ask((await book(A)).family.id)).toBe('{"lines":[]}');
    expect(await ask((await book(A, true, ["en"])).family.id)).toBe('{"askLang":"en","lines":[]}');
    vi.stubEnv("FLAGS_ON", ENV.FLAGS_ON);
    expect(await ask((await book(A, true, ["en"])).family.id)).toBe('{"lines":[]}');
    jar.clear();
    await login(req({ pin: "4321" }));
    expect(await ask((await book(AKNC)).family.id)).toBeNull();
  });

  it("после 03:00 начатую книгу дописать можно, новую — только по коду; ночью день закрывается, «Показ» идёт дальше", async () => {
    await volunteer(A, "Эта", "2849");
    const mine = await book(A);
    await connect(A);
    await enter("2849");
    await takeBook(req({ book: mine.family.id }));
    const tablet = async () => (await memoryTabletStore()!.tablets(A)).at(-1)!;
    const real = Date.now();
    const night = async () => nightJobs()[0]!.run({} as never, {} as never);
    vi.useFakeTimers({ now: real + 25 * 3_600_000, toFake: ["Date"] });
    try {
      expect(await kioskNow()).toMatchObject({ kind: "tablet", overdue: true });
      expect(await kioskEntry("kiosk", mine.family.id)).toEqual({ to: "/kiosk/code" }); // молчит сутки: никто уже не записывает
      vi.setSystemTime(real + 1000);
      await memoryTabletStore()!.touch(A, (await tablet()).id, new Date());
      await setMode(req({ mode: "show" }));
      vi.setSystemTime(real + 25 * 3_600_000);
      expect(await night()).toMatchObject({ note: { recording: 0 } });
      expect((await kioskNow()) as object).toMatchObject({ kind: "tablet", mode: "show", day: null });
      expect((await alive()).status).toBe(200);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("РД-07: книга уже у семьи — центр её не записывает и её ссылку не получает", () => {
  /** Книгу забрал владелец: та же дорога, что у QR на планшете (кто забирает — выдуманный аккаунт). */
  async function handed(org: string, familyId: string) {
    const [id, tokenHmac] = [randomUUID(), randomUUID().replaceAll("-", "").repeat(2)];
    const store = requireHandoverStore();
    expect((await store.open(org, { id, tokenHmac, kind: "tablet", familyIds: [familyId], expiresAt: new Date(Date.now() + 600_000).toISOString(), by: null, actor: boss })).r).toBe("ok");
    expect((await store.claim(tokenHmac, { accountId: randomUUID(), nameEnc: null }, new Date().toISOString())).r).toBe("done");
  }
  const session = async (id: string) => JSON.stringify(await KioskSessionPage({ params: Promise.resolve({ id }) }), (k, v: unknown) => (k === "type" ? undefined : v));
  const record = (id: string) => relay(req({}, { "x-family-token": tabletPass(id) }, "kiosk/tablet/do/sessions"), { params: Promise.resolve({ path: ["sessions"] }) });

  it("планшет держал книгу, когда её забрали: следующий запрос записи закрыт, взять её снова нельзя", async () => {
    await volunteer(A, "Йота", "3907");
    const mine = await book(A);
    await connect(A);
    await enter("3907");
    await takeBook(req({ book: mine.family.id }));
    expect((await record(mine.family.id)).status).toBe(200);
    await handed(A, mine.family.id);
    expect((await record(mine.family.id)).status).toBe(401);
    expect((await takeBook(req({ book: mine.family.id }))).status).toBe(404);
    expect((await record(mine.family.id)).status).toBe(401);
    // #1941: волонтёр видит, что книга цела и ушла семье; ни имени, ни ссылки на экране нет
    const away = await session(mine.family.id);
    expect(away).toContain("Книга уже у семьи");
    expect(away).not.toContain("Карточка не найдена");
    expect(away).not.toContain("/f/");
    expect(await session((await book(B)).family.id)).toContain("Карточка не найдена"); // чужая книга — «не найдена», как раньше
    expect((await getKioskStore().queue(A, new Date(0))).map((q) => q.familyId)).not.toContain(mine.family.id);
  });

  it("#1937: после перезагрузки «Записано рассказов сегодня» продолжает счёт; вчерашний и чужой рассказ не в счёт", async () => {
    await volunteer(A, "Каппа", "3908");
    const mine = await book(A);
    const stories = (getFamilyStore() as unknown as MemoryFamilyStore).stories;
    const told = (at: Date, more: Partial<Story> = {}) => {
      const id = randomUUID();
      stories.set(id, { id, family_id: mine.family.id, storyteller_id: mine.storyteller.id, block: "roots", title: "Глава", text_ru: "Выдуманный текст главы.", status: "ready", parent_story_id: null, created_at: at.toISOString(), ...more } as unknown as Story);
    };
    await connect(A);
    await enter("3908");
    await takeBook(req({ book: mine.family.id }));
    expect(await session(mine.family.id)).toContain('"savedToday":0');
    told(new Date());
    told(new Date());
    told(new Date(Date.now() - 2 * 86_400_000));
    told(new Date(), { storyteller_id: randomUUID() });
    expect(await session(mine.family.id)).toContain('"savedToday":2');
  });

  it("общий PIN АКНЦ: новой ссылки семьи на экране нет", async () => {
    const mine = await book(AKNC);
    await login(req({ pin: "4321" }));
    expect(await session(mine.family.id)).toContain("/f/");
    await handed(AKNC, mine.family.id);
    const after = await session(mine.family.id);
    expect(after).toContain("Карточка не найдена");
    expect(after).not.toContain("/f/");
  });
});

it("отключили в кабинете — следующий запрос закрыт, имени центра на экране нет", async () => {
  await volunteer(A, "Тета", "8462");
  const mine = await book(A);
  await connect(A);
  await enter("8462");
  await takeBook(req({ book: mine.family.id }));
  expect((await ping()).status).toBe(200);
  const now = await kioskNow();
  await memoryTabletStore()!.revokeTablet(A, (now as { tabletId: string }).tabletId, "acc", boss);
  expect((await ping()).status).toBe(401);
  expect((await alive()).status).toBe(401);
  expect((await relay(req({}, { "x-family-token": tabletPass(mine.family.id) }), { params: Promise.resolve({ path: ["sessions"] }) })).status).toBe(401);
  expect((await kioskNow()).kind).toBe("revoked");
  await expect(KioskShowPage({ searchParams: Promise.resolve({}) })).rejects.toThrow("→ /kiosk");
});

it("флаг выключен: новых ручек и страниц нет, вход по PIN прежний", async () => {
  vi.stubEnv("FLAGS_ON", "design_v3");
  expect((await pair(req({ code: "ABCD2345" }))).status).toBe(404);
  await expect(KioskShowPage({ searchParams: Promise.resolve({}) })).rejects.toThrow("404");
  await login(req({ pin: "4321" }));
  expect(await kioskEntry("kiosk")).toEqual({ orgId: AKNC });
  expect((await ping()).status).toBe(401);
});

it("на балансе пусто: планшет говорит об этом до первого вопроса, а не после всех ответов", async () => {
  await connect(A);
  await volunteer(A, "Баланс", "8642");
  expect((await enter("8642")).status).toBe(200);
  const org = memoryCenterStore()!.orgs.get(A)!;
  const page = async () => JSON.stringify(await KioskNewPage({ searchParams: Promise.resolve({}) }), (k, v: unknown) => (k === "type" ? undefined : v));
  try {
    org.billing = "balance";
    expect(await page()).toContain("kiosk-no-books");
    await memoryMoneyStore()!.adjust(A, { id: randomUUID(), kind: "grant", unit: "book", n: 1, reason: "тест" }, { kind: "support", ref: null });
    expect(await page()).not.toContain("kiosk-no-books");
  } finally {
    org.billing = "free";
  }
  expect(await page()).not.toContain("kiosk-no-books"); // АКНЦ и бесплатные центры: баланса нет, запись как обычно
}, 20_000);
