// Проверка казахского перевода (#231, как kr-check для корейского). Носителя пока нет — это эвристики и обратный
// перевод, а не оценка качества языка: «ничего не нашлось» ≠ «перевод хороший» (проверка носителем — #232).
//   1) правила без ИИ: казахские буквы есть; нет русских служебных слов и русского родства; родство и реалии —
//      по глоссарию пакета kz («не:» варианты); «сен» к старшим — флажок; годы цифрами как в оригинале; имена
//      из оригинала на месте; латиница / хангыль; цитата есть в тексте; #298: латиница любой длины, обращение к внукам
//      вперемешку («сендер» и «сіздер» в одном абзаце) — флажки `latin`, `style:grandkids`;
//   #376: родство рассказчика — «апа / апам» (мама) не должно стать «әже» (бабушка): «әже…» без бабушки в оригинале —
//      флажок 🔴 `kinship` (то же правило, что чинит конвейер — kinshipLeftKk в lib/pipeline/kk.ts);
//   #377: оговорка рассказчика с годом («в сорок восьмом, нет, в сорок седьмом») — исправленный год (1948) не ошибка,
//      если в переводе есть год, на который рассказчик поправился: 🟡 `years:slip` вместо 🔴 years / back:years;
//   2) обратный перевод kk → ru ДРУГИМ провайдером (translate.ru.md; как в kr-check: OpenAI, нет ключа — другая
//      модель Gemini) — сверка годов и «ключевых фактов» персонажа (eval/sim/facts.ts) с обратным текстом.
import type { AiRouter } from "@/lib/ai/router";
import { translateInput } from "@/lib/ai/types";
import { KZ_GLOSSARY, type KzTerm } from "@/content/packs/kz/glossary";
import { grandkidsMixedKk, kinshipLeftKk, kkScriptLeft } from "@/lib/pipeline/kk";
import { yearsRu } from "./kr-check";

export type KkSeverity = "minor" | "major";

export interface KkFlag {
  id: string;
  rule: string;
  kk: string;
  issue: string;
  severity: KkSeverity;
}

export interface KkItem {
  id: string;
  label: string;
  /** Русский оригинал (или, для kk-оригинала, русский перевод — тогда сверяем в обратную сторону) */
  text_ru: string;
  text_kk: string;
  title_kk?: string;
  quote_kk?: string;
  /** Имена людей и мест из оригинала (словарь семьи / факты главы) — должны быть в kk */
  names?: string[];
}

/** Буквы, которых нет в русском алфавите: без них это не казахский текст. */
export const KK_LETTERS = /[әіңғүұқөһӘІҢҒҮҰҚӨҺ]/;

/**
 * Русские слова, которых не бывает в казахском тексте. Осторожно: «не» (= что), «он» (= десять), «а», «да», «сол»,
 * «бар», «мен» — казахские слова, их в списке нет.
 */
const RUSSIAN_WORDS = new Set([
  "и", "в", "во", "на", "что", "чтобы", "как", "был", "была", "было", "были", "это", "этот", "эта", "они", "она", "оно",
  "мы", "вы", "но", "или", "когда", "потом", "тоже", "очень", "только", "же", "бы", "по", "из", "для", "от", "со", "к",
  "у", "его", "её", "ее", "мне", "меня", "нас", "нам", "их", "так", "там", "где", "уже", "ещё", "еще", "всё", "все",
  "мама", "папа", "бабушка", "дедушка", "дядя", "тётя", "тетя", "брат", "сестра", "внук", "внучка", "внуки", "сын", "дочь",
  "школа", "школу", "школе", "война", "войну", "год", "году", "года", "лет",
]);

/**
 * #354 (Q3): неверные формы из отзывов носителей «неверно → верно». Строки дописывает quality-propose (PR quality/ru-kk-…,
 * слияние — только после eval «до / после»); руками тоже можно. Флажок `review` 🟡 — ищем целым словом с любым окончанием.
 */
export interface ReviewRule {
  wrong: string;
  right: string;
  note: string;
  /** Начало id находки quality_findings */
  finding?: string;
}
export const REVIEW_RULES_KK: ReviewRule[] = [
  // quality-propose: новые правила — над этой строкой
];

/**
 * #377: оговорка рассказчика — после года «нет», «ой», «вернее», «точнее», «то есть», «или нет» между запятыми / тире
 * и сразу другой год: «в сорок восьмом, нет, в сорок седьмом году», «в 1948-м — вернее, в 1947-м».
 */
const SLIP = /[,—–]\s*(?:ой,?\s*)?(?:нет|ой|вернее|точнее|то есть|или нет)\s*[,—–]/giu;
const SLIP_WINDOW = 40;

/**
 * Исправленные годы оригинала: оговорка → год, на который рассказчик поправился (1948 → 1947). Год, который ещё раз
 * встречается в тексте вне оговорки, — не оговорка (его нет в ответе).
 */
