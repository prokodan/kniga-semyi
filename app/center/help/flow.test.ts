// Ц8 (docs/v3/CENTERS.md §8.6, §12.2, §12.5, §14.3): обращения, печать и статистика от кнопки до админки. Страницы, действия и файл настоящие,
// хранилище — память процесса, имена вымышлены.
import { randomUUID } from "node:crypto";
import path from "node:path";
import { createElement, type ReactElement } from "react";
import { renderToReadableStream } from "react-dom/server.edge";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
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
  notFound: () => {
    throw new Error("404");
  },
  redirect: (to: string) => {
    throw new Error(`→ ${to}`);
  },
  usePathname: () => "/center",
  useRouter: () => ({ push() {}, refresh() {}, replace() {} }),
  useSearchParams: () => new URLSearchParams(),
}));
const account: { current: { accountId: string; fresh: boolean; service: unknown } | null } = { current: null };
const service = {
  role: async () => null,
  hasOwner: async () => false,
  bookOwner: async () => null,
  ownerNotice: async () => ({ masked: null }),
  displayName: async () => "Сотрудник",
  maskedEmail: async () => "с•••@example.test",
  accountEmail: async () => "m@example.test",
  emailHmacOf: async () => "h",
  booksOf: async () => [],
  claimForSession: async () => "already",
};
vi.mock("@/lib/auth/server", () => ({
  currentAccount: async () => account.current,
  accountsOn: () => true,
  googleOn: () => false,
  requestOrigin: () => "https://example.test",
  requireAccount: async () => account.current,
  authService: () => ({ ok: true, service }),
}));
const { mail } = vi.hoisted(() => ({ mail: vi.fn<(who: unknown, p: { kind: string }) => Promise<number>>(async () => 1) }));
const { bill } = vi.hoisted(() => ({ bill: vi.fn(async (..._: unknown[]) => 1) }));
vi.mock("@/lib/centers/money-mail", () => ({ mailManagers: bill }));
vi.mock("@/lib/centers/mail-account", () => ({ mailManagers: mail, mailTo: (_org: unknown, who: unknown, p: { kind: string }) => mail(who, p) }));
const staff: { current: { row: Record<string, unknown>; fresh: boolean } | null } = { current: null };
vi.mock("@/lib/staff/server", async (real) => ({ ...(await real<object>()), currentStaff: async () => staff.current, staffOn: () => true, staffGrants: async () => [], staffHasSuperadmin: async () => true, pinFallbackOn: () => true }));

import { ADMIN_COOKIE, makeSessionToken } from "@/app/admin/ai/_lib/pin";
import { answerAction, closeAction } from "@/app/admin/centers/help/actions";
import { printStatusAction } from "@/app/admin/centers/print/actions";
import { GET as statsCsv } from "@/app/api/center/stats/route";
import { createBookIn } from "@/lib/centers/create";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { memoryCenterStore, type MemoryCenterStore } from "@/lib/db/centers";
import { memoryCareStore, type MemoryCareStore } from "@/lib/db/centers/care";
import { memoryDeskStore, type MemoryDeskStore } from "@/lib/db/centers/desk";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { memoryMoneyStore, type MemoryMoneyStore } from "@/lib/db/centers/money";
import { LIFE_BLOCKS, type MemberRole, type Story } from "@/lib/types";
import { cancelPrintAction, orderPrintAction, printAddAction } from "../print/actions";
import { closeTicketAction, replyTicketAction, sendTicketAction } from "./actions";

const ENV = { FLAGS_ON: "centers_v1,design_v3,i18n_v1,staff_v1", ADMIN_PIN: "admin-pin-1", CENTER_PIN: "", KIOSK_PIN: "", TOKEN_PEPPER: "desk-test-token-pepper-0123456789abcd", AUTH_PEPPER: "desk-test-auth-pepper-0123456789abcde", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "", TELEGRAM_BOT_TOKEN: "", TELEGRAM_CHAT_ID: "" };
const g = globalThis as Record<string, unknown>;
let center: MemoryCenterStore;
let desk: MemoryDeskStore;
let money: MemoryMoneyStore;
let care: MemoryCareStore;

beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  jar.clear();
  account.current = null;
  staff.current = null;
  for (const k of ["__centerMemory", "__deskMemory", "__centerBooksMemory", "__centerMoneyMemory", "__centerCareMemory"]) delete g[k];
  center = memoryCenterStore()!;
  desk = memoryDeskStore()!;
  money = memoryMoneyStore()!;
  care = memoryCareStore()!;
  for (const id of [A, B]) center.orgs.get(id)!.billing = "balance";
  mail.mockClear();
  bill.mockClear();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const PAGES = {
  home: "app/center/page.tsx",
  stats: "app/center/stats/page.tsx",
  help: "app/center/help/page.tsx",
  ticket: "app/center/help/[id]/page.tsx",
  prints: "app/center/print/page.tsx",
  order: "app/center/print/new/page.tsx",
  adminHelp: "app/admin/centers/help/page.tsx",
  adminTicket: "app/admin/centers/help/[id]/page.tsx",
  adminPrint: "app/admin/centers/print/page.tsx",
};
beforeAll(async () => {
  await Promise.all(Object.values(PAGES).map((f) => import(/* @vite-ignore */ path.join(process.cwd(), f))));
}, 60_000);

function login(org: string, role: MemberRole = "manager") {
  const accountId = randomUUID();
  desk.memberRows.push({ org_id: org, account_id: accountId, role, title: null, added_by: null, created_at: new Date().toISOString(), removed_at: null });
  account.current = { accountId, fresh: true, service };
}
function team(role = "superadmin") {
  jar.set(ADMIN_COOKIE, makeSessionToken(ENV.ADMIN_PIN));
  staff.current = { fresh: true, row: { id: randomUUID(), account_id: randomUUID(), role, langs: [], active: true, revoked_at: null, disabled_at: null } };
}
const byTeam = { kind: "support" as const, ref: null };
const fill = (org: string, unit: "book" | "print", n: number) => money.adjust(org, { id: randomUUID(), kind: "grant", unit, n, reason: "тест" }, byTeam);
const units = async (org = A) => {
  const b = (await money.balance(org)).find((x) => x.unit === "print");
  return [b?.available ?? 0, b?.held ?? 0];
};
const NAME = "Аврора Первая";
/** Книга центра; ready — со всеми главами. */
async function book(org: string, ready = true) {
  const made = await createBookIn(center, org, { family: { name: "Семья Авроровых", gift_date: null, contact: null, photo: null, storyteller: { name: NAME, name_ko: null, birth_year: 1940, birth_place: null } }, origin: "kiosk", actor: { kind: "tablet" } });
  if (made.repeated) throw new Error("повтор");
  const families = getFamilyStore() as MemoryFamilyStore;
  const teller = [...families.storytellers.values()].find((s) => s.family_id === made.family.id)!;
  if (ready)
    for (const block of LIFE_BLOCKS) {
      const id = randomUUID();
      families.stories.set(id, { id, family_id: made.family.id, storyteller_id: teller.id, status: "ready", block, question_id: null, title: "Тайная глава", created_at: new Date().toISOString() } as unknown as Story);
    }
  return made.book;
}

async function html(file: string, search: Record<string, string> = {}, params: Record<string, string> = {}): Promise<string> {
  const { default: Page } = (await import(/* @vite-ignore */ path.join(process.cwd(), file))) as { default: (p: unknown) => ReactElement };
  const errors: string[] = [];
  try {
    const stream = await renderToReadableStream(createElement(Page as never, { params: Promise.resolve(params), searchParams: Promise.resolve(search) }), { onError: (e: unknown) => void errors.push(e instanceof Error ? e.message : "ошибка") });
    await stream.allReady;
    return errors[0] ?? (await new Response(stream).text());
  } catch (e) {
    return errors[0] ?? (e instanceof Error ? e.message : "ошибка");
  }
}
const form = (fields: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
};
/** Куда увело действие. */
const went = (run: Promise<void>) => run.then(() => "никуда", (e: Error) => decodeURIComponent(e.message.replace(/\+/g, " ")));

