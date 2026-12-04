// Кейсы eval «правило промпта перевода» (#318, #319, #393): короткая вымышленная фраза → один вызов translate → сверка
// перевода без ИИ. Не главы семей и не тексты персонажей — фразы в их духе (pak, kim, serik).
//
//   • #318 (ru → ko): младший брат не становится 오빠 / 형, старший — по полу рассказчика; 아버지 без опечатки «에버지»
//     и год цифрами рядом с ним; возраст, которого нет в оригинале, не добавляется («девчонкой ещё» ≠ 열세 살);
//   • #319 (ru → ko): ㅂ-неправильные формы (고와게, 더와서, 고마와요) — тем же правилом, что style:bieup в kr-check;
//   • #823 (ru → ko): казахские слова родства (көке, апа) — корейским словом родства, не транслитерацией (QA-аудит 04.12);
//   • #393 (ru → kk): оговорка рассказчика с годом — оба года цифрами («1948 жылы, жоқ, 1947 жылы»).
//
// Запуск — вместе с кейсами терминов (eval/kk-term-cases.ts → runKkTermCases): в обоих прогонах eval, «до» — с промптами
// базовой ветки, «после» — с промптами PR; блок «до → после» уходит в комментарий eval. В mock перевод не проверяется.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { AiRouter } from "@/lib/ai/router";
import { translateInput } from "@/lib/ai/types";
import { bieupFlags } from "./kr-check";

export interface TranslateCase {
  id: string;
  issue: number;
  to: "ko" | "kk";
  /** Что проверяем — одной строкой, для отчёта */
  note: string;
  /** Русская фраза для перевода */
  text: string;
  /** Регулярные выражения (источник, флаг u): каждое должно найтись в переводе */
  want: string[];
  /** Регулярные выражения: ни одно не должно найтись */
  not: string[];
  /** Своя проверка перевода: возвращает неверные фрагменты */
  extra?: (text: string) => string[];
}

/** 오빠 / 누나 / 언니 / 형 — старшие. 형 — отдельным словом: не 형제, 형편, 인형. */
const OPPA = "오빠";
const HYEONG = "(?<![가-힣])형(?![제편태식용])|큰형|형님";
const NUNA = "누나";
const EONNI = "언니";
const YOUNGER = "동생";
/** Возраст, которого не было в оригинале: 열세 살, 13살, 13세 */
const AGE_KO = "\\d+\\s*(살|세(?![가-힣]))|(?:열|스물|서른)?(?:한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|스무)\\s*살";

