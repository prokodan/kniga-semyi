// Ц7 (docs/v3/CENTERS.md §8.4, §14.3): ссылки центра глазами получателя. Страница → «Начать книгу» → POST /api/families → оплата. Подарок —
// одна книга и сразу её хозяину; община — обычная книга, скидка только у неё. Не действует ссылка — обычную книгу молча не создаём.
import { randomUUID } from "node:crypto";
import { createElement, type ReactElement } from "react";
import { renderToReadableStream } from "react-dom/server.edge";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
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
  usePathname: () => "/",
  useRouter: () => ({ push() {}, refresh() {}, replace() {} }),
  useSearchParams: () => new URLSearchParams(),
}));
const account: { current: { accountId: string; fresh: boolean; service: unknown } | null } = { current: null };
const service = { role: async () => null, hasOwner: async () => false, bookOwner: async () => null, claimForSession: async () => "already", booksOf: async () => [], displayName: async () => null };
vi.mock("@/lib/auth/server", async (real) => ({ ...(await real<object>()), currentAccount: async () => account.current }));

import CommunityPage from "@/app/community/[token]/page";
import GiftPage, { generateMetadata } from "@/app/gift/[token]/page";
import { POST as checkout } from "@/app/api/checkout/route";
import { POST as families } from "@/app/api/families/route";
import StartPage from "@/app/(family)/start/page";
import { LINK_COOKIE } from "@/lib/centers/cookies";
import { AKNC } from "@/lib/centers/ids";
import { giveBook, linkViews, openCommunityLink } from "@/lib/centers/links";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { memoryCenterStore, type MemoryCenterStore } from "@/lib/db/centers";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { memoryMoneyStore, type MemoryMoneyStore } from "@/lib/db/centers/money";
import { hasRight } from "@/lib/payments/server";
import { openedAction, startAction } from "./actions";

const ENV = { FLAGS_ON: "centers_v1,design_v3,i18n_v1,accounts_v1,payments_v2,country_gate_v1,family_region,start_v2", ADMIN_PIN: "", CENTER_PIN: "", KIOSK_PIN: "", TOKEN_PEPPER: "links-test-token-pepper-0123456789abcd", AUTH_PEPPER: "links-test-auth-pepper-0123456789abcde", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "" };
const g = globalThis as Record<string, unknown>;
const boss = { kind: "manager" as const, ref: null };
const NAME = "Пример Получатель";
let center: MemoryCenterStore;
let money: MemoryMoneyStore;

beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  jar.clear();
  account.current = null;
  for (const k of ["__centerMemory", "__deskMemory", "__centerBooksMemory", "__centerMoneyMemory"]) delete g[k];
  center = memoryCenterStore()!;
  money = memoryMoneyStore()!;
  for (const id of [A, B]) center.orgs.get(id)!.billing = "balance";
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const books = () => (getFamilyStore() as unknown as MemoryFamilyStore).families.size;
const enter = () => (account.current = { accountId: randomUUID(), fresh: true, service });
const rest = async (org = A) => {
  const b = (await money.balance(org)).find((x) => x.unit === "book");
  return [b?.available ?? 0, b?.held ?? 0];
};
async function gift(org = A): Promise<{ id: string; token: string }> {
  await money.adjust(org, { id: randomUUID(), kind: "grant", unit: "book", n: 1, reason: "тест" }, { kind: "support", ref: null });
  const before = new Set((await linkViews(org)).map((l) => l.id)); // номер подарка — не ключ формы, а ключ вместе с именем (#1923)
  expect(await giveBook(org, { id: randomUUID(), name: NAME, contact: "", by: null }, boss)).toBe("gift");
  const { id, path } = (await linkViews(org)).find((l) => !before.has(l.id))!;
  return { id, token: path!.split("/")[2]! };
}
async function community(org = A): Promise<{ id: string; token: string }> {
  const id = randomUUID();
  expect(await openCommunityLink(org, { id, by: null }, boss)).toBe("community");
  return { id, token: (await linkViews(org)).find((l) => l.id === id)!.path!.split("/")[2]! };
}
const status = async (id: string, org = A) => (await money.links(org)).find((l) => l.id === id)!.status;

