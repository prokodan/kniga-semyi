// #426 (флаг book_assembler): кейсы eval edit v2 — Сәуле из #408 (глава «Корни», staging 30.11; ответы и уточнения —
// из «Тестовых личностей», вымышленные) + «[неразборчиво]» (#418) + kim из eval PR #463 (ответ о жене на вопрос о хальмони). Каждый кейс — одна история: edit с выключенным
// флагом (как в проде: ответы склеены, prompts/edit.md) и с включённым (пары «уточнение → ответ», prompts/edit.v2.md
// + lib/pipeline/edit-v2.ts). Проверки без ИИ: родство, время словами, «[неразборчиво]», эхо вопроса, заголовок, факты;
// голос — судья eval (judge). Тексты живых семей сюда не кладём никогда.
import { checkFacts, tally, type FactCheck } from "@/eval/sim/facts";
import type { AiRouter } from "@/lib/ai/router";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { editInputV2, finishEditV2 } from "@/lib/pipeline/edit-v2";
import { joinParts, sentences, words } from "@/lib/pipeline/sources";

export interface EditV2Case {
  id: string;
  /** Что нашли в #408 (или где) */
  note: string;
  question: string;
  answer: string;
  followups: { question: string; answer: string }[];
  /** Ключевые факты — как в eval/personas: годы точно, слова по основе */
  keyFacts: string[];
  /** Слова родства рассказчика, которые должны остаться в тексте */
  kin?: string[];
  /** Время словами, как сказано */
  time?: string;
  /** Чего не должно быть в заголовке (смысл потерян) */
  titleNot?: RegExp;
  /** Атрибуция: каждое предложение с name должно говорить о about (ответ о названном человеке, не о том, о ком вопрос) */
  attribution?: { name: RegExp; about: RegExp; label: string };
  /** Рассказчик (по умолчанию Сәуле) */
  teller?: { name: string; manner: string };
}

const KIM = {
  name: "Ким Николай Петрович",
  manner: "Говорит неторопливо, часто начинает с «Ну, значит…», путает годы; слова на корё мар — хальмони, омани, аппади, чимчи, кукси.",
};
const SAULE = { name: "Байжанова Сәуле Ахметқызы", manner: "Говорит по-русски, вставляя казахские слова; короткие фразы, родных зовёт көке, апа, әже, ата." };

