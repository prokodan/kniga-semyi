// #1890: подсказки полей словаря семьи — без блюда одной традиции: их видит любая семья.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

it("#1890: в подсказках словаря семьи нет корейских блюд — на всех языках", () => {
  const dir = join(process.cwd(), "lib/i18n/dict");
  for (const lang of readdirSync(dir).filter((x) => !x.endsWith(".ts"))) {
    const hints = readFileSync(join(dir, lang, "names.ts"), "utf8").split("\n").filter((l) => l.includes("nm.hint."));
    expect(hints.length, lang).toBeGreaterThan(3);
    expect(hints.filter((l) => /кукси|kuksi|국시|국수|лапша|локшина|noodle|erişte|кеспе/i.test(l)), lang).toEqual([]);
  }
});
