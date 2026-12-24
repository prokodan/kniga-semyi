// Р2а (флаг books_nav): данные «Мои книги» — роли, прогресс, оплаченные книги аккаунта, плательщик новой книги и честная скидка.
// Цены: без флага — прежние (сторож ниже); с флагом скидка — на вторую оплаченную книгу аккаунта (И2, решение Данила 22.12, #1705,
// #1687, #1684), таблица «было → стало» — lib/payments/second-book.test.ts. Сервер без базы (память процесса), тот же путь, что у
// людей: POST /api/families (payer) и расчёт цены заказа.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.8" }),
}));
const remote = vi.hoisted(() => ({ books: [] as unknown[], paid: 0, asked: [] as string[][] }));
vi.mock("@/lib/regions/peer-server", async (orig) => ({
  ...(await orig<typeof import("@/lib/regions/peer-server")>()),
  otherRegionBooks: async () => remote.books,
  remotePaidBooks: async (_region: string, ids: string[]) => (remote.asked.push(ids), remote.paid),
}));
// Вход подменный: владельцы книг — по списку; кто вошёл, решает signIn (null — без входа, как было до И2)
const auth = vi.hoisted(() => ({ me: null as string | null, owners: new Map<string, string>() }));
vi.mock("@/lib/auth/server", async (orig) => {
  const service = {
    role: async (family: string, account: string) => (auth.owners.get(family) === account ? "owner" : null),
    bookOwner: async (family: string) => auth.owners.get(family) ?? null,
    hasOwner: async (family: string) => auth.owners.has(family),
    myFamilies: async (account: string) =>
      [...auth.owners].filter(([, a]) => a === account).map(([family_id], i) => ({ family_id, name: "Книга", role: "owner", created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })).reverse(),
    emailHmacOf: async () => null,
    claimForSession: async (me: { accountId: string }, family: string) => (auth.owners.set(family, me.accountId), "claimed"),
  };
  return {
    ...(await orig<typeof import("@/lib/auth/server")>()),
    accountsOn: () => auth.me !== null,
    authService: () => ({ ok: true, service }),
    currentAccount: async () => (auth.me ? { accountId: auth.me, fresh: true, service } : null),
  };
});

import { POST as createFamily } from "@/app/api/families/route";
import { currentAccount } from "@/lib/auth/server";
import type { MyFamily } from "@/lib/auth/store";
import type { FamilyRole } from "@/lib/authz";
import { getFamilyStore } from "@/lib/db/access";
import { memoryPaymentsStore } from "@/lib/db/payments";
import type { LifeBlock } from "@/lib/types";
import { payerBooksOf, serverPayments } from "@/lib/payments/server";
import { accountBookList, accountBookProgress, accountBooks, newBookPayer, type AccountViewer } from "./books";

const OFF = "payments_v2,book_editions";
const ON = `${OFF},books_nav`;
beforeEach(() => {
  vi.stubEnv("FLAGS_ON", ON);
  remote.books = [];
  remote.paid = 0;
  remote.asked = [];
  auth.me = null;
  auth.owners.clear();
});

interface Book {
  familyId: string;
  storytellerId: string;
  token: string;
}
async function newBook(storyteller = "Рассказчик", from?: string): Promise<Book> {
  const form = new FormData();
  form.set("name", `Книга: ${storyteller}`);
  form.set("storytellerName", storyteller);
  if (from) form.set("payer", from);
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  expect(res.status).toBe(201);
  return (await res.json()) as Book;
}
const priceOf = async (b: Book) =>
  (await serverPayments().preview({ familyId: b.familyId, items: [{ sku: "book.digital.standard" }], payerBooks: await payerBooksOf(b.familyId) })).amountKzt;
async function buy(b: Book, sku = "book.digital.standard"): Promise<number> {
  const p = serverPayments();
  const r = await p.createOrder({ familyId: b.familyId, items: [{ sku }], idempotencyKey: `t-${crypto.randomUUID()}`, payerBooks: await payerBooksOf(b.familyId) });
  const start = await p.createPayment(r.order, { returnUrl: "http://x/", failUrl: "http://x/", resultUrl: "http://x/" });
  await p.handleWebhook(r.order.provider, start.confirmation!.rawBody, start.confirmation!.signature);
  return r.order.amount_kzt;
}
const tell = (b: Book, block: LifeBlock, question_id: string | null = null) =>
  getFamilyStore().createStory(b.familyId, { storyteller_id: b.storytellerId, audio_path: "a.webm", question_id, block, duration_sec: 5, session_id: null, parent_story_id: null });

/** Аккаунт с книгами: порядок в кабинете — новые сверху, поэтому список пишем от старых к новым */
function viewer(books: [Book, FamilyRole][], mail: string | null = null): AccountViewer {
  const rows: MyFamily[] = books.map(([b, role], i) => ({ family_id: b.familyId, name: `Книга ${i + 1}`, role, created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })).reverse();
  return { accountId: crypto.randomUUID(), service: { myFamilies: async () => rows, emailHmacOf: async () => mail } };
}

