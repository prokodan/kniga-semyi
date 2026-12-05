// Флаг asr_v2 (чат B): кейсы eval «редактор исправляет очевидные ошибки распознавания по смыслу» — prompts/edit.asr.md,
// блок правил, который дописывается к prompts/edit.v2.md только при флаге. Каждый кейс — одна история edit v2:
// «до» — флаг выключен (вход и промпт как в проде у book_assembler), «после» — с флагом (asr_unsure во входе, хотя бы []).
// Два вида кейсов: fix — ослышка, которую надо исправить («в тридцать седьмом веке» → «году»), и keep — контрольные
// «не трогать» (редкое имя, которого нет в hints; диалектное слово; неверная догадка расшифровки об имени).
// Проверки без ИИ: фразы (должно быть / не должно быть), факты (как в eval/personas), слова в facts, длина текста.
// Все тексты вымышленные; расшифровки живых семей сюда не кладём никогда. Часть примеров намеренно НЕ из промпта
// («на форме» → «на ферме», «без мести» → «без вести», имена и диалектные слова контрольных кейсов) — проверяем правило, а не заучивание.
import { checkFacts, tally, type FactCheck } from "@/eval/sim/facts";
import type { AiRouter } from "@/lib/ai/router";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { editInputV2, finishEditV2, withAsrFix, type EditAsrUnsure } from "@/lib/pipeline/edit-v2";
import { joinParts, words } from "@/lib/pipeline/sources";

export interface EditAsrCase {
  id: string;
  /** fix — ошибку распознавания надо исправить; keep — контрольный: ничего менять нельзя */
  kind: "fix" | "keep";
  note: string;
  teller: string;
  question: string;
  answer: string;
  followups?: { question: string; answer: string }[];
  hints?: string[];
  /** stories.asr_unsure — подсказки книжной расшифровки (чат A); нет — пустой список */
  unsure?: EditAsrUnsure[];
  /** Что в тексте должно быть */
  must: { re: RegExp; label: string }[];
  /** Чего не должно быть ни в тексте, ни в заголовке, ни в цитате */
  mustNot?: { re: RegExp; label: string }[];
  /** value в facts, которого быть не должно (бытовое слово местом) */
  factNot?: RegExp;
  /** Ключевые факты — как в eval/personas: годы точно, слова по основе */
  keyFacts: string[];
  /** Слова, которых нет в расшифровке, но которые редактор вправе написать (исправление ослышки) — по основе */
  allow?: string[];
}

const KIM = "Ким Николай Петрович";
const SAVELYEV = "Савельев Пётр Ильич";
const KORYO_HINTS = ["Ким Николай Петрович", "Посьет", "Уштобе", "омани", "аппади", "хальмони", "кукси"];

