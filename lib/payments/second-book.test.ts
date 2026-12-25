// И2 (флаг books_nav; решение Данила 22.12 по #1705, #1687, #1684): «−20 % — только на вторую оплаченную книгу аккаунта, откуда бы её ни
// начали; третья и дальше — полная цена». Таблица «было → стало» и главное правило: обещание на экране = цена на оплате.
// Путь — как у людей: POST /api/families (payer — ссылка, по которой начали) и POST /api/checkout. Вход подменный, денег нет.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
  }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.9" }),
}));
type Role = "owner" | "editor" | "viewer";
const auth = vi.hoisted(() => ({ me: null as string | null, members: [] as { family: string; account: string; role: string }[], broken: false }));
vi.mock("@/lib/auth/server", async (orig) => {
  const of = (family: string) => auth.members.filter((m) => m.family === family);
  const service = {
    role: async (family: string, account: string) => of(family).find((m) => m.account === account)?.role ?? null,
    bookOwner: async (family: string) => {
      if (auth.broken) throw new Error("нет базы");
      return of(family).find((m) => m.role === "owner")?.account ?? null;
    },
    hasOwner: async (family: string) => of(family).some((m) => m.role === "owner"),
    myFamilies: async (account: string) =>
      auth.members.filter((m) => m.account === account).map((m, i) => ({ family_id: m.family, name: "Книга", role: m.role, created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })).reverse(),
    emailHmacOf: async () => null,
    claimForSession: async (me: { accountId: string }, family: string) => (auth.members.push({ family, account: me.accountId, role: "owner" }), "claimed"),
  };
  return {
    ...(await orig<typeof import("@/lib/auth/server")>()),
    accountsOn: () => true,
    authService: () => ({ ok: true, service }),
    currentAccount: async () => (auth.me ? { accountId: auth.me, fresh: true, service } : null),
  };
});

import { POST as checkout } from "@/app/api/checkout/route";
import { POST as createFamily } from "@/app/api/families/route";
import { accountBooks } from "@/lib/account/books";
import { currentAccount } from "@/lib/auth/server";
import { centerStore, memoryCenterStore } from "@/lib/db/centers";
import { requireMoneyStore } from "@/lib/db/centers/money";
import { newBookOffer } from "./second-book";
import { paidBooksCount, refundPlanOf, serverPayments } from "./server";

const OFF = "payments_v2,accounts_v1";
const ON = `${OFF},books_nav`;
const FULL = 14_900;
const LESS = 11_920;
beforeEach(() => {
  jar.clear();
  jar.set("ks_dev", crypto.randomUUID());
  vi.stubEnv("FLAGS_ON", ON);
  auth.me = null;
  auth.members = [];
  auth.broken = false;
});

interface Book {
  familyId: string;
  token: string;
}
const signIn = (account: string | null) => void (auth.me = account);
const join = (b: Book, account: string, role: Role) => void auth.members.push({ family: b.familyId, account, role });
/** Передача книги (finishTransfer): прежний владелец — соавтор, получатель — владелец */
function transfer(b: Book, to: string) {
  for (const m of auth.members) if (m.family === b.familyId && m.role === "owner") m.role = "editor";
  auth.members = auth.members.filter((m) => !(m.family === b.familyId && m.account === to));
  join(b, to, "owner");
}
/** Новая книга; from — ссылка, с которой её начали (/start?from=…), нет — с главной */
async function newBook(from?: Book): Promise<Book> {
  const form = new FormData();
  form.set("name", "Книга семьи");
  form.set("storytellerName", "Рассказчик");
  if (from) form.set("payer", from.token);
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  expect(res.status).toBe(201);
  return (await res.json()) as Book;
}
async function call(b: Book, body: Record<string, unknown>) {
  const res = await checkout(
    new Request("http://localhost/api/checkout", { method: "POST", headers: { "content-type": "application/json", "x-family-token": b.token }, body: JSON.stringify({ plan: "digital-2", ...body }) }),
  );
  return { status: res.status, body: (await res.json()) as { orderId: string; amountKzt: number; preview?: { amountKzt: number } } };
}
/** Цена до оплаты: ручка, и заодно экраны тарифов и оплаты (они считают по paidBooksCount) */
async function shown(b: Book): Promise<number> {
  const kzt = (await call(b, { preview: true })).body.preview!.amountKzt;
  expect((await paidBooksCount(b.familyId)) === 1).toBe(kzt === LESS);
  return kzt;
}
async function buy(b: Book): Promise<number> {
  const before = await shown(b);
  const r = await call(b, { idempotencyKey: crypto.randomUUID() });
  expect(r.body.amountKzt).toBe(before); // показали столько же, сколько взяли
  return r.body.amountKzt;
}
async function refund(b: Book) {
  const p = serverPayments();
  const order = (await p.store.ordersOf(b.familyId)).find((o) => o.status === "paid")!;
  await p.refund(order.id, "family_request");
}
/** Начать книгу и сверить: обещали скидку ровно тогда, когда она есть в цене. Флаг выключен — обещание не проверяем */
async function start(from?: Book): Promise<Book> {
  const offer = await newBookOffer(from?.token);
  const b = await newBook(from);
  if (offer) expect(offer.discount).toBe((await shown(b)) === LESS);
  return b;
}
/** П2 (#1055): сколько вернули за книгу и сколько вычли бы сейчас */
async function refundOf(b: Book) {
  const p = serverPayments();
  const order = (await p.store.ordersOf(b.familyId)).find((o) => o.status === "paid")!;
  const plan = await refundPlanOf(order.id);
  return { plan, back: (await p.refund(order.id, "family_request")).refunded_kzt };
}
const backTotal = async (b: Book) => (await serverPayments().store.ordersOf(b.familyId)).reduce((s, o) => s + o.refunded_kzt, 0);
const cabinet = async () => (await accountBooks((await currentAccount())!))!;

