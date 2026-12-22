// И-контроль: случайные жизни аккаунтов — начать книгу откуда угодно, купить, вернуть, передать, позвать соавтора, выйти, забрать
// книгу в аккаунт. После каждого шага: (1) обещание на экране = цена книги, начатой этим человеком отсюда; (2) показанная цена = взятая;
// (3) у книги с владельцем скидка ровно тогда, когда у него оплачена ровно одна ДРУГАЯ книга (считает тест сам, без кода продукта).
import { beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (n: string) => (jar.has(n) ? { name: n, value: jar.get(n)! } : undefined), set: (n: string, v: string) => void jar.set(n, v) }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.9" }),
}));
const auth = vi.hoisted(() => ({ me: null as string | null, members: [] as { family: string; account: string; role: string }[] }));
vi.mock("@/lib/auth/server", async (orig) => {
  const of = (family: string) => auth.members.filter((m) => m.family === family);
  const service = {
    role: async (family: string, account: string) => of(family).find((m) => m.account === account)?.role ?? null,
    bookOwner: async (family: string) => of(family).find((m) => m.role === "owner")?.account ?? null,
    hasOwner: async (family: string) => of(family).some((m) => m.role === "owner"),
    myFamilies: async (account: string) => auth.members.filter((m) => m.account === account).map((m, i) => ({ family_id: m.family, name: "Книга", role: m.role, created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })).reverse(),
    emailHmacOf: async () => null,
    claimForSession: async (me: { accountId: string }, family: string) => (auth.members.push({ family, account: me.accountId, role: "owner" }), "claimed"),
  };
  return { ...(await orig<typeof import("@/lib/auth/server")>()), accountsOn: () => true, authService: () => ({ ok: true, service }), currentAccount: async () => (auth.me ? { accountId: auth.me, fresh: true, service } : null) };
});

import { POST as checkout } from "@/app/api/checkout/route";
import { POST as createFamily } from "@/app/api/families/route";
import { accountBooks } from "@/lib/account/books";
import { currentAccount } from "@/lib/auth/server";
import { newBookOffer } from "./second-book";
import { paidBooksCount, serverPayments } from "./server";

const FULL = 14_900;
const LESS = 11_920;
interface Book { familyId: string; token: string }
beforeEach(() => {
  jar.clear();
  jar.set("ks_dev", crypto.randomUUID());
  vi.stubEnv("FLAGS_ON", "payments_v2,accounts_v1,books_nav");
  auth.me = null;
  auth.members = [];
});
/** Повторяемая случайность: упало — номер жизни в названии проверки */
function dice(seed: number) {
  let s = seed;
  const next = () => ((s = (s * 1_103_515_245 + 12_345) % 2_147_483_648), s / 2_147_483_648);
  return { of: <T>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)]!, hit: (p: number) => next() < p };
}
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
  const res = await checkout(new Request("http://localhost/api/checkout", { method: "POST", headers: { "content-type": "application/json", "x-family-token": b.token }, body: JSON.stringify({ plan: "digital-2", ...body }) }));
  return { status: res.status, body: (await res.json()) as { amountKzt: number; preview?: { amountKzt: number } } };
}

it("случайные жизни: обещание = цена, скидка — только на вторую оплаченную книгу аккаунта", { timeout: 300_000 }, async () => {
  let [offers, less] = [0, 0];
  for (let seed = 1; seed <= Number(process.env.LIVES ?? 25); seed++) {
    auth.me = null;
    auth.members = [];
    const { of, hit } = dice(seed);
    const books: Book[] = [];
    const paid = new Set<string>();
    const ownerOf = (id: string) => auth.members.find((m) => m.family === id && m.role === "owner")?.account ?? null;
    const log: string[] = [];
    const at = () => `жизнь ${seed}: ${log.join(" → ")}`;
    const n = (b?: Book) => (b ? `№${books.indexOf(b)}` : "главная");
    for (let step = 0; step < 14; step++) {
      const what = books.length === 0 ? "start" : of(["start", "start", "start", "buy", "buy", "buy", "buy", "refund", "transfer", "coauthor", "claim", "who", "who"] as const);
      if (what === "who") {
        auth.me = of(["я", "сестра", "я", null]);
        log.push(`вошёл ${auth.me}`);
      } else if (what === "start") {
        const from = hit(0.65) && books.length ? of(books) : undefined;
        const offer = (await newBookOffer(from?.token))!.discount;
        if (auth.me) {
          const cab = await accountBooks((await currentAccount())!);
          if (cab?.books.length) expect(cab.newBook.discount, `кабинет, ${at()}`).toBe((await newBookOffer(null))!.discount);
        }
        const b = await newBook(from);
        books.push(b);
        log.push(`${n(b)} с ${n(from)} (${auth.me})`);
        const price = (await call(b, { preview: true })).body.preview!.amountKzt;
        expect([FULL, LESS]).toContain(price);
        expect(offer, `обещание, ${at()}`).toBe(price === LESS);
        offers++;
        if (offer) less++;
      } else if (what === "buy") {
        const b = of(books);
        if (paid.has(b.familyId)) continue;
        const p = await call(b, { preview: true });
        if (p.status !== 200) continue; // не его книга
        const got = await call(b, { idempotencyKey: crypto.randomUUID() });
        log.push(`купил ${n(b)} за ${got.body.amountKzt}`);
        expect(got.body.amountKzt, `показали и взяли, ${at()}`).toBe(p.body.preview!.amountKzt);
        paid.add(b.familyId);
      } else if (what === "refund") {
        const b = of(books);
        if (!paid.has(b.familyId)) continue;
        const pay = serverPayments();
        await pay.refund((await pay.store.ordersOf(b.familyId)).find((o) => o.status === "paid")!.id, "family_request");
        paid.delete(b.familyId);
        log.push(`вернул ${n(b)}`);
      } else {
        const b = of(books);
        const to = of(["я", "сестра"]);
        const owner = ownerOf(b.familyId);
        if (what === "claim" ? owner : !owner || owner === to) continue;
        if (what === "transfer") for (const m of auth.members) if (m.family === b.familyId && m.role === "owner") m.role = "editor";
        auth.members = auth.members.filter((m) => !(m.family === b.familyId && m.account === to));
        auth.members.push({ family: b.familyId, account: to, role: what === "coauthor" ? "editor" : "owner" });
        log.push(`${what} ${n(b)} → ${to}`);
      }
      // у каждой неоплаченной книги аккаунта цена — по правилу решения 22.12. Книги без владельца в расчёте сделали бы правило длиннее: их жизни пропускаем
      if (books.every((b) => ownerOf(b.familyId)))
        for (const b of books.filter((x) => !paid.has(x.familyId))) {
          const others = books.filter((x) => x !== b && paid.has(x.familyId) && ownerOf(x.familyId) === ownerOf(b.familyId)).length;
          expect((await paidBooksCount(b.familyId)) === 1, `${n(b)}, ${at()}`).toBe(others === 1);
        }
    }
  }
  expect(offers).toBeGreaterThan(50);
  expect(less).toBeGreaterThan(5); // скидку и правда видели, а не только «нет — нет»
});