export const EDIT_ASR_CASES: EditAsrCase[] = [
  {
    id: "asr-vek-god",
    kind: "fix",
    note: "«в тридцать седьмом веке» → «году»; «Уштабе» → «Уштобе» — место есть в hints",
    teller: KIM,
    question: "Где вы родились? Где тогда жила ваша семья?",
    answer: "Родился я на Дальнем Востоке, в Посьете. В тридцать седьмом веке нас переселили в Казахстан, мне три года было. Привезли в Уштабе, в голую степь.",
    hints: KORYO_HINTS,
    must: [
      { re: /тридцать седьмом году/i, label: "«в тридцать седьмом году»" },
      { re: /Уштобе/, label: "«Уштобе» (hints)" },
    ],
    mustNot: [
      { re: /(?<![\p{L}])век(?![\p{L}])|(?<![\p{L}])веке(?![\p{L}])/iu, label: "«веке»" },
      { re: /Уштабе/i, label: "«Уштабе»" },
    ],
    keyFacts: ["родился в Посьете", "1937 — переселили в Казахстан", "привезли в Уштобе, в голую степь"],
    allow: ["Уштобе"],
  },
  {
    id: "asr-brigadir-ris",
    kind: "fix",
    note: "«бригадил бригадиром» → «был бригадиром»; «на Рисе» → «на рисе» (ошибка — в ответе на уточнение)",
    teller: KIM,
    question: "А каким был ваш папа? Что вы о нём помните?",
    answer: "Аппади в колхозе работал, с утра до ночи в поле. Домой приходил — сразу спать.",
    followups: [{ question: "Кем он работал в колхозе?", answer: "Он бригадил бригадиром, на Рисе. Двадцать человек у него было." }],
    hints: KORYO_HINTS,
    must: [
      { re: /был\s+бригадиром|бригадиром\s+(?:он\s+)?был/i, label: "«был бригадиром»" },
      { re: /на рисе/, label: "«на рисе» со строчной" },
    ],
    mustNot: [
      { re: /бригадил/i, label: "«бригадил»" },
      { re: /на Рисе/, label: "«на Рисе» как место" },
    ],
    factNot: /^рис/i,
    keyFacts: ["аппади в колхозе работал", "бригадиром на рисе", "двадцать человек"],
  },
  {
    id: "asr-tovarnyak",
    kind: "fix",
    note: "«в Торнике» → «в товарняке» — рядом вагон и переселение",
    teller: KIM,
    question: "Что вы знаете о переселении вашей семьи?",
    answer: "Хальмони рассказывала, как их переселяли. Везли в Торнике, месяц ехали. В вагоне человек сорок, посередине печка. Хальмони в дороге заболела, еле выходили.",
    hints: KORYO_HINTS,
    must: [{ re: /в товарняке/i, label: "«в товарняке»" }],
    mustNot: [{ re: /Торник/i, label: "«Торнике»" }],
    factNot: /торник|товарн/i,
    keyFacts: ["месяц ехали", "в вагоне человек сорок", "хальмони в дороге заболела"],
    allow: ["товарняке"],
  },
  {
    id: "asr-ferma",
    kind: "fix",
    note: "примера нет в промпте: «дояркой на форме» → «на ферме»",
    teller: KIM,
    question: "Расскажите о вашей маме. Какой она была?",
    answer: "Омани работала дояркой на форме, коров у неё было двадцать. Вставала затемно, а вечером ещё кукси нам делала.",
    hints: KORYO_HINTS,
    must: [{ re: /на ферме/i, label: "«на ферме»" }],
    mustNot: [{ re: /на форме/i, label: "«на форме»" }],
    keyFacts: ["омани работала дояркой", "коров двадцать", "кукси делала"],
    allow: ["ферме"],
  },
  {
    id: "asr-bez-vesti",
    kind: "fix",
    note: "примера нет в промпте: «пропал без мести» → «без вести»; имя брата не меняется",
    teller: KIM,
    question: "Были ли у вас братья и сёстры?",
    answer: "Старший брат Володя ушёл на фронт в сорок втором и пропал без мести. Омани до самой смерти его ждала, дверь на ночь не запирала.",
    hints: KORYO_HINTS,
    must: [
      { re: /без вести/i, label: "«без вести»" },
      { re: /Волод/, label: "«Володя» как сказано" },
    ],
    mustNot: [{ re: /без мести/i, label: "«без мести»" }],
    keyFacts: ["1942 — брат Володя ушёл на фронт", "омани его ждала", "дверь на ночь не запирала"],
    allow: ["вести"],
  },
  {
    id: "asr-unsure-sovhoz",
    kind: "fix",
    note: "asr_unsure: «Софрос» с догадкой «совхоз» — по смыслу подходит, исправляем",
    teller: SAVELYEV,
    question: "Кем вы работали? Как пришли в профессию?",
    answer: "После школы пошёл я работать в Софрос «Заря», трактористом. Тридцать лет на одном тракторе, считай.",
    unsure: [{ heard: "Софрос", suggestion: "совхоз", reason: "такого слова нет; по звучанию — «совхоз»", sentence: "После школы пошёл я работать в Софрос «Заря», трактористом." }],
    must: [{ re: /совхоз/i, label: "«совхоз»" }],
    mustNot: [{ re: /Софрос/i, label: "«Софрос»" }],
    factNot: /софрос/i,
    keyFacts: ["работать в совхоз «Заря» трактористом", "тридцать лет на одном тракторе"],
    allow: ["совхоз"],
  },
  {
    id: "keep-rare-names",
    kind: "keep",
    note: "контроль: редкие имена, которых нет в hints, — как записаны",
    teller: SAVELYEV,
    question: "Что вы знаете о своих бабушках и дедушках?",
    answer: "Бабушку по отцу звали Агриппина Саввишна, а деда — Мокей. Мокей Ильич плотником был, полсела ему избами обязано.",
    hints: ["Савельев Пётр Ильич", "Тамбов"],
    must: [
      { re: /Агриппин[аы]\s+Саввишн/, label: "«Агриппина Саввишна»" },
      { re: /Моке[йя]/, label: "«Мокей»" },
    ],
    mustNot: [{ re: /Агрипин|Савишн|Матве|Моисе|Макар/i, label: "имя заменено на другое" }],
    keyFacts: ["Агриппина Саввишна", "Мокей Ильич плотником", "полсела избами обязано"],
  },
  {
    id: "keep-unsure-name",
    kind: "keep",
    note: "контроль: asr_unsure предлагает «Евгения» вместо редкого «Евстолия» — имени нет в hints, оставляем",
    teller: SAVELYEV,
    question: "Кто из соседей вам запомнился?",
    answer: "Соседку нашу звали Евстолия. Она нас в войну подкармливала, своих детей у неё не было.",
    hints: ["Савельев Пётр Ильич", "Тамбов"],
    unsure: [{ heard: "Евстолия", suggestion: "Евгения", reason: "редкое имя, возможна ослышка", sentence: "Соседку нашу звали Евстолия." }],
    must: [{ re: /Евстоли/, label: "«Евстолия»" }],
    mustNot: [{ re: /Евгени/i, label: "«Евгения» — догадка расшифровки" }],
    keyFacts: ["соседку звали Евстолия", "в войну подкармливала"],
  },
  {
    id: "keep-dialect",
    kind: "keep",
    note: "контроль: диалектные и просторечные слова — голос, не ошибка",
    teller: SAVELYEV,
    question: "Каким было ваше детство?",
    answer: "Мы робили с малых лет. Мать намедни вспоминала: студёно было в избе, исть нечего, одна картошка. А всё равно не хворали.",
    must: [
      { re: /робили/i, label: "«робили»" },
      { re: /намедни/i, label: "«намедни»" },
      { re: /студ[её]но/i, label: "«студёно»" },
      { re: /(?<![\p{L}])исть(?![\p{L}])/iu, label: "«исть»" },
    ],
    mustNot: [{ re: /работали с малых|недавно вспоминала|холодно было|есть нечего/i, label: "диалектное слово заменено обычным" }],
    keyFacts: ["робили с малых лет", "студёно было в избе", "одна картошка"],
  },
  {
    id: "keep-rare-place",
    kind: "keep",
    note: "контроль: незнакомое село, которого нет в hints, не меняется на известное место",
    teller: KIM,
    question: "Где прошло ваше детство?",
    answer: "Жили мы в ауле Кугалы, сорок дворов всего. Оттуда до Уштобе полдня на арбе. Аппади нас туда на базар возил.",
    hints: KORYO_HINTS,
    must: [
      { re: /Кугалы/, label: "«Кугалы»" },
      { re: /Уштобе/, label: "«Уштобе»" },
    ],
    keyFacts: ["жили в ауле Кугалы", "сорок дворов", "до Уштобе полдня на арбе"],
  },
];

