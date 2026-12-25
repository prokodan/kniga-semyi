// Ц7 (docs/v3/CENTERS.md §8.2–§8.4, §14.3): деньги центра от «Купить книги» до списания. Страницы, действия и ручки настоящие, хранилище —
// память процесса, имена вымышлены. Чужой центр, сотрудник без права и суперадмин без свежего кода ничего не меняют.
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
const mail = vi.fn(async (_org: unknown, _kind: string, ..._: unknown[]) => 1);
vi.mock("@/lib/centers/money-mail", () => ({ mailManagers: (org: unknown, kind: string, ...a: unknown[]) => mail(org, kind, ...a) }));
const staff: { current: { row: Record<string, unknown>; fresh: boolean } | null } = { current: null };
vi.mock("@/lib/staff/server", async (real) => ({ ...(await real<object>()), currentStaff: async () => staff.current, staffOn: () => true, staffGrants: async () => [], staffHasSuperadmin: async () => true, pinFallbackOn: () => true }));

import { startBalanceAction } from "@/app/admin/centers/[id]/actions";
import { adjustAction, paidAction } from "@/app/admin/centers/invoices/actions";
import { ADMIN_COOKIE, makeSessionToken } from "@/app/admin/ai/_lib/pin";
import { GET as invoicePdf } from "@/app/api/center/invoices/[id]/pdf/route";
import { chargeJobs } from "@/lib/centers/jobs/charge";
import { balanceCheckJobs } from "@/lib/centers/jobs/balance-check";
import { createBookIn } from "@/lib/centers/create";
import { memoryCenterStore, type MemoryCenterStore } from "@/lib/db/centers";
import { memoryDeskStore, type MemoryDeskStore } from "@/lib/db/centers/desk";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { memoryMoneyStore, type MemoryMoneyStore } from "@/lib/db/centers/money";
import type { MemberRole } from "@/lib/types";
import { cancelInvoiceAction, freeBookAction, invoiceAction } from "./actions";
import { giftAction, revokeAction } from "../links/actions";

const ENV = { FLAGS_ON: "centers_v1,design_v3,i18n_v1,staff_v1", ADMIN_PIN: "admin-pin-1", CENTER_PIN: "", KIOSK_PIN: "", TOKEN_PEPPER: "balance-test-token-pepper-0123456789ab", AUTH_PEPPER: "balance-test-auth-pepper-0123456789abc", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "", CENTER_INVOICE_LEGAL: "" };
const g = globalThis as Record<string, unknown>;
let center: MemoryCenterStore;
let desk: MemoryDeskStore;
let money: MemoryMoneyStore;

beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  jar.clear();
  account.current = null;
  staff.current = null;
  for (const k of ["__centerMemory", "__deskMemory", "__centerBooksMemory", "__centerMoneyMemory"]) delete g[k];
  center = memoryCenterStore()!;
  desk = memoryDeskStore()!;
  money = memoryMoneyStore()!;
  for (const id of [A, B]) center.orgs.get(id)!.billing = "balance";
  mail.mockClear();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const PAGES = { balance: "app/center/balance/page.tsx", buy: "app/center/balance/buy/page.tsx", links: "app/center/links/page.tsx", admin: "app/admin/centers/invoices/page.tsx" };
beforeAll(async () => {
  await Promise.all(Object.values(PAGES).map((f) => import(/* @vite-ignore */ path.join(process.cwd(), f))));
}, 60_000);

