// #2076: ответ «Создать книгу» потерялся, нажали ещё раз — та же книга, а не вторая. Ключ — один на заполнение формы.
import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { familyConsents } from "@/lib/consent";
import { getFamilyByToken, getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { POST } from "./route";

const store = () => getFamilyStore() as MemoryFamilyStore;
const send = async (key: string | null, extra: Record<string, string> = {}) => {
  const form = new FormData();
  for (const [k, v] of Object.entries({ region: "KZ", name: "Книга семьи Проверка", storytellerName: "Бабушка Проба", consent: "1", ...extra })) form.set(k, v);
  const res = await POST(new Request("http://localhost/api/families", { method: "POST", body: form, headers: key ? { "idempotency-key": key } : {} }));
  return { status: res.status, body: (await res.json()) as { familyId: string; storytellerId: string; token: string; url: string; consent?: boolean; error?: string } };
};

describe("#2076: повтор «Создать книгу»", () => {
  beforeEach(() => store().families.clear());

  it("тот же ключ — одна книга, один рассказчик, одно согласие, та же ссылка", async () => {
    const key = randomUUID();
    const first = await send(key);
    const again = await send(key);
    expect([first.status, again.status]).toEqual([201, 201]);
    expect(again.body.url).toBe(first.body.url);
    expect(again.body.familyId).toBe(first.body.familyId);
    expect(again.body.storytellerId).toBe(first.body.storytellerId);
    expect(again.body.consent).toBe(true);
    expect(store().families.size).toBe(1);
    const view = await getFamilyByToken(first.body.token);
    expect(view?.storytellers).toHaveLength(1);
    expect(await familyConsents(first.body.familyId)).toHaveLength(1);
  });

  it("два запроса сразу: первый ещё пишет — второй книгу не заводит", async () => {
    const key = randomUUID();
    const made = await Promise.all([send(key), send(key)]);
    expect(made.map((m) => m.status)).toEqual([201, 201]);
    expect(made[0]!.body.url).toBe(made[1]!.body.url);
    expect(store().families.size).toBe(1);
    expect(await familyConsents(made[0]!.body.familyId)).toHaveLength(1);
  });

  it("книга создалась, а согласие записать не успели — повтор его дописывает", async () => {
    const key = randomUUID();
    const first = await send(key, { consent: "" });
    expect(await familyConsents(first.body.familyId)).toHaveLength(0);
    expect((await send(key)).body.familyId).toBe(first.body.familyId);
    expect(await familyConsents(first.body.familyId)).toHaveLength(1);
  });

  it("другой ключ и запрос без ключа — новая книга, как раньше", async () => {
    const urls = [await send(randomUUID()), await send(randomUUID()), await send(null), await send(null)].map((r) => r.body.url);
    expect(new Set(urls).size).toBe(4);
  });

  it("короткий придуманный ключ не принимаем: по нему чужой открыл бы книгу", async () => {
    const urls = [await send("key-12345678"), await send("key-12345678")].map((r) => r.body.url);
    expect(new Set(urls).size).toBe(2);
  });

  it("книгу этого ключа уже удалили или сменили ей ссылку — 409, форма возьмёт новый ключ", async () => {
    const key = randomUUID();
    const first = await send(key);
    store().families.get(first.body.familyId)!.access_token = "f".repeat(64);
    const again = await send(key);
    expect(again.status).toBe(409);
    expect(again.body.error).toBe("key_used");
    expect(store().families.size).toBe(1);
  });
});