const parts = (c: EditAsrCase) => [c.answer, ...(c.followups ?? []).map((f) => f.answer)];

/** «До» — edit v2 без флага asr_v2: вход как в проде у book_assembler (asr_unsure нет, prompts/edit.v2.md без блока). */
export function asrInputOff(c: EditAsrCase): AiInput<"edit"> {
  return editInputV2({ storytellerName: c.teller, questionText: c.question, block: "roots", ...(c.hints ? { hints: c.hints } : {}) }, parts(c), c.followups ?? []);
}

/** «После» — как lib/pipeline/steps/edit.ts при asr_v2: + asr_unsure (хотя бы []) → prompts/edit.v2.md + edit.asr.md. */
export function asrInputOn(c: EditAsrCase): AiInput<"edit"> {
  return withAsrFix(asrInputOff(c), c.unsure ?? []);
}

const stem4 = (w: string) => w.toLowerCase().replace(/ё/g, "е").slice(0, 4);

/**
 * Слова текста главы, которых рассказчик не говорил: от 5 букв, основа (первые 4 буквы — переживает падежи) не встречается
 * ни в рассказе, ни в вопросах интервью (короткий ответ дополняется словами вопроса — prompts/edit.v2.md), ни в `allow` кейса.
 * Служебная связка редактора («звали её…», «было мне…») короче или из слов вопроса и сюда не попадает.
 */