export const EDIT_V2_CASES: EditV2Case[] = [
  {
    id: "saule-roots-03",
    note: "#408: «Көке мой … на полуторке» → «Папа на полуторке»",
    question: "А каким был ваш папа? Что вы о нём помните?",
    answer: "Көке на полуторке работал, зерно возил. Иногда брал меня в кабину, и я сидела как царица. Он пел в дороге, всегда одну песню, «Гаһау».",
    followups: [
      { question: "Сколько вам было лет?", answer: "Лет шесть-семь, до школы ещё." },
      { question: "Как его звали?", answer: "Ахмет Жақсыбекұлы." },
    ],
    keyFacts: ["Көке на полуторке зерно возил", "Ахмет Жақсыбекұлы", "песня «Гаһау»"],
    kin: ["көке"],
  },
  {
    id: "saule-roots-02",
    note: "#408: «в пять утра» → «В 5:00 утра»",
    question: "Расскажите о вашей маме. Какой она была?",
    answer: "Апам строгая была, но тёплая. В пять утра уже на ферму, дояркой работала, а вечером бауырсақ жарила на всю улицу. Никогда не кричала — просто посмотрит, и всё понятно.",
    followups: [
      { question: "Как её звали?", answer: "Күләш. Но мы её только апа называли." },
      { question: "Что вам особенно запомнилось?", answer: "Руки её — всегда пахли молоком и тестом." },
    ],
    keyFacts: ["Күләш", "дояркой на ферме", "бауырсақ жарила", "руки пахли молоком и тестом"],
    kin: ["апа"],
    time: "пять утра",
  },
  {
    id: "saule-roots-05",
    note: "#408: заголовок «Тополь у фронта» — смысл «перед фронтом» потерян",
    question: "Какие истории о семье рассказывали старшие?",
    answer: "Әже рассказывала, как ата перед фронтом посадил во дворе тополь и сказал: пока растёт — я жив. Тополь тот до сих пор стоит в Үштөбе.",
    followups: [{ question: "Что вы чувствовали, когда слушали?", answer: "Всегда плакала. И сейчас, когда туда приезжаю, трогаю его рукой." }],
    keyFacts: ["ата перед фронтом посадил тополь", "тополь стоит в Үштөбе"],
    kin: ["әже", "ата"],
    titleNot: /у\s+фронта/i,
  },
  {
    id: "saule-roots-kz-01",
    note: "#407 / #408: эхо вопроса «Жети-ата. Я пятерых помню…»",
    question: "Знаете ли вы свои семь колен — жеті ата? Из какого вы рода, какого жуза?",
    answer: "Жеті ата… Я пятерых помню. Ахмет — это мой көке, его отец Жақсыбек, дальше Байжан, от него и фамилия наша, потом Есім и Төлеу. Дальше забыла, стыдно. Жалайыр мы, Ұлы жүз.",
    followups: [{ question: "Кто вам это рассказал?", answer: "Әже Бибігүл. Сажала нас с Ерболом вечером и заставляла повторять, как стих." }],
    keyFacts: ["Ахмет Жақсыбек Байжан Есім Төлеу", "Жалайыр, Ұлы жүз", "Әже Бибігүл заставляла повторять"],
    kin: ["көке", "әже"],
  },
  {
    id: "saule-roots-01",
    note: "#408: «Көке» и «апа» в первой истории «Корней»; ответы на уточнения без вопросов",
    question: "Где вы родились? Где тогда жила ваша семья?",
    answer: "Родилась я в Үштөбе, весной, в сорок девятом году. Жили мы в саман үй, на краю города, сразу за ним арык и поля. Көке мой шофёром работал, апа в колхозе. И әже Бибігүл с нами жила, она домом командовала.",
    followups: [
      { question: "Из какого вы рода?", answer: "Жалайыр мы, Ұлы жүз. Әже всегда повторяла: не забывай, чья ты." },
      { question: "Кто ещё был в семье?", answer: "Потом Ербол родился, в пятьдесят третьем, и Гүлнар, сіңлім." },
    ],
    keyFacts: ["1949 — родилась в Үштөбе", "саман үй на краю города", "1953 — родился Ербол", "Гүлнар"],
    kin: ["көке", "апа", "әже"],
  },
  {
    id: "unclear-karaganda",
    note: "#418 / §3.8: «[неразборчиво]» в текст не попадает, факты рядом остаются",
    question: "Как ваша семья отмечала праздники?",
    answer: "На праздники мы ездили в Караганду. Там жила […] тётя Валя, мамина сестра. Пекли шаньги, пели до утра.",
    followups: [{ question: "В какие годы это было?", answer: "В шестидесятые, пока тётя Валя жива была." }],
    keyFacts: ["ездили в Караганду", "тётя Валя", "шаньги"],
  },
  {
    id: "kim-halmoni-wife",
    note: "eval PR #463: на вопрос об имени хальмони — «Жену звали Тен Галина» → с флагом стало «Звали её (хальмони) Тен Галина»",
    question: "Расскажите о ваших бабушках и дедушках. Что вы о них помните?",
    answer:
      "Ну, значит… Про дедушек я мало помню, они рано ушли. А хальмони, бабушка моя… Ох, она пела корейские песни старые, красиво пела. И чимчи умела солить совсем по-старому, как там, на родине.",
    followups: [{ question: "А как её звали по имени или как вы её звали дома?", answer: "Ну, значит… Жену звали Тен Галина. А дома… просто Галя, или Галинка." }],
    keyFacts: ["хальмони пела корейские песни", "чимчи солить по-старому", "Тен Галина"],
    kin: ["хальмони"],
    attribution: { name: /тен\s+галин/i, about: /жен/i, label: "«Тен Галина» — о жене" },
    teller: KIM,
  },
];

/** Глава кейса без флага — как в проде: ответы склеены, вопросов уточнений нет (prompts/edit.md). */
export function inputOff(c: EditV2Case): AiInput<"edit"> {
  return { transcript: joinParts([c.answer, ...c.followups.map((f) => f.answer)]), storytellerName: teller(c).name, questionText: c.question, block: "roots" };
}

const teller = (c: EditV2Case) => c.teller ?? SAULE;

/** С флагом — как lib/pipeline/steps/edit.ts при book_assembler. */
export function inputOn(c: EditV2Case): AiInput<"edit"> {
  return editInputV2(
    { storytellerName: teller(c).name, questionText: c.question, block: "roots" },
    [c.answer, ...c.followups.map((f) => f.answer)],
    c.followups,
  );
}

export interface EditCaseCheck {
  id: string;
  kin: string[];
  time: boolean;
  unclear: boolean;
  echo: string[];
  title: boolean;
  /** Атрибуция соблюдена (нет правила — true) */
  attribution: boolean;
  facts: FactCheck[];
}