export const TRANSLATE_CASES: TranslateCase[] = [
  {
    id: "ko-younger-brother",
    issue: 318,
    to: "ko",
    note: "«младший брат», дальше просто «с братом» → 남동생 / 동생, не 오빠 / 형",
    text: "Росли мы вдвоём с младшим братом Гешкой. Мама последний кусок нам с братом отдавала, а сама говорила: «Я уже поела».",
    want: [YOUNGER],
    not: [OPPA, HYEONG, NUNA, EONNI],
  },
  {
    id: "ko-brother-younger-by-context",
    issue: 318,
    to: "ko",
    note: "слова «младший» нет, но брат родился позже рассказчицы → 남동생 / 동생",
    text: "Гешка родился, когда мне было три года. Я его нянчила, пока мама работала в поле. Брат всё детство ходил за мной хвостиком.",
    want: [YOUNGER],
    not: [OPPA, HYEONG, NUNA, EONNI],
  },
  {
    id: "ko-older-siblings-she",
    issue: 318,
    to: "ko",
    note: "рассказывает женщина: старший брат → 오빠, старшая сестра → 언니",
    text: "Я была в семье младшей дочкой. Старший брат Володя носил меня в школу на плечах, а старшая сестра Соня заплетала мне косы.",
    want: [OPPA, EONNI],
    not: [HYEONG, NUNA, YOUNGER],
  },
  {
    id: "ko-older-siblings-he",
    issue: 318,
    to: "ko",
    note: "рассказывает мужчина: старший брат → 형, старшая сестра → 누나",
    text: "Я был в семье младшим сыном. Старший брат Володя взял меня с собой на рыбалку, а старшая сестра Соня собрала нам еды в дорогу.",
    want: [HYEONG, NUNA],
    not: [OPPA, EONNI, YOUNGER],
  },
  {
    id: "ko-father-year",
    issue: 318,
    to: "ko",
    note: "아버지 без опечатки («1954년에버지가»), год цифрами",
    text: "Отца-то не стало в 1954 году. До последнего дня отец работал в колхозе, а в 1954 году отец слёг и больше не встал.",
    want: ["1954\\s*년", "아버지"],
    not: ["에버지", "아버(?![지님])[가-힣]"],
  },
  {
    id: "ko-no-added-age",
    issue: 318,
    to: "ko",
    note: "«девчонкой ещё» — без возраста, которого нет в оригинале (не 열세 살)",
    text: "Мама девчонкой ещё приехала в Уштобе и сразу пошла работать на рисовые поля.",
    want: ["우슈토베"],
    not: [AGE_KO],
  },
  {
    id: "ko-kazakh-kin",
    issue: 823,
    to: "ko",
    note: "казахские «көке / апа» в главе → 아버지 / 어머니, не транслитерация 코케 / 아파 (QA-аудит 04.12)",
    text: "Көке мой на железной дороге работал, а апа дома кимчи делала. У көке руки всегда пахли мазутом.",
    want: ["아버지", "어머니"],
    not: ["코케", "꾀케", "아파(?![서도요트])"],
  },
  {
    id: "ko-bieup",
    issue: 319,
    to: "ko",
    note: "ㅂ-неправильные: 곱게, 더워서, 고마워 (не 고와게, 더와서, 고마와)",
    text: "Хальмони пела красиво, тихонько, пока резала капусту. Летом было так жарко, что мы спали во дворе. Я ей за всё благодарна, и за песни тоже.",
    want: ["할머니"],
    not: [],
    extra: (text) => bieupFlags({ id: "ko-bieup", kind: "chapter", label: "ko-bieup", text_ru: "", text_ko: text }).map((f) => f.ko),
  },
  {
    id: "kk-year-slip",
    issue: 393,
    to: "kk",
    note: "оговорка «в сорок восьмом, нет, в сорок седьмом» — оба года цифрами, оговорка на месте",
    text: "Мы переехали в Караганду в сорок восьмом, нет, в сорок седьмом году. Отец тогда устроился на шахту.",
    want: ["(?<!\\d)1948(?!\\d)", "(?<!\\d)1947(?!\\d)", "жоқ"],
    not: [],
  },
  {
    id: "kk-year-slip-vernee",
    issue: 393,
    to: "kk",
    note: "оговорка через тире и «вернее» — оба года цифрами",
    text: "Школу я закончила в пятьдесят шестом — вернее, в пятьдесят пятом году, и той же осенью пошла работать в совхоз.",
    want: ["(?<!\\d)1956(?!\\d)", "(?<!\\d)1955(?!\\d)"],
    not: [],
  },
];

export interface TranslateCaseResult {
  id: string;
  issue: number;
  to: "ko" | "kk";
  /** Перевод проверен (реальный режим и ответ есть) */
  checked: boolean;
  ok: boolean | null;
  /** Чего не хватает (источники выражений из want) */
  missing: string[];
  /** Что лишнее: найденные фрагменты из not и extra */
  wrong: string[];
  text?: string;
}

/** Сверка готового перевода с кейсом — без ИИ. */
export function checkTranslateCase(c: TranslateCase, text: string): Pick<TranslateCaseResult, "ok" | "missing" | "wrong"> {
  const missing = c.want.filter((w) => !new RegExp(w, "u").test(text));
  const wrong = [...c.not.flatMap((w) => [...text.matchAll(new RegExp(w, "gu"))].map((m) => m[0])), ...(c.extra?.(text) ?? [])];
  return { ok: missing.length === 0 && wrong.length === 0, missing, wrong: [...new Set(wrong)] };
}

export async function runTranslateCases(
  ai: Pick<AiRouter, "run">,
  opts: { real: boolean; cases?: readonly TranslateCase[] },
): Promise<TranslateCaseResult[]> {
  const results: TranslateCaseResult[] = [];
  for (const c of opts.cases ?? TRANSLATE_CASES) {
    const r: TranslateCaseResult = { id: c.id, issue: c.issue, to: c.to, checked: false, ok: null, missing: [], wrong: [] };
    if (opts.real) {
      try {
        const out = await ai.run("translate", translateInput("ru", c.to, { text_ru: c.text, title: "", quote: "" }));
        const text = (out as { text_ko?: string }).text_ko ?? "";
        if (text.trim()) Object.assign(r, { checked: true, text }, checkTranslateCase(c, text));
      } catch {
        // ИИ недоступен — кейс не проверен (строка так и пишет)
      }
    }
    results.push(r);
  }
  return results;
}