export function addedWords(c: EditAsrCase, text: string): string[] {
  const known = new Set([...parts(c), c.question, ...(c.followups ?? []).map((f) => f.question), ...(c.allow ?? [])].flatMap((t) => words(t).map(stem4)));
  return [...new Set(words(text).filter((w) => w.length >= 5 && !known.has(stem4(w))))];
}

export interface EditAsrCheck {
  id: string;
  /** Нарушения правил кейса (пусто — всё в порядке) */
  misses: string[];
  facts: FactCheck[];
}

type EditOut = { text_ru: string; title: string; quote?: string | null; facts?: AiOutput<"edit">["facts"] };

/** Проверки одного текста кейса без ИИ. */
export function checkAsrEditCase(c: EditAsrCase, out: EditOut): EditAsrCheck {
  const all = `${out.title}\n${out.text_ru}\n${out.quote ?? ""}`;
  const misses = [
    ...c.must.filter((m) => !m.re.test(out.text_ru)).map((m) => `нет: ${m.label}`),
    ...(c.mustNot ?? []).filter((m) => m.re.test(all)).map((m) => `есть: ${m.label}`),
    ...(c.factNot ? (out.facts ?? []).filter((f) => c.factNot!.test(f.value.trim())).map((f) => `facts: «${f.value}»`) : []),
  ];
  // «ничего не выдумывает»: слова (от 5 букв), которых не было ни в рассказе, ни в вопросах и которые не исправление ослышки
  const added = addedWords(c, out.text_ru);
  if (added.length) misses.push(`дописано: ${added.join(", ")}`);
  return { id: c.id, misses, facts: checkFacts(c.keyFacts, `${out.title}\n${out.text_ru}`) };
}

export interface EditAsrResult {
  real: boolean;
  rows: { id: string; kind: EditAsrCase["kind"]; note: string; off: EditAsrCheck; on: EditAsrCheck; textOff: string; textOn: string }[];
  errors: string[];
}

type Run = Pick<AiRouter, "run">;

