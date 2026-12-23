// Р-контроль-2 (флаг rod_v1, docs/v3/ROD.md §8.6): «новый владелец до принятия видит: „Книга состоит в Роде“». Сервер без баз, книги вымышленные.
import { randomUUID } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, set: () => undefined }), headers: async () => new Headers({ host: "kniga.test" }) }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
  usePathname: () => "/account/transfer",
  useRouter: () => ({ refresh: () => undefined }),
}));
const book = randomUUID();
const me = { accountId: randomUUID() };
vi.mock("@/lib/auth/server", () => ({
  accountsOn: () => true,
  currentAccount: async () => null,
  requireAccount: async () => ({ ...me, service: { transferForToken: async () => ({ ok: true, familyId: book, fromMasked: null, expiresAt: "2027-01-17T09:00:00Z" }), myFamilies: async () => [] } }),
}));
const rods = vi.hoisted(() => ({ of: vi.fn(async (_: string): Promise<unknown[]> => []) }));
vi.mock("@/lib/rod/service", async () => {
  const { flag } = await import("@/lib/flags");
  return { rodService: () => (flag("rod_v1") ? { forBook: rods.of } : null) };
});

import TransferPage from "./[secret]/page";

const page = async () => renderToStaticMarkup((await TransferPage({ params: Promise.resolve({ secret: "a".repeat(64) }), searchParams: Promise.resolve({}) })) as ReactElement);

beforeEach(() => rods.of.mockReset());
afterEach(() => vi.unstubAllEnvs());

it("книга в Роде — новый владелец читает об этом до «Принять»; не в Роде, сбой и выключенный флаг — страница прежняя", async () => {
  vi.stubEnv("FLAGS_ON", "accounts_v1,account_nav");
  const before = await page();
  expect(before).toContain('data-testid="transfer-accept"');
  expect(before).not.toContain("transfer-rod");
  expect(rods.of).not.toHaveBeenCalled();

  vi.stubEnv("FLAGS_ON", "accounts_v1,account_nav,rod_v1");
  rods.of.mockResolvedValue([]);
  expect(await page()).toBe(before);
  rods.of.mockRejectedValue(new Error("база"));
  expect(await page()).toBe(before);

  rods.of.mockResolvedValue([{ rodId: randomUUID() }]);
  const now = await page();
  expect(rods.of).toHaveBeenLastCalledWith(book);
  expect(now).toContain("Книга состоит в Роде");
  expect(now.indexOf("transfer-rod")).toBeLessThan(now.indexOf("transfer-accept"));
});