export function correctedYearsRu(text: string): Map<number, number> {
  const out = new Map<number, number>();
  for (const m of text.matchAll(SLIP)) {
    const start = m.index ?? 0;
    const end = start + m[0].length;
    const before = text.slice(Math.max(0, start - SLIP_WINDOW), start).split(/[!?\n]/).at(-1) ?? "";
    const after = text.slice(end, end + SLIP_WINDOW).split(/[!?.\n]/)[0] ?? "";
    const wrong = [...yearsRu(before)].at(-1);
    const right = [...yearsRu(after)][0];
    if (wrong === undefined || right === undefined || wrong === right) continue;
    const rest = text.slice(0, Math.max(0, start - SLIP_WINDOW)) + " … " + text.slice(end);
    if (yearsRu(rest).has(wrong)) continue;
    out.set(wrong, right);
  }
  return out;
}

/** «Сен» и его формы — к старшим недопустимо (к внукам можно — поэтому флажок, а не ошибка). */
const SEN = /(^|[^\p{L}])(сен|сені|саған|сенің|сенде|сенен|сенімен)(?=[^\p{L}]|$)/iu;

const words = (s: string) => s.toLowerCase().match(/[\p{L}]+/gu) ?? [];
const kkYears = (s: string) => new Set([...s.matchAll(/(?<!\d)(1[89]\d{2}|20\d{2})(?!\d)/g)].map((m) => Number(m[1])));

function excerpt(text: string, word: string): string {
  const i = text.toLowerCase().indexOf(word.toLowerCase());
  if (i < 0) return word;
  return text.slice(Math.max(0, i - 25), i + word.length + 25).replace(/\s+/g, " ").trim();
}

