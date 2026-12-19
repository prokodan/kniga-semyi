// П4 (#1609, маршрут assemble:tr): миграцию маршрута турецкой сборки ВЫПОЛНЯЕМ (PGlite, все миграции по порядку), а не читаем
// текстом (eval/parity/tr-tails.test.ts). Проверяем то, что роутер прочтёт из ai_routes: строка есть, первым — Gemini Flash
// (не Lite), за ним Lite; повторный запуск миграции строку не меняет.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";

const DIR = path.join(process.cwd(), "supabase", "migrations");
const FILE = "20261219120000_ai_route_assemble_tr.sql";

type Route = { provider: string; model: string };

async function migrated(): Promise<PGlite> {
  const pg = new PGlite();
  await pg.exec("create schema storage; create table storage.buckets(id text primary key, name text, public boolean);");
  await pg.exec("create role service_role nologin; create role anon nologin; create role authenticated nologin;");
  for (const f of readdirSync(DIR).filter((x) => x.endsWith(".sql")).sort()) await pg.exec(readFileSync(path.join(DIR, f), "utf8"));
  return pg;
}

const route = async (pg: PGlite, step: string) =>
  (await pg.query<{ providers: Route[] }>("select providers from ai_routes where step = $1", [step])).rows[0]?.providers ?? null;

describe("П4 · маршрут assemble:tr — миграция выполняется", () => {
  it("после всех миграций: строка assemble:tr, Flash не-Lite первым, затем Lite; повтор ничего не меняет", async () => {
    const pg = await migrated();
    const tr = await route(pg, "assemble:tr");
    expect(tr).not.toBeNull();
    expect(tr![0]).toMatchObject({ provider: "gemini" });
    expect(tr![0]!.model).not.toMatch(/lite/i);
    const lite = tr!.findIndex((r) => r.provider === "gemini" && /lite/i.test(r.model));
    expect(lite).toBeGreaterThan(0);
    // модели — те же, что у общего маршрута сборки этой базы (порядок другой)
    const base = await route(pg, "assemble");
    if (base?.length) expect(new Set(tr!.map((r) => `${r.provider}/${r.model}`))).toEqual(new Set(base.map((r) => `${r.provider}/${r.model}`)));
    await pg.exec(readFileSync(path.join(DIR, FILE), "utf8"));
    expect(await route(pg, "assemble:tr")).toEqual(tr);
    await pg.close();
  }, 120_000);
});
