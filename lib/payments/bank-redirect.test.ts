// 2А (#1900, #999, #1978): настоящий банк отвечает адресом своей страницы и присылает уведомление позже. Язык, аудиокнига и сказка
// отдают этот адрес экрану, а открываются сами, когда деньги пришли. Банк — мок протокола Halyk, данные вымышленные.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, getAll: () => [], set: () => undefined }) }));
import { POST as checkout } from "@/app/api/checkout/route";
import { POST as createFamily } from "@/app/api/families/route";
import { POST as addLang } from "@/app/api/families/[token]/langs/add/route";
import { DEMO_STORIES } from "@/lib/book/pdf/demo";
import { getFamilyByToken, getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { memoryPaymentsStore } from "@/lib/db/payments";
import { getTaleAccess } from "@/lib/tale/access";
import { buyTale, getTaleView } from "@/lib/tale";
import type { Story } from "@/lib/types";
import { memoryAudiobookSale } from "./audiobook-port";
import { buyAudiobook, setAudiobookSalePort } from "./audiobook-server";
import { createHalykMock, type HalykMock } from "./providers/halyk-mock";
import { rightState, serverPayments } from "./server";

const HALYK = { HALYK_ENV: "test", HALYK_CLIENT_ID: "test", HALYK_CLIENT_SECRET: "test-secret-for-unit", HALYK_TERMINAL: "67e34d63-102f-4bd1-898e-370781d0074d", PAY_PROVIDER: "halyk" };
const origin = "http://localhost";
let bank: HalykMock;

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "payments_v2,audiobook_v1,tales_v2,lang_kk,lang_change");
  for (const [k, v] of Object.entries(HALYK)) vi.stubEnv(k, v);
  bank = createHalykMock({ clientId: HALYK.HALYK_CLIENT_ID, clientSecret: HALYK.HALYK_CLIENT_SECRET, terminal: HALYK.HALYK_TERMINAL });
  vi.stubGlobal("fetch", bank.fetch);
  setAudiobookSalePort(memoryAudiobookSale());
});
afterEach(() => {
  setAudiobookSalePort(null);
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

async function newFamily(chapters = 12) {
  const form = new FormData();
  for (const [k, v] of Object.entries({ name: "Книга семьи 2А", region: "KZ", storytellerName: "Бабушка Анна", birthYear: "1941" })) form.set(k, v);
  const { token } = (await (await createFamily(new Request(`${origin}/api/families`, { method: "POST", body: form }))).json()) as { token: string };
  const view = (await getFamilyByToken(token))!;
  const store = getFamilyStore() as MemoryFamilyStore;
  for (let i = 0; i < chapters; i++) {
    const d = DEMO_STORIES[i % DEMO_STORIES.length]!;
    const story: Story = { ...d, id: crypto.randomUUID(), family_id: view.family.id, storyteller_id: view.storyteller!.id, session_id: null, question_id: null, audio_url: null, duration_sec: 300, transcript: d.text_ru, facts: [], followups: [], error: null, updated_at: d.created_at };
    store.stories.set(story.id, story);
  }
  return { token, id: view.family.id };
}
const langsOf = async (token: string) => (await getFamilyByToken(token))!.family.book_langs ?? [];
const openOrder = async (id: string) => (await memoryPaymentsStore().ordersOf(id))[0]!;
const consents = (id: string) => ((globalThis as { __langConsents?: { family_id: string; langs: string[] }[] }).__langConsents ?? []).filter((c) => c.family_id === id);

/** Семья на странице банка: форма запросила токен, банк прислал уведомление (body — удача или отказ). */
async function atBank(redirectUrl: string, familyId: string, how: "pay" | "fail") {
  const halyk = serverPayments();
  const { halykProvider } = await import("./server");
  const url = new URL(redirectUrl);
  const page = await halykProvider()!.formPage(url.searchParams.get("r")!, url.origin);
  const invoice = [...bank.invoices.keys()].at(-1)!;
  const w = await halyk.handleWebhook("halyk", how === "pay" ? bank.pay(invoice) : bank.fail(invoice), null);
  expect(w.ok).toBe(true);
  // адреса возврата в форме запечатаны — открываем их так же, как ручка /api/payments/halyk/back
  const [ok, fail] = ["backLink", "failureBackLink"].map((k) => decodeURIComponent(halykProvider()!.backTarget(new URL(JSON.parse(page!.html.match(new RegExp(`"${k}":("[^"]+")`))![1]!) as string).searchParams.get("r")!, url.origin)!));
  return { ok: ok!, fail: fail!, order: await openOrder(familyId) };
}
const postLang = async (token: string, body: Record<string, unknown> = {}) => {
  const res = await addLang(new Request(`${origin}/api/families/${token}/langs/add`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang: "kk", agree: true, ...body }) }), { params: Promise.resolve({ token }) });
  return { status: res.status, data: (await res.json()) as { redirectUrl?: string; langs?: string[]; message?: string } };
};