/** Неверный вариант из глоссария («не:») — целым словом с любым окончанием. */
function variantRe(v: string): RegExp {
  return new RegExp(`(^|[^\\p{L}])${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "iu");
}

/** Правила без ИИ для одной главы. */
/**
 * Опции checkKk. `yearsAsSaid` (перевод главы, флаг book_assembler; решение Данила 02.12, #567 вариант «г»): форма года
 * в переводе повторяет оригинал — как решение 01.12 «в сорок третьем — как сказано». Цифрами обязаны быть только годы,
 * которые в оригинале цифрами; год словами («в сорок третьем», «в тридцатые») может остаться словами — его смысл
 * проверяет обратный перевод. Без опции (истории, eval историй) — как было: каждый год оригинала цифрами.
 */
export interface CheckKkOptions {
  yearsAsSaid?: boolean;
}

export function checkKk(item: KkItem, glossary: readonly KzTerm[] = KZ_GLOSSARY, opts: CheckKkOptions = {}): KkFlag[] {
  const flags: KkFlag[] = [];
  const add = (rule: string, kk: string, issue: string, severity: KkSeverity) => flags.push({ id: item.id, rule, kk, issue, severity });
  const all = [item.title_kk ?? "", item.text_kk, item.quote_kk ?? ""].join("\n");
  if (!item.text_kk.trim()) {
    add("empty", "", "казахского текста нет", "major");
    return flags;
  }

  if (!KK_LETTERS.test(item.text_kk)) add("letters", item.text_kk.slice(0, 60), "нет ни одной казахской буквы (әіңғүұқөһ) — это не казахский текст", "major");

  const ru = [...new Set(words(all).filter((w) => RUSSIAN_WORDS.has(w)))];
  // одно-два служебных слова — флажок; много — текст остался русским
  if (ru.length >= 6) add("russian", ru.slice(0, 8).join(", "), `много русских слов (${ru.length}) — перевод частично не сделан`, "major");
  else for (const w of ru) add("russian", excerpt(all, w), `русское слово «${w}» в казахском тексте`, "minor");

  for (const t of glossary)
    for (const v of t.not ?? []) if (variantRe(v).test(all)) add("glossary:variant", excerpt(all, v), `«${v}» → по глоссарию «${t.kk}» (${t.meaning})`, "minor");

  for (const r of REVIEW_RULES_KK) if (variantRe(r.wrong).test(all)) add("review", excerpt(all, r.wrong), `«${r.wrong}» → «${r.right}» (${r.note})`, "minor");

  if (SEN.test(all)) add("style:sen", excerpt(all, all.match(SEN)![2]!), "«сен» — к старшим только «Сіз» (к внукам можно — проверьте, к кому)", "minor");

  // #376: «әже…», а в оригинале бабушки нет — мама (апа / апам) стала бабушкой
  for (const w of kinshipLeftKk(all, item.text_ru))
    add("kinship", excerpt(all, w), `«${w}» (бабушка), а в оригинале бабушки нет — мама (апа / апам) стала бабушкой`, "major");

  const ruYears = yearsRu(item.text_ru);
  const kYears = kkYears(all);
  const slips = correctedYearsRu(item.text_ru);
  const ruDigits = new Set(years(item.text_ru));
  for (const y of ruYears) {
    if (kYears.has(y)) continue;
    if (opts.yearsAsSaid && !ruDigits.has(y)) continue; // в оригинале словами — и в переводе можно словами

    const right = slips.get(y);
    if (right !== undefined && kYears.has(right)) add("years:slip", String(y), `оговорка рассказчика: ${y} исправлен на ${right} — ${right} в переводе есть`, "minor");
    else add("years", String(y), `год ${y} из оригинала не написан цифрами в переводе`, "major");
  }
  for (const y of kYears) if (!ruYears.has(y) && !years(item.text_ru).includes(y)) add("years", String(y), `год ${y} — его нет в оригинале`, "major");

  for (const name of item.names ?? []) {
    const stem = name.trim().slice(0, Math.max(3, Math.min(5, name.trim().length - 1))).toLowerCase();
    if (stem.length >= 3 && !all.toLowerCase().includes(stem) && !kkSpelling(name, glossary, all)) add("names", name, `«${name}» из оригинала не видно в переводе`, "minor");
  }

  // #298: любое слово с латиницей (и «da» из двух букв, и смешанное «кеlді»), кроме слов оригинала; конвейер такое
  // исправляет сам (lib/pipeline/kk.ts) — здесь остаётся только то, что он не смог
  for (const w of kkScriptLeft(all, item.text_ru).latin) add("latin", excerpt(all, w), `латиница в казахском тексте: «${w}»`, "minor");
  // #298: к внукам — одно обращение на главу («сендер»), без «сіздер» в том же абзаце (как 해라체 #154 для ko)
  for (const m of grandkidsMixedKk(item.text_kk))
    add("style:grandkids", excerpt(item.text_kk, m.polite), `абз. ${m.paragraph}: к внукам и «${m.familiar}», и «${m.polite}» — одно обращение (сендер)`, "minor");
  if (/[가-힣]/.test(all)) add("hangul", "", "хангыль в казахском тексте", "major");

  if (item.quote_kk?.trim() && !item.text_kk.replace(/\s+/g, " ").includes(item.quote_kk.replace(/\s+/g, " ").trim().replace(/[.!?…]+$/, "")))
    add("quote", item.quote_kk.slice(0, 80), "цитата не совпадает с фразой в тексте", "minor");
  return flags;
}

/** Имя есть в глоссарии (Караганда → Қарағанды) и в тексте — его казахское написание. */
function kkSpelling(name: string, glossary: readonly KzTerm[], text: string): boolean {
  const n = name.toLowerCase().replace(/ё/g, "е");
  const t = glossary.find((g) => g.ru.some((r) => n.startsWith(r.slice(0, Math.max(4, r.length - 2)))));
  return Boolean(t && text.toLowerCase().includes(t.kk.toLowerCase().slice(0, Math.max(3, t.kk.length - 2))));
}

function years(text: string): number[] {
  return [...text.matchAll(/(?<!\d)(1[89]\d{2}|20\d{2})(?!\d)/g)].map((m) => Number(m[1]));
}

// ── Обратный перевод kk → ru другим провайдером ─────────────────────────────

export interface KkBack {
  id: string;
  back_ru: string;
  provider: string;
  model: string;
}

/** Обратный перевод каждой главы (translate kk → ru). `ai` — роутер с режимом другого провайдера (chooseBackMode). */
export async function backTranslateKk(ai: Pick<AiRouter, "runWithMeta">, items: readonly KkItem[]): Promise<{ back: KkBack[]; flags: KkFlag[] }> {
  const back: KkBack[] = [];
  const flags: KkFlag[] = [];
  for (const i of items) {
    const res = await ai.runWithMeta("translate", translateInput("kk", "ru", { text_ru: i.text_kk, title: i.title_kk ?? "", quote: i.quote_kk ?? "" }));
    const text = res.output.text_ko;
    back.push({ id: i.id, back_ru: text, provider: res.provider, model: res.model });
    const got = years(text);
    const lost = [...yearsRu(i.text_ru)].filter((y) => !got.includes(y));
    const slips = correctedYearsRu(i.text_ru);
    for (const y of lost) {
      const right = slips.get(y);
      // #377: исправленный рассказчиком год — не потеря, если год, на который он поправился, на месте (🟡 years:slip в checkKk)
      if (right !== undefined && got.includes(right)) continue;
      flags.push({ id: i.id, rule: "back:years", kk: String(y), issue: `после обратного перевода нет года ${y}`, severity: "major" });
    }
  }
  return { back, flags };
}

/** Годы оригинала, которых нет в обратном переводе (исправленный рассказчиком год — не потеря, #377). */
/**
 * Годы оригинала, которых нет в обратном переводе. `asSaid` (перевод главы, решение 02.12 #567): год в обратном переводе
 * может стоять и словами («в сорок третьем», «в семьдесят пятом») — как и в переводе, форма года повторяет оригинал.
 */
export function lostYearsBack(textRu: string, backRu: string, asSaid = false): number[] {
  const got = asSaid ? [...new Set([...years(backRu), ...yearsRu(backRu)])] : years(backRu);
  const slips = correctedYearsRu(textRu);
  return [...yearsRu(textRu)].filter((y) => {
    if (got.includes(y)) return false;
    const right = slips.get(y);
    return !(right !== undefined && got.includes(right));
  });
}

export interface KkBackJudged {
  flags: KkFlag[];
  /** Смысл по обратному переводу, 1–5, по id */
  meaning: Record<string, number>;
  back: Record<string, string>;
  provider: string;
  model: string;
}

/**
 * #494: обратный перевод казахского текста С ОЦЕНКОЙ — шаг back_translate с `lang: "kk"` (eval/back_translate.kk.md):
 * другая модель переводит kk → ru, ставит «смысл 1–5» и флажки, как у корейского (backTranslate в eval/kr-check.ts).
 * Плюс проверка без ИИ: год оригинала пропал после обратного перевода — major (как в backTranslateKk).
 */
export async function backTranslateKkJudged(
  ai: Pick<AiRouter, "runWithMeta">,
  items: readonly KkItem[],
  opts?: Parameters<AiRouter["runWithMeta"]>[2],
  /** Перевод главы (#567): год в обратном переводе засчитываем и словами (lostYearsBack `asSaid`) */
  check: { yearsAsSaid?: boolean } = {},
): Promise<KkBackJudged> {
  const res = await ai.runWithMeta(
    "back_translate",
    { lang: "kk" as const, chapters: items.slice(0, 20).map((i) => ({ id: i.id, text_ru: i.text_ru, text_ko: i.text_kk, quote_ko: i.quote_kk ?? "" })) },
    opts,
  );
  const flags: KkFlag[] = [];
  const meaning: Record<string, number> = {};
  const back: Record<string, string> = {};
  const byId = new Map(items.map((i) => [i.id, i]));
  for (const c of res.output.chapters) {
    const item = byId.get(c.id);
    if (!item) continue;
    meaning[c.id] = c.meaning;
    back[c.id] = c.back_ru;
    for (const f of c.flags) flags.push({ id: c.id, rule: "back_translate", kk: f.ko, issue: `${f.issue}${f.ru ? ` (в оригинале: «${f.ru.slice(0, 60)}»)` : ""}`, severity: f.severity });
    for (const y of lostYearsBack(item.text_ru, c.back_ru, check.yearsAsSaid)) flags.push({ id: c.id, rule: "back:years", kk: String(y), issue: `после обратного перевода нет года ${y}`, severity: "major" });
    if (c.meaning <= 3 && !flags.some((f) => f.id === c.id && f.severity === "major"))
      flags.push({ id: c.id, rule: "meaning", kk: "", issue: `смысл расходится с оригиналом (${c.meaning} из 5)`, severity: "major" });
  }
  return { flags, meaning, back, provider: res.provider, model: res.model };
}

// ── Отчёт ────────────────────────────────────────────────────────────────────

export function kkTotals(flags: readonly KkFlag[]): { major: number; minor: number } {
  return { major: flags.filter((f) => f.severity === "major").length, minor: flags.filter((f) => f.severity === "minor").length };
}

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();

/** Строки таблицы флажков (для отчёта eval). */
export function kkFlagRows(rows: readonly { persona: string; flag: KkFlag }[], limit = Number.POSITIVE_INFINITY): string[] {
  if (!rows.length) return ["Флажков нет (это эвристики, не оценка носителя)."];
  const out = ["| Персонаж | Глава | Правило | Фрагмент | Что не так |", "| --- | --- | --- | --- | --- |"];
  const sorted = [...rows].sort((a, b) => (a.flag.severity === b.flag.severity ? 0 : a.flag.severity === "major" ? -1 : 1));
  for (const { persona, flag } of sorted.slice(0, limit))
    out.push(`| ${persona} | ${flag.id} | ${flag.severity === "major" ? "🔴" : "🟡"} ${flag.rule} | ${cell(flag.kk)} | ${cell(flag.issue)} |`);
  if (sorted.length > limit) out.push(`| … | | | | ещё ${sorted.length - limit} в полном отчёте |`);
  return out;
}

export const KK_NOTE =
  "⚠️ Казахский **не проверен носителем** (#232): строки ниже — эвристики без ИИ и обратный перевод другой моделью. " +
  "Ничего не нашлось ≠ перевод хороший.";
