// А1б: SupabaseFamilyStore с ссылками по хэшу — на фейковом клиенте (lib/db/testing/fake-supabase.ts).
// Новая семья не пишет открытый токен; поиск по хэшу; перевыпущенная ссылка не пускает; без перца — как раньше.
import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { SupabaseFamilyStore } from "./access";
import { FakeSupabase } from "./testing/fake-supabase";
import { hashToken } from "./token-core";
import { tokenService } from "./tokens";

const PEPPER = "store-test-pepper-0123456789abcdef-01";
const newFamily = {
  name: "Книга семьи Тест",
  gift_date: null,
  contact: null,
  storyteller: { name: "Бабушка", name_ko: null, birth_year: 1940, birth_place: null },
  photo: null,
};

function setup(pepper: string | null) {
  if (pepper) vi.stubEnv("TOKEN_PEPPER", pepper);
  else vi.stubEnv("TOKEN_PEPPER", "");
  const fake = new FakeSupabase();
  const db = fake as unknown as SupabaseClient;
  return { fake, db, store: new SupabaseFamilyStore(db) };
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("А1б: SupabaseFamilyStore — ссылка семьи только хэшем", () => {
  it("новая семья: families.access_token = null, в family_tokens — HMAC; токен возвращается один раз и находит семью", async () => {
    const { fake, store } = setup(PEPPER);
    const { family } = await store.createFamily(newFamily);
    expect(family.access_token).toMatch(/^[0-9a-f]{64}$/);
    const fam = fake.rows("families")[0]!;
    expect(fam.access_token).toBeNull();
    expect(fake.rows("family_tokens")).toHaveLength(1);
    expect(fake.rows("family_tokens")[0]).toMatchObject({ family_id: family.id, token_hash: hashToken(family.access_token, PEPPER), kind: "family" });
    // тест-сторож: открытого токена нет ни в одной строке базы
    expect(JSON.stringify([...fake.tables.values()])).not.toContain(family.access_token);

    const view = await store.getFamilyByToken(family.access_token);
    expect(view?.family.id).toBe(family.id);
    expect(view?.family.access_token).toBe(family.access_token); // ссылки страниц строятся из токена запроса
    expect(view?.storyteller?.name).toBe("Бабушка");
  });

  it("перевыпущенная ссылка не пускает; новая — пускает; по id семья читается без токена", async () => {
    const { db, store } = setup(PEPPER);
    const { family } = await store.createFamily(newFamily);
    const { token } = await tokenService(db).reissue(family.id);
    expect(await store.getFamilyByToken(family.access_token)).toBeNull();
    expect(await tokenService(db).isRevoked(family.access_token)).toBe(true);
    expect((await store.getFamilyByToken(token))?.family.id).toBe(family.id);
    const byId = await store.getFamilyById(family.id);
    expect(byId?.family.id).toBe(family.id);
    expect(byId?.family.access_token).toBe("");
  });

  it("семья, вставленная напрямую с открытым токеном (до переноса), находится и получает строку-хэш", async () => {
    const { fake, store } = setup(PEPPER);
    const id = "33333333-3333-4333-8333-333333333333";
    const old = "ab".repeat(32);
    fake.rows("families").push({ id, name: "Старая", access_token: old, created_at: "2026-11-01T00:00:00Z" });
    expect((await store.getFamilyByToken(old))?.family.id).toBe(id);
    expect(fake.rows("family_tokens")[0]).toMatchObject({ family_id: id, token_hash: hashToken(old, PEPPER) });
  });

  it("без TOKEN_PEPPER — по-старому: токен в families.access_token, family_tokens не трогаем", async () => {
    const { fake, store } = setup(null);
    const { family } = await store.createFamily(newFamily);
    expect(fake.rows("families")[0]!.access_token).toBe(family.access_token);
    expect(fake.rows("family_tokens")).toHaveLength(0);
    expect((await store.getFamilyByToken(family.access_token))?.family.id).toBe(family.id);
  });

  it("перец задан, а миграции ещё нет — семья создаётся и открывается по-старому", async () => {
    const { fake, store } = setup(PEPPER);
    fake.missing.add("family_tokens");
    const { family } = await store.createFamily(newFamily);
    expect(fake.rows("families")[0]!.access_token).toBe(family.access_token);
    expect((await store.getFamilyByToken(family.access_token))?.family.id).toBe(family.id);
  });
});