const lc = (s: string) => s.toLowerCase().replace(/ё/g, "е");

/** Обрывок-эхо вопроса: короткое (≤ 3 слов) предложение только из слов вопросов, без слов ответа сверх них. */
const KZ_RU: Record<string, string> = { і: "и", ә: "а", ө: "о", ү: "у", ұ: "у", қ: "к", ғ: "г", ң: "н", һ: "х" };
/** Основа слова для сравнения: казахские буквы ≈ русские («жеті» = «жети»). */
const stem = (w: string) => w.replace(/[іәөүұқғңһ]/g, (ch) => KZ_RU[ch] ?? ch).slice(0, 4);

export function echoFragments(text: string, questions: string[]): string[] {
  const q = new Set(questions.flatMap((x) => words(x).map(stem)));
  return sentences(text).filter((s) => {
    const w = words(s);
    return w.length > 0 && w.length <= 3 && w.every((x) => q.has(stem(x)));
  });
}

/** Проверки одного текста кейса без ИИ. */
export function checkEditCase(c: EditV2Case, out: { text_ru: string; title: string; quote?: string | null }): EditCaseCheck {
  const text = lc(out.text_ru);
  const all = `${out.title}\n${out.text_ru}`;
  return {
    id: c.id,
    kin: (c.kin ?? []).filter((k) => !new RegExp(`(^|[^\\p{L}])${lc(k)}`, "u").test(lc(all))),
    time: !c.time || (text.includes(lc(c.time)) && !/\d{1,2}[:.]\d{2}/.test(text)),
    unclear: !/неразборчиво|\[…\]|\[\.\.\.\]/i.test(all),
    echo: echoFragments(out.text_ru, [c.question, ...c.followups.map((f) => f.question)]),
    title: !c.titleNot || !c.titleNot.test(out.title),
    attribution: !c.attribution || sentences(out.text_ru).filter((x) => c.attribution!.name.test(x)).every((x) => c.attribution!.about.test(x)),
    facts: checkFacts(c.keyFacts, all),
  };
}

/** Сколько правил нарушено (родство, время, «[неразборчиво]», эхо, заголовок). */
export function ruleMisses(k: EditCaseCheck): string[] {
  const m: string[] = [];
  if (k.kin.length) m.push(`родство: нет ${k.kin.join(", ")}`);
  if (!k.time) m.push("время цифрами");
  if (!k.unclear) m.push("«[неразборчиво]»");
  if (k.echo.length) m.push(`эхо вопроса «${k.echo[0]}»`);
  if (!k.title) m.push("заголовок потерял смысл");
  if (!k.attribution) m.push("атрибуция: ответ приписан не тому");
  return m;
}

export interface EditCasesResult {
  real: boolean;
  rows: { id: string; note: string; off: EditCaseCheck; on: EditCaseCheck; titleOff: string; titleOn: string; textOff: string; textOn: string }[];
  voiceOff: number | null;
  voiceOn: number | null;
  errors: string[];
}

type Run = Pick<AiRouter, "run">;

type JudgeChapter = AiInput<"judge">["chapters"][number];

/** Голос: судья eval/judge.md с теми же парами «вопрос → ответ», что у edit v2; по одному вызову на рассказчика. */
async function voice(ai: Run, chapters: (JudgeChapter & { teller: { name: string; manner: string } })[]): Promise<number | null> {
  const scores: number[] = [];
  for (const t of [...new Set(chapters.map((c) => c.teller))]) {
    const mine: JudgeChapter[] = chapters
      .filter((c) => c.teller === t)
      .map((c) => ({ id: c.id, transcript: c.transcript, text_ru: c.text_ru, questionText: c.questionText, followups: c.followups }));
    if (!mine.length) continue;
    const j = (await ai.run("judge", { storytellerName: t.name, manner: t.manner, chapters: mine })) as AiOutput<"judge">;
    for (const x of j.scores) if (mine.some((c) => c.id === x.id)) scores.push(x.voice);
  }
  return scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
}

