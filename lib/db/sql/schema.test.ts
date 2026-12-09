// А3в: lib/db/sql/schema.ts совпадает с миграциями. Упал — новая миграция без `npm run db:types` (закоммитьте schema.ts).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { generate, SCHEMA_PATH } from "@/scripts/db-types";
import { columnType, tsType, type ColumnRow } from "./codegen";

describe("типы схемы для Kysely", () => {
  it("schema.ts = генерация из supabase/migrations (иначе: npm run db:types)", async () => {
    const fresh = await generate();
    const cur = readFileSync(SCHEMA_PATH, "utf8");
    expect(cur === fresh, "lib/db/sql/schema.ts устарел — npm run db:types и закоммитьте").toBe(true);
  }, 60_000);

  it("колонки: null, default, identity, перечисления, массивы, время и jsonb с разными типами чтения и записи", () => {
    const col = (p: Partial<ColumnRow>): ColumnRow => ({
      table_name: "t",
      column_name: "c",
      is_nullable: "NO",
      udt_name: "text",
      column_default: null,
      is_identity: "NO",
      identity_generation: null,
      is_generated: "NEVER",
      ...p,
    });
    const enums = new Map([["story_status", ["uploaded", "ready"]]]);
    expect(columnType(col({}), enums)).toBe("string");
    expect(columnType(col({ is_nullable: "YES" }), enums)).toBe("string | null");
    expect(columnType(col({ udt_name: "uuid", column_default: "gen_random_uuid()" }), enums)).toBe("Generated<string>");
    expect(columnType(col({ udt_name: "int8", is_identity: "YES", identity_generation: "ALWAYS" }), enums)).toBe("GeneratedAlways<number>");
    expect(columnType(col({ udt_name: "story_status" }), enums)).toBe('"uploaded" | "ready"');
    expect(tsType("_text", enums)).toBe("string[]");
    expect(tsType("_story_status", enums)).toBe('("uploaded" | "ready")[]');
    expect(columnType(col({ udt_name: "timestamptz" }), enums)).toBe("Timestamp");
    expect(columnType(col({ udt_name: "timestamptz", is_nullable: "YES", column_default: "now()" }), enums)).toBe(
      "ColumnType<string | null, string | Date | null | undefined, string | Date | null>",
    );
    expect(columnType(col({ udt_name: "jsonb", column_default: "'{}'::jsonb" }), enums)).toBe("ColumnType<JsonValue, JsonParam | undefined, JsonParam>");
    expect(tsType("tsvector", enums)).toBe("unknown");
  });
});
