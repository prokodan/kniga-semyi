// Ц5 (docs/v3/CENTERS.md §3.8, §4.5, §12.2, угроза У9): телефон в базе шифртекстом и не попадает на планшет, 90 дней, галочка «не против»;
// просьба о доступе и письмо. Имена и телефоны вымышлены.
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const mail = vi.fn(async (..._: unknown[]) => ({}));
vi.mock("@/lib/mail/centers/send", () => ({ sendCenterMail: (...a: unknown[]) => mail(...a) }));
const email: { of: string | null } = { of: "owner@example.test" };
vi.mock("@/lib/mail/recipient", () => ({ ownerEmail: async () => email.of, cabinetLoginUrl: (id: string, origin: string) => `${origin}/login?next=/account/books/${id}` }));
vi.mock("@/lib/mail/lang", () => ({ familyMailLang: async () => "ru" }));

import { memoryCenterStore, type MemoryCenterStore } from "@/lib/db/centers";
import { memoryCenterBooksStore } from "@/lib/db/centers/books";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { askAccess } from "./access-request";
import { addDays, addElder, deleteAfter, elderStatus, eldersForTablet, isDay, listElders, moveElder, orgDay, parsePhone } from "./elders";
import { elderJobs } from "./jobs/elders";

const ENV = { FLAGS_ON: "centers_v1", TOKEN_PEPPER: "elders-test-pepper-0123456789abcdef", AUTH_PEPPER: "elders-auth-pepper-0123456789abcdef", ACCOUNT_KEY: "cd".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "" };
const g = globalThis as { __centerMemory?: unknown; __centerBooksMemory?: unknown };
const staff = { kind: "staff" as const, ref: null };
const now = new Date("2026-12-24T08:00:00Z");
const PHONE = "+7 700 000 11 22";
const input = { name: "Пример  Старейшина", phone: PHONE, visitOn: "2026-12-24", volunteerId: "", agreed: true };
const family = { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Пример Рассказчик", name_ko: null, birth_year: null, birth_place: null } };
let center: MemoryCenterStore;

beforeEach(() => {
  delete g.__centerMemory;
  delete g.__centerBooksMemory;
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  center = memoryCenterStore()!;
  mail.mockReset();
  mail.mockResolvedValue({});
  email.of = "owner@example.test";
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
const add = (over: Partial<typeof input> = {}, org = A) => addElder(org, { ...input, ...over }, null, staff, now);

describe("список старейшин", () => {
  it("в базе — шифртекст, сотруднику — имя и телефон, планшету — только имя", async () => {
    expect(await add()).toBe("added");
    const [raw] = [...center.elders.values()];
    const stored = JSON.stringify(raw);
    for (const open of ["Пример", "Старейшина", PHONE, "7000001122", "00 11 22"]) expect(stored).not.toContain(open);
    expect(await listElders(A, "2026-12-24")).toMatchObject([{ name: "Пример Старейшина", phone: PHONE, status: "waiting", deleteAfter: "2027-03-24" }]);
    const onTablet = await eldersForTablet(A, now);
    expect(onTablet).toEqual([{ id: raw!.id, name: "Пример Старейшина", birthYear: null }]);
    expect(await eldersForTablet(B, now)).toEqual([]);
    expect(center.events.map((e) => JSON.stringify(e)).join()).not.toContain("Пример");
  });

  it("#1922: второе нажатие с тем же ключом формы — одна строка; другой человек с тем же ключом — вторая", async () => {
    const key = randomUUID();
    const press = (over: Partial<typeof input> = {}) => addElder(A, { ...input, key, ...over }, null, staff, now);
    expect(await Promise.all([press(), press()])).toEqual(["added", "added"]);
    expect(center.elders.size).toBe(1);
    expect(center.events.filter((e) => JSON.stringify(e).includes("elder_added"))).toHaveLength(1);
    expect(await press({ name: "Другой Человек" })).toBe("added"); // «Назад» и новое имя
    expect(center.elders.size).toBe(2);
    expect(await add()).toBe("added"); // без ключа (старая страница) — как раньше
    expect(center.elders.size).toBe(3);
  });

  it("шифртекст привязан к строке: переставленный чужому человеку не читается", async () => {
    await add();
    await add({ name: "Другой Человек", phone: "+7 700 999 88 77" });
    const [one, two] = [...center.elders.values()];
    one!.phone_enc = two!.phone_enc;
    expect((await listElders(A, "2026-12-24")).find((e) => e.id === one!.id)!.phone).toBeNull();
  });

  it("без галочки «не против» человека не вносим, даже прямым запросом; нет ключа — тоже", async () => {
    expect(await add({ agreed: false })).toBe("need_yes");
    expect(await add({ name: "  " })).toBe("need_name");
    expect(await add({ phone: "позвоните внуку" })).toBe("bad_phone");
    for (const visitOn of ["2026-12-23", "2026-02-31", "завтра", "2028-01-01"]) expect(await add({ visitOn }), visitOn).toBe("bad_day");
    vi.stubEnv("ACCOUNT_KEY", "");
    expect(await add()).toBe("not_ready");
    expect(center.elders.size).toBe(0);
  });

  it("«не пришёл» видно по дате; перенос дня возвращает «ждём» и продлевает срок", async () => {
    await add();
    const [e] = await listElders(A, "2026-12-25");
    expect(e!.status).toBe("missed");
    expect(await moveElder(A, e!.id, "2027-01-10", staff, now)).toBe("moved");
    expect(await moveElder(B, e!.id, "2027-01-11", staff, now)).toBe("gone");
    expect(await moveElder(A, e!.id, "2026-12-01", staff, now)).toBe("bad_day");
    expect(await listElders(A, "2026-12-25")).toMatchObject([{ status: "waiting", visitOn: "2027-01-10", deleteAfter: "2027-04-10" }]);
    expect(elderStatus({ status: "recorded", visit_on: "2020-01-01" }, "2026-12-25")).toBe("recorded");
  });

  it("через 90 дней ночная уборка удаляет не пришедшего, записанного не трогает; в заметке только числа", async () => {
    await add();
    await add({ name: "Пришёл Вовремя" });
    const came = (await listElders(A, "2026-12-24")).find((e) => e.name === "Пришёл Вовремя")!;
    await center.createBook(A, { family, origin: "kiosk", actor: staff, elderId: came.id });
    const [job] = elderJobs();
    vi.useFakeTimers({ toFake: ["Date"] });
    const run = async (at: string) => {
      vi.setSystemTime(new Date(at));
      return (await job!.run({} as never, {} as never)) as { note: Record<string, number> };
    };
    expect((await run("2027-03-23T21:11:00Z")).note.elders).toBe(0);
    expect((await run("2027-03-24T21:11:00Z")).note.elders).toBe(1);
    expect((await run("2027-03-25T21:11:00Z")).note.elders).toBe(0);
    expect([...center.elders.keys()]).toEqual([came.id]);
    vi.stubEnv("FLAGS_ON", "none");
    expect(job!.enabled?.()).toBe(false);
  });

  it("день — по часам центра, телефон — как набрали", () => {
    expect(orgDay("Asia/Almaty", new Date("2026-12-24T20:00:00Z"))).toBe("2026-12-25");
    expect(orgDay("Нет/Такого", new Date("2026-12-24T20:00:00Z"))).toBe("2026-12-24");
    expect([isDay("2028-02-29"), isDay("2026-02-29"), addDays("2026-12-31", 1), deleteAfter(null, "2026-12-24")]).toEqual([true, false, "2027-01-01", "2027-03-24"]);
    expect([parsePhone(""), parsePhone(" 8 (700) 000-11-22 "), parsePhone("12"), parsePhone("<b>7000001122")]).toEqual([null, "8 (700) 000-11-22", undefined, undefined]);
  });
});

describe("«Попросить доступ»", () => {
  const make = async () => (await center.createBook(A, { family, origin: "kiosk", actor: staff, ownerId: randomUUID() })).book.family_id!;
  const ask = (familyId: string, wants = { staff: true, screen: true }, orgId = A) => askAccess({ orgId, center: "Музей «Пример»", familyId, wants, by: null, actor: staff, origin: "https://example.test" });

  it("два нажатия сразу — одна просьба и одно письмо; письмо ведёт в кабинет книги и имени рассказчика не несёт", async () => {
    const id = await make();
    const both = await Promise.all([ask(id), ask(id)]);
    expect(both.map((r) => r?.r).sort()).toEqual(["ok", "wait"]);
    expect(mail).toHaveBeenCalledTimes(1);
    expect(mail.mock.calls[0]).toEqual(["owner@example.test", { kind: "access_both", center: "Музей «Пример»", url: `https://example.test/login?next=/account/books/${id}` }, "ru"]);
    expect(JSON.stringify(mail.mock.calls)).not.toContain("Рассказчик");
  });

  it("о чём просим, то и в письме; чужая книга — ни просьбы, ни письма", async () => {
    await ask(await make(), { staff: true, screen: false });
    await ask(await make(), { staff: false, screen: true });
    expect(mail.mock.calls.map((c) => (c[1] as { kind: string }).kind)).toEqual(["access_staff", "access_screen"]);
    expect(await ask(await make(), { staff: true, screen: true }, B)).toBeNull();
    expect(mail).toHaveBeenCalledTimes(2);
  });

  it("почты нет или письмо не ушло — просьба всё равно лежит у семьи", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    mail.mockRejectedValueOnce(new Error("smtp"));
    const [a, b] = [await make(), await make()];
    expect(await ask(a)).toMatchObject({ r: "ok", mailed: false });
    email.of = null;
    expect(await ask(b)).toMatchObject({ r: "ok", mailed: false });
    for (const id of [a, b]) expect(await memoryCenterBooksStore()!.openRequest(id)).toMatchObject({ orgId: A, center: "Музей «Пример»", wants: { staff: true, screen: true } });
  });
});
