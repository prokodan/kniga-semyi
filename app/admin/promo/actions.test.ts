// #2051: ответ потерялся уже после записи, сотрудник нажал «Создать» ещё раз — второго набора кодов со скидкой быть не должно.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPromo } from "@/lib/payments/promo/service";
import { MemoryPromoStore } from "@/lib/payments/promo/store";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${decodeURIComponent(to).replace(/\+/g, " ")}`);
  },
}));
vi.mock("@/lib/authz/server", () => ({ requireActor: async () => ({ kind: "operator" }) }));
vi.mock("../_lib/privacy", () => ({ adminActorId: async () => "staff:test" }));

const h = vi.hoisted(() => ({ store: null as unknown, promo: null as unknown, mails: [] as string[] }));
vi.mock("@/lib/db/promo", () => ({ promoStore: () => h.store }));
vi.mock("@/lib/payments/promo/server", () => ({
  promoService: () => h.promo,
  promoLink: (c: string) => `https://example.test/checkout/promo/${c}`,
  promoEmailHash: async () => "a".repeat(64),
  mailPromoCode: async (_to: string, code: string) => Boolean(h.mails.push(code)),
}));

import { createPromoAction, toggleCampaignAction } from "./actions";

const KEY = "0b7e6a52-3f0c-4a39-9a51-2f6f0b1c7d11";
const KEY2 = "5d0f6d0a-8b0e-4f5e-8a44-6b1f0a9c3e22";
const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};
const personal = (o: Record<string, string> = {}) => form({ repeat: KEY, kind: "personal", title: "Партнёр", discountKind: "pct", value: "50", count: "3", maxUses: "1", ...o });
const campaign = (o: Record<string, string> = {}) => form({ repeat: KEY, kind: "campaign", title: "Зима", discountKind: "pct", value: "20", code: "ZIMA2027", ...o });

let store: MemoryPromoStore;
beforeEach(() => {
  store = new MemoryPromoStore();
  h.store = store;
  h.promo = createPromo({ store, pepper: "test-pepper-0123456789abcdef0123456789", log: () => undefined });
  h.mails = [];
});
const sizes = async () => {
  const all = await store.listCampaigns(50);
  return { campaigns: all.length, codes: (await Promise.all(all.map((c) => store.codesOf(c.id, 100)))).flat().length };
};

describe("«Создать» нажали дважды (#2051)", () => {
  it("личные коды: набор один, на экране те же коды — первый ответ не дошёл, а показать их больше негде", async () => {
    const a = await createPromoAction(null, personal());
    const b = await createPromoAction(null, personal());
    expect([a.ok, b.ok]).toEqual([true, true]);
    expect(a.codes).toHaveLength(3);
    expect(new Set(a.codes).size).toBe(3);
    expect(b.codes).toEqual(a.codes);
    expect(await sizes()).toEqual({ campaigns: 1, codes: 3 });
  });

  it("оборвалось посреди выдачи: повтор добирает недостающие, лишних нет", async () => {
    const real = store.insertCode.bind(store);
    let n = 0;
    store.insertCode = async (c) => {
      if (++n === 3) throw new Error("связь с базой");
      return real(c);
    };
    expect((await createPromoAction(null, personal())).ok).toBe(false);
    store.insertCode = real;
    expect((await createPromoAction(null, personal())).codes).toHaveLength(3);
    expect(await sizes()).toEqual({ campaigns: 1, codes: 3 });
  });

  it("кампания со своим кодом: повтор показывает тот же код, а не «такой код уже есть»", async () => {
    await createPromoAction(null, campaign());
    expect(await createPromoAction(null, campaign())).toMatchObject({ ok: true, campaignCode: "ZIMA2027" });
    expect(await sizes()).toEqual({ campaigns: 1, codes: 1 });
  });

  it("код кампании придумали мы: повтор — тот же код", async () => {
    const a = await createPromoAction(null, campaign({ code: "" }));
    const b = await createPromoAction(null, campaign({ code: "" }));
    expect(a.campaignCode).toMatch(/^KNIGA-/);
    expect(b.campaignCode).toBe(a.campaignCode);
    expect(await sizes()).toEqual({ campaigns: 1, codes: 1 });
  });

  it("другое содержимое или форма открыта заново — новый набор", async () => {
    const a = await createPromoAction(null, personal());
    const b = await createPromoAction(null, personal({ value: "30" }));
    const c = await createPromoAction(null, personal({ repeat: KEY2 }));
    expect(new Set([...a.codes!, ...b.codes!, ...c.codes!]).size).toBe(9);
    expect(await sizes()).toEqual({ campaigns: 3, codes: 9 });
  });

  it("код занят другой кампанией: отказ, пустой кампании без кода не остаётся", async () => {
    await createPromoAction(null, campaign());
    const r = await createPromoAction(null, campaign({ repeat: KEY2, title: "Весна" }));
    expect(r).toMatchObject({ ok: false, message: expect.stringContaining("уже есть") });
    expect(await sizes()).toEqual({ campaigns: 1, codes: 1 });
  });
});

it("код на 100 % без «Да, отдаём бесплатно» не создаётся", async () => {
  const gift = { kind: "gift", giftSku: "book.start", value: "" };
  expect(await createPromoAction(null, personal(gift))).toMatchObject({ ok: false, message: expect.stringContaining("отдаём бесплатно") });
  expect(await createPromoAction(null, personal({ kind: "personal", discountKind: "free" }))).toMatchObject({ ok: false });
  expect(await sizes()).toEqual({ campaigns: 0, codes: 0 });
  expect(await createPromoAction(null, personal({ discountKind: "free", confirm: "yes" }))).toMatchObject({ ok: true });
});

it("А-6: выключили кампанию из её карточки — остаёмся в карточке", async () => {
  await createPromoAction(null, campaign());
  const [c] = await store.listCampaigns(1);
  await expect(toggleCampaignAction(form({ id: c!.id, on: "0", return: "detail" }))).rejects.toThrow(`c=${c!.id}`);
});
