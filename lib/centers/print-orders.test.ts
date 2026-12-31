// П6 (#2167, docs/v3/PRINT.md §7): заявка центра и общая очередь — страницы, действия и сверка настоящие, хранилища — память процесса, файл для
// типографии подставной. Имена, адреса и типография вымышлены.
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
vi.mock("@/lib/centers/money-mail", () => ({ mailManagers: async () => 1 }));
type Letter = [org: { id: string }, p: { kind: string; url: string; vars?: Record<string, string> }, mail?: (...a: unknown[]) => Promise<unknown>];
const letters = vi.hoisted(() => vi.fn(async (..._a: unknown[]): Promise<number> => 1));
vi.mock("@/lib/centers/mail-account", async (real) => ({ ...(await real<object>()), mailManagers: letters, mailTo: async () => 1 }));
const staff: { current: { row: Record<string, unknown>; fresh: boolean } | null } = { current: null };
vi.mock("@/lib/staff/server", async (real) => ({ ...(await real<object>()), currentStaff: async () => staff.current, staffOn: () => true, staffGrants: async () => [], staffHasSuperadmin: async () => true, pinFallbackOn: () => true }));
/** Файл для типографии: null — ещё собирается, число — готов, столько в нём страниц. */
const file = vi.hoisted(() => ({ pages: null as number | null, asked: [] as string[] }));
vi.mock("@/lib/print/file", () => ({
  printFiles: () => ({
    request: async (familyId: string) => {
      file.asked.push(familyId);
      const pages = file.pages === null ? null : { total: file.pages, bw: file.pages, color: 0, photo: 0, blank: 0 };
      return { id: `f-${familyId}`, kind: "standard", status: pages ? "ready" : "queued", pages, spineMm: null, photosSmall: 0, confirmedAt: null, stale: false };
    },
  }),
}));

import { ADMIN_COOKIE, makeSessionToken } from "@/app/admin/ai/_lib/pin";
import { printStatusAction } from "@/app/admin/centers/print/actions";
import { cancelPrintAction, orderPrintAction } from "@/app/center/print/actions";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { memoryCenterStore, type MemoryCenterStore } from "@/lib/db/centers";
import { memoryCareStore, type MemoryCareStore } from "@/lib/db/centers/care";
import { memoryDeskStore, type MemoryDeskStore } from "@/lib/db/centers/desk";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { memoryMoneyStore, type MemoryMoneyStore } from "@/lib/db/centers/money";
import { partnerRow, printMemory, resetPrintMemory } from "@/lib/db/print/memory";
import { printOrders } from "@/lib/db/print/orders";
import { priceStore } from "@/lib/db/print/price";
import type { PrintMove } from "@/lib/print/flow";
import { createTariffs } from "@/lib/print/price/tariffs";
import { LIFE_BLOCKS, type MemberRole, type Story } from "@/lib/types";
import { createBookIn } from "./create";
import { mailCenterSent } from "./print-mail";
import { syncCenterPrints } from "./print-orders";

const OFF = "centers_v1,design_v3,i18n_v1,staff_v1";
const ON = `${OFF},print_partners_v1`;
const ENV = { FLAGS_ON: ON, ADMIN_PIN: "admin-pin-1", CENTER_PIN: "", KIOSK_PIN: "", TOKEN_PEPPER: "desk-test-token-pepper-0123456789abcd", AUTH_PEPPER: "desk-test-auth-pepper-0123456789abcde", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "", TELEGRAM_BOT_TOKEN: "", TELEGRAM_CHAT_ID: "" };
const PAGES = { center: "app/center/print/page.tsx", admin: "app/admin/centers/print/page.tsx" };
const WHERE = { name: "Лим Тестовый", phone: "+7 700 000 00 00", address: "Выдуманная улица, 1" };
let center: MemoryCenterStore;
let desk: MemoryDeskStore;
let money: MemoryMoneyStore;
let care: MemoryCareStore;

