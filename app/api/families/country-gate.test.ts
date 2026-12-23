// С1 (country_gate_v1): запрет новой книги для России — на каждом входе, на сервере. Обычный старт, приглашение команды,
// ссылка центра, вторая книга, киоск и прямой запрос. Уже созданные семьи не трогаем; IP ничего не решает.
import { AKNC } from "@/lib/centers/ids";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const jar = new Map<string, string>();
let reqHeaders: Record<string, string> = {};
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (jar.has(n) ? { name: n, value: jar.get(n)! } : undefined),
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    set: (n: string, v: string) => void jar.set(n, v),
    delete: (n: string) => jar.delete(n),
  }),
  headers: async () => new Headers(reqHeaders),
}));

import { POST as create } from "./route";
import { POST as createKiosk } from "../kiosk/families/route";
import { KIOSK_COOKIE, makeKioskToken } from "../kiosk/_lib/pin";
import { getKioskStore } from "../kiosk/_lib/store";
import { getFamilyByToken, getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { inviteTicket } from "@/lib/flags/invite";

const PIN = "4711";
const SECRET = "проверка-приглашения";
const families = () => (getFamilyStore() as unknown as MemoryFamilyStore).families;

type FieldsIn = Record<string, string>;
const post = (handler: (r: Request) => Promise<Response>, path: string, fields: FieldsIn) => {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  return handler(new Request(`http://localhost${path}`, { method: "POST", body: form, headers: reqHeaders }));
};
const start = (f: FieldsIn) => post(create, "/api/families", f);
const kiosk = (f: FieldsIn) => post(createKiosk, "/api/kiosk/families", f);

const BOOK = { name: "Книга", storytellerName: "Рассказчик" };
const ELDER = { name: "Старейшина", volunteerName: "Волонтёр" };

beforeEach(() => {
  jar.clear();
  reqHeaders = {};
  vi.stubEnv("KIOSK_PIN", PIN);
  vi.stubEnv("TEAM_INVITE_SECRET", SECRET);
  jar.set(KIOSK_COOKIE, makeKioskToken(PIN));
});
afterEach(() => vi.unstubAllEnvs());

/** Вторая книга: платит уже созданная семья. */
async function payerToken() {
  const r = await start({ ...BOOK, region: "KZ" });
  return ((await r.json()) as { token: string }).token;
}

const entries: [string, (region: FieldsIn) => Promise<Response>][] = [
  ["обычный старт", (r) => start({ ...BOOK, ...r })],
  ["приглашение команды", (r) => start({ ...BOOK, ...r, invite: inviteTicket(SECRET) })],
  ["ссылка-приглашение центра", (r) => start({ ...BOOK, ...r, org: "akcc" })],
  ["вторая книга", async (r) => start({ ...BOOK, ...r, payer: await payerToken() })],
  ["киоск", (r) => kiosk({ ...ELDER, ...r })],
];

describe.each(entries)("вход «%s»", (_name, enter) => {
  it("Россия — 403 country_closed, книга не создана, понятный текст", async () => {
    await payerToken();
    const res = await enter({ region: "RU" });
    expect(res.status).toBe(403);
    const body = (await res.json()) as { error: string; message: string };
    expect(body.error).toBe("country_closed");
    expect(body.message).toContain("В России мы пока не открылись");
    expect([...families().values()].some((f) => f.region === "RU")).toBe(false);
  });

  it("страны нет или она не из списка — 400 country_required, книга не создана", async () => {
    await payerToken();
    for (const region of [{}, { region: "" }, { region: "Нарния" }] as FieldsIn[]) {
      const res = await enter(region);
      expect(res.status).toBe(400);
      expect(((await res.json()) as { error: string }).error).toBe("country_required");
    }
  });

  it("новые страны — книга создаётся, страна записана", async () => {
    for (const region of ["TR", "UA", "US", "DE", "EU"]) {
      const res = await enter({ region });
      expect(res.status).toBe(201);
      const { familyId } = (await res.json()) as { familyId: string };
      expect(families().get(familyId)?.region).toBe(region);
    }
  });

  it("российский IP при рассказчике из другой страны не блокирует", async () => {
    reqHeaders = { "x-vercel-ip-country": "RU", "x-forwarded-for": "203.0.113.5" };
    const res = await enter({ region: "KZ" });
    expect(res.status).toBe(201);
    const { familyId } = (await res.json()) as { familyId: string };
    expect(JSON.stringify(families().get(familyId))).not.toContain("203.0.113.5");
  });

  it("флаг выключен — как раньше: без страны и с RU книга создаётся", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    expect((await enter({})).status).toBe(201);
    expect((await enter({ region: "RU" })).status).toBe(201);
  });
});

describe("прямой запрос", () => {
  it("RU без имён и почты — 403: отказ раньше разбора полей", async () => {
    expect((await start({ region: "RU" })).status).toBe(403);
    expect((await start({ region: " ru " })).status).toBe(403);
    const volunteers = (await getKioskStore().listVolunteers(AKNC)).length;
    expect((await kiosk({ region: "RU", volunteerName: "Не записывать" })).status).toBe(403);
    expect((await getKioskStore().listVolunteers(AKNC)).length).toBe(volunteers);
  });

  it("два поля region: решает то же значение, что и пишется", async () => {
    const form = new FormData();
    form.set("name", BOOK.name);
    form.set("storytellerName", BOOK.storytellerName);
    form.append("region", "KZ");
    form.append("region", "RU");
    const res = await create(new Request("http://localhost/api/families", { method: "POST", body: form }));
    expect(res.status).toBe(201);
    expect(families().get(((await res.json()) as { familyId: string }).familyId)?.region).toBe("KZ");
  });

  it("киоск без PIN — 401, как и было", async () => {
    jar.clear();
    expect((await kiosk({ ...ELDER, region: "KZ" })).status).toBe(401);
  });
});

it("семья из России, созданная до запрета, открывается как раньше", async () => {
  vi.stubEnv("FLAGS_ON", "family_region");
  const { token } = (await (await start({ ...BOOK, region: "RU" })).json()) as { token: string };
  vi.stubEnv("FLAGS_ON", "*");
  expect((await getFamilyByToken(token))?.family.region).toBe("RU");
});
