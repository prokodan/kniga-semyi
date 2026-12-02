// Проверка корейского (V2): демо-главы книги и банк вопросов.
//   1) правила без ИИ — глоссарий content/packs/koryo/glossary.ts (корё мар, реалии, топонимы, фамилии, «не:» варианты), годы,
//      пояснения в скобках, которых нет в оригинале,
//      стиль речи (한다체 в повествовании, 해라체 к внукам, 해요체 + почтительное -시- в вопросах), кириллица, цитата;
//   2) обратный перевод KR→RU ДРУГИМ провайдером, чем переводил (translate идёт на Gemini → проверяет OpenAI;
//      нет ключа OpenAI — Gemini Flash, т. е. другая модель), сверка с RU, флажки (промпт eval/back_translate.md).
// Итог: короткий список флажков по 1–2 самым сомнительным демо-главам — для человека; остальное — в отчёте.
// Запуск: npx tsx scripts/kr-check.ts (без ключей — только правила и mock, бесплатно).
import { yearsRu } from "@/lib/pipeline/years";
import type { AiRouter } from "@/lib/ai/router";
import { KORYO_GLOSSARY, type KoryoTerm } from "@/content/packs/koryo/glossary";
import { sameEntity } from "@/lib/pipeline/entities";

export type GlossarySection = KoryoTerm["section"];

export interface GlossaryEntry {
  section: GlossarySection;
  ru: string[];
  ko: string[];
  note: string;
  confirmed: boolean;
  /** «не: 아버님 / 아빠» в колонке «Пояснение» — варианты, которых в главе быть не должно */
  avoid: string[];
  /** Допустимые пояснения в скобках: 한식(寒食), 콜호스(집단농장) — из колонок «한국어» и «Пояснение» */
  glosses: string[];
}

export interface KrItem {
  id: string;
  kind: "chapter" | "question";
  /** Подпись для человека: «Глава 2 «Кукси у печки»» */
  label: string;
  block?: string;
  text_ru: string;
  text_ko: string;
  quote_ko?: string;
}

export type Severity = "minor" | "major";

export interface KrFlag {
  id: string;
  source: "rule" | "ai";
  rule: string;
  ko: string;
  ru?: string;
  back_ru?: string;
  issue: string;
  severity: Severity;
}

// ── Глоссарий ────────────────────────────────────────────────────────────────

const SECTION_BY_HEADING: [RegExp, GlossarySection][] = [
  [/корё мар/i, "koryo"],
  [/реали/i, "realia"],
  [/топоним/i, "place"],
  [/фамили/i, "surname"],
];

const splitVariants = (cell: string) =>
  cell
    .split(" / ")
    .map((s) => s.trim())
    .filter(Boolean);

/** Запись глоссария из полей (общая для KORYO_GLOSSARY и старого формата таблиц). */
function glossaryEntry(section: GlossarySection, ru: string[], koRaw: string[], note: string, confirmed: boolean): GlossaryEntry | null {
  const ko = koRaw.map((v) => v.replace(/\(.*?\)/g, "").trim()).filter(Boolean);
  if (!ru.length || !ko.length) return null;
  const avoid = /не:\s*([^;]+)/.exec(note)?.[1];
  const glosses = [...koRaw, note].flatMap((t) => [...t.matchAll(/[가-힣]+\([^)]+\)/g)].map((m) => m[0]));
  return {
    section,
    ru,
    ko,
    note,
    confirmed,
    avoid: avoid ? splitVariants(avoid).filter((v) => /[가-힣]/.test(v)) : [],
    glosses,
  };
}

/**
 * #381: корейский глоссарий — content/packs/koryo/glossary.ts (KORYO_GLOSSARY, как KZ_GLOSSARY у kz); раньше —
 * таблицы docs/glossary.md. Записи те же, что давал parseGlossary по старому файлу (тест eval/kr-check.test.ts).
 */
export function koryoGlossary(terms: readonly KoryoTerm[] = KORYO_GLOSSARY): GlossaryEntry[] {
  return terms
    .map((t) => glossaryEntry(t.section, t.ru.map((s) => s.trim()).filter(Boolean), t.ko.map((s) => s.trim()).filter(Boolean), t.note ?? "", t.confirmed === true))
    .filter((e): e is GlossaryEntry => e !== null);
}

