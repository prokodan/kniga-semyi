// #479: кейсы eval «термин глоссария ru → kk» — сейчас один: «трудармия» (решение Данила 01.12: «еңбек әскері»,
// калька «еңбек армиясы» — неверно). Вымышленные фразы в духе тестовых личностей (lyudmila, seed ru-kk), не главы семей.
//
// Две проверки:
//   • без ИИ — промпт prompts/translate.kk.md не велит переводить термин двумя способами (было: строка 32 «→ еңбек армиясы»
//     и строка из отзыва «→ еңбек әскері» — противоречие);
//   • с ИИ (только в реальном режиме, 1 вызов translate на кейс, кэш eval) — перевод фразы содержит правильный вариант
//     и не содержит неверного.
// #318 / #319 / #393: вместе с терминами идут кейсы правил перевода (eval/translate-cases.ts, ru → ko и ru → kk) — их
// результаты лежат в том же списке и в том же файле «до», блок в комментарии — второй таблицей.
// Запускается в обоих прогонах eval (и «до» — промпты базовой ветки, и «после»), когда среди персонажей есть serik — его
// eval добавляет сам, если PR меняет казахские промпты. Результат «до» — файл рядом с before.json, «после» его сравнивает.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { promptPath } from "@/lib/ai/prompts";
import type { AiRouter } from "@/lib/ai/router";
import { translateInput } from "@/lib/ai/types";
import { renderTranslateCases, runTranslateCases, type TranslateCaseResult } from "./translate-cases";

export interface KkTermCase {
  id: string;
  /** Русские слова термина, как в промпте («трудармия», «трудовая армия») */
  ru: string[];
  /** Русская фраза для перевода */
  text: string;
  /** Основы, которые должны быть в переводе (без окончаний: «еңбек әскер» ловит әскеріне, әскерінде) */
  want: string[];
  /** Основы, которых в переводе быть не должно */
  not: string[];
}

export const KK_TERM_CASES: KkTermCase[] = [
  {
    id: "trudarmiya",
    ru: ["трудармия", "трудовая армия"],
    text: "Папу в сорок втором забрали в трудармию. Четыре года он работал на шахте в Караганде и вернулся домой весной сорок шестого.",
    want: ["еңбек әскер"],
    not: ["еңбек армия"],
  },
  {
    id: "trudovaya-armiya",
    ru: ["трудармия", "трудовая армия"],
    text: "Дедушка был в трудовой армии, а бабушка одна растила троих детей в колхозе.",
    want: ["еңбек әскер"],
    not: ["еңбек армия"],
  },
];

export interface KkTermResult {
  id: string;
  /** Сколько разных переводов термина велит промпт (1 — без противоречия) */
  promptTargets: string[];
  /** Перевод проверен (реальный режим и ответ есть) */
  checked: boolean;
  ok: boolean | null;
  found: string[];
  wrong: string[];
  text?: string;
}

/** Результат прогона: термины ru → kk и кейсы правил перевода (у них есть поле `to`). */
export type KkCaseResult = KkTermResult | TranslateCaseResult;
const isRule = (r: KkCaseResult): r is TranslateCaseResult => "to" in r;
const termsOf = (rs: readonly KkCaseResult[] | undefined) => rs?.filter((r): r is KkTermResult => !isRule(r));
const rulesOf = (rs: readonly KkCaseResult[] | undefined) => rs?.filter(isRule);

const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е");

