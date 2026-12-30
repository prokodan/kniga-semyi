// Ц-контроль (docs/v3/CENTERS.md §13, случай 20): центр закрылся, через полгода за книгой пришла семья. Команда находит книгу по номеру, делает
// ссылку и подтверждает семью. Страница и действия настоящие, хранилище — память процесса, имена вымышлены.
import { randomUUID } from "node:crypto";
import { createElement, type ReactElement } from "react";
import { renderToReadableStream } from "react-dom/server.edge";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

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
  usePathname: () => "/admin/centers",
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
vi.mock("@/lib/centers/mail-account", () => ({ mailManagers: mail, mailTo: mail }));
const staff: { current: { row: Record<string, unknown>; fresh: boolean } | null } = { current: null };
vi.mock("@/lib/staff/server", async (real) => ({ ...(await real<object>()), currentStaff: async () => staff.current, staffOn: () => true, staffGrants: async () => [], staffHasSuperadmin: async () => true, pinFallbackOn: () => true }));

import { ADMIN_COOKIE, makeSessionToken } from "@/app/admin/ai/_lib/pin";
import { claimTake } from "@/lib/centers/handover";
import { createBookIn } from "@/lib/centers/create";
import { memoryCenterStore, type MemoryCenterStore } from "@/lib/db/centers";
import { authStore } from "@/lib/db/auth";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { requireHandoverStore } from "@/lib/db/centers/handover";
import { closedAnswerAction, closedLinkAction } from "./actions";
import Page from "./page";

const ENV = { FLAGS_ON: "centers_v1,design_v3,i18n_v1,staff_v1", ADMIN_PIN: "admin-pin-1", CENTER_PIN: "", KIOSK_PIN: "", TOKEN_PEPPER: "closed-test-token-pepper-0123456789ab", AUTH_PEPPER: "closed-test-auth-pepper-0123456789abc", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "" };
const DAY = 86_400_000;
let center: MemoryCenterStore;

beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  jar.clear();
  jar.set(ADMIN_COOKIE, makeSessionToken(ENV.ADMIN_PIN));
  staff.current = { fresh: true, row: { id: randomUUID(), account_id: randomUUID(), role: "superadmin", langs: [], active: true, revoked_at: null, disabled_at: null } };
  center = memoryCenterStore()!;
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

async function book(org: string) {
  const made = await createBookIn(center, org, {
    family: { name: "Семья Выдуманных", gift_date: null, contact: null, photo: null, storyteller: { name: "Анна Выдуманная", name_ko: null, birth_year: 1940, birth_place: null } },
    origin: "kiosk",
    actor: { kind: "tablet" },
    show: { staff: true, screen: true },
  });
  if (made.repeated) throw new Error("повтор");
  return { id: made.family.id, number: made.book.number };
}
async function html(search: Record<string, string>, id: string = A): Promise<string> {
  const stream = await renderToReadableStream(createElement(Page as never, { params: Promise.resolve({ id }), searchParams: Promise.resolve(search) }) as ReactElement);
  await stream.allReady;
  return new Response(stream).text();
}
const form = (fields: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ id: A, reason: "support_request", ticket: "SUP-1", ...fields })) fd.set(k, v);
  return fd;
};
const press = async (action: (fd: FormData) => Promise<void>, fields: Record<string, string>) => decodeURIComponent((await action(form(fields)).then(() => "", (e: Error) => e.message)).replaceAll("+", " "));

it("случай 20: команда находит книгу закрытого центра по номеру, делает ссылку и отдаёт книгу семье", async () => {
  const [mine, foreign] = [await book(A), await book(B)];
  const store = requireHandoverStore();
  await store.leave(A, new Date(Date.now() - 100 * DAY).toISOString(), { kind: "manager", ref: null });
  expect(await store.close(A, new Date(Date.now() - 90 * DAY).toISOString(), new Date().toISOString())).toMatchObject({ orgId: A });
  const n = String(mine.number);

  expect(await html({ book: n })).toContain('data-testid="admin-closed-link"');
  expect(await html({ book: "9999" })).toContain("в закрытом хранении нет");
  expect(await press(closedLinkAction, { book: n, ticket: "" })).toContain("нужен номер обращения");
  expect(await press(closedLinkAction, { book: n })).toContain("Ссылка готова");
  const url = /\/take\/([^"?<]+)/.exec(await html({ book: n }))?.[1];
  expect(url).toBeTruthy();

  const me = { id: randomUUID() };
  await authStore();
  (globalThis as unknown as { __authMemory: { accounts: { id: string }[] } }).__authMemory.accounts.push(me);
  expect((await claimTake({ token: url!, accountId: me.id, name: "Внучка Выдуманная", origin: "" })).r).toBe("waiting");
  const asks = await html({ book: n });
  expect(asks).toContain('data-testid="admin-closed-answer"');
  expect(asks).toContain("Внучка Выдуманная");
  const handover = /name="handover" value="([^"]+)"/.exec(asks)![1]!;
  // передача без возврата: без отметки книга остаётся на месте
  expect(await press(closedAnswerAction, { book: n, handover, yes: "yes" })).toContain("поставьте отметку");
  expect((await center.rowsOf([mine.id])).get(mine.id)?.custody).not.toBe("family");
  expect(await press(closedAnswerAction, { book: n, handover, yes: "yes", confirm: "yes" })).toContain("Книга у семьи");
  expect((await center.rowsOf([mine.id])).get(mine.id)).toMatchObject({ custody: "family" });
  expect((await center.rowsOf([foreign.id])).get(foreign.id)).toMatchObject({ custody: "center" });
});

it("#1952: дата «отменить можно до» — с одной точкой", async () => {
  expect(await requireHandoverStore().leave(B, new Date(Date.now() - DAY).toISOString(), { kind: "manager", ref: null })).toBeTruthy();
  const page = (await html({}, B)).replaceAll("<!-- -->", "");
  expect(page).toMatch(/Отменить можно до [^<]*\d{4}/);
  expect(page).not.toContain("г..");
});