/** Таблицы markdown старого формата docs/glossary.md → записи. Строки без русского или корейского пропускаются. */
export function parseGlossary(md: string): GlossaryEntry[] {
  const out: GlossaryEntry[] = [];
  let section: GlossarySection | null = null;
  for (const line of md.split("\n")) {
    const h = /^##\s+(.+)/.exec(line);
    if (h) {
      section = SECTION_BY_HEADING.find(([re]) => re.test(h[1]!))?.[1] ?? null;
      continue;
    }
    if (!section || !line.startsWith("|")) continue;
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((c) => c.trim());
    if (cells.length < 2 || cells[0] === "RU" || /^-+$/.test(cells[0]!)) continue;
    const e = glossaryEntry(section, splitVariants(cells[0]!), splitVariants(cells[1]!), cells[2] ?? "", (cells[3] ?? "").includes("✓"));
    if (e) out.push(e);
  }
  return out;
}

const yo = (s: string) => s.replace(/ё/g, "е").replace(/Ё/g, "Е");
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const RU_LETTER = "А-Яа-яЁё";

/** Регулярка варианта: `колхоз*` — начало слова, иначе слово целиком. */
export function variantRegex(variant: string, caseSensitive: boolean): RegExp {
  const v = yo(variant);
  const star = v.endsWith("*");
  const body = escape(star ? v.slice(0, -1) : v);
  const tail = star ? `[${RU_LETTER}]*` : `(?![${RU_LETTER}])`;
  return new RegExp(`(?<![${RU_LETTER}-])${body}${tail}`, caseSensitive ? "u" : "iu");
}

const compact = (s: string) => s.replace(/\s+/g, "");

function glossaryFlags(item: KrItem, glossary: GlossaryEntry[]): KrFlag[] {
  const flags: KrFlag[] = [];
  const ru = yo(item.text_ru);
  const ko = compact(item.text_ko);
  for (const e of glossary) {
    const cs = e.section === "place" || e.section === "surname";
    const hit = e.ru.map((v) => variantRegex(v, cs).exec(ru)).find(Boolean);
    if (!hit) continue;
    const bad = e.avoid.find((a) => ko.includes(compact(a)));
    if (bad) {
      flags.push({
        id: item.id,
        source: "rule",
        rule: "glossary:variant",
        ko: bad,
        ru: hit[0],
        issue: `«${hit[0]}» → ${e.ko.join(" / ")}, не ${bad} (глоссарий)`,
        severity: "minor",
      });
    }
    if (!e.ko.some((k) => ko.includes(compact(k)))) {
      flags.push({
        id: item.id,
        source: "rule",
        rule: `glossary:${e.section}`,
        ko: "",
        ru: hit[0],
        issue: `«${hit[0]}» — в корейском нет ${e.ko.join(" / ")} (глоссарий)`,
        severity: cs ? "major" : "minor",
      });
      continue;
    }
    // «при первом упоминании 콜호스(집단농장)» — в этом тексте первое вхождение с пояснением в скобках
    const first = /первом упоминании\s+([가-힣]+)\(/.exec(e.note);
    if (first) {
      const word = first[1]!;
      const at = item.text_ko.indexOf(word);
      if (at >= 0 && !item.text_ko.slice(at + word.length).trimStart().startsWith("(")) {
        flags.push({
          id: item.id,
          source: "rule",
          rule: "glossary:first-mention",
          ko: word,
          ru: hit[0],
          issue: `при первом упоминании — с пояснением: ${e.note.replace(/^.*первом упоминании\s+/, "")}`,
          severity: "minor",
        });
      }
    }
  }
  return flags;
}

// ── Пояснения в скобках ─────────────────────────────────────────────────────

/** Скобки в корейском, которых нет в оригинале: 아파디 우리(아버지의 집), 아지바이(아버지).
 *  Допустимо: пояснение из глоссария (콜호스(집단농장)), ханча (한식(寒食)) и столько скобок, сколько их в русском. */
function extraParens(textKo: string, textRu: string, glossary: GlossaryEntry[]): RegExpMatchArray[] {
  const allowed = new Set(glossary.flatMap((g) => g.glosses.map(compact)));
  const ruParens = (textRu.match(/\([^)]*\)/g) ?? []).length;
  const extra: RegExpMatchArray[] = [];
  for (const m of textKo.matchAll(/([가-힣A-Za-z0-9]*)\s*\(([^)]*)\)/g)) {
    const word = compact(`${m[1]}(${m[2]})`);
    if (/^[\u4e00-\u9fff]+$/.test(m[2]!.trim())) continue; // ханча после слова — 한식(寒食), не пояснение
    if ([...allowed].some((a) => word.endsWith(a))) continue;
    extra.push(m);
  }
  return extra.slice(ruParens);
}