/** Куда промпт велит переводить слова термина: всё после «→» в правилах, где слева есть одно из слов. */
export function promptTargets(prompt: string, ru: readonly string[]): string[] {
  const out = new Set<string>();
  for (const part of prompt.split(/[;\n]/)) {
    const i = part.indexOf("→");
    if (i < 0) continue;
    const left = norm(part.slice(0, i));
    if (!ru.some((w) => new RegExp(`(^|[^\\p{L}])${norm(w)}([^\\p{L}]|$)`, "u").test(left))) continue;
    const target = part
      .slice(i + 1)
      .replace(/\(.*$/, "")
      .replace(/[«».]/g, "")
      .trim();
    if (target) out.add(target);
  }
  return [...out];
}

export async function runKkTermCases(
  ai: Pick<AiRouter, "run">,
  opts: { real: boolean; root?: string; /** #668: false — только термины; кейсы правил перевода scripts/eval.ts гонит сам, по языкам прогона */ rules?: boolean },
): Promise<KkCaseResult[]> {
  const file = promptPath("translate", opts.root ?? process.cwd(), "kk");
  const prompt = existsSync(file) ? readFileSync(file, "utf8") : "";
  const results: KkCaseResult[] = [];
  for (const c of KK_TERM_CASES) {
    const r: KkTermResult = { id: c.id, promptTargets: promptTargets(prompt, c.ru), checked: false, ok: null, found: [], wrong: [] };
    if (opts.real) {
      try {
        const out = await ai.run("translate", translateInput("ru", "kk", { text_ru: c.text, title: "", quote: "" }));
        const text = (out as { text_ko?: string }).text_ko ?? "";
        if (text.trim()) {
          const t = norm(text);
          r.checked = true;
          r.text = text;
          r.found = c.want.filter((w) => t.includes(norm(w)));
          r.wrong = c.not.filter((w) => t.includes(norm(w)));
          r.ok = r.found.length === c.want.length && r.wrong.length === 0;
        }
      } catch {
        // ИИ недоступен — кейс не проверен (строка так и пишет)
      }
    }
    results.push(r);
  }
  if (opts.rules !== false) results.push(...(await runTranslateCases(ai, opts)));
  return results;
}

function cell(r: KkTermResult | undefined): string {
  if (!r) return "—";
  const prompt = r.promptTargets.length > 1 ? `🔴 промпт: ${r.promptTargets.length} перевода (${r.promptTargets.join(" / ")})` : `🟢 промпт: ${r.promptTargets[0] ?? "—"}`;
  const tr = !r.checked ? "перевод не проверен (mock / ИИ недоступен)" : r.ok ? "🟢 перевод верный" : `🔴 перевод: ${r.wrong.length ? `есть «${r.wrong.join("», «")}»` : `нет «${KK_TERM_CASES.find((c) => c.id === r.id)?.want.join("», «")}»`}`;
  return `${prompt}; ${tr}`;
}

/** Блок в комментарий eval: «до → после» по каждому кейсу. 🔴 — неверный перевод или противоречие в промпте «после». */
export function renderKkTermCases(allAfter: KkCaseResult[], allBefore?: KkCaseResult[]): string {
  const after = termsOf(allAfter) ?? [];
  const before = termsOf(allBefore);
  const rules = rulesOf(allAfter) ?? [];
  const rows = after.map((a) => {
    const b = before?.find((x) => x.id === a.id);
    return `| ${a.id} | ${before ? cell(b) : "—"} | ${cell(a)} |`;
  });
  const red = after.some((a) => a.promptTargets.length > 1 || a.ok === false);
  return [
    `#### ${red ? "🔴" : "🟢"} Термины ru → kk (#479: «трудармия» → «еңбек әскері»)`,
    "",
    "| Кейс | До | После |",
    "| --- | --- | --- |",
    ...rows,
    ...(rules.length ? ["", renderTranslateCases(rules, allBefore ? rulesOf(allBefore) : undefined)] : []),
  ].join("\n");
}

/** Файл результата рядом с JSON прогона: before.json → before.kk-terms.json */
export const kkTermsFile = (json: string) => json.replace(/\.json$/, "") + ".kk-terms.json";

export function saveKkTerms(json: string, results: KkCaseResult[]): void {
  writeFileSync(kkTermsFile(json), JSON.stringify(results, null, 2), "utf8");
}

export function loadKkTerms(json: string | undefined): KkCaseResult[] | undefined {
  if (!json || !existsSync(kkTermsFile(json))) return undefined;
  try {
    return JSON.parse(readFileSync(kkTermsFile(json), "utf8")) as KkCaseResult[];
  } catch {
    return undefined;
  }
}
