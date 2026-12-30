// #674: собрать lib/tale/ru-grams.ts — какие четвёрки букв встречаются в русских словах (проверка сломанных слов сказки,
// lib/tale/word-shape.ts). Источник — словарь Hunspell А. И. Лебедева (пакет npm dictionary-ru, BSD-3-Clause): сам словарь в
// продукт не идёт и в зависимости не ставится. Нужен раз в несколько лет:
//   npm pack dictionary-ru && tar xzf dictionary-ru-*.tgz
//   npx tsx scripts/ru-grams.ts package lib/tale/ru-grams.ts
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { GRAM_LETTERS, gramIndex, wordGrams } from "../lib/tale/word-shape";

const [dir, out] = process.argv.slice(2);
if (!dir || !out) throw new Error("npx tsx scripts/ru-grams.ts <папка пакета dictionary-ru> <файл>");

interface Affix {
  strip: string;
  add: string;
  when: RegExp;
}
const suffixes = new Map<string, Affix[]>();
const prefixes = new Map<string, Affix[]>();
for (const line of readFileSync(`${dir}/index.aff`, "utf8").split("\n")) {
  const [kind, flag, strip, add, when] = line.trim().split(/\s+/);
  if (when === undefined || (kind !== "SFX" && kind !== "PFX")) continue;
  const body = when === "." ? "" : when;
  const map = kind === "SFX" ? suffixes : prefixes;
  map.set(flag!, [...(map.get(flag!) ?? []), { strip: strip === "0" ? "" : strip!, add: add === "0" ? "" : add!.split("/")[0]!, when: new RegExp(kind === "SFX" ? `${body}$` : `^${body}`) }]);
}

const bits = new Uint8Array(Math.ceil(GRAM_LETTERS.length ** 4 / 8));
let count = 0;
const learn = (word: string) => {
  if (!/^[а-яё-]+$/i.test(word)) return;
  for (const part of word.split("-").filter(Boolean)) {
    for (const g of wordGrams(part)) {
      const n = gramIndex(g);
      if (n < 0 || bits[n >> 3]! & (1 << (n & 7))) continue;
      bits[n >> 3]! |= 1 << (n & 7);
      count++;
    }
  }
};
for (const line of readFileSync(`${dir}/index.dic`, "utf8").split("\n").slice(1)) {
  const [word, flags = ""] = line.trim().split("/");
  if (!word) continue;
  const forms = [word];
  for (const f of flags) for (const s of suffixes.get(f) ?? []) if (word.endsWith(s.strip) && s.when.test(word)) forms.push(word.slice(0, word.length - s.strip.length) + s.add);
  for (const form of forms) learn(form);
  for (const f of flags) for (const p of prefixes.get(f) ?? []) if (p.when.test(word)) for (const form of forms) if (form.startsWith(p.strip)) learn(p.add + form.slice(p.strip.length));
}

writeFileSync(
  out,
  `// Собрано scripts/ru-grams.ts — руками не править. ${count} четвёрок букв русских слов (биты, gzip, base64).
// Источник: русский словарь Hunspell, Copyright (c) 1997-2008, Alexander I. Lebedev. BSD-3-Clause: распространение разрешено
// с сохранением этого уведомления; THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR
// IMPLIED WARRANTIES ARE DISCLAIMED. Полный текст лицензии — в пакете npm dictionary-ru (файл license).
export const RU_GRAMS =
  "${gzipSync(bits, { level: 9 }).toString("base64")}";
`,
);
console.log(`${count} четвёрок → ${out}`);