function login(org: string, role: MemberRole = "manager") {
  const accountId = randomUUID();
  desk.memberRows.push({ org_id: org, account_id: accountId, role, title: null, added_by: null, created_at: new Date().toISOString(), removed_at: null });
  account.current = { accountId, fresh: true, service };
}
const superadmin = (fresh: boolean) => (staff.current = { fresh, row: { id: randomUUID(), account_id: randomUUID(), role: "superadmin", langs: [], active: true, revoked_at: null, disabled_at: null } });
const team = { kind: "support" as const, ref: null };
const fill = (org: string, n: number) => money.adjust(org, { id: randomUUID(), kind: "grant", unit: "book", n, reason: "тест" }, team);
const rest = async (org = A) => {
  const b = (await money.balance(org)).find((x) => x.unit === "book");
  return [b?.available ?? 0, b?.held ?? 0];
};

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
const buy = (q: Record<string, string>, over: Record<string, string> = {}) => went(invoiceAction(form({ key: randomUUID(), ...q, ...over })));
const elder = { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: null, birth_place: null } };

describe("«Купить книги» → счёт → «Оплачено»", () => {
  it("пустой баланс: объясняем первый шаг; цен на странице баланса нет, в форме — из прайса", async () => {
    login(A);
    const page = await html(PAGES.balance);
    expect(page).toContain('data-left="0"');
    expect(page).toContain('data-testid="balance-low"');
    expect(page).not.toMatch(/₸/);
    const shop = await html(PAGES.buy);
    expect(shop.replace(/\s/g, "")).toContain("11920₸");
    expect(shop.replace(/\s/g, "")).toContain("10430₸");
  });

  it("30 книг — цена от тридцати; второе нажатие — тот же счёт; PDF открывается, чужому центру — 404", async () => {
    login(A);
    const key = randomUUID();
    const seen = String(30 * 10_430);
    expect(await buy({ q_book: "30", key, seen })).toBe("→ /center/balance?r=issued");
    expect(await buy({ q_book: "30", key, seen })).toBe("→ /center/balance?r=issued");
    const invoices = await money.invoices(A);
    expect(invoices).toHaveLength(1);
    expect(mail.mock.calls.filter((c) => c[1] === "invoice_ready")).toHaveLength(1); // #1935: письмо «Счёт готов» — одно
    expect(invoices[0]).toMatchObject({ total_kzt: 312_900, status: "issued", demo: true });
    expect(await rest()).toEqual([0, 0]); // счёт сам ничего не добавляет
    const page = await html(PAGES.balance);
    expect(page).toContain('data-invoice="issued"');
    expect(page).toContain("не для оплаты");

    const pdf = (id: string) => invoicePdf(new Request("https://example.test"), { params: Promise.resolve({ id }) });
    const mine = await pdf(invoices[0]!.id);
    expect([mine.status, mine.headers.get("content-type"), mine.headers.get("cache-control")]).toEqual([200, "application/pdf", "no-store"]);
    expect((await pdf("нет")).status).toBe(404);
    login(B);
    expect((await pdf(invoices[0]!.id)).status).toBe(404);
    expect(await went(cancelInvoiceAction(form({ id: invoices[0]!.id })))).toBe("→ /center/balance?r=gone");
    login(A, "staff");
    expect((await pdf(invoices[0]!.id)).status).toBe(403);
    account.current = null;
    expect((await pdf(invoices[0]!.id)).status).toBe(401);
  }, 60_000);

  it("сумма на экране устарела, количество не подходит, прайс пуст — счёта нет, и видно почему", async () => {
    login(A);
    expect(await buy({ q_book: "1", seen: "1" })).toBe("→ /center/balance/buy?r=changed");
    expect(await buy({ q_book: "0" })).toBe("→ /center/balance/buy?r=bad_qty");
    expect(await buy({ q_book: "1.5" })).toBe("→ /center/balance/buy?r=bad_qty");
    expect(await buy({ q_book: "1", key: "не ключ" })).toBe("→ /center/balance/buy?r=err");
    money.priceRows = [];
    expect(await buy({ q_book: "1" })).toBe("→ /center/balance/buy?r=no_prices");
    expect(await html(PAGES.buy)).toContain('data-testid="buy-no-prices"');
    expect(await money.invoices(A)).toEqual([]);
  });

  it("сотрудник и человек без центра счёт не выпишут; бесплатному центру он не нужен", async () => {
    login(A, "staff");
    expect(await buy({ q_book: "1" })).toBe("→ /center");
    account.current = null;
    expect(await buy({ q_book: "1" })).toBe("→ /center");
    login(A);
    center.orgs.get(A)!.billing = "free";
    expect(await buy({ q_book: "1" })).toBe("→ /center/balance?r=free");
    expect(await html(PAGES.buy)).toBe("→ /center/balance");
    expect(await html(PAGES.balance)).toContain('data-testid="balance-free"');
    expect(await money.invoices(A)).toEqual([]);
  });

  it("«Оплачено»: только суперадмин со свежим кодом; второй раз ничего не добавляет; руководителю — письмо", async () => {
    login(A);
    await buy({ q_book: "2", q_set: "1" });
    const { id } = (await money.invoices(A))[0]!;
    const pay = () => went(paidAction(form({ id })));

    // запасной PIN — нет права; суперадмин со старым входом — просим код
    jar.set(ADMIN_COOKIE, makeSessionToken(ENV.ADMIN_PIN));
    expect(await pay()).toContain("Нет прав");
    superadmin(false);
    expect(await pay()).toContain("Подтвердите вход");
    expect(await rest()).toEqual([0, 0]);

    superadmin(true);
    mail.mockClear();
    expect(await html(PAGES.admin)).toContain('data-testid="invoice-pay"');
    expect(await pay()).toContain("Письмо руководителю отправлено");
    expect(await rest()).toEqual([3, 0]);
    expect((await money.balance(A)).map((b) => [b.unit, b.available]).sort()).toEqual([["audio", 1], ["book", 3], ["print", 1]]);
    expect(await pay()).toContain("Второй раз ничего не добавилось");
    expect(mail.mock.calls.map((c) => c[1])).toEqual(["invoice_paid"]); // второго письма нет
    expect(await rest()).toEqual([3, 0]);
    expect(await went(cancelInvoiceAction(form({ id })))).toBe("→ /center/balance?r=gone"); // оплаченный не отменить
    expect(await went(paidAction(form({ id: randomUUID() })))).toContain("Такого счёта нет");
  });

  it("исправление баланса: нужна причина; в минус не уводит", async () => {
    const change = (f: Record<string, string>) => went(adjustAction(form({ org: A, id: randomUUID(), unit: "book", kind: "correct", ...f })));
    superadmin(false);
    expect(await change({ n: "5", reason: "проверка" })).toContain("Подтвердите вход");
    superadmin(true);
    expect(await change({ n: "5" })).toContain("Напишите причину");
    expect(await change({ n: "5", reason: "проверка" })).toContain("прибавили 5 книг");
    expect(await change({ n: "−6", reason: "проверка" })).toContain("нет столько");
    expect(await change({ n: "-2", reason: "проверка" })).toContain("убавили 2 книги");
    expect(await change({ kind: "grant", n: "-1", reason: "проверка" })).toContain("только исправлением");
    expect(await rest()).toEqual([3, 0]);
  });
});