describe("вторая книга аккаунта — где бы её ни начали; третья и дальше — полная цена", () => {
  /** Три книги аккаунта подряд; откуда начали вторую и третью. Книга ещё без оплаты в счёт не идёт */
  async function three(flags: string, second: "home" | "book", third: "home" | "first" | "second") {
    vi.stubEnv("FLAGS_ON", flags);
    auth.members = [];
    signIn("me");
    const a = await start();
    const paid = [await buy(a)];
    const b = await start(second === "book" ? a : undefined);
    paid.push(await buy(b));
    const c = await start(third === "home" ? undefined : third === "first" ? a : b);
    paid.push(await buy(c));
    paid.push(await shown(await start(c)));
    return paid;
  }

  it.each([
    // вторая с главной (#1705): было без скидки
    ["home", "home", [FULL, FULL, FULL, LESS]],
    ["home", "second", [FULL, FULL, LESS, LESS]],
    ["book", "home", [FULL, LESS, FULL, LESS]],
    ["book", "first", [FULL, LESS, FULL, LESS]],
    // третья со страницы второй — так ведёт и «Мои книги» (#1687): было со скидкой ещё раз
    ["book", "second", [FULL, LESS, LESS, LESS]],
  ] as const)("вторая: %s, третья: %s", async (second, third, was) => {
    expect(await three(OFF, second, third)).toEqual(was); // выключен — цены прежние
    expect(await three(ON, second, third)).toEqual([FULL, LESS, FULL, FULL]);
  });

  it("одна оплачена, другая начата и нет: следующая из «Моих книг» — со скидкой (было полная), и кабинет её обещает", async () => {
    const run = async (flags: string) => {
      vi.stubEnv("FLAGS_ON", flags);
      auth.members = [];
      signIn("me");
      const a = await start();
      await buy(a);
      const b = await start(a); // начата, не оплачена; она же самая новая — от неё начинает кабинет
      if (flags === ON) expect((await cabinet()).newBook).toMatchObject({ payerFamilyId: b.familyId, discount: true });
      const c = await start(b);
      const price = await buy(c);
      if (flags === ON) {
        expect(await shown(b)).toBe(FULL); // вторую оплаченную уже купили — начатая раньше стала третьей
        expect((await cabinet()).newBook.discount).toBe(false);
      }
      return price;
    };
    expect(await run(OFF)).toBe(FULL);
    expect(await run(ON)).toBe(LESS);
  });

  it("обещание сходится с ценой на каждом шаге: до оплаты первой, после первой, после второй", async () => {
    signIn("me");
    const offers: boolean[] = [];
    const look = async (from?: Book) => {
      const o = (await newBookOffer(from?.token))!.discount;
      expect((await cabinet()).newBook.discount).toBe(o); // кабинет, страница книги, древо и /start — один счёт
      expect((await newBookOffer(null))!.discount).toBe(o); // и с главной — то же
      offers.push(o);
    };
    const a = await start();
    await look(a);
    await buy(a);
    await look(a);
    const b = await start(a);
    await buy(b);
    await look(a); // #1684: две оплачены — третью со скидкой не обещаем ни с первой…
    await look(b); // …ни со второй
    expect(offers).toEqual([false, true, false, false]);
  });
});