type Page = (p: never) => Promise<ReactElement> | ReactElement;
async function html(page: Page, token: string | null, search: Record<string, string> = {}): Promise<string> {
  const errors: string[] = [];
  try {
    const stream = await renderToReadableStream(createElement(page as never, { params: Promise.resolve(token === null ? {} : { token }), searchParams: Promise.resolve(search) }), { onError: (e: unknown) => void errors.push(e instanceof Error ? e.message : "ошибка") });
    await stream.allReady;
    return errors[0] ?? (await new Response(stream).text());
  } catch (e) {
    return errors[0] ?? (e instanceof Error ? e.message : "ошибка");
  }
}
const fd = (f: Record<string, string>) => {
  const form = new FormData();
  for (const [k, v] of Object.entries(f)) form.set(k, v);
  return form;
};
const press = (kind: string, token: string) => startAction(fd({ kind, token })).then(() => "никуда", (e: Error) => e.message);
async function create(f: Record<string, string>) {
  const res = await families(new Request("http://localhost/api/families", { method: "POST", body: fd({ name: "Книга", storytellerName: "Рассказчик", region: "KZ", ...f }) }));
  return { status: res.status, body: (await res.json()) as { error?: string; familyId?: string; token?: string } };
}

describe("подарок", () => {
  it("на странице видно, кто дарит и что платить не нужно; открытие страницы ничего не меняет, живой браузер — только «открыта»", async () => {
    const { id, token } = await gift();
    const page = await html(GiftPage, token);
    expect(page).toContain('data-testid="link-gift"');
    expect(page).toContain(NAME);
    expect(page).toContain("Вам платить не нужно");
    expect(page).toContain(center.orgs.get(A)!.name);
    expect(await status(id)).toBe("created");
    await openedAction("gift", token);
    await openedAction("gift", token);
    expect(await status(id)).toBe("opened");
    expect([await rest(), books()]).toEqual([[0, 1], books()]);
    // превью в мессенджере не выдаёт ни центра, ни имени
    const meta = JSON.stringify(await generateMetadata());
    expect(meta).not.toContain(NAME);
    expect(meta).toContain('"index":false');
  });

  it("битая, чужая, отозванная ссылка и ссылка другого вида — один и тот же экран", async () => {
    const { id, token } = await gift();
    const common = await community();
    const gone = await html(GiftPage, "0".repeat(64));
    expect(gone).toContain('data-testid="link-gone"');
    expect(await html(GiftPage, "<script>")).toBe(gone);
    expect(await html(GiftPage, common.token)).toBe(gone);
    expect(await money.revokeGift(A, id, boss)).toBe("ok");
    expect(await html(GiftPage, token)).toBe(gone);
    expect(await press("gift", token)).toBe("→ /gift/-");
    await openedAction("gift", token);
    expect(await status(id)).toBe("revoked");
  });

  it("начать: сначала вход, секрет — только в cookie; книга сразу у семьи, право от центра, ссылка второй раз не годится", async () => {
    const { id, token } = await gift();
    expect(await press("gift", token)).toBe("→ /login?next=%2Fstart%3Fgift%3D1");
    expect(jar.get(LINK_COOKIE)).toBe(`gift.${token}`);
    const before = books();
    expect(await create({ link: "gift" })).toMatchObject({ status: 401, body: { error: "unauthorized" } });
    expect(books()).toBe(before);

    enter();
    expect(await press("gift", token)).toBe("→ /start?gift=1");
    expect(await html(StartPage as Page, null, { gift: "1" })).toContain('name="gift" value="1"'); // шаг «Где живёт рассказчик» ссылку не теряет
    const form = await html(StartPage as Page, null, { gift: "1", country: "KZ" });
    expect(form).toContain('data-testid="link-note"');
    expect(form).not.toContain(token);
    const made = await create({ link: "gift" });
    expect(made.status).toBe(201);
    expect(await hasRight(made.body.familyId!, "book", async () => false)).toBe(true);
    const row = [...center.rows.values()].find((r) => r.family_id === made.body.familyId)!;
    expect(row).toMatchObject({ org_id: A, origin: "gift", custody: "family" });
    expect(await status(id)).toBe("started");
    expect(await rest()).toEqual([0, 1]); // списание — после первой главы
    expect(jar.has(LINK_COOKIE)).toBe(false);
    expect(await html(GiftPage, token)).toContain('data-testid="link-used"');

    // cookie вернули руками — второй книги не будет
    jar.set(LINK_COOKIE, `gift.${token}`);
    expect(await create({ link: "gift" })).toMatchObject({ status: 409, body: { error: "link_gone" } });
    expect(books()).toBe(before + 1);
  });

  it("ссылку отозвали, пока заполняли форму, или cookie нет — 409, обычная платная книга не создаётся", async () => {
    const { id, token } = await gift();
    enter();
    await press("gift", token);
    await money.revokeGift(A, id, boss);
    const before = books();
    expect(await create({ link: "gift" })).toMatchObject({ status: 409, body: { error: "link_gone" } });
    jar.clear();
    expect(await create({ link: "gift" })).toMatchObject({ status: 409, body: { error: "link_gone" } });
    expect(await html(StartPage as Page, null, { gift: "1" })).toBe("→ /gift/-");
    expect(books()).toBe(before);
    expect(await rest()).toEqual([1, 0]);
  });
});