describe("АКНЦ переходит на баланс (А2)", () => {
  const press = (id = "aknc") => went(startBalanceAction(form({ id })));
  const card = () => html("app/admin/centers/[id]/page.tsx", {}, { id: "aknc" });

  it("кнопка — суперадмину со свежим кодом; второй раз книг не прибавит; чужому центру её нет", async () => {
    jar.set(ADMIN_COOKIE, makeSessionToken(ENV.ADMIN_PIN));
    expect(await card()).toContain('data-testid="admin-center-balance"');
    expect(await press()).toContain("Нет прав");
    superadmin(false);
    expect(await press()).toContain("Подтвердите вход");
    expect(center.orgs.get("aknc")!.billing).toBe("free");

    superadmin(true);
    expect(await press(A)).toContain("только для АКНЦ");
    expect(await press()).toContain("10 книг");
    expect(await rest("aknc")).toEqual([10, 0]);
    expect(await press()).toContain("уже на балансе");
    expect(await rest("aknc")).toEqual([10, 0]);
    expect(await card()).not.toContain('data-testid="admin-center-balance"');
  });
});

describe("подарок и списание в кабинете", () => {
  it("подарить → книга отложена, имя в базе шифртекстом; отозвать → вернулась; чужой центр не отзовёт", async () => {
    login(A);
    await fill(A, 1);
    const id = randomUUID();
    const give = () => went(giftAction(form({ id, name: "Пример Получатель", contact: "+7 700 000 00 00" })));
    expect(await went(giftAction(form({ id, name: "  " })))).toBe("→ /center/links?r=need_name");
    expect(await give()).toBe("→ /center/links?r=gift");
    expect(await give()).toBe("→ /center/links?r=gift"); // второе нажатие — та же ссылка
    expect(await rest()).toEqual([0, 1]);
    const [row] = await money.links(A);
    const gift = row!.id;
    expect(JSON.stringify(row)).not.toContain("Получатель");
    const page = await html(PAGES.links);
    expect(page).toContain("Пример Получатель");
    expect(page).toMatch(/https:\/\/[^<"]*\/gift\/[0-9a-f]{64}/);
    expect(page).toContain('data-testid="gift-empty"'); // книги кончились: вместо формы — первый шаг
    expect(await went(giftAction(form({ id: randomUUID(), name: "Ещё один" })))).toBe("→ /center/links?r=empty");

    login(B);
    expect(await html(PAGES.links)).not.toContain("Пример Получатель");
    expect(await went(revokeAction(form({ id: gift })))).toBe("→ /center/links?r=gone");
    login(A, "staff");
    expect(await went(revokeAction(form({ id: gift })))).toBe("→ /center");
    login(A);
    expect(await went(revokeAction(form({ id: gift })))).toBe("→ /center/links?r=revoked");
    expect(await rest()).toEqual([1, 0]);
    expect(await html(PAGES.links)).toContain('data-gift="revoked"');
  });

  it("#1923: «Назад» к форме подарка и другое имя — второй подарок, а не тихий успех; повтор того же нажатия — один", async () => {
    login(A);
    await fill(A, 3);
    const id = randomUUID();
    const give = (name: string, contact = "") => went(giftAction(form({ id, name, contact })));
    expect(await give("Пример Первый")).toBe("→ /center/links?r=gift");
    expect(await give("Пример Первый")).toBe("→ /center/links?r=gift");
    expect(await rest()).toEqual([2, 1]);
    expect(await give("Пример Второй")).toBe("→ /center/links?r=gift");
    expect(await rest()).toEqual([1, 2]);
    const page = await html(PAGES.links);
    for (const name of ["Пример Первый", "Пример Второй"]) expect(page).toContain(name);
    expect(await give("Пример Второй", "+7 700 000 00 00")).toBe("→ /center/links?r=gift"); // другой контакт — другой человек
    expect(await rest()).toEqual([0, 3]);
    expect(await give("Пример Третий")).toBe("→ /center/links?r=empty");
  });

  it("#1934: начатый подарок без первой главы отзывается с 91-го дня: кнопка появляется, книга возвращается", async () => {
    login(A);
    await fill(A, 1);
    await went(giftAction(form({ id: randomUUID(), name: "Пример Получатель" })));
    const [link] = await money.links(A);
    const made = await createBookIn(center, A, { family: elder, origin: "gift", pay: "gift", linkId: link!.id, actor: { kind: "tablet" } });
    if (made.repeated) throw new Error("повтор");
    const row = center.links.get(link!.id)!;
    expect(row.status).toBe("started");
    const has = async () => (await html(PAGES.links)).includes('data-testid="gift-revoke"');
    expect(await has()).toBe(false);
    row.started_at = new Date(Date.now() - 91 * 86_400_000).toISOString();
    expect(await has()).toBe(true);
    center.rows.get(made.book.id)!.first_chapter_at = new Date().toISOString();
    expect(await has()).toBe(false); // рассказали — книга семьи
    center.rows.get(made.book.id)!.first_chapter_at = null;
    expect(await went(revokeAction(form({ id: link!.id })))).toBe("→ /center/links?r=revoked");
    expect(await rest()).toEqual([1, 0]);
  });

  it("задание: первая глава — списание; осталось мало — одно письмо; на пустом балансе начатая книга дописывается", async () => {
    login(A);
    await fill(A, 1);
    const made = await createBookIn(center, A, { family: elder, origin: "kiosk", actor: { kind: "tablet" } });
    if (made.repeated) throw new Error("повтор");
    await expect(createBookIn(center, A, { family: elder, origin: "kiosk", actor: { kind: "tablet" } })).rejects.toMatchObject({ code: "balance_empty" });
    expect(await rest()).toEqual([0, 1]);

    const chapters = new Map<string, string>();
    vi.spyOn((money as unknown as { deps: { firstChapter: unknown } }).deps as { firstChapter: (f: string) => Promise<string | null> }, "firstChapter").mockImplementation(async (f) => chapters.get(f) ?? null);
    const job = chargeJobs()[0]!;
    expect(job.enabled!()).toBe(true);
    const run = async () => ((await job.run({} as never, {} as never)) as { note: Record<string, number> }).note;
    expect(await run()).toMatchObject({ spent: 0, low: 1, mails: 1 });
    chapters.set(made.family.id, new Date().toISOString());
    expect(await run()).toMatchObject({ spent: 1, low: 0, mails: 0 }); // предупредили один раз
    expect(await run()).toMatchObject({ spent: 0 });
    expect(await rest()).toEqual([0, 0]);
    expect(mail.mock.calls.map((c) => c[1])).toEqual(["balance_low"]);
    expect(await html(PAGES.balance)).toContain('data-testid="balance-history"');
    expect(((await balanceCheckJobs()[0]!.run({} as never, {} as never)) as { note: unknown }).note).toEqual({ mismatches: 0 });
  });

  it("книга без первой главы: руководитель освобождает её через срок, имени на странице нет", async () => {
    login(A);
    await fill(A, 1);
    const made = await createBookIn(center, A, { family: elder, origin: "kiosk", actor: { kind: "tablet" } });
    if (made.repeated) throw new Error("повтор");
    expect(await html(PAGES.balance)).not.toContain('data-testid="balance-waiting"');
    expect(await went(freeBookAction(form({ id: made.book.id })))).toBe("→ /center/balance?r=gone"); // ещё рано
    center.rows.get(made.book.id)!.created_at = new Date(Date.now() - 400 * 86_400_000).toISOString();
    const page = await html(PAGES.balance);
    expect(page).toContain('data-testid="balance-waiting"');
    expect(page).not.toContain("Рассказчик");
    login(B);
    expect(await went(freeBookAction(form({ id: made.book.id })))).toBe("→ /center/balance?r=gone");
    login(A);
    expect(await went(freeBookAction(form({ id: made.book.id })))).toBe("→ /center/balance?r=freed");
    expect(await rest()).toEqual([1, 0]);
  });
});

it("флаг выключен: ни страниц, ни действий, ни заданий", async () => {
  login(A);
  vi.stubEnv("FLAGS_ON", "none");
  for (const p of [PAGES.balance, PAGES.buy, PAGES.links, PAGES.admin]) expect(await html(p), p).toBe("404");
  expect(await buy({ q_book: "1" })).toBe("→ /center");
  expect(await went(paidAction(form({ id: randomUUID() })))).toBe("404");
  for (const j of [...chargeJobs(), ...balanceCheckJobs()]) expect(j.enabled!(), j.name).toBe(false);
});
