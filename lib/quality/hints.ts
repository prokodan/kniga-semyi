// #465: подсказки к фокус-словам — из словаря семьи / личности, а не общие («апам» = мама В ЭТОЙ семье, а не «бабушка»),
// и слова из известных рисков (открытые находки, правила kk-check / kr-check, «сіздер или сендер?») — для режима «слова».
// Чистые функции, без server-only и fs.

export type HintPair = readonly [term: string, hint: string];

const lc = (s: string) => s.toLowerCase().replace(/ё/g, "е");
const firstClause = (s: string) => s.split(/[,;]/)[0]!.trim();

/**
 * Раздел «## Семья и словарь» личности (eval/personas/*.md, bio личности банка) → «слово семьи → что значит».
 *   «- Күләш (апа) — мама, 1928–2004…»           → апа → мама
 *   «- әже Бибігүл — бабушка по папе…»            → әже → бабушка по папе
 *   «- Ербол — младший брат (інім), 1953–2015…»   → інім → младший брат
 * Списки еды и обычаев («бауырсақ, бесбармақ — еда») — не подсказки родства, пропускаем.
 */
export function familyDictionary(bio: string | null | undefined): HintPair[] {
  if (!bio) return [];
  const part = bio.split(/^## /m).find((s) => /^Семья и словарь/.test(s));
  if (!part) return [];
  const out = new Map<string, string>();
  for (const raw of part.split("\n")) {
    const line = raw.replace(/^\s*[-*]\s+/, "");
    if (line === raw) continue;
    const [who, rest] = line.split(/\s+—\s+/, 2);
    if (!who || !rest) continue;
    const meaning = firstClause(rest.replace(/\([^)]*\)/g, "").trim());
    if (!meaning || /^(еда|быт|места|род|обычаи)/i.test(meaning)) continue;
    // «Күләш (апа)» — домашнее обращение в скобках
    for (const m of who.matchAll(/\(([^)]+)\)/g)) for (const w of m[1]!.split(/[,/]/)) if (w.trim()) out.set(w.trim(), meaning);
    // «әже Бибігүл», «нағашы ата Сәрсен» — слово родства перед именем (со строчной буквы)
    const lead = who.replace(/\([^)]*\)/g, "").trim().match(/^((?:[\p{Ll}-]+\s)+)\p{Lu}/u);
    if (lead) out.set(lead[1]!.trim(), meaning);
    // «— младший брат (інім)» — слово в скобках после значения
    const after = rest.match(/^[^,(]*\(([^)]+)\)/);
    if (after) for (const w of after[1]!.split(/[,/]/)) if (w.trim() && !/\d/.test(w)) out.set(w.trim(), meaning);
  }
  return [...out.entries()].filter(([w]) => w.length >= 2 && w.length <= 30).map(([w, m]) => [w, `${m} — в этой семье`] as const);
}

/**
 * Подсказки фокус-слов по словарю семьи: слово перевода, которое начинается с основы семьи («апам», «апасы» ← «апа»),
 * получает значение из семьи. Остальные — как были.
 */
export function withFamilyHints<T extends { term: string; hint?: string }>(terms: readonly T[], dict: readonly HintPair[]): T[] {
  if (!dict.length) return [...terms];
  const stems = [...dict].sort((a, b) => b[0].length - a[0].length);
  return terms.map((t) => {
    const w = lc(t.term);
    const hit = stems.find(([s]) => {
      const x = lc(s);
      return w === x || (w.startsWith(x) && w.length - x.length <= (x.length <= 3 ? 4 : 8));
    });
    return hit ? { ...t, hint: hit[1] } : t;
  });
}

/**
 * Известные риски пары → слова для режима «слова»: открытые находки и «спросить второго носителя» (как перевела модель),
 * правила проверки «неверно → верно». Подсказка — «проверить: …».
 */
export function riskTerms(
  findings: readonly { fix?: { wrong?: string; right?: string } | null; summary?: string }[],
  rules: readonly { wrong: string; right: string; note?: string }[] = [],
): HintPair[] {
  const out = new Map<string, string>();
  for (const f of findings) {
    const w = (f.fix?.wrong ?? "").trim();
    if (!w || w.length > 40 || w.split(/\s+/).length > 3) continue;
    out.set(w, `проверить: ${f.fix?.right ? `или «${f.fix.right.trim().slice(0, 40)}»?` : (f.summary ?? "").slice(0, 60)}`);
  }
  for (const r of rules) {
    const w = r.wrong.trim();
    if (!w || w.length > 40 || out.has(w)) continue;
    out.set(w, `проверить: или «${r.right.slice(0, 40)}»?`);
  }
  return [...out.entries()];
}

/** Обращение к внукам по-казахски — всегда спорный риск (#298): «сіздер или сендер?» */
export const KK_YOU_RISK: HintPair[] = [
  ["сіздер", "проверить: к внукам «сіздер» или «сендер»?"],
  ["сендер", "проверить: к внукам «сендер» или «сіздер»?"],
];
