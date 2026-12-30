// Ц8 (docs/v3/CENTERS.md §12.2, §12.5): срок ответа, темы и главное — текст обращения не уходит ни в бот, ни в письмо, ни в журнал сервера.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { APPLY_ALERT, centerApplyAlert, centerTicketAlert, CLOSED_WAIT_ALERT, closedCenterAlert, TICKET_ALERT } from "@/lib/bot/centers";
import { memoryCenterStore } from "@/lib/db/centers";
import { memoryCareStore } from "@/lib/db/centers/care";
import { EXAMPLE_A as A } from "@/lib/db/centers/example";
import { answerBy, answerTicket, isLate, openTicket, readMessages, replyTicket, TEXT_MAX, topicsFor } from "./tickets";

vi.mock("server-only", () => ({}));
const sent: unknown[][] = [];
vi.mock("./mail-account", () => ({ mailTo: async (...a: unknown[]) => (sent.push(a), true) }));

const SECRET = "Секретный вопрос про книгу Авроры Первой";
const ENV = { FLAGS_ON: "centers_v1", ACCOUNT_KEY: "ab".repeat(32), AUTH_PEPPER: "tickets-test-auth-pepper-0123456789ab", DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "" };
const g = globalThis as Record<string, unknown>;
const lines: string[] = [];
beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  for (const k of ["__centerMemory", "__centerCareMemory"]) delete g[k];
  sent.length = lines.length = 0;
  for (const m of ["log", "info", "warn", "error"] as const) vi.spyOn(console, m).mockImplementation((...a) => void lines.push(a.map(String).join(" ")));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const actor = { kind: "manager" as const, ref: null };
const writer = (manager = true) => ({ actor, accountId: crypto.randomUUID(), manager });
const org = () => memoryCenterStore()!.orgs.get(A)! as never;
const text = (over: object = {}) => ({ id: crypto.randomUUID(), topic: "book", book: "1", text: SECRET, ...over });

describe("срок ответа — один рабочий день по Алматы", () => {
  it.each([
    ["2027-04-05T05:00:00Z", "2027-04-06"], // понедельник → вторник
    ["2027-04-08T20:00:00Z", "2027-04-12"], // в Алматы уже пятница → понедельник
    ["2027-04-09T05:00:00Z", "2027-04-12"],
    ["2027-04-10T05:00:00Z", "2027-04-12"],
    ["2027-04-11T05:00:00Z", "2027-04-12"],
    // #1855: праздники Казахстана и переносы с выходных
    ["2026-12-31T05:00:00Z", "2027-01-05"], // 1–2 января, 2-е — суббота → 4-е тоже выходной
    ["2027-01-06T05:00:00Z", "2027-01-08"],
    ["2027-03-12T05:00:00Z", "2027-03-16"], // 15 марта — День Конституции
    ["2027-03-19T05:00:00Z", "2027-03-25"], // Наурыз, 21-е — воскресенье → 24-е
    ["2027-04-30T05:00:00Z", "2027-05-04"],
    ["2027-05-06T05:00:00Z", "2027-05-11"],
    ["2027-08-27T05:00:00Z", "2027-08-30"], // 30 августа с 2026 года рабочее
    ["2027-12-15T05:00:00Z", "2027-12-17"],
  ])("спросили %s — ответить до %s", (asked, by) => expect(answerBy(asked)).toBe(by));

  it("просрочено — только на следующий день после срока", () => {
    expect(isLate("2027-03-08T05:00:00Z", new Date("2027-03-09T18:00:00Z"))).toBe(false);
    expect(isLate("2027-03-08T05:00:00Z", new Date("2027-03-09T19:00:00Z"))).toBe(true);
  });
});

describe("тема «Оплата»", () => {
  it("сотруднику её не предлагают и не принимают, даже если подставить в форму", async () => {
    expect(topicsFor(true)).toEqual(["pay", "kiosk", "book", "other"]);
    expect(topicsFor(false)).toEqual(["kiosk", "book", "other"]);
    const alert = vi.fn(async () => true);
    expect(await openTicket(org(), text({ topic: "pay" }), writer(false), { alert })).toBe("err");
    expect(alert).not.toHaveBeenCalled();
    expect(await memoryCareStore()!.tickets(A, true)).toEqual([]);
  });
});