describe("возврат, передача, соавтор", () => {
  it("первую вернули до покупки второй — скидки нет; вернули после — у второй цена прежняя, следующая снова вторая оплаченная", async () => {
    signIn("me");
    const a = await start();
    await buy(a);
    const b = await start(a);
    expect(await shown(b)).toBe(LESS);
    await refund(a);
    expect(await shown(b)).toBe(FULL);
    await start(b); // и обещания нет: оплаченных книг не осталось

    const c = await start();
    await buy(c);
    expect(await buy(b)).toBe(LESS);
    await refund(c);
    expect(await shown(await start(b))).toBe(LESS); // оплачена одна — следующая вторая (как и сейчас со страницы оставшейся)
  });

  it("переданная книга — книга получателя: у отдавшего в счёт не идёт, у получателя идёт", async () => {
    signIn("giver");
    const a = await start();
    await buy(a);
    transfer(a, "taker");
    expect(await shown(await start(a))).toBe(FULL); // отдал единственную — оплаченных своих нет

    signIn("taker");
    const own = await start();
    expect(await buy(own)).toBe(LESS); // у получателя одна оплаченная — переданная
    expect(await shown(await start(own))).toBe(FULL);
  });

  it("начатую и неоплаченную передали — цену считаем по новому владельцу, а не по прежней связи", async () => {
    signIn("giver");
    const a = await start();
    await buy(a);
    const b = await start(a);
    expect(await shown(b)).toBe(LESS);
    transfer(b, "taker");
    signIn("taker");
    expect(await shown(b)).toBe(FULL);
  });

  it("книга соавтора — не его покупка: ни скидки за чужую, ни потери своей", async () => {
    signIn("owner");
    const theirs = await start();
    await buy(theirs);
    join(theirs, "me", "editor");
    signIn("me");
    const a = await start(theirs); // начал со страницы чужой книги
    expect(await buy(a)).toBe(FULL);
    // теперь оплачена одна своя: со страницы чужой книги обещаем и даём то же, что с главной
    expect((await newBookOffer(theirs.token))!.discount).toBe(true);
    expect(await buy(await start(theirs))).toBe(LESS);
    // а владельцу чужие покупки не мешают
    signIn("owner");
    expect(await shown(await start(theirs))).toBe(LESS);
  });
});

describe("книги без аккаунта — как сейчас", () => {
  it.each([OFF, ON])("по ссылкам, без входа (%s): со страницы первой — вторая дешевле, третья нет; со страницы второй — дешевле ещё раз", async (flags) => {
    vi.stubEnv("FLAGS_ON", flags);
    const a = await start();
    expect(await buy(a)).toBe(FULL);
    const b = await start(a);
    expect(await buy(b)).toBe(LESS);
    expect(await shown(await start(a))).toBe(FULL);
    expect(await shown(await start(b))).toBe(LESS);
    expect(await shown(await start())).toBe(FULL);
  });

  it("первую купили по ссылке без входа, вторую начали с неё уже с аккаунтом — вторая со скидкой, как сейчас; третья — полная", async () => {
    const a = await start();
    await buy(a);
    signIn("me");
    const b = await start(a);
    expect(await buy(b)).toBe(LESS);
    for (const from of [a, b, undefined]) expect(await shown(await start(from))).toBe(FULL);
  });

  it("владелец вышел из аккаунта и начал третью по своей личной ссылке — скидки снова нет: счёт по нему же", async () => {
    signIn("me");
    const a = await start();
    await buy(a);
    await buy(await start(a));
    const mine = (await cabinet()).books.map((b) => ({ familyId: b.familyId, token: b.token! })); // личные ссылки участника
    signIn(null);
    for (const from of mine) expect(await shown(await start(from))).toBe(FULL);
  });

  it("рассказчик по ссылке книги с владельцем: ни связи, ни обещания, ни скидки", async () => {
    signIn("me");
    const a = await start();
    await buy(a);
    signIn(null);
    expect((await newBookOffer(a.token))!.discount).toBe(false);
    expect(await shown(await start(a))).toBe(FULL);
  });
});