describe("скидка общины", () => {
  const pay = async (token: string, body: Record<string, unknown>) => {
    const res = await checkout(new Request("http://localhost/api/checkout", { method: "POST", headers: { "content-type": "application/json", "x-family-token": token }, body: JSON.stringify({ plan: "digital-2", preview: true, ...body }) }));
    return { status: res.status, body: (await res.json()) as { preview?: { amountKzt: number; discountKzt: number; community: string | null } } };
  };

  it("видно, что платит семья и сколько; книга обычная, −15 % только у неё и остаются после выключения ссылки", async () => {
    const { id, token } = await community();
    const page = await html(CommunityPage, token);
    expect(page).toContain('data-testid="link-community"');
    expect(page).toContain("Платите вы");
    expect(page).toMatch(/₸/);

    expect(await press("community", token)).toBe("→ /start?community=1");
    const made = await create({ link: "community" });
    expect(made.status).toBe(201);
    expect(await hasRight(made.body.familyId!, "book", async () => false)).toBe(false);
    expect([...center.rows.values()].some((r) => r.family_id === made.body.familyId)).toBe(false); // центр видит только число
    expect(await money.communityBooks(A)).toBe(1);
    expect(await rest()).toEqual([0, 0]);

    const code = center.orgs.get(A)!.name;
    const full = (await pay(made.body.token!, {})).body.preview!;
    const less = (await pay(made.body.token!, { code })).body.preview!;
    expect(less).toMatchObject({ community: A, amountKzt: full.amountKzt - Math.round(full.amountKzt * 0.15) });

    await money.closeCommunity(A, boss);
    expect(id).toBeTruthy();
    expect(await html(CommunityPage, token)).toContain('data-testid="link-gone"');
    expect((await pay(made.body.token!, { code })).body.preview!.amountKzt).toBe(less.amountKzt);

    // то же имя центра у другой семьи скидки не даёт
    const other = await create({});
    expect((await pay(other.body.token!, { code })).status).toBe(400);
  });

  it("у АКНЦ община остаётся «akcc»: заказы и отчёты — под прежним кодом", async () => {
    const { token } = await community(AKNC);
    await press("community", token);
    const made = await create({ link: "community" });
    expect((await pay(made.body.token!, { code: center.orgs.get(AKNC)!.name })).body.preview!.community).toBe("akcc");
  });

  it("страна закрыта — отказ раньше ссылки, книга не создаётся", async () => {
    const { token } = await community();
    await press("community", token);
    const before = books();
    expect((await create({ link: "community", region: "RU" })).status).toBe(403);
    expect(books()).toBe(before);
  });
});

it("флаг выключен: страниц нет, поле link и cookie ничего не значат — обычная книга, как раньше", async () => {
  const { token } = await gift();
  jar.set(LINK_COOKIE, `gift.${token}`);
  vi.stubEnv("FLAGS_ON", "accounts_v1,payments_v2,country_gate_v1,family_region");
  expect(await html(GiftPage, token)).toBe("404");
  expect(await html(CommunityPage, token)).toBe("404");
  expect(await press("gift", token)).toBe("→ /");
  const made = await create({ link: "gift" });
  expect(made.status).toBe(201);
  expect(await hasRight(made.body.familyId!, "book", async () => false)).toBe(false);
});