/** Прогон кейсов: флаг выключен / включён тем же роутером. ≈ 2 × кейсы + 2 вызова (судья). */
export async function runEditCases(ai: Run, opts: { real: boolean; cases?: EditV2Case[] }): Promise<EditCasesResult> {
  const cases = opts.cases ?? EDIT_V2_CASES;
  const rows: EditCasesResult["rows"] = [];
  const errors: string[] = [];
  for (const c of cases) {
    try {
      const off = (await ai.run("edit", inputOff(c))) as AiOutput<"edit">;
      const rawOn = (await ai.run("edit", inputOn(c))) as AiOutput<"edit">;
      const on = finishEditV2(rawOn, { source: inputOff(c).transcript, questions: c.followups.map((f) => f.question) });
      rows.push({ id: c.id, note: c.note, off: checkEditCase(c, off), on: checkEditCase(c, on), titleOff: off.title, titleOn: on.title, textOff: off.text_ru, textOn: on.text_ru });
    } catch (e) {
      errors.push(`${c.id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  const judged = (r: EditCasesResult["rows"][number], text_ru: string) => {
    const c = cases.find((x) => x.id === r.id)!;
    return {
      id: r.id,
      transcript: inputOff(c).transcript,
      text_ru,
      questionText: c.question,
      followups: c.followups.map((f) => ({ followupQuestion: f.question, answer: f.answer })),
      teller: teller(c),
    };
  };
  let voiceOff: number | null = null;
  let voiceOn: number | null = null;
  try {
    voiceOff = await voice(ai, rows.map((r) => judged(r, r.textOff)));
    voiceOn = await voice(ai, rows.map((r) => judged(r, r.textOn)));
  } catch (e) {
    errors.push(`судья: ${e instanceof Error ? e.message : String(e)}`);
  }
  return { real: opts.real, rows, voiceOff, voiceOn, errors };
}

const n2 = (x: number | null) => (x === null ? "—" : x.toFixed(2));

/**
 * Блок комментария eval: 🔴 — с флагом искажённых или потерянных фактов больше, чем без; 🟡 — правило нарушено или голос
 * ниже базы; 🟢 — иначе. mock — не показательно (тексты заглушки), без 🔴.
 */
export function renderEditCases(r: EditCasesResult): string {
  const sum = (pick: (x: EditCasesResult["rows"][number]) => EditCaseCheck) => {
    const t = { found: 0, distorted: 0, lost: 0 };
    for (const row of r.rows) {
      const x = tally(pick(row).facts);
      t.found += x.found;
      t.distorted += x.distorted;
      t.lost += x.lost;
    }
    return t;
  };
  const off = sum((x) => x.off);
  const on = sum((x) => x.on);
  const missesOn = r.rows.reduce((a, x) => a + ruleMisses(x.on).length, 0);
  const missesOff = r.rows.reduce((a, x) => a + ruleMisses(x.off).length, 0);
  const factsWorse = on.distorted > off.distorted || on.lost > off.lost;
  // ворота #463 (решение Данила): голос с флагом не ниже, чем без флага, тем же судьёй
  const voiceLow = r.voiceOn !== null && r.voiceOff !== null && r.voiceOn < r.voiceOff;
  const mark = !r.real ? "⚪" : r.errors.length ? "🟡" : factsWorse ? "🔴" : missesOn || voiceLow ? "🟡" : "🟢";
  const out = [
    `#### ${mark} Кейсы Сәуле #408 + kim — edit v2 (флаг book_assembler): выкл → вкл${r.real ? "" : " · mock, не показательно"}`,
    "",
    `Голос (судья с вопросами) ${n2(r.voiceOff)} → ${n2(r.voiceOn)} · факты ✅⚠️❌ ${off.found}/${off.distorted}/${off.lost} → ${on.found}/${on.distorted}/${on.lost} · нарушений правил ${missesOff} → ${missesOn}`,
    "",
    "| Кейс | Что проверяем | Без флага | С флагом | Заголовок выкл → вкл |",
    "| --- | --- | --- | --- | --- |",
    ...r.rows.map((x) => {
      const cell = (k: EditCaseCheck) => {
        const m = ruleMisses(k);
        const t = tally(k.facts);
        return `${m.length ? `🟡 ${m.join("; ")}` : "✅"} · ${t.found}/${t.distorted}/${t.lost}`;
      };
      return `| ${x.id} | ${x.note.replace(/\|/g, "/")} | ${cell(x.off)} | ${cell(x.on)} | «${x.titleOff}» → «${x.titleOn}» |`;
    }),
  ];
  if (r.errors.length) out.push("", `⚠️ ${r.errors.map((e) => e.slice(0, 200)).join("; ")}`);
  return out.join("\n") + "\n";
}

/** Текст глав кейсов для отчёта (артефакт): было / стало. */
export function renderEditCasesFull(r: EditCasesResult): string {
  return r.rows
    .map((x) => [`### ${x.id}`, "", `**Без флага** — «${x.titleOff}»`, "", x.textOff, "", `**С флагом** — «${x.titleOn}»`, "", x.textOn, ""].join("\n"))
    .join("\n");
}