describe("сбои и выключенный флаг", () => {
  it("владельца не прочитали — цена без скидки и обещания нет", async () => {
    signIn("me");
    const a = await start();
    await buy(a);
    const b = await start(a);
    auth.broken = true;
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(await shown(b)).toBe(FULL);
  });

  it("флаг выключен — экран решает по-старому (null); без payments_v2 скидок нет — и обещания нет", async () => {
    vi.stubEnv("FLAGS_ON", OFF);
    expect(await newBookOffer(null)).toBeNull();
    vi.stubEnv("FLAGS_ON", "accounts_v1,books_nav");
    expect(await newBookOffer(null)).toEqual({ discount: false });
    // #1755: без payments_v2 цену считает старый расчёт без скидок — не обещаем и при выключенном books_nav (древо, /start, страница книги)
    vi.stubEnv("FLAGS_ON", "accounts_v1");
    expect(await newBookOffer(null)).toEqual({ discount: false });
    expect(await newBookOffer("любая-ссылка")).toEqual({ discount: false });
  });
});

describe("П2 (#1055, флаг refund_second_book): первую возвращаем за вычетом скидки второй", () => {
  it.each([
    ["по аккаунту, вторая с главной", `${ON},refund_second_book`, "me", false],
    ["по ссылке первой книги, без входа", `${OFF},refund_second_book`, null, true],
  ] as const)("%s: А — 11 920, потом Б — и удержанное возвращается", async (_name, flags, who, linked) => {
    vi.stubEnv("FLAGS_ON", flags);
    signIn(who);
    const a = await newBook();
    expect(await buy(a)).toBe(FULL);
    const b = await newBook(linked ? a : undefined);
    expect(await buy(b)).toBe(LESS);
    expect(await refundOf(a)).toMatchObject({ plan: { returnKzt: LESS, withheldKzt: FULL - LESS }, back: LESS });
    expect((await refundOf(b)).back).toBe(LESS);
    expect(await backTotal(a)).toBe(FULL);
  });

  it("чужая книга рядом не в счёт; флаг выключен — плана нет и первая возвращается полностью", async () => {
    vi.stubEnv("FLAGS_ON", `${ON},refund_second_book`);
    signIn("me");
    const a = await newBook();
    await buy(a);
    signIn("other");
    const b = await newBook();
    await buy(b);
    expect((await refundOf(a)).back).toBe(FULL);
    vi.stubEnv("FLAGS_ON", ON);
    signIn("third");
    const c = await newBook();
    await buy(c);
    expect(await buy(await newBook())).toBe(LESS);
    expect(await refundOf(c)).toEqual({ plan: null, back: FULL });
  });
});

// Ц1 (centers_v1, docs/v3/CENTERS.md §10.1): книги, записанные в центре, — не книги руководителя
describe("руководитель центра: книги центра не делают его книгу «второй»", () => {
  it("записал в центре четыре книги; своя первая — полная цена, своя вторая — −20 %, и начатая по ссылке книги центра — тоже первая", async () => {
    vi.stubEnv("FLAGS_ON", `${ON},centers_v1`);
    signIn("manager");
    const store = centerStore()!;
    const center: Book[] = [];
    for (let i = 0; i < 4; i++) {
      const made = await store.createBook("aknc", {
        family: { name: "Книга центра", gift_date: null, contact: null, photo: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: null, birth_place: null } },
        origin: "kiosk",
        actor: { kind: "manager", ref: null },
        linkOpen: i === 0,
      });
      if (made.repeated) throw new Error("повтор");
      center.push({ familyId: made.book.family_id!, token: made.family.access_token });
    }
    const first = await start(center[1]); // под замком: ссылка ничего не связывает
    expect(await buy(first)).toBe(FULL);
    expect(await buy(await start(first))).toBe(LESS);
  });
});