const short = (s: string) => s.replace(/\s+/g, " ").replace(/\|/g, "/").trim();

function cell(r: TranslateCaseResult | undefined): string {
  if (!r) return "—";
  if (!r.checked) return "не проверен (mock / ИИ недоступен)";
  if (r.ok) return "🟢";
  const parts = [r.wrong.length ? `есть «${r.wrong.join("», «")}»` : "", r.missing.length ? `нет \`${r.missing.join("`, `")}\`` : ""].filter(Boolean);
  return `🔴 ${short(parts.join("; "))}`;
}

/** Блок в комментарий eval: «до → после» по каждому кейсу. 🔴 в заголовке — кейс «после» не прошёл. */
export function renderTranslateCases(after: readonly TranslateCaseResult[], before?: readonly TranslateCaseResult[]): string {
  const rows = after.map((a) => {
    const c = TRANSLATE_CASES.find((x) => x.id === a.id);
    return `| ${a.id} | #${a.issue} · ${a.to} | ${short(c?.note ?? "")} | ${before ? cell(before.find((x) => x.id === a.id)) : "—"} | ${cell(a)} |`;
  });
  const red = after.filter((a) => a.ok === false);
  const lines = [
    `#### ${red.length ? "🔴" : "🟢"} Правила перевода — кейсы (#318 родство и 아버지, #319 ㅂ-формы, #393 оговорка с годом)`,
    "",
    "| Кейс | Задача | Что проверяем | До | После |",
    "| --- | --- | --- | --- | --- |",
    ...rows,
  ];
  if (red.length) {
    lines.push("", "<details><summary>Переводы красных кейсов</summary>", "");
    for (const r of red) lines.push(`- **${r.id}**: ${short(r.text ?? "")}`);
    lines.push("", "</details>");
  }
  return lines.join("\n");
}

// ---------------- #668: кейсы — на любом прогоне с языком книги, результат — своим файлом ----------------

/**
 * На какие языки гонять кейсы: вторые языки книг личностей прогона (не задано у личности — книга v1, RU + KR).
 * Обычный PR (kim, pak, tsoi) → ko: правка одного prompts/translate.ko.md теперь проверяется кейсами; serik → kk.
 */
export function translateCaseLangs(personas: readonly { bookLangs?: readonly string[] }[]): ("ko" | "kk")[] {
  const langs = new Set(personas.flatMap((p) => p.bookLangs ?? ["ru", "ko"]));
  return (["ko", "kk"] as const).filter((l) => langs.has(l));
}

export const translateCasesFor = (langs: readonly string[]): TranslateCase[] => TRANSLATE_CASES.filter((c) => langs.includes(c.to));

/** Файл результата рядом с JSON прогона: before.json → before.translate-cases.json (термины ru → kk — отдельно, .kk-terms.json) */
export const translateCasesFile = (json: string) => json.replace(/\.json$/, "") + ".translate-cases.json";

export function saveTranslateCases(json: string, results: readonly TranslateCaseResult[]): void {
  writeFileSync(translateCasesFile(json), JSON.stringify(results, null, 2), "utf8");
}

/**
 * Кейсы прогона «до». Своего файла нет (прогон «до» шёл кодом до #668) — берём кейсы из прежнего общего файла
 * .kk-terms.json: там они лежали вместе с терминами (у кейса есть поле `to`). Нет ни того, ни другого — undefined.
 */
export function loadTranslateCases(json: string | undefined): TranslateCaseResult[] | undefined {
  if (!json) return undefined;
  const read = (file: string): unknown[] | undefined => {
    if (!existsSync(file)) return undefined;
    try {
      const data: unknown = JSON.parse(readFileSync(file, "utf8"));
      return Array.isArray(data) ? data : undefined;
    } catch {
      return undefined;
    }
  };
  const isCase = (r: unknown): r is TranslateCaseResult => typeof r === "object" && r !== null && "to" in r && "id" in r;
  const own = read(translateCasesFile(json));
  if (own) return own.filter(isCase);
  const legacy = read(json.replace(/\.json$/, "") + ".kk-terms.json")?.filter(isCase);
  return legacy?.length ? legacy : undefined;
}