export function parenFlags(item: KrItem, glossary: GlossaryEntry[]): KrFlag[] {
  return extraParens(item.text_ko, item.text_ru, glossary).map((m) => ({
    id: item.id,
    source: "rule" as const,
    rule: "paren",
    ko: m[0].trim(),
    issue: "пояснение в скобках, которого нет в оригинале — убрать (перевод не объясняет, а передаёт)",
    severity: "major" as const,
  }));
}

/**
 * #567 «б» п. 1 (перевод главы, флаг book_assembler): пояснения в скобках, которых нет в русском оригинале, убираем
 * кодом — те же скобки, что ловит `paren`: 브리가디르(작업반장) → 브리가디르. Скобки оригинала (столько, сколько их в
 * русском), пояснения глоссария (콜호스(집단농장)) и ханча не трогаем.
 */
export function stripExtraParens(textKo: string, textRu: string, glossary: GlossaryEntry[]): { text: string; removed: string[] } {
  const extra = extraParens(textKo, textRu, glossary);
  if (!extra.length) return { text: textKo, removed: [] };
  let out = "";
  let at = 0;
  for (const m of extra) {
    const start = m.index! + m[1]!.length;
    out += textKo.slice(at, start);
    at = m.index! + m[0].length;
  }
  return { text: (out + textKo.slice(at)).replace(/ {2,}/g, " "), removed: extra.map((m) => m[0].trim()) };
}

/**
 * #567 «б» п. 2: термины глоссария (топонимы, фамилии, реалии, корё мар), которые есть в русском тексте, — как пара
 * «русское слово → корейское написание» для входа names перевода (обязательное написание в инструкции).
 * Пояснение в скобках у корейского написания не берём: 콜호스(집단농장) → 콜호스 (пояснение при первом упоминании —
 * правило промпта).
 */
export function glossaryNamesIn(textRu: string, glossary: GlossaryEntry[]): { ru: string; ko: string; section: GlossarySection }[] {
  const ru = yo(textRu);
  const out: { ru: string; ko: string; section: GlossarySection }[] = [];
  for (const e of glossary) {
    const cs = e.section === "place" || e.section === "surname";
    const hit = e.ru.map((v) => variantRegex(v, cs).exec(ru)).find(Boolean);
    const ko = e.ko[0]?.replace(/\([^)]*\)/g, "").trim();
    if (!hit || !ko) continue;
    out.push({ ru: hit[0].slice(0, 80), ko: ko.slice(0, 80), section: e.section });
  }
  return out;
}

// ── Годы ─────────────────────────────────────────────────────────────────────

// #496: разбор годов словами — в lib/pipeline/years.ts (его же зовут edit v2, сборщик и ko-guard): «в тридцать седьмом»,
// «в сороковом году», «тысяча девятьсот пятьдесят втором», десятилетие «в шестидесятые» → 19XX.
export { yearsRu } from "@/lib/pipeline/years";

export const yearsKo = (text: string) => new Set([...text.matchAll(/(\d{4})\s*년/g)].map((m) => Number(m[1])));

function yearFlags(item: KrItem): KrFlag[] {
  const ru = yearsRu(item.text_ru);
  const ko = yearsKo(item.text_ko);
  const flags: KrFlag[] = [];
  for (const y of ru)
    if (!ko.has(y)) flags.push({ id: item.id, source: "rule", rule: "year", ko: "", ru: String(y), issue: `год ${y} есть в оригинале, в корейском нет ${y}년`, severity: "major" });
  for (const y of ko)
    if (!ru.has(y)) flags.push({ id: item.id, source: "rule", rule: "year", ko: `${y}년`, issue: `год ${y} в корейском, в оригинале его нет`, severity: "major" });
  return flags;
}

// ── Стиль речи ───────────────────────────────────────────────────────────────

/** Прямая речь в кавычках не участвует в проверке стиля повествования. */
const withoutQuotes = (s: string) => s.replace(/"[^"]*"|“[^”]*”|«[^»]*»|'[^']*'/g, " ");

export function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => /[가-힣]/.test(s));
}