describe("«Написать нам»", () => {
  const SECRET = "Почему не печатается глава Авроры";
  const send = (over: Record<string, string> = {}) => {
    const id = randomUUID();
    return went(sendTicketAction(form({ id, topic: "kiosk", book: "", text: SECRET, ...over }))).then((to) => ({ id: over.id ?? id, to }));
  };

  it("вопрос → ответ из админки → центр читает → закрыли; письма только с номером", async () => {
    login(A);
    const { id, to } = await send();
    expect(to).toBe(`→ /center/help/${id}?r=sent`);
    const mine = await html(PAGES.ticket, { r: "sent" }, { id });
    expect(mine).toContain(SECRET);
    expect(mine).toContain('data-status="new"');

    team("operator");
    const queue = await html(PAGES.adminHelp);
    expect(queue).toContain('data-ticket="new"');
    expect(queue).not.toContain(SECRET); // в списке — без текста
    expect(await html(PAGES.adminTicket, {}, { id })).toContain(SECRET);
    expect(await went(answerAction(form({ id: randomUUID(), ticket: id, text: "" })))).toContain("Напишите ответ");
    expect(await went(answerAction(form({ id: randomUUID(), ticket: id, text: "Проверили, печать работает" })))).toContain("письмо ушло");

    const answered = await html(PAGES.ticket, {}, { id });
    expect(answered).toContain("Проверили, печать работает");
    expect(answered).toContain('data-status="answered"');
    expect(await went(replyTicketAction(form({ id: randomUUID(), ticket: id, text: "Спасибо" })))).toBe(`→ /center/help/${id}?r=sent`);
    expect(await went(closeTicketAction(form({ ticket: id })))).toBe(`→ /center/help/${id}?r=closed`);
    expect(await html(PAGES.help)).toContain('data-ticket="closed"');
    expect(mail.mock.calls.map((c) => c[1].kind)).toEqual(["ticket_sent", "ticket_answered"]);
    expect(JSON.stringify([mail.mock.calls, center.events])).not.toMatch(/Почему не|Проверили|Спасибо/);
  });

  it("сотрудник не видит тему «Оплата» нигде: ни в форме, ни в списке, ни по ссылке", async () => {
    login(A);
    const { id } = await send({ topic: "pay" });
    expect(await html(PAGES.help)).toContain('value="pay"');
    login(A, "staff");
    const page = await html(PAGES.help);
    expect(page).toContain("<h1");
    expect(page).not.toContain('value="pay"');
    expect(page).not.toContain("data-ticket");
    expect(await html(PAGES.ticket, {}, { id })).toBe("404");
    expect(await went(replyTicketAction(form({ id: randomUUID(), ticket: id, text: "x" })))).toBe("→ /center/help?r=gone");
    expect((await send({ topic: "pay" })).to).toBe("→ /center/help?r=err");
    expect(care.ticketMap.size).toBe(1);
  });

  it("чужой центр: обращение не открыть, не дописать и не закрыть", async () => {
    login(A);
    const { id } = await send();
    login(B);
    expect(await html(PAGES.ticket, {}, { id })).toBe("404");
    expect(await html(PAGES.help)).not.toContain("data-ticket");
    for (const run of [replyTicketAction(form({ id: randomUUID(), ticket: id, text: "x" })), closeTicketAction(form({ ticket: id }))]) expect(await went(run)).toBe("→ /center/help?r=gone");
    expect(care.ticketMap.get(id)!.status).toBe("new");
    expect(care.messageRows).toHaveLength(1);
  });

  it("без входа в админку ответить и закрыть нельзя", async () => {
    login(A);
    const { id } = await send();
    expect(await went(answerAction(form({ id: randomUUID(), ticket: id, text: "x" })))).toContain("Нет прав");
    expect(await went(closeAction(form({ ticket: id })))).toContain("Нет прав");
    expect(await html(PAGES.adminHelp)).toBe("→ /admin");
    expect(care.ticketMap.get(id)!.status).toBe("new");
  });
});