describe("список книг по ролям", () => {
  it("владелец, соавтор, читатель: новые сверху, рассказчик и роль — у каждой своей книги; покупки — только владельцу", async () => {
    const [a, b, c] = [await newBook("Анна"), await newBook("Борис"), await newBook("Вера")];
    await buy(a);
    await buy(b);
    const r = (await accountBooks(viewer([[a, "owner"], [b, "editor"], [c, "viewer"]])))!;
    expect(r.books.map((x) => [x.familyId, x.storyteller?.name, x.role, x.canPay, x.paid])).toEqual([
      [c.familyId, "Вера", "viewer", false, null],
      [b.familyId, "Борис", "editor", false, null],
      [a.familyId, "Анна", "owner", true, true],
    ]);
    expect(r.paidBooks).toBe(1); // чужая оплаченная книга — не покупка этого аккаунта
    expect(r.newBook.payerFamilyId).toBe(a.familyId);
    expect(r.books.every((x) => x.token)).toBe(true);
  });

  it("чужой книги в списке нет; книг нет — пусто и обычный /start без скидки", async () => {
    const mine = await newBook("Анна");
    await buy(await newBook("Чужая"));
    expect((await accountBooks(viewer([[mine, "owner"]])))!.books.map((x) => x.familyId)).toEqual([mine.familyId]);
    expect(await accountBooks(viewer([]))).toEqual({ books: [], elsewhere: [], paidBooks: 0, newBook: { href: "/start", payerFamilyId: null, discount: false } });
  });

  it("неизвестная роль покупок не открывает (закрыто по умолчанию)", async () => {
    const b = await newBook();
    expect((await accountBooks(viewer([[b, "stranger" as FamilyRole]])))!.books[0]).toMatchObject({ canPay: false, paid: null });
  });

  it("одна книга не прочиталась — список цел: у неё название и роль, без рассказчика и прогресса", async () => {
    const good = await newBook("Анна");
    const gone: Book = { familyId: crypto.randomUUID(), storytellerId: "", token: "" };
    const r = (await accountBooks(viewer([[good, "owner"], [gone, "editor"]])))!;
    expect(r.books[0]).toMatchObject({ familyId: gone.familyId, name: "Книга 2", role: "editor", storyteller: null, progress: null });
    expect(r.books[1]!.storyteller?.name).toBe("Анна");
  });

  it("лист переключения: те же книги и ссылки, без прогресса и покупок", async () => {
    const [a, b] = [await newBook("Анна"), await newBook("Борис")];
    const me = viewer([[a, "owner"], [b, "viewer"]]);
    const full = (await accountBooks(me))!.books;
    const brief = (await accountBookList(me))!;
    expect(brief).toEqual(full.map(({ familyId, name, role, token, storyteller }) => ({ familyId, name, role, token, storyteller })));
  });

  it("флаг выключен — null, и ничего не читаем", async () => {
    vi.stubEnv("FLAGS_ON", OFF);
    const read = vi.fn(async () => []);
    const me: AccountViewer = { accountId: "a", service: { myFamilies: read, emailHmacOf: async () => null } };
    expect([await accountBooks(me), await accountBookList(me)]).toEqual([null, null]);
    expect(read).not.toHaveBeenCalled();
  });
});

describe("прогресс — тот же счёт, что на странице книги", () => {
  it("до покупки — бесплатная глава; версия «Короткая» — «Глава 2 из 5»; книга без версии — «N из 8»", async () => {
    const b = await newBook();
    const me = viewer([[b, "owner"]]);
    const progress = async () => (await accountBooks(me))!.books[0]!.progress;
    expect(await progress()).toEqual({ kind: "free", started: false });
    await tell(b, "roots");
    expect(await progress()).toEqual({ kind: "free", started: true });
    await buy(b, "book.short");
    expect(await progress()).toEqual({ kind: "chapters", number: 2, total: 5, done: false });

    const old = await newBook();
    await tell(old, "roots");
    await tell(old, "childhood");
    await buy(old);
    expect((await accountBooks(viewer([[old, "owner"]])))!.books[0]!.progress).toEqual({ kind: "blocks", started: 2, total: 8 });
  });

  it("все главы рассказаны — done; чужой рассказчик, уточнения и ответы родным не считаются", () => {
    const s = (block: LifeBlock, o: object = {}) => ({ id: crypto.randomUUID(), storyteller_id: "st", question_id: null, block, status: "ready", parent_story_id: null, created_at: "", ...o }) as never;
    const all = (["roots", "childhood", "youth", "work", "love", "hardship", "traditions", "legacy"] as LifeBlock[]).map((b) => s(b));
    const short = [{ sku: "book.short", paidKzt: 12_900, book: null }];
    expect(accountBookProgress(all, "st", short, true)).toEqual({ kind: "chapters", number: 5, total: 5, done: true });
    const noise = [s("roots"), s("work", { storyteller_id: "other" }), s("love", { parent_story_id: "x" }), s("youth", { status: "skipped" })];
    expect(accountBookProgress(noise, "st", [], false)).toEqual({ kind: "blocks", started: 1, total: 8 });
  });
});

