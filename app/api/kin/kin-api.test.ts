// В2a (#1487): ручки «Внуки спрашивают» без Supabase — ссылка родных даёт только «задать вопрос», модерация — у книги.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

beforeAll(() => vi.stubEnv("FLAGS_ON", "book_editions"));
afterAll(() => vi.unstubAllEnvs());
import { POST as createFamily } from "../families/route";
import { POST as ask } from "./route";
import { GET as manage, POST as moderate } from "../families/[token]/kin/route";
import { GET as entities } from "../families/[token]/entities/route";
import { memoryPaymentsStore } from "@/lib/db/payments";

async function newFamily(full = true) {
  const form = new FormData();
  form.set("name", "Книга семьи Тест");
  form.set("region", "KZ");
  form.set("storytellerName", "Рассказчик Тест");
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  const f = (await res.json()) as { token: string; familyId: string; storytellerId: string };
  if (full) await memoryPaymentsStore().grant([{ family_id: f.familyId, sku: "book.full", source: "order", order_id: null }]);
  return f;
}

const ctx = (token: string) => ({ params: Promise.resolve({ token }) });
const json = (url: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });

describe("ручки «Внуки спрашивают»", () => {
  it("владелец получает ссылку; родные задают вопрос; владелец видит и убирает его", async () => {
    const f = await newFamily();
    const g1 = await manage(new Request("http://localhost/x"), ctx(f.token));
    expect(g1.status).toBe(200);
    const { link } = (await g1.json()) as { link: string };
    expect(link).toMatch(/^[0-9a-f]{64}$/);

    const r = await ask(json("http://localhost/api/kin", { text: "Во что вы играли в детстве?", name: "Аня", age: 9, storytellerId: f.storytellerId }, { "x-kin-token": link }));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true, hard: false });

    const bad = await ask(json("http://localhost/api/kin", { token: link, text: "?", name: "Аня" }));
    expect(bad.status).toBe(400);
    expect(((await bad.json()) as { error: string }).error).toBe("short");

    const { questions } = (await (await manage(new Request("http://localhost/x"), ctx(f.token))).json()) as { questions: { id: string; text: string; by: string }[] };
    expect(questions).toHaveLength(1);
    expect(questions[0]).toMatchObject({ text: "Во что вы играли в детстве?", by: "Аня" });

    const rm = await moderate(json("http://localhost/x", { op: "remove", id: questions[0]!.id }), ctx(f.token));
    expect(rm.status).toBe(200);
  });

  it("ссылка родных не открывает книгу и её ручки", async () => {
    const f = await newFamily();
    const { link } = (await (await manage(new Request("http://localhost/x"), ctx(f.token))).json()) as { link: string };
    expect((await manage(new Request("http://localhost/x"), ctx(link))).status).toBe(403);
    expect((await moderate(json("http://localhost/x", { op: "reissue" }), ctx(link))).status).toBe(403);
    expect((await entities(new Request("http://localhost/x"), ctx(link))).status).toBeGreaterThanOrEqual(400);
  });

  it("ссылка семьи — не ссылка родных; новая ссылка родных отменяет старую", async () => {
    const f = await newFamily();
    expect((await ask(json("http://localhost/api/kin", { token: f.token, text: "Во что вы играли?", name: "Аня" }))).status).toBe(403);
    const { link } = (await (await manage(new Request("http://localhost/x"), ctx(f.token))).json()) as { link: string };
    const { link: fresh } = (await (await moderate(json("http://localhost/x", { op: "reissue" }), ctx(f.token))).json()) as { link: string };
    expect(fresh).not.toBe(link);
    expect((await ask(json("http://localhost/api/kin", { token: link, text: "Во что вы играли?", name: "Аня" }))).status).toBe(403);
    expect((await ask(json("http://localhost/api/kin", { token: fresh, text: "Во что вы играли?", name: "Аня" }))).status).toBe(200);
  });

  it("не Полная версия — выключено (404 с понятным текстом)", async () => {
    const f = await newFamily(false);
    expect((await manage(new Request("http://localhost/x"), ctx(f.token))).status).toBe(404);
  });
});