// Ц9 (centers_v1, docs/v3/CENTERS.md §8.5): книга, оплаченная центром, — для семьи первая оплаченная, но только после списания с баланса.
// Каждая проверка сверяет обещание, цену на экране и сумму заказа: их считает одно правило (lib/centers/second-book.ts)
describe("Ц9: книга, подаренная центром, — первая оплаченная", () => {
  const job = { kind: "manager" as const, ref: null };
  const card = { name: "Подарок", gift_date: null, contact: null, photo: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: null, birth_place: null } };
  async function center(billing: "balance" | "free") {
    const id = `c${crypto.randomUUID().replaceAll("-", "").slice(0, 13)}`;
    memoryCenterStore()!.addOrg({ id, name: "Центр", billing });
    if (billing === "balance") await requireMoneyStore().adjust(id, { id: crypto.randomUUID(), kind: "grant", unit: "book", n: 5, reason: "тест" }, job);
    return id;
  }
  /** Подарок открыт и начат: книга у человека, на балансе центра — «отложено» */
  async function gift(orgId: string, account: string, origin: "gift" | "kiosk" = "gift"): Promise<Book & { spend(): void }> {
    const made = await centerStore()!.createBook(orgId, { family: card, origin, ownerId: account, actor: job });
    if (made.repeated) throw new Error("повтор");
    const b = { familyId: made.book.family_id!, token: made.family.access_token };
    join(b, account, "owner");
    const row = memoryCenterStore()!.rows.get(made.book.id)!;
    return { ...b, spend: () => void Object.assign(row, { paid: row.paid === "held" ? "spent" : row.paid, first_chapter_at: new Date().toISOString() }) };
  }
  beforeEach(() => {
    vi.stubEnv("FLAGS_ON", `${ON},centers_v1`);
    signIn("me");
  });

  it("подарок без первой главы скидки не даёт; глава готова — следующая −20 %, третья — полная цена", async () => {
    const g = await gift(await center("balance"), "me");
    expect(await shown(await start())).toBe(FULL);
    g.spend();
    const next = await start(g);
    expect(await buy(next)).toBe(LESS);
    expect(await buy(await start())).toBe(FULL);
  });

  it("две подаренные → полная цена; одна списана, другая только открыта → −20 %", async () => {
    const org = await center("balance");
    const [one, two] = [await gift(org, "me"), await gift(org, "me")];
    one.spend();
    expect(await shown(await start())).toBe(LESS);
    two.spend();
    expect(await buy(await start())).toBe(FULL);
  });

  it("центр без баланса: переданная книга считается сразу, подарок — после первой главы", async () => {
    const org = await center("free");
    const g = await gift(org, "me");
    expect(await shown(await start())).toBe(FULL);
    g.spend();
    expect(await shown(await start())).toBe(LESS);
    signIn("other");
    await gift(org, "other", "kiosk");
    expect(await buy(await start())).toBe(LESS);
  });

  it("подарок ушёл другому человеку — скидка у него, а не у прежнего владельца", async () => {
    const g = await gift(await center("balance"), "me");
    g.spend();
    transfer(g, "other");
    expect(await shown(await start())).toBe(FULL);
    signIn("other");
    expect(await buy(await start())).toBe(LESS);
  });

  // Ц-контроль: стык с П2 — «сколько книг осталось» для возврата считает то же правило, что и цену
  it.each([
    ["только открыт: в счёт не идёт — возврат за вычетом скидки второй", false, LESS],
    ["с готовой главой: первая книга и есть подарок — возврат полный", true, FULL],
  ] as const)("возврат первой книги, когда рядом подарок центра, %s", async (_name, chapter, back) => {
    vi.stubEnv("FLAGS_ON", `${ON},centers_v1,refund_second_book,price_recheck`);
    const g = await gift(await center("balance"), "me");
    const [a, b] = [await start(), await start()];
    expect([await buy(a), await buy(b)]).toEqual([FULL, LESS]); // подарок ещё не в счёт
    if (chapter) g.spend();
    expect((await refundOf(a)).back).toBe(back);
    expect((await refundOf(b)).back).toBe(LESS);
    expect(await backTotal(a)).toBe(FULL);
  });

  it("сама подаренная книга от этого дешевле не становится, а семья без центра платит как раньше", async () => {
    const g = await gift(await center("balance"), "me");
    g.spend();
    expect(await paidBooksCount(g.familyId)).toBe(1); // одна книга — она сама
    signIn("stranger");
    const a = await start();
    expect(await buy(a)).toBe(FULL);
    expect(await buy(await start(a))).toBe(LESS);
  });
});
