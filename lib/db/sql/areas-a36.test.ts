// А3-6 и А3-9: выбор адаптера у областей tree, entities, decisions, tale, voice (А3-6) и tails, analytics (А3-9): Preview (FLAGS_ON=*) + DATABASE_URL → Kysely;
// без DATABASE_URL → supabase-js; без базы → null (память); Production: prod: true (В1: tails, analytics; В2: все пять областей А3-6)
// → Kysely при DATABASE_URL, без него — supabase-js. Документ — docs/REPOSITORY.md §5–§6.
import { afterEach, describe, expect, it, vi } from "vitest";
import { SQL_AREAS } from "./areas";

vi.mock("server-only", () => ({}));

const URL_ = "postgres://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";
const SB = { NEXT_PUBLIC_SUPABASE_URL: "https://abcdefghij.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key-for-test" };

type Pick = (env: Record<string, string | undefined>) => Promise<string | null>;

// В1: служебные (tails, analytics) — prod: true; В2: области с данными семей (tree, entities, decisions, tale, voice) — тоже.
const PROD_ON: ReadonlySet<string> = new Set(["tails", "analytics", "tree", "entities", "decisions", "tale", "voice"]);

function area(name: keyof typeof SQL_AREAS, load: () => Promise<{ name: string | null }>, sql: string, supabase: string, chat = "А3-6") {
  const prod = PROD_ON.has(name);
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

    it(`в реестре: prod: ${prod}`, () => {
      expect(SQL_AREAS[name].prod).toBe(prod);
      expect(SQL_AREAS[name].chat).toBe(chat);
    });

    it("Preview (FLAGS_ON=*) + DATABASE_URL → Kysely; без DATABASE_URL → supabase-js; без базы → null", async () => {
      expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", DATABASE_URL: URL_, ...SB })).toBe(sql);
      expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", ...SB })).toBe(supabase);
      expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*" })).toBeNull();
    });

    it(prod ? "В1: Production + DATABASE_URL → Kysely; Production без DATABASE_URL → supabase-js" : "Production и e2e «как в проде» — supabase-js, даже с DATABASE_URL; чужой флаг в Production не включает область", async () => {
      const want = prod ? sql : supabase;
      expect(await pick({ VERCEL_ENV: "production", DATABASE_URL: URL_, ...SB })).toBe(want);
      expect(await pick({ VERCEL_ENV: "production", FLAGS_ON: "bot_v2", DATABASE_URL: URL_, ...SB })).toBe(want);
      expect(await pick({ VERCEL_ENV: "production", ...SB })).toBe(supabase);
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

// А3-9: хвосты lib/* (согласия, правки написания, приветствие, сцена) и аналитика продукта
area("tails", async () => nameOf((await import("@/lib/db/tails")).consentStoreDb()), "SqlConsentStore", "SupabaseConsentStore", "А3-9");
area("tails", async () => nameOf((await import("@/lib/db/tails")).spellingDb()), "SqlSpellingDb", "SupabaseSpellingDb", "А3-9");
area("tails", async () => nameOf((await import("@/lib/db/tails")).welcomeDb()), "SqlWelcomeDb", "SupabaseWelcomeDb", "А3-9");
area("tails", async () => nameOf((await import("@/lib/db/tails")).stageDb()), "SqlStageDb", "SupabaseStageDb", "А3-9");
area(
  "analytics",
  async () => {
    const { getDbOrNull } = await import("@/lib/db");
    return nameOf((await import("@/lib/db/analytics")).analyticsRepo(getDbOrNull()));
  },
  "SqlAnalyticsRepo",
  "SupabaseAnalyticsRepo",
  "А3-9",
);