describe("«Заказать печать»", () => {
  const WHERE = { name: "Лим Тестовый", phone: "+7 700 000 00 00", address: "Выдуманная улица, 1" };
  const order = (bookId: string, over: Record<string, string> = {}) => {
    const id = over.id ?? randomUUID();
    return went(orderPrintAction(form({ id, book: bookId, copies: "2", ...WHERE, ...over }))).then((to) => ({ id, to }));
  };
  const status = (id: string, to: string) => went(printStatusAction(form({ id, to })));

  it("А2: печать к записанной книге — доплата разницы: счёт, повтор, оплата, заявка", async () => {
    login(A);
    const buy = async (qty: number) => {
      const inv = (await money.createInvoice(A, { lines: [{ sku: "center.book", title: "Книга", qty, unitKzt: 11_920, totalKzt: 11_920 * qty }], totalKzt: 11_920 * qty, demo: true, idem: randomUUID(), by: null }, byTeam))!;
      await money.payInvoice(inv.id, null, byTeam);
    };
    await buy(1);
    const b = await book(A);
    const page = async () => (await html(PAGES.order, { book: b.id })).replace(/&nbsp;|\s/g, " ").replace(/<!-- -->/g, "");
    const shown = await page();
    for (const s of ['data-testid="print-add"', "15 980 ₸", "27 900 ₸", "11 920 ₸", "Семья не платит"]) expect(shown, s).toContain(s);
    const go = (over: Record<string, string> = {}) => went(printAddAction(form({ key: randomUUID(), book: b.id, seen: "15980", ...over })));
    expect(await go({ seen: "1" })).toBe(`→ /center/print/new?book=${b.id}&r=changed`);
    expect(await html(PAGES.order, { book: b.id, r: "changed" })).toContain("Сумма изменилась");
    expect(await go()).toBe("→ /center/balance?r=issued");
    expect(await go()).toBe("→ /center/balance?r=issued");
    const mine = (await money.invoices(A)).filter((i) => i.status === "issued");
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ total_kzt: 15_980, lines: [{ title: `Печать к книге № ${b.number}`, qty: 1 }] });
    expect(bill.mock.calls.map((c) => c[1])).toEqual(["invoice_ready"]); // письмо о счёте — одно
    expect(await page()).toContain('data-testid="print-add-wait"');
    login(B); // чужая книга: доплатить нельзя
    expect(await go()).toBe("→ /center/print?r=gone");
    login(A, "staff");
    expect(await go()).toBe("→ /center");
    login(A);
    await money.payInvoice(mine[0]!.id, null, byTeam);
    expect(await units()).toEqual([1, 0]);
    expect((await order(b.id, { copies: "1" })).to).toBe("→ /center/print?r=ordered");
    // доплата к книге одна: второй экземпляр — обычная покупка
    expect(await page()).toMatch(/data-testid="print-none"(?!.*print-add)/);
  });

  it("заявка → в печати → отправлена → вручена; единицы, письма и стирание адреса", async () => {
    login(A);
    await fill(A, "book", 1);
    const b = await book(A);
    expect(await html(PAGES.order, { book: b.id })).toContain('data-testid="print-none"');
    await fill(A, "print", 3);
    expect(await html(PAGES.order, { book: b.id })).toContain('data-testid="print-form"');
    expect((await order(b.id, { address: "" })).to).toContain("r=need_address");
    for (const copies of ["0", "21", "1.5", "x"]) expect((await order(b.id, { copies })).to).toContain("r=bad_copies");
    expect((await order(b.id, { copies: "4" })).to).toContain("r=empty");
    const { id, to } = await order(b.id);
    expect(to).toBe("→ /center/print?r=ordered");
    expect((await order(b.id, { id })).to).toBe("→ /center/print?r=ordered");
    expect(await units()).toEqual([1, 2]);
    expect(await html(PAGES.prints)).toContain('data-print="new"');

    team("operator");
    const desk_ = await html(PAGES.adminPrint);
    expect(desk_).toContain(WHERE.address);
    expect(desk_).not.toMatch(/Аврор|Тайная/); // книга — только номером
    expect(await status(id, "handed")).toContain("Статус уже изменили");
    expect(await status(id, "printing")).toContain("Заявка в печати");
    expect(await units()).toEqual([1, 0]);
    expect(await status(id, "cancelled")).toContain("Статус уже изменили");
    expect(await status(id, "sent")).toContain("Письмо руководителю отправлено");
    expect(await status(id, "handed")).toContain("Адрес удалён");
    expect(await html(PAGES.adminPrint)).not.toContain(WHERE.address);
    expect(mail.mock.calls.map((c) => c[1].kind)).toEqual(["print_sent"]);
    expect(JSON.stringify([mail.mock.calls, center.events])).not.toMatch(/Лим Тестовый|Выдуманная/);
    expect(await money.mismatches()).toBe(0);
  });

  it("отмена центром и отмена командой возвращают единицы", async () => {
    login(A);
    await fill(A, "book", 1);
    await fill(A, "print", 3);
    const b = await book(A);
    const first = await order(b.id);
    expect(await went(cancelPrintAction(form({ id: first.id })))).toBe("→ /center/print?r=cancelled");
    expect(await units()).toEqual([3, 0]);
    const second = await order(b.id);
    team();
    expect(await status(second.id, "cancelled")).toContain("Заявка отменена");
    expect(await units()).toEqual([3, 0]);
    expect(mail.mock.calls.map((c) => c[1].kind)).toEqual(["print_cancelled"]);
  });

  it("не готова, передана, чужая — печатать нельзя; сотруднику страница закрыта", async () => {
    login(A);
    for (const org of [A, B]) {
      await fill(org, "book", 2);
      await fill(org, "print", 3);
    }
    const [half, foreign, given] = [await book(A, false), await book(B), await book(A)];
    center.rows.get(given.id)!.custody = "family";
    for (const b of [half, foreign, given]) {
      expect((await order(b.id)).to).toBe("→ /center/print?r=gone");
      expect(await html(PAGES.order, { book: b.id })).toContain('data-testid="print-pick"');
    }
    expect(care.printMap.size).toBe(0);
    login(A, "staff");
    expect(await html(PAGES.prints)).toBe("404");
    expect((await order(half.id)).to).toBe("→ /center");
    login(B);
    const { id } = await order(foreign.id);
    login(A);
    expect(await went(cancelPrintAction(form({ id })))).toBe("→ /center/print?r=gone");
    expect(await units(B)).toEqual([1, 2]);
    expect(await status(id, "printing")).toContain("Нет прав");
  });
});

