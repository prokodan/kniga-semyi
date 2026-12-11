// А3-7: выбор адаптера у области admin (docs/REPOSITORY.md §5–§6): Preview (FLAGS_ON=*) + DATABASE_URL → Kysely; без DATABASE_URL →
// supabase-js; без базы → null (память); В1: Production (prod: true) + DATABASE_URL → Kysely, без DATABASE_URL → supabase-js.
import { afterEach, describe, expect, it, vi } from "vitest";
import { SQL_AREAS } from "./areas";

vi.mock("server-only", () => ({}));

const URL_ = "postgres://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";
const SB = { NEXT_PUBLIC_SUPABASE_URL: "https://abcdefghij.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key-for-test" };

type Pick = (env: Record<string, string | undefined>) => Promise<string | null>;

function area(label: string, load: () => Promise<{ name: string | null }>, sql: string, supabase: string) {
  describe(`область admin (${label}): выбор адаптера`, () => {
    const savedEnv = { ...process.env };
    afterEach(() => {
      process.env = { ...savedEnv };
      vi.resetModules();
    });
    const pick: Pick = async (env) => {
      for (const k of ["DATABASE_URL", "FLAGS_ON", "VERCEL_ENV", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]) delete process.env[k];
      Object.assign(process.env, env);
      vi.resetModules();
      return (await load()).name;
    };

    it("в реестре: prod: true (В1), чат А3-7", () => {
      expect(SQL_AREAS.admin.prod).toBe(true);
      expect(SQL_AREAS.admin.chat).toBe("А3-7");
    });

    it("Preview (FLAGS_ON=*) + DATABASE_URL → Kysely; без DATABASE_URL → supabase-js; без базы → null", async () => {
      expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", DATABASE_URL: URL_, ...SB })).toBe(sql);
      expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", ...SB })).toBe(supabase);
      expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*" })).toBeNull();
    });

    it("В1: Production + DATABASE_URL → Kysely без repo_sql; Production без DATABASE_URL → supabase-js", async () => {
      expect(await pick({ VERCEL_ENV: "production", DATABASE_URL: URL_, ...SB })).toBe(sql);
      expect(await pick({ VERCEL_ENV: "production", FLAGS_ON: "bot_v2", DATABASE_URL: URL_, ...SB })).toBe(sql);
      expect(await pick({ VERCEL_ENV: "production", ...SB })).toBe(supabase);
    });
  });
}

const nameOf = (x: object | null | undefined) => ({ name: x ? x.constructor.name : null });

area("семьи", async () => nameOf((await import("@/lib/db/admin")).adminFamilies()), "SqlAdminFamilies", "SupabaseAdminFamilies");
area("главы", async () => nameOf((await import("@/lib/db/admin")).adminChapters()), "SqlAdminChapters", "SupabaseAdminChapters");
area("ИИ", async () => nameOf((await import("@/lib/db/admin")).adminAi()), "SqlAdminAi", "SupabaseAdminAi");
area("лимит PIN", async () => nameOf((await import("@/lib/db/admin")).pinAttempts()), "SqlPinAttempts", "SupabasePinAttempts");
area("качество", async () => nameOf((await import("@/lib/db/admin")).adminQuality()), "SqlAdminQuality", "SupabaseAdminQuality");
area("ссылки носителей", async () => nameOf((await import("@/lib/db/admin")).reviewStoreOrNull()), "SqlReviewStore", "SupabaseReviewStore");
area("проверки", async () => nameOf((await import("@/lib/db/admin")).checkStoreOrNull()), "SqlCheckStore", "SupabaseCheckStore");
