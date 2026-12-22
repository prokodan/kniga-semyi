// Л2f: один флаг = один файл lib/flags/defs/<имя>.ts. Вместо снимка списка флагов (он конфликтовал в каждом PR) —
// проверка «у каждого файла есть имя, описание, владелец, issue и умолчание», плюс «индекс собран из файлов».
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error — .mjs без типов: общий генератор индекса (его же запускает `npm run flags:gen`)
import { buildIndex, flagFiles, INDEX_FILE, NAME_RE } from "../../scripts/flags-gen.mjs";
import { FLAG_NAMES, FLAGS } from "./registry";

const files: string[] = flagFiles();

describe("lib/flags/defs: один флаг — один файл", () => {
  it("индекс собран из файлов (иначе — `npm run flags:gen` и закоммитить)", () => {
    expect(readFileSync(INDEX_FILE, "utf8"), "lib/flags/defs/index.ts устарел: запустите `npm run flags:gen`").toBe(buildIndex(files));
    expect([...FLAG_NAMES].sort()).toEqual(files);
  });

  it.each(files)("%s: имя файла, описание, владелец, issue и умолчание", async (name) => {
    expect(name).toMatch(NAME_RE);
    const mod = await import(`./defs/${name}.ts`);
    const f = mod.default;
    expect(f, `${name}.ts: нужен export default { description, owner, issue }`).toBeTruthy();
    expect(FLAGS[name as keyof typeof FLAGS]).toBe(f);
    expect(typeof f.description === "string" && f.description.length > 10, "описание — что меняется для семьи").toBe(true);
    expect(["Данил", "Влад"]).toContain(f.owner);
    expect(Number.isInteger(f.issue) && f.issue > 0, "issue фичи").toBe(true);
    // Умолчание: без `everyone` / `v2plus` флаг в Production выключен; если заданы — только true; `scope` — family | global.
    for (const k of ["everyone", "v2plus", "legal"]) expect([undefined, true], `${name}: ${k}`).toContain(f[k]);
    expect([undefined, "family", "global"]).toContain(f.scope);
    expect(Object.keys(f).filter((k) => !["description", "owner", "issue", "everyone", "v2plus", "scope", "legal"].includes(k)), "лишние поля").toEqual([]);
  });
});
