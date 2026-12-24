// Ц-контроль: порядок замков центра. Строку центра запирают первой, а журнал, баланс и ссылки держат на неё внешний ключ: `for update`
// ждал бы их вставок, а они — книгу или подарок, запертые раньше. Так «Отозвать» и «Начать книгу» в одну секунду останавливали друг друга
// (deadlock), и кто-то видел ошибку. `for no key update` ставит в очередь новые книги, но вставкам не мешает.
// PGlite — одно соединение, гонку в нём не повторить, поэтому здесь сторож по тексту запросов.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const files = readdirSync(__dirname, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"));

describe("замок строки центра", () => {
  it("СТОРОЖ: orgs запирают только через forNoKeyUpdate", () => {
    const strong: string[] = [];
    let weak = 0;
    for (const f of files) {
      // запрос — от selectFrom до execute: внутри него может быть перенос строки
      for (const m of readFileSync(path.join(__dirname, f), "utf8").matchAll(/selectFrom\("orgs"\)(?:(?!selectFrom\(|\.execute)[\s\S])*/g)) {
        if (/\.forUpdate\(\)/.test(m[0])) strong.push(f);
        if (/\.forNoKeyUpdate\(\)/.test(m[0])) weak++;
      }
      if (/\bdue\(tx\)\.forUpdate\(\)/.test(readFileSync(path.join(__dirname, f), "utf8"))) strong.push(f);
    }
    expect(strong).toEqual([]);
    expect(weak).toBeGreaterThan(5);
  });
});