const ELDER = /(아버지|어머니|부모님|할머니|할아버지|선생님|어른들)(께서|는|은|이|가)/;
/** Почтительное -시- в сказуемом (грубо, без морфологии): 하셨다, 하시던, 계신, 주셨다… */
export const HONORIFIC = /(셨|셔|십니|세요|계시|계신|[가-힣]시[고며면던는다지게어었]|[가-힣]신(?=[\s?.,!]|$))/;
/** …습니다 / …합니다: слог перед 니다 с patchim ㅂ (아니다 — не 합쇼체). */
export function isHapsyo(e: string): boolean {
  if (!e.endsWith("니다") || e.length < 3) return false;
  const c = e.charCodeAt(e.length - 3) - 0xac00;
  return e.endsWith("습니다") || (c >= 0 && c < 11172 && c % 28 === 17);
}
const end = (s: string) => s.replace(/["'”»)\s.!?…]+$/, "");

/** Обращение к внукам в абзаце: 손주들아, 손자야, 손녀들, 얘들아… */
const GRANDKIDS = /(손주|손자|손녀|얘들아)/;

/** Абзацы корейского текста: пустая строка или перевод строки. */
export const paragraphs = (text: string) => text.split(/\n+/).map((p) => p.trim()).filter((p) => /[가-힣]/.test(p));

/** #154 / #183: абзацы (номера с 1), где к внукам обращаются на 해요체 — та же проверка, что флажок style:grandkids.
 *  Прямая речь в кавычках не считается. Пустой массив — глава уже по правилу (해라체). */
export function grandkidsHaeyo(textKo: string | null | undefined): { paragraph: number; ko: string }[] {
  const hits: { paragraph: number; ko: string }[] = [];
  paragraphs(withoutQuotes(textKo ?? "")).forEach((p, i) => {
    const yo = sentences(p).filter((s) => /요$/.test(end(s)));
    if (yo.length && GRANDKIDS.test(p)) hits.push({ paragraph: i + 1, ko: yo[0]!.slice(-30) });
  });
  return hits;
}

function styleFlagsChapter(item: KrItem): KrFlag[] {
  const flags: KrFlag[] = [];
  // Смешение 해요체 и 한다체 — внутри одного абзаца (прямая речь в кавычках не считается)
  paragraphs(withoutQuotes(item.text_ko)).forEach((p, i) => {
    const ends = sentences(p).map(end);
    const yo = sentences(p).filter((_, k) => /요$/.test(ends[k]!));
    // #154: прямое обращение к внукам — 해라체 (들어라, 잊지 마라), не 해요체 (то же — grandkidsHaeyo, repair-chapters #183)
    const gk = grandkidsHaeyo(p)[0];
    if (gk) {
      flags.push({ id: item.id, source: "rule", rule: "style:grandkids", ko: gk.ko, issue: `к внукам — 해라체 (들어라, 잊지 마라), не 해요체 (абзац ${i + 1})`, severity: "minor" });
      return; // тот же случай не считаем ещё и смешением
    }
    if (yo.length && ends.some((e) => /다$/.test(e) && !isHapsyo(e)))
      flags.push({ id: item.id, source: "rule", rule: "style:mixed", ko: yo[0]!.slice(-30), issue: `смешение 해요체 и 한다체 в абзаце ${i + 1} — один стиль повествования`, severity: "minor" });
  });
  for (const s of sentences(withoutQuotes(item.text_ko))) {
    const e = end(s);
    if (isHapsyo(e)) flags.push({ id: item.id, source: "rule", rule: "style:hapsyo", ko: s.slice(-30), issue: "습니다체 в повествовании — нужен 한다체 (했다, 살았다)", severity: "minor" });
    const m = ELDER.exec(s);
    if (m && !HONORIFIC.test(s.slice(m.index + m[0].length))) {
      flags.push({ id: item.id, source: "rule", rule: "style:honorific", ko: s.slice(m.index, m.index + 40), issue: `о старшем (${m[1]}) без почтительного -시- — проверить сказуемое`, severity: "minor" });
    }
    if (/그녀/.test(s))
      flags.push({ id: item.id, source: "rule", rule: "style:geunyeo", ko: s.slice(Math.max(0, s.indexOf("그녀") - 10), s.indexOf("그녀") + 20), issue: "그녀 — книжно для рассказа о близком; лучше по роли (할머니, 그 사람)", severity: "minor" });
  }
  return flags;
}

/** ㄷ-неправильные: ㄹ из ㄷ перед 으 — норма (들으셨다 ← 듣다, 물으셨다 ← 묻다, 걸으셨다 ← 걷다, 실으셨다 ← 싣다, 깨달으셨다). */
const RIEUL_OK = /^(들|물|걸|실|깨달|일컬|알아들|엿들|되물|캐물|불)$/;

/** ㄹ-глагол + 으셨 / 으시: ㄹ выпадает перед ㅅ — 썰다 → 써셨다, 만들다 → 만드셨다 (решение команды 25.11, #103). */
export function rieulFlags(item: KrItem): KrFlag[] {
  const flags: KrFlag[] = [];
  for (const m of item.text_ko.matchAll(/([가-힣]*)([가-힣])으(셨|시)/g)) {
    const c = m[2]!.charCodeAt(0) - 0xac00;
    if (c % 28 !== 8) continue; // последний слог основы не на ㄹ
    if (RIEUL_OK.test(m[1]! + m[2]!)) continue;
    const fixed = String.fromCharCode(0xac00 + c - 8) + m[3];
    flags.push({ id: item.id, source: "rule", rule: "style:rieul", ko: m[0], issue: `ㄹ-глагол с -시-: ㄹ выпадает — ${m[1]}${fixed}… (썰다 → 써셨다, 만들다 → 만드셨다)`, severity: "minor" });
  }
  return flags;
}

/**
 * #198: ㅂ-неправильные формы, которые модель пишет «по-старому» или с неверной гармонией: 참 고와게 → 참 곱게.
 * -게 / -고 / -지 присоединяются прямо к основе (곱게, 덥고), 와 / 워 — только перед -아 / -어 (고와서, 더워서),
 * причём 와 — только у 곱다 / 돕다 (고마워, не 고마와). Список — частые ошибки, не морфология: флажок 🟡, смотреть глазами.
 */
const BIEUP_WRONG: [RegExp, string][] = [
  [/고와(게|고)(?![가-힣])/g, "곱$1"],
  [/도와(게|지)(?![가-힣])/g, "돕$1"],
  [/더와(서|요|도|졌)/g, "더워$1"],
  [/추와(서|요|도|졌)/g, "추워$1"],
  [/(고마|반가|가까|즐거|무서|무거|가벼|어려|외로|그리|새로|부드러|귀여|아름다|괴로|부끄러|서러)와(서|요|도|했|하|졌|지|라)/g, "$1워$2"],
];

export function bieupFlags(item: KrItem): KrFlag[] {
  const flags: KrFlag[] = [];
  for (const [re, fix] of BIEUP_WRONG)
    for (const m of item.text_ko.matchAll(re)) {
      const right = m[0].replace(new RegExp(re.source), fix);
      flags.push({ id: item.id, source: "rule", rule: "style:bieup", ko: m[0], issue: `ㅂ-неправильный глагол: ${m[0]} → ${right} (참 곱게, 더워서, 고마워)`, severity: "minor" });
    }
  return flags;
}

/** О своих родителях в повествовании — 아버지 / 어머니; 아버님 / 어머님 — о чужих, свёкре, тесте (решение команды 25.11, #103). */
export function parentsFlags(item: KrItem): KrFlag[] {
  const flags: KrFlag[] = [];
  for (const m of withoutQuotes(item.text_ko).matchAll(/(아버님|어머님)/g)) {
    const plain = m[1] === "아버님" ? "아버지" : "어머니";
    flags.push({ id: item.id, source: "rule", rule: "style:parents", ko: m[1]!, issue: `${m[1]} в повествовании — о своих родителях ${plain}; ${m[1]} только о чужих родителях, свёкре / тесте — проверить`, severity: "minor" });
  }
  return flags;
}

/** Имя есть в русском тексте: многословное — целиком, одно слово — в любом падеже («Лены» ↔ «Лена»). */
function mentions(textRu: string, name: string): boolean {
  const t = yo(textRu).toLowerCase();
  const n = yo(name).toLowerCase().trim();
  if (!n) return false;
  if (n.includes(" ")) return t.includes(n);
  return (t.match(new RegExp(`[${RU_LETTER}-]+`, "gu")) ?? []).some((w) => sameEntity(w, n));
}

/**
 * #121: одно имя — одно написание во всей книге. names — словарь семьи (люди и места с корейским написанием):
 * имя есть в русском тексте главы → его написание должно быть в корейском.
 */
export function nameSpellingFlags(item: KrItem, names: { ru: string; ko: string }[]): KrFlag[] {
  const flags: KrFlag[] = [];
  const ko = compact(item.text_ko);
  for (const n of names) {
    if (!n.ko.trim() || !mentions(item.text_ru, n.ru) || ko.includes(compact(n.ko))) continue;
    flags.push({ id: item.id, source: "rule", rule: "name:spelling", ko: "", ru: n.ru, issue: `«${n.ru}» в книге пишется ${n.ko} (словарь семьи), в этой главе такого написания нет`, severity: "minor" });
  }
  return flags;
}

/** Вопросы: одна строка text_ko = один вопрос (банк сгруппирован по блокам). */
function styleFlagsQuestion(item: KrItem): KrFlag[] {
  const flags: KrFlag[] = [];
  for (const q of item.text_ko.split("\n").map((l) => l.trim()).filter(Boolean)) {
    for (const s of sentences(q)) {
      const e = end(s);
      if (!/(요|까)$/.test(e) && !/[:：]$/.test(s))
        flags.push({ id: item.id, source: "rule", rule: "style:haeyo", ko: s, issue: "вопрос не в 해요체 (…세요? / …셨어요?)", severity: "minor" });
    }
    if (!HONORIFIC.test(q) && !/(님|분|께)/.test(q))
      flags.push({ id: item.id, source: "rule", rule: "style:honorific", ko: q, issue: "к собеседнику 70–90 лет без почтительного -시-", severity: "minor" });
    if (/무엇이에요/.test(q))
      flags.push({ id: item.id, source: "rule", rule: "style:natural", ko: q, issue: "무엇이에요? звучит как перевод — естественнее 무엇인가요?", severity: "minor" });
  }
  return flags;
}

/**
 * #354 (Q3): неверные формы из отзывов носителей «неверно → верно». Строки дописывает quality-propose (PR quality/ru-ko-…,
 * слияние — только после eval «до / после» без ухудшений); руками тоже можно. Флажок `review` 🟡 — по вхождению в текст.
 */
export interface ReviewRule {
  wrong: string;
  right: string;
  note: string;
  /** Начало id находки quality_findings */
  finding?: string;
}
export const REVIEW_RULES_KO: ReviewRule[] = [
  // quality-propose: новые правила — над этой строкой
];

export function reviewRuleFlags(item: KrItem, rules: readonly ReviewRule[] = REVIEW_RULES_KO): KrFlag[] {
  const flags: KrFlag[] = [];
  for (const r of rules)
    if (r.wrong && item.text_ko.includes(r.wrong))
      flags.push({ id: item.id, source: "rule", rule: "review", ko: r.wrong, issue: `${r.wrong} → ${r.right} (${r.note})`, severity: "minor" });
  return flags;
}

/** Все правила без ИИ для одного текста. */
export function checkItem(item: KrItem, glossary: GlossaryEntry[]): KrFlag[] {
  const flags: KrFlag[] = [];
  const cyr = /[А-Яа-яЁё]+/.exec(item.text_ko);
  if (cyr) flags.push({ id: item.id, source: "rule", rule: "cyrillic", ko: cyr[0], issue: "кириллица внутри корейского текста", severity: "major" });
  if (item.quote_ko && !compact(item.text_ko).includes(compact(item.quote_ko)))
    flags.push({ id: item.id, source: "rule", rule: "quote", ko: item.quote_ko.slice(0, 40), issue: "цитата quote_ko не совпадает с фразой в тексте", severity: "major" });
  flags.push(...glossaryFlags(item, glossary), ...yearFlags(item));
  if (item.kind === "chapter") flags.push(...parenFlags(item, glossary), ...parentsFlags(item));
  flags.push(...rieulFlags(item), ...bieupFlags(item), ...reviewRuleFlags(item));
  flags.push(...(item.kind === "chapter" ? styleFlagsChapter(item) : styleFlagsQuestion(item)));
  return flags;
}

// ── Обратный перевод другим провайдером ─────────────────────────────────────

export type BackMode = "openai" | "gemini" | "mock";

/** Перевод в проде идёт на Gemini — значит, проверяет OpenAI; нет ключа — Gemini Flash (другая модель). */
export function chooseBackMode(env: Record<string, string | undefined>): BackMode {
  const forced = env.KR_CHECK_PROVIDER?.trim();
  if (forced === "openai" || forced === "gemini" || forced === "mock") return forced;
  if (env.OPENAI_API_KEY?.trim()) return "openai";
  if (env.GEMINI_API_KEY?.trim()) return "gemini";
  return "mock";
}

export interface BackResult {
  flags: KrFlag[];
  meaning: Record<string, number>;
  back: Record<string, string>;
  provider: string;
  model: string;
  error?: string;
  /** #198: снято флажков «корё мар заменено на эквивалент глоссария» */
  glossaryOk?: number;
}

/** Флажок судьи «слово корё мар заменено / передано стандартным корейским» (#198). */
const SUBSTITUTION = /корё|стандартн|литературн|замен|вместо|передан|колорит|диалект/i;

/**
 * #198: слово корё мар (или реалия) передано ровно эквивалентом глоссария (аппади → 아버지, кукси → 국수) — это решение
 * команды (`content/packs/koryo/glossary.ts`, `prompts/translate.ko.md`), а не ошибка перевода. Такой флажок обратного перевода снимаем.
 * Флажок остаётся, если в корейском вариант из «не:» (아버님), эквивалента нет или флажок не о замене слова.
 */
export function glossaryEquivalent(
  flag: { ko: string; ru?: string; back_ru?: string; issue: string },
  glossary: GlossaryEntry[],
): GlossaryEntry | undefined {
  if (!SUBSTITUTION.test(flag.issue)) return undefined;
  const ru = yo(`${flag.ru ?? ""} ${flag.issue}`);
  const ko = compact(flag.ko);
  if (!ko) return undefined;
  return glossary.find(
    (e) =>
      (e.section === "koryo" || e.section === "realia") &&
      e.ru.some((v) => variantRegex(v, false).test(ru)) &&
      e.ko.some((k) => ko.includes(compact(k))) &&
      !e.avoid.some((a) => ko.includes(compact(a))),
  );
}

/** Флажки судьи без «замены на эквивалент глоссария» (#198); dropped — сколько снято, для строки отчёта. */
export function withoutGlossaryNoise<T extends { ko: string; ru?: string; back_ru?: string; issue: string }>(
  flags: T[],
  glossary: GlossaryEntry[] | undefined,
): { kept: T[]; dropped: T[] } {
  if (!glossary?.length) return { kept: flags, dropped: [] };
  const kept: T[] = [];
  const dropped: T[] = [];
  for (const f of flags) (glossaryEquivalent(f, glossary) ? dropped : kept).push(f);
  return { kept, dropped };
}

export async function backTranslate(
  ai: Pick<AiRouter, "runWithMeta">,
  items: KrItem[],
  glossary?: GlossaryEntry[],
  /** #494: вызов из продукта — семья, дедлайн шага, модель перевода в avoidModels (проверяет другая модель) */
  opts?: Parameters<AiRouter["runWithMeta"]>[2],
): Promise<BackResult> {
  const res = await ai.runWithMeta(
    "back_translate",
    { chapters: items.slice(0, 20).map((i) => ({ id: i.id, text_ru: i.text_ru, text_ko: i.text_ko, quote_ko: i.quote_ko ?? "" })) },
    opts,
  );
  const flags: KrFlag[] = [];
  const meaning: Record<string, number> = {};
  const back: Record<string, string> = {};
  const known = new Set(items.map((i) => i.id));
  let glossaryOk = 0;
  for (const c of res.output.chapters) {
    if (!known.has(c.id)) continue;
    meaning[c.id] = c.meaning;
    back[c.id] = c.back_ru;
    const { kept, dropped } = withoutGlossaryNoise(c.flags, glossary);
    glossaryOk += dropped.length;
    for (const f of kept)
      flags.push({ id: c.id, source: "ai", rule: "back_translate", ko: f.ko, back_ru: f.back_ru, ru: f.ru, issue: f.issue, severity: f.severity });
    if (c.meaning <= 3 && !kept.some((f) => f.severity === "major"))
      flags.push({ id: c.id, source: "ai", rule: "meaning", ko: "", back_ru: c.back_ru.slice(0, 120), issue: `смысл расходится с оригиналом (${c.meaning} из 5)`, severity: "major" });
  }
  return { flags, meaning, back, provider: res.provider, model: res.model, glossaryOk };
}

// ── Итог для человека ───────────────────────────────────────────────────────

const weight = (f: KrFlag) => (f.severity === "major" ? 3 : 1);

/** Убирает дубли: правило и ИИ нашли одно и то же место. */
export function dedupe(flags: KrFlag[]): KrFlag[] {
  const seen = new Set<string>();
  return flags.filter((f) => {
    const key = `${f.id}|${compact(f.ko).slice(0, 12) || f.rule + (f.ru ?? "")}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** 1–2 демо-главы с самыми весомыми флажками, в каждой — до maxPer флажков (сначала major). */
export function pickForHuman(items: KrItem[], flags: KrFlag[], chapters = 2, maxPer = 4) {
  const byId = new Map<string, KrFlag[]>();
  for (const f of dedupe(flags)) byId.set(f.id, [...(byId.get(f.id) ?? []), f]);
  return items
    .filter((i) => i.kind === "chapter" && byId.has(i.id))
    .map((i) => ({ item: i, flags: byId.get(i.id)!.sort((a, b) => weight(b) - weight(a)), score: byId.get(i.id)!.reduce((s, f) => s + weight(f), 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, chapters)
    .map((x) => ({ ...x, flags: x.flags.slice(0, maxPer) }));
}

export interface KrReport {
  date: string;
  mode: BackMode;
  provider: string;
  model: string;
  aiError?: string;
  items: KrItem[];
  flags: KrFlag[];
  meaning: Record<string, number>;
  glossary: { total: number; confirmed: number };
  /** #198: снято флажков судьи «корё мар → эквивалент глоссария» (это решение команды, не ошибка) */
  glossaryOk?: number;
}

/**
 * #193: здесь — только вымышленные тексты (демо, киоск, запас сцены, банк вопросов). Главы живых семей в kr-check и eval
 * не попадают никогда: их проверяет repair-chapters в режиме dry run (без ИИ, в лог — id и номера абзацев, без текстов).
 */
export const FAMILIES_NOTE =
  "Главы семей здесь не проверяются (только демо и банк). Семьи — Actions → **repair-chapters**, dry run (apply выключен): " +
  "`reasons` = `grandkids` (해요체 к внукам) для ko, `kk-script` / `kk-style` для kk — без ИИ, в лог только id и номера абзацев.";

const icon = (s: Severity) => (s === "major" ? "🔴" : "🟡");
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

function humanLines(r: KrReport): string[] {
  const picked = pickForHuman(r.items, r.flags);
  if (!picked.length) return ["Флажков по демо-главам нет — человеку проверять нечего."];
  const lines: string[] = [];
  for (const p of picked) {
    lines.push(`**${p.item.label}**`);
    for (const f of p.flags) {
      const ko = f.ko ? `«${f.ko}» — ` : "";
      const ru = f.ru ? ` (в оригинале: «${f.ru}»)` : "";
      lines.push(`- [ ] ${icon(f.severity)} ${ko}${f.issue}${ru}`);
    }
    lines.push("");
  }
  lines.push("Отметьте: ок как есть / поправить (как).");
  return lines;
}

export function renderKrReport(r: KrReport, opts: { link?: string; marker?: boolean } = {}): string {
  const real = r.mode !== "mock" && !r.aiError;
  const flags = dedupe(r.flags);
  const majors = flags.filter((f) => f.severity === "major").length;
  const out: string[] = [];
  if (opts.marker) out.push("<!-- kniga-kr -->");
  out.push(`## 🇰🇷 Проверка корейского — ${r.date}`, "");
  out.push(
    `Обратный перевод KR→RU: ${real ? `**${r.provider} / ${r.model}**` : r.aiError ? `🔴 не удался (${r.aiError}) — только правила` : "**mock** — ключей нет, только правила (не показательно)"}` +
      ` · правила: глоссарий (${r.glossary.total} записей, подтверждено носителем ${r.glossary.confirmed}), годы, стиль речи, кириллица, цитата`,
    "",
  );
  out.push(`Флажков: **${flags.length}** (🔴 ${majors} · 🟡 ${flags.length - majors}).${r.glossaryOk ? ` Снято флажков судьи «корё мар → эквивалент глоссария» (#198): ${r.glossaryOk}.` : ""}`, "");
  out.push(FAMILIES_NOTE, "");
  out.push("### Человеку: проверить", "", ...humanLines(r), "");
  out.push("### По текстам", "", "| Текст | Смысл 1–5 | 🔴 | 🟡 |", "| --- | --- | --- | --- |");
  for (const i of r.items) {
    const f = flags.filter((x) => x.id === i.id);
    const maj = f.filter((x) => x.severity === "major").length;
    out.push(`| ${cell(i.label)} | ${r.meaning[i.id] ?? "—"} | ${maj || ""} | ${f.length - maj || ""} |`);
  }
  out.push("", "<details><summary>Все флажки</summary>", "");
  if (!flags.length) out.push("Нет.");
  for (const i of r.items) {
    const f = flags.filter((x) => x.id === i.id);
    if (!f.length) continue;
    out.push(`**${i.label}**`);
    for (const x of f) {
      const extra = [x.ru && `RU: «${x.ru}»`, x.back_ru && `обратно: «${x.back_ru}»`].filter(Boolean).join(" · ");
      out.push(`- ${icon(x.severity)} \`${x.source === "ai" ? "ИИ" : x.rule}\` ${x.ko ? `«${x.ko}» — ` : ""}${x.issue}${extra ? ` (${extra})` : ""}`);
    }
    out.push("");
  }
  out.push("</details>", "");
  if (opts.link) out.push(`[Запуск](${opts.link}) · глоссарий — \`content/packs/koryo/glossary.ts\``);
  return out.join("\n");
}
