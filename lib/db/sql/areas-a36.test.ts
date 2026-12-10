// А3-6: выбор адаптера у пяти областей (tree, entities, decisions, tale, voice): Preview (FLAGS_ON=*) + DATABASE_URL → Kysely;
// без DATABASE_URL → supabase-js; без базы → null (память); Production (prod: false) и e2e «как в проде» → supabase-js,
// даже с DATABASE_URL. Документ — docs/REPOSITORY.md §5–§6.
import { afterEach, describe, expect, it, vi } from "vitest";
import { SQL_AREAS } from "./areas";

vi.mock("server-only", () => ({}));

const URL_ = "postgres://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";
const SB = { NEXT_PUBLIC_SUPABASE_URL: "https://abcdefghij.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key-for-test" };

type Pick = (env: Record<string, string | undefined>) => Promise<string | null>;

function area(name: keyof typeof SQL_AREAS, load: () => Promise<{ name: string | null }>, sql: string, supabase: string) {
  describe(`область ${name}: выбор адаптера`, () => {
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

    it("в реестре: prod: false (в прод — отдельным PR после staging)", () => {
      expect(SQL_AREAS[name].prod).toBe(false);
      expect(SQL_AREAS[name].chat).toBe("А3-6");
    });

    it("Preview (FLAGS_ON=*) + DATABASE_URL → Kysely; без DATABASE_URL → supabase-js; без базы → null", async () => {
      expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", DATABASE_URL: URL_, ...SB })).toBe(sql);
      expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", ...SB })).toBe(supabase);
      expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*" })).toBeNull();
    });

    it("Production и e2e «как в проде» — supabase-js, даже с DATABASE_URL; флаг repo_sql в Production не включает область", async () => {
      expect(await pick({ VERCEL_ENV: "production", DATABASE_URL: URL_, ...SB })).toBe(supabase);
      expect(await pick({ VERCEL_ENV: "production", FLAGS_ON: "bot_v2", DATABASE_URL: URL_, ...SB })).toBe(supabase);
    });
  });
}

const nameOf = (x: object | null | undefined) => ({ name: x ? x.constructor.name : null });

area("tree", async () => nameOf((await import("@/lib/db/tree")).treeRepo()), "SqlTreeRepo", "SupabaseTreeRepo");
area("entities", async () => nameOf((await import("@/lib/db/entities")).entityRepoDb()), "SqlEntityRepo", "SupabaseEntityRepo");
area("decisions", async () => nameOf((await import("@/lib/db/decisions")).decisionsDb()), "SqlDecisionsDb", "SupabaseDecisionsDb");
area("tale", async () => nameOf((await import("@/lib/db/tale")).taleDb()), "SqlTaleDb", "SupabaseTaleDb");
area("voice", async () => nameOf((await import("@/lib/db/voice")).voiceStoreDb()), "SqlVoiceStore", "SupabaseVoiceStore");
area("voice", async () => nameOf((await import("@/lib/db/voice")).voiceReads()), "SqlVoiceReads", "SupabaseVoiceReads");