describe("книги в других регионах", () => {
  it("показываем все, а в «оплачено» — только свои действующие", async () => {
    const a = await newBook();
    await buy(a);
    const id = () => crypto.randomUUID();
    const [own, moving, foreign] = [id(), id(), id()];
    remote.books = [
      { id: own, name: "1", status: "active", role: "owner", region: "kz1", origin: null },
      { id: moving, name: "2", status: "moving", role: "owner", region: "kz1", origin: null },
      { id: foreign, name: "3", status: "active", role: "editor", region: "kz1", origin: null },
    ];
    remote.paid = 1;
    const r = (await accountBooks(viewer([[a, "owner"]], "hmac")))!;
    expect(r.elsewhere).toHaveLength(3);
    expect(remote.asked).toEqual([[own]]);
    expect(r.paidBooks).toBe(2);
  });
});

describe("цены второй и третьей книги", () => {
  /** Как у «Создать ещё книгу» в кабинете сейчас: самая новая своя книга */
  const cabinetHref = (books: Book[]) => `/start?from=${books.at(-1)!.token}`;

  async function story(flags: string) {
    vi.stubEnv("FLAGS_ON", flags);
    auth.owners.clear();
    const mine: Book[] = [];
    const paid: number[] = [];
    // три книги подряд со страницы ПЕРВОЙ, затем четвёртая из кабинета (плательщик — самая новая)
    for (let n = 0; n < 3; n++) {
      const b = await newBook("Рассказчик", mine[0]?.token);
      paid.push(await buy(b));
      mine.push(b);
    }
    const fourth = await newBook("Рассказчик", cabinetHref(mine).split("from=")[1]);
    return [...paid, await priceOf(fourth)];
  }

  // «Было» — [14 900, 11 920, 14 900, 11 920] и с флагом, и без (Р2а). Решение Данила 22.12 (И2) меняет только последнее число
  // и только с флагом у аккаунта: четвёртая книга, начатая из кабинета, скидку больше не получает.
  it("с аккаунтом: без флага — как было (#1687), с флагом −20 % только на вторую", async () => {
    auth.me = "me";
    expect(await story(OFF)).toEqual([14_900, 11_920, 14_900, 11_920]);
    expect(await story(ON)).toEqual([14_900, 11_920, 14_900, 14_900]);
  });

  it("без аккаунта флаг цен не меняет", async () => {
    const off = await story(OFF);
    expect(off).toEqual([14_900, 11_920, 14_900, 11_920]);
    expect(await story(ON)).toEqual(off);
  });

  it("плательщик новой книги — тот же, что в кабинете сейчас: самая новая своя, а не чужая и не самая старая", async () => {
    const [a, b, c] = [await newBook(), await newBook(), await newBook()];
    const r = (await accountBooks(viewer([[a, "owner"], [b, "owner"], [c, "editor"]])))!;
    const row = r.books.find((x) => x.familyId === b.familyId)!;
    expect(r.newBook).toMatchObject({ payerFamilyId: b.familyId, href: `/start?from=${row.token}` });
    expect(newBookPayer([{ canPay: false }])).toBeNull();
  });

  it("скидку обещаем ровно тогда, когда она будет: обещание сходится с ценой только что созданной книги", async () => {
    auth.me = "me";
    const first = await newBook();
    const check = async () => {
      const { newBook: start } = (await accountBooks((await currentAccount())!))!;
      const probe = await newBook("Проба", start.href.split("from=")[1]);
      expect(start.discount).toBe((await priceOf(probe)) === 11_920);
      auth.owners.delete(probe.familyId);
      return start.discount;
    };
    expect(await check()).toBe(false); // первая не оплачена
    await buy(first);
    expect(await check()).toBe(true); // оплачена одна
    const second = await newBook("Рассказчик", first.token);
    expect(await check()).toBe(true); // вторая начата, но не оплачена: оплаченная по-прежнему одна (было — false)
    await buy(second);
    expect(await check()).toBe(false); // оплачены две — третья по полной цене (было — true, #1687)
  });

  it("покупки не прочитались — скидку не обещаем; без payments_v2 — тоже", async () => {
    auth.me = "me";
    await buy(await newBook());
    const discount = async () => (await accountBooks((await currentAccount())!))!.newBook.discount;
    expect(await discount()).toBe(true);
    const broken = vi.spyOn(memoryPaymentsStore(), "payerFamilies").mockRejectedValue(new Error("нет базы"));
    expect(await discount()).toBe(false);
    broken.mockRestore();
    vi.stubEnv("FLAGS_ON", "books_nav");
    expect(await discount()).toBe(false);
  });
});