describe("статистика", () => {
  const csv = async (y = "") => {
    const r = await statsCsv(new Request(`https://example.test/api/center/stats${y}`));
    return { r, bytes: new Uint8Array(await r.arrayBuffer()) };
  };
  it("#1954: «Сводка» и «Статистика» считают одинаково — «Готово» это готовые главы, а не собранный файл", async () => {
    login(A, "staff");
    await fill(A, "book", 3);
    await book(A, false);
    for (let i = 0; i < 2; i++) await book(A);
    [...center.rows.values()].find((r) => r.org_id === A)!.handed_at = new Date().toISOString();
    const numbers = (page: string) => [...page.matchAll(/<dt[^>]*>(Записано|Готово|Передано)<\/dt><dd[^>]*>(\d+)/g)].map((m) => [m[1], Number(m[2])]);
    expect(numbers(await html(PAGES.home))).toEqual([["Записано", 3], ["Готово", 2], ["Передано", 1]]);
    expect(numbers(await html(PAGES.stats)).slice(0, 3)).toEqual([["Записано", 3], ["Готово", 2], ["Передано", 1]]);
  });

  it("числа на странице и в файле сходятся с базой; имён и названий рассказов нет", async () => {
    login(A);
    await fill(A, "book", 5);
    await fill(B, "book", 1);
    const ready = await book(A);
    await book(A, false);
    await book(B);
    center.rows.get(ready.id)!.handed_at = new Date().toISOString();
    const page = await html(PAGES.stats);
    const of = (k: string) => Number(new RegExp(`data-stat="${k}" data-n="(\\d+)"`).exec(page)?.[1]);
    const rows = [...center.rows.values()].filter((r) => r.org_id === A);
    expect([of("recorded"), of("ready"), of("handed"), of("gifts"), of("left")]).toEqual([rows.length, 1, 1, 0, 3]);
    expect(page).not.toMatch(/Аврор|Тайная/);
    const { r, bytes } = await csv();
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(r.headers.get("content-disposition")).toMatch(/^attachment; filename="memoroots-\d{4}\.csv"$/);
    const text = new TextDecoder().decode(bytes);
    expect(text.split("\r\n").find((l) => l.startsWith("За всё время"))).toBe(`За всё время;${rows.length};1;1;0;0`);
    expect(text).not.toMatch(/Аврор|Тайная/);
  });

  it("без входа файла нет, без флага — 404", async () => {
    expect((await csv()).r.status).toBe(401);
    vi.stubEnv("FLAGS_ON", "design_v3");
    expect((await csv()).r.status).toBe(404);
    for (const f of [PAGES.stats, PAGES.help, PAGES.prints, PAGES.order, PAGES.adminHelp]) expect(await html(f), f).toBe("404");
    // «Печать» в админке одна для семей и центров: без флага центров страница есть, но не вошедшего уводит на вход
    expect(await html(PAGES.adminPrint)).toBe("→ /admin");
  });
});