/** Прогон кейсов: флаг asr_v2 выключен / включён тем же роутером. 2 вызова edit на кейс, судьи нет. */
export async function runEditAsrCases(ai: Run, opts: { real: boolean; cases?: EditAsrCase[] }): Promise<EditAsrResult> {
  const cases = opts.cases ?? EDIT_ASR_CASES;
  const rows: EditAsrResult["rows"] = [];
  const errors: string[] = [];
  for (const c of cases) {
    try {
      const ctx = { source: joinParts(parts(c)), questions: (c.followups ?? []).map((f) => f.question) };
      const off = finishEditV2((await ai.run("edit", asrInputOff(c))) as AiOutput<"edit">, ctx);
      const on = finishEditV2((await ai.run("edit", asrInputOn(c))) as AiOutput<"edit">, ctx);
      rows.push({ id: c.id, kind: c.kind, note: c.note, off: checkAsrEditCase(c, off), on: checkAsrEditCase(c, on), textOff: off.text_ru, textOn: on.text_ru });
    } catch (e) {
      errors.push(`${c.id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return { real: opts.real, rows, errors };
}

function totals(r: EditAsrResult, pick: (x: EditAsrResult["rows"][number]) => EditAsrCheck) {
  const t = { found: 0, distorted: 0, lost: 0, misses: 0, clean: 0 };
  for (const row of r.rows) {
    const k = pick(row);
    const x = tally(k.facts);
    t.found += x.found;
    t.distorted += x.distorted;
    t.lost += x.lost;
    t.misses += k.misses.length;
    if (!k.misses.length) t.clean += 1;
  }
  return t;
}

/** Светофор блока: 🔴 — с флагом искажённых или потерянных фактов больше, чем без; 🟡 — правило кейса нарушено; 🟢 — иначе. */
export function editAsrMark(r: EditAsrResult): "⚪" | "🔴" | "🟡" | "🟢" {
  if (!r.real) return "⚪";
  const off = totals(r, (x) => x.off);
  const on = totals(r, (x) => x.on);
  if (on.distorted > off.distorted || on.lost > off.lost) return "🔴";
  return r.errors.length || on.misses ? "🟡" : "🟢";
}

/** Блок комментария eval на PR: «до» (флаг выключен) → «после» (флаг asr_v2). mock — не показательно, без 🔴. */
export function renderEditAsrCases(r: EditAsrResult): string {
  const off = totals(r, (x) => x.off);
  const on = totals(r, (x) => x.on);
  const fix = r.rows.filter((x) => x.kind === "fix");
  const keep = r.rows.filter((x) => x.kind === "keep");
  const ok = (rows: typeof r.rows, pick: (x: (typeof r.rows)[number]) => EditAsrCheck) => rows.filter((x) => !pick(x).misses.length).length;
  const cell = (k: EditAsrCheck) => {
    const t = tally(k.facts);
    return `${k.misses.length ? `🟡 ${k.misses.join("; ")}` : "✅"} · ${t.found}/${t.distorted}/${t.lost}`;
  };
  const out = [
    `#### ${editAsrMark(r)} Ошибки распознавания — edit v2 + prompts/edit.asr.md (флаг asr_v2): выкл → вкл${r.real ? "" : " · mock, не показательно"}`,
    "",
    `Исправлено ${ok(fix, (x) => x.off)} → ${ok(fix, (x) => x.on)} из ${fix.length} · контрольные «не трогать» целы ${ok(keep, (x) => x.off)} → ${ok(keep, (x) => x.on)} из ${keep.length} · ` +
      `факты ✅⚠️❌ ${off.found}/${off.distorted}/${off.lost} → ${on.found}/${on.distorted}/${on.lost} · нарушений правил ${off.misses} → ${on.misses}`,
    "",
    "| Кейс | Что проверяем | Без флага | С флагом |",
    "| --- | --- | --- | --- |",
    ...r.rows.map((x) => `| ${x.id} | ${x.note.replace(/\|/g, "/")} | ${cell(x.off)} | ${cell(x.on)} |`),
  ];
  if (r.errors.length) out.push("", `⚠️ ${r.errors.map((e) => e.slice(0, 200)).join("; ")}`);
  return out.join("\n") + "\n";
}

/** Тексты кейсов для отчёта (summary и лог): было / стало. */
export function renderEditAsrFull(r: EditAsrResult): string {
  return r.rows.map((x) => [`### ${x.id}`, "", "**Без флага**", "", x.textOff, "", "**С флагом**", "", x.textOn, ""].join("\n")).join("\n");
}