describe("текст обращения", () => {
  it("лежит шифртекстом и не попадает ни в бот, ни в письмо, ни в журналы; бот зовут без аргументов", async () => {
    const alert = vi.fn(async () => true);
    const q = text();
    expect(await openTicket(org(), q, writer(), { alert, origin: "https://example.test" })).toBe("sent");
    expect(await openTicket(org(), q, writer(), { alert })).toBe("sent"); // форму отправили дважды
    expect(alert.mock.calls).toEqual([[]]);
    const store = memoryCareStore()!;
    expect(await replyTicket(A, q.id, text({ text: `${SECRET} 2` }), writer())).toBe("sent");
    const back = await answerTicket(async () => org(), q.id, text({ text: `${SECRET} 3` }), { kind: "support", ref: null });
    expect(back).toMatchObject({ r: "sent", mailed: true });
    expect(sent.map((x) => (x[2] as { kind: string }).kind)).toEqual(["ticket_sent", "ticket_answered"]);
    const outside = JSON.stringify([sent, lines, memoryCenterStore()!.events, [...store.ticketMap.values()], store.messageRows]);
    expect(outside).not.toMatch(/Секретный|Аврор/);
    const { messages } = (await store.ticket(A, q.id, true))!;
    expect(readMessages(messages).map((x) => [x.from, x.text])).toEqual([["center", SECRET], ["center", `${SECRET} 2`], ["team", `${SECRET} 3`]]);
  });

  it("пустой и слишком длинный текст не сохраняется; чужое обращение — «нет такого»", async () => {
    const alert = vi.fn(async () => true);
    expect(await openTicket(org(), text({ text: " \n " }), writer(), { alert })).toBe("need_text");
    expect(await openTicket(org(), text({ text: "а".repeat(TEXT_MAX + 1) }), writer(), { alert })).toBe("long");
    expect(await replyTicket(A, crypto.randomUUID(), text(), writer())).toBe("gone");
    expect((await answerTicket(async () => org(), crypto.randomUUID(), text(), { kind: "support", ref: null })).r).toBe("gone");
    expect([alert.mock.calls.length, sent.length]).toEqual([0, 0]);
  });

  it("подменённый шифртекст не читается, страница получает null, а не ошибку", () => {
    expect(readMessages([{ id: crypto.randomUUID(), author: "center", body_enc: "v1.1.x.x", at: "2027-01-01T00:00:00Z" } as never])[0]!.text).toBeNull();
  });
});

describe("бот", () => {
  it("уходит ровно одна строка без названия, темы и номера; сбой не роняет обращение", async () => {
    expect(await centerTicketAlert()).toBe(false); // бот не настроен
    const bodies: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: unknown, init?: { body?: unknown }) => (bodies.push(String(init?.body)), Response.json({ ok: true, result: { message_id: 1 } }))));
    for (const k of ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID"]) vi.stubEnv(k, "1");
    expect(await centerTicketAlert()).toBe(true);
    expect(bodies).toHaveLength(1);
    expect((JSON.parse(bodies[0]!) as { text: string }).text).toBe(TICKET_ALERT);
    // #991, #1871: заявка — такая же голая строка, закрытый центр — ещё и ссылка в админку, без названия
    expect(await centerApplyAlert()).toBe(true);
    expect(await closedCenterAlert(A, "https://example.test")).toBe(true);
    expect(bodies.slice(1).map((b) => (JSON.parse(b) as { text: string }).text)).toEqual([APPLY_ALERT, expect.stringMatching(new RegExp(`^${CLOSED_WAIT_ALERT}\\nhttps?://\\S+/admin/centers/${A}/leave$`))]);
    expect(await closedCenterAlert("../чужое", "")).toBe(false);
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("сеть"))));
    expect(await centerTicketAlert()).toBe(false);
  });
});