beforeAll(async () => {
  await Promise.all(Object.values(PAGES).map((f) => import(/* @vite-ignore */ path.join(process.cwd(), f))));
}, 60_000);
beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  jar.clear();
  account.current = null;
  staff.current = null;
  file.pages = null;
  file.asked = [];
  letters.mockReset().mockResolvedValue(1);
  for (const k of ["__centerMemory", "__deskMemory", "__centerBooksMemory", "__centerMoneyMemory", "__centerCareMemory"]) delete (globalThis as Record<string, unknown>)[k];
  resetPrintMemory();
  center = memoryCenterStore()!;
  desk = memoryDeskStore()!;
  money = memoryMoneyStore()!;
  care = memoryCareStore()!;
  for (const id of [A, B]) center.orgs.get(id)!.billing = "balance";
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(async () => {
  expect(await money.mismatches()).toBe(0);
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const byTeam = { kind: "support" as const, ref: null };
function login(org: string, role: MemberRole = "manager") {
  const accountId = randomUUID();
  desk.memberRows.push({ org_id: org, account_id: accountId, role, title: null, added_by: null, created_at: new Date().toISOString(), removed_at: null });
  account.current = { accountId, fresh: true, service };
}
function team() {
  jar.set(ADMIN_COOKIE, makeSessionToken(ENV.ADMIN_PIN));
  staff.current = { fresh: true, row: { id: randomUUID(), account_id: randomUUID(), role: "superadmin", langs: [], active: true, revoked_at: null, disabled_at: null } };
}
const units = async (org = A) => {
  const b = (await money.balance(org)).find((x) => x.unit === "print");
  return [b?.available ?? 0, b?.held ?? 0];
};
/** Готовая книга центра и печатные на балансе */
async function book(org: string) {
  await money.adjust(org, { id: randomUUID(), kind: "grant", unit: "book", n: 1, reason: "тест" }, byTeam);
  await money.adjust(org, { id: randomUUID(), kind: "grant", unit: "print", n: 3, reason: "тест" }, byTeam);
  const made = await createBookIn(center, org, { family: { name: "Семья Авроровых", gift_date: null, contact: null, photo: null, storyteller: { name: "Аврора Первая", name_ko: null, birth_year: 1940, birth_place: null } }, origin: "kiosk", actor: { kind: "tablet" } });
  if (made.repeated) throw new Error("повтор");
  const families = getFamilyStore() as MemoryFamilyStore;
  const teller = [...families.storytellers.values()].find((s) => s.family_id === made.family.id)!;
  for (const block of LIFE_BLOCKS) {
    const id = randomUUID();
    families.stories.set(id, { id, family_id: made.family.id, storyteller_id: teller.id, status: "ready", block, question_id: null, title: "Тайная глава", created_at: new Date().toISOString() } as unknown as Story);
  }
  return made.book;
}
const form = (fields: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
};
const went = (run: Promise<void>) => run.then(() => "никуда", (e: Error) => decodeURIComponent(e.message.replace(/\+/g, " ")));
async function html(page: keyof typeof PAGES): Promise<string> {
  const { default: Page } = (await import(/* @vite-ignore */ path.join(process.cwd(), PAGES[page]))) as { default: (p: unknown) => ReactElement };
  const errors: string[] = [];
  const stream = await renderToReadableStream(createElement(Page as never, { params: Promise.resolve({}), searchParams: Promise.resolve({}) }), { onError: (e: unknown) => void errors.push(e instanceof Error ? e.message : "ошибка") }).catch((e: Error) => e.message);
  if (typeof stream === "string") return errors[0] ?? stream;
  await stream.allReady;
  return errors[0] ?? (await new Response(stream).text()).replace(/<!-- -->/g, "");
}
/** Заявка руководителя центра с настоящей формы */
async function request(org = A) {
  login(org);
  const b = await book(org);
  const id = randomUUID();
  expect(await went(orderPrintAction(form({ id, book: b.id, copies: "2", ...WHERE })))).toBe("→ /center/print?r=ordered");
  return { id, book: b };
}
const all = () => printMemory().print_orders;
let n = 0;
const go = async (move: PrintMove, o: { tracking?: string; reason?: string } = {}) => {
  const r = await printOrders()!.move({ id: all()[0]!.id, move, side: "us", key: `t${++n}`, ...o });
  if (!r.ok) throw new Error(r.code);
};
async function partner() {
  const row = partnerRow();
  printMemory().print_partners.push(row);
  printMemory().print_partner_countries.push({ partner_id: row.id, country: "KZ", kind: "standard", priority: 100, active: true, created_at: row.created_at });
  const t = createTariffs(priceStore()!);
  const p = await t.propose({ partnerId: row.id, country: "KZ", kind: "standard", side: "partner", author: "Партнёр", terms: { currency: "KZT", vatIncluded: true, vatBp: 0, leadDays: 5, minPages: 1, maxPages: 300, body: { shape: "steps", steps: [{ upTo: 300, price: 11_111 }], runDiscounts: [], packaging: 700, delivery: [{ zone: "main", price: 2_222 }] } } });
  if (!p.ok) throw new Error(p.code);
  await t.answer({ id: p.tariff.id, partnerId: row.id, side: "us", author: "Мы", answer: "accept", validFrom: new Date() });
  return row;
}

describe("заявка центра в общей очереди", () => {
  it("появляется сразу и один раз; без партнёра ждёт у нас; файл попадает в заказ, когда собран", async () => {
    const { id, book: b } = await request();
    expect(all()).toHaveLength(1);
    expect(all()[0]).toMatchObject({ source: "center", org_print_id: id, org_ref: A, family_id: b.family_id, country: "KZ", kind: "standard", copies: 2, status: "paid", file_id: null, partner_id: null });
    file.pages = 120;
    for (let i = 0; i < 3; i++) await syncCenterPrints();
    expect(all()).toHaveLength(1);
    expect(all()[0]).toMatchObject({ status: "paid", pages: 120, over_package: false });
    expect(all()[0]!.file_id).not.toBeNull();
    const asked = file.asked.length;
    await syncCenterPrints();
    expect(file.asked).toHaveLength(asked); // файл уже есть — второй раз не собираем
    expect(await units()).toEqual([1, 2]);
  });

  it("партнёр известен — заказ уходит ему сам, но только с файлом: без страниц цены нет", async () => {
    const p = await partner();
    await request();
    expect(all()[0]).toMatchObject({ status: "paid", partner_id: null });
    file.pages = 120;
    await syncCenterPrints();
    expect(all()[0]).toMatchObject({ status: "new", partner_id: p.id });
    expect(Number(all()[0]!.partner_sum)).toBe(2 * (11_111 + 700) + 2_222);
  });

  it("книга длиннее пакета: отметка у нас, центр не доплачивает и видит только это", async () => {
    await partner();
    file.pages = 200;
    await request();
    expect(all()[0]).toMatchObject({ over_package: true, pages: 200 });
    expect(await units()).toEqual([1, 2]);
    const seen = await html("center");
    expect(seen).toContain('data-testid="print-long"');
    expect(seen).toContain("Доплачивать не нужно");
    // ни партнёра, ни его цены, ни страницы заказа
    expect(seen).not.toMatch(/ипография|11.?111|25.?844|200 стр|admin\/print/);
    team();
    const ours = await html("admin");
    expect(ours).toContain("Дороже пакета: в книге 200 стр.");
    expect(ours).toContain(`/admin/print/orders/${all()[0]!.id}`);
    expect(ours).not.toMatch(/Аврор|Тайная/);
  });

  it("ровно на границе пакета отметки нет", async () => {
    file.pages = 160;
    await request();
    expect(all()[0]).toMatchObject({ over_package: false, pages: 160 });
    expect(await html("center")).not.toContain("print-long");
  });
});

describe("одна книга — одно место, где её ведут", () => {
  it("старая страница шаг не делает, а ведёт в заказ; заявка идёт за заказом, единицы потрачены один раз", async () => {
    const { id } = await request();
    team();
    const step = (to: string) => went(printStatusAction(form({ id, to })));
    expect(await step("printing")).toContain("ведут в общей очереди");
    expect(await units()).toEqual([1, 2]);
    const page = await html("admin");
    for (const s of ['data-testid="print-led"', "Открыть заказ №", WHERE.address, "Отменить"]) expect(page, s).toContain(s);
    expect(page).not.toContain("Отдать в печать");

    for (const m of ["take", "file_ok", "start_print"] as const) await go(m);
    expect([care.printMap.get(id)!.status, await units()]).toEqual(["printing", [1, 0]]);
    expect(await step("cancelled")).toContain("Статус уже изменили");
    await go("ready");
    await go("send", { tracking: "KZ1" });
    await go("deliver");
    expect(care.printMap.get(id)).toMatchObject({ status: "handed", delivery_enc: "" });
    await syncCenterPrints();
    expect([all().length, all()[0]!.status, await units()]).toEqual([1, "delivered", [1, 0]]);
    expect(await html("center")).toContain('data-print="handed"');
  });

  it("отменил центр или мы — заказ закрыт, единицы вернулись один раз", async () => {
    const a = await request();
    expect(await went(cancelPrintAction(form({ id: a.id })))).toBe("→ /center/print?r=cancelled");
    expect([all()[0]!.status, await units()]).toEqual(["cancelled", [3, 0]]);
    expect(await went(cancelPrintAction(form({ id: a.id })))).toBe("→ /center/print?r=late");
    team();
    const b = await request();
    expect(await went(printStatusAction(form({ id: b.id, to: "cancelled" })))).toContain("Заявка отменена");
    await syncCenterPrints();
    expect(all().map((o) => o.status)).toEqual(["cancelled", "cancelled"]);
    expect(await units()).toEqual([6, 0]);
  });

  it("чужой центр заявку не отменит и отметку не увидит", async () => {
    file.pages = 200;
    const { id } = await request(A);
    login(B);
    expect(await went(cancelPrintAction(form({ id })))).toBe("→ /center/print?r=gone");
    expect(await html("center")).not.toContain("print-long");
    expect([all()[0]!.status, await units(A)]).toEqual(["paid", [1, 2]]);
  });
});

describe("флаг включили и выключили", () => {
  it("выключен: заказов печати нет, старая страница ведёт заявку сама", async () => {
    vi.stubEnv("FLAGS_ON", OFF);
    const { id } = await request();
    await syncCenterPrints();
    expect([all(), file.asked]).toEqual([[], []]);
    team();
    const page = await html("admin");
    expect(page).toContain("Отдать в печать");
    expect(page).not.toMatch(/print-led|\/admin\/print/);
    expect(await went(printStatusAction(form({ id, to: "printing" })))).toContain("Заявка в печати");
    expect(await units()).toEqual([1, 0]);
  });

  it("включили посреди дороги: прежние заявки видны в общей очереди там же, где стояли, без потерь и дублей", async () => {
    vi.stubEnv("FLAGS_ON", OFF);
    const ids = [await request(), await request(), await request(), await request()].map((r) => r.id);
    team();
    const step = (id: string, to: string) => went(printStatusAction(form({ id, to })));
    await step(ids[1]!, "printing");
    for (const to of ["printing", "sent"]) await step(ids[2]!, to);
    await step(ids[3]!, "cancelled");
    const before = await units();

    vi.stubEnv("FLAGS_ON", ON);
    for (let i = 0; i < 2; i++) await syncCenterPrints();
    const at = (id: string) => all().filter((o) => o.org_print_id === id).map((o) => o.status);
    expect(ids.map(at)).toEqual([["paid"], ["printing"], ["sent"], []]); // отменённую заявку в работу не возвращаем
    expect(await units()).toEqual(before);
    expect(care.printMap.get(ids[2]!)!.status).toBe("sent");
  });

  it("на время выключили и отметили по-старому — после включения заказ догоняет заявку", async () => {
    const { id } = await request();
    vi.stubEnv("FLAGS_ON", OFF);
    team();
    for (const to of ["printing", "sent", "handed"]) expect(await went(printStatusAction(form({ id, to })))).toContain("ok=");
    vi.stubEnv("FLAGS_ON", ON);
    await syncCenterPrints();
    expect([all()[0]!.status, await units()]).toEqual(["delivered", [1, 0]]);

    const second = await request();
    vi.stubEnv("FLAGS_ON", OFF);
    expect(await went(printStatusAction(form({ id: second.id, to: "cancelled" })))).toContain("ok=");
    vi.stubEnv("FLAGS_ON", ON);
    await syncCenterPrints();
    expect(all().map((o) => o.status)).toEqual(["delivered", "cancelled"]);
  });
});

describe("письмо «книга в пути» из общей очереди", () => {
  const ORIGIN = "https://example.test";
  const mail = () => mailCenterSent({ order: all()[0]!.id, origin: ORIGIN });

  it("руководителям этого центра, с номером книги; ни партнёра, ни номера заказа в письме нет", async () => {
    const { book: b } = await request();
    for (const m of ["take", "file_ok", "start_print", "ready"] as const) await go(m);
    await go("send", { tracking: "KZ1" });
    expect(await mail()).toEqual({ sent: 1 });
    const [org, p] = letters.mock.calls[0] as unknown as Letter;
    expect(org.id).toBe(A);
    expect(p).toMatchObject({ kind: "print_sent", vars: { n: String(b.number) } });
    expect(p.url).toBe(`${ORIGIN}/center/print`);
    expect(Object.keys(p).sort()).toEqual(["center", "kind", "url", "vars"]);
  });

  it("отправили на прежней странице — письмо ушло оттуда, второго нет", async () => {
    vi.stubEnv("FLAGS_ON", OFF);
    const { id } = await request();
    team();
    for (const to of ["printing", "sent"]) await went(printStatusAction(form({ id, to })));
    expect(letters).toHaveBeenCalledTimes(1);
    vi.stubEnv("FLAGS_ON", ON);
    await syncCenterPrints();
    expect(await mail()).toEqual({ skipped: "old_queue" });
    expect(letters).toHaveBeenCalledTimes(1);
  });

  it("почта не ответила — задание повторит; писать некому — не повторяет; чужой заказ не трогаем", async () => {
    await request();
    letters.mockImplementationOnce(async (...a) => {
      await (a as unknown as Letter)[2]!("m@example.test", {}, "ru").catch(() => undefined);
      return 0;
    });
    const down = async () => Promise.reject(new Error("нет связи"));
    await expect(mailCenterSent({ order: all()[0]!.id, origin: ORIGIN }, down)).rejects.toThrow("mail_failed");
    letters.mockResolvedValueOnce(0);
    expect(await mail()).toEqual({ skipped: "no_people" });
    const { order } = await printOrders()!.create({ source: "family", orderId: randomUUID(), familyId: randomUUID(), country: "KZ", kind: "standard", copies: 1 });
    expect(await mailCenterSent({ order: order.id, origin: ORIGIN })).toEqual({ skipped: "order" });
  });
});