describe("дополнения через страницу банка (#1900)", () => {
  it("язык: ответ — адрес банка, языка ещё нет; пришли деньги — язык в книге", async () => {
    const f = await newFamily();
    const before = await langsOf(f.token);
    const r = await postLang(f.token);
    expect(r.data.redirectUrl).toContain("/api/payments/halyk/pay?r=");
    expect(await langsOf(f.token)).toEqual(before);
    // согласие дано до оплаты: его видела и отметила семья
    expect(consents(f.id)).toHaveLength(1);
    const back = await atBank(r.data.redirectUrl!, f.id, "pay");
    expect(back).toMatchObject({ ok: `${origin}/f/${f.token}?paid=1`, fail: `${origin}/checkout/${f.token}/lang?add=kk&pay=fail` });
    expect(await langsOf(f.token)).toContain("kk");
    expect(await rightState(f.id, "lang")).toBe("active");
  });

  it("язык: банк отказал — языка нет, повтор сразу же ведёт в банк с новым заказом", async () => {
    const f = await newFamily();
    const first = await postLang(f.token);
    const { order } = await atBank(first.data.redirectUrl!, f.id, "fail");
    expect(order.status).toBe("failed");
    expect(await langsOf(f.token)).not.toContain("kk");
    const again = await postLang(f.token);
    expect(again.data.redirectUrl).toContain("/api/payments/halyk/pay?r=");
    expect((await openOrder(f.id)).id).not.toBe(order.id);
  });

  it("аудиокнига: адрес банка; пришли деньги — право и запись", async () => {
    const f = await newFamily();
    const family = (await getFamilyByToken(f.token))!.family;
    const port = memoryAudiobookSale();
    const open = vi.spyOn(port, "open");
    setAudiobookSalePort(port);
    const r = await buyAudiobook({ family, token: f.token, kind: "base", lang: "ru", origin });
    expect(r.redirectUrl).toContain("/api/payments/halyk/pay?r=");
    expect(open).not.toHaveBeenCalled();
    await atBank(r.redirectUrl!, f.id, "pay");
    expect(await rightState(f.id, "audiobook")).toBe("active");
    expect(open).toHaveBeenCalled();
  });

  it("сказка: адрес банка, доступа ещё нет; пришли деньги — открыта вместе с «Написать заново»", async () => {
    const f = await newFamily();
    const r = await buyTale(f.id, { token: f.token }, undefined, origin);
    expect(r.redirectUrl).toContain("/api/payments/halyk/pay?r=");
    expect(r.access?.open).toBe(false);
    expect(await getTaleAccess(f.id, "tale2")).toBeNull();
    const back = await atBank(r.redirectUrl!, f.id, "pay");
    expect(back.ok).toBe(`${origin}/f/${f.token}?paid=1`);
    expect((await getTaleView(f.id, "tale2")).access?.open).toBe(true);
    expect((await getTaleAccess(f.id, "tale2"))?.rewrites_left).toBe(1);
  });
});

describe("куда возвращаемся из банка", () => {
  const pay = async (token: string, body: Record<string, unknown>) =>
    (await (await checkout(new Request(`${origin}/api/checkout`, { method: "POST", headers: { "content-type": "application/json", "x-family-token": token }, body: JSON.stringify(body) }))).json()) as { redirectUrl: string };
  it("книга: удача — в книгу; отказ — тот же вариант с отметкой; посреди записи — к записи", async () => {
    const f = await newFamily(0);
    const a = await atBank((await pay(f.token, { plan: "digital-2" })).redirectUrl, f.id, "fail");
    expect(a).toMatchObject({ ok: `${origin}/f/${f.token}?paid=1`, fail: `${origin}/checkout/${f.token}?plan=digital-2&pay=fail` });
    const g = await newFamily(0);
    const b = await atBank((await pay(g.token, { plan: "digital-1", from: "record" })).redirectUrl, g.id, "pay");
    expect(b).toMatchObject({ ok: `${origin}/checkout/${g.token}?from=record`, fail: `${origin}/checkout/${g.token}?plan=digital-1&from=record&pay=fail` });
  });
});

describe("согласие на язык — до денег (#999)", () => {
  it("цена на экране не та — ни заказа, ни согласия", async () => {
    vi.stubEnv("FLAGS_ON", "payments_v2,lang_kk,lang_change,price_recheck");
    const f = await newFamily();
    const r = await postLang(f.token, { expectKzt: 1 });
    expect(r.status).toBe(409);
    expect(consents(f.id)).toHaveLength(0);
  });
  it("язык оплачен, а в книгу не встал — повтор добавляет без второй оплаты", async () => {
    vi.stubEnv("PAY_PROVIDER", "demo");
    const f = await newFamily();
    await postLang(f.token);
    const fam = (getFamilyStore() as MemoryFamilyStore).families.get(f.id)!;
    fam.book_langs = fam.book_langs!.filter((l) => l !== "kk");
    const n = (await memoryPaymentsStore().ordersOf(f.id)).length;
    expect((await postLang(f.token)).data.langs).toContain("kk");
    expect((await memoryPaymentsStore().ordersOf(f.id)).length).toBe(n);
  });
});
