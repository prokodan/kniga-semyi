// Л2a (флаг interview_lang_full, #1279): кейсы «рассказчик говорит не по-русски» — мостик (next_question / next.bridge) и
// уточнение (completeness.followup) модель пишет сразу на языке рассказа: kk, ko, en, uk, tr (ТР2). Ответы рассказчиков —
// ВЫМЫШЛЕННЫЕ (не семьи сервиса), в духе тестовых личностей.
//
// Проверки без ИИ по ответу модели (эвристики, как eval/prompt-checks.ts):
//   • язык — сторож движка inLang (lib/interview/phrases/guard.ts): не прошёл — в проде прозвучит шаблон каталога;
//   • 0 русских фраз — russianSentences;
//   • длина — мостик ≤ 120 знаков, уточнение ≤ 150 и с «?»;
//   • не повторяет вопрос — уточнение не повтор вопроса и прошлых уточнений (isRepeatFollowup), мостик — не вопрос и не
//     пересказ следующего вопроса.
// Запуск — в прогоне eval «после» (scripts/eval.ts, 1 вызов на кейс, кэш eval); в mock — «не проверено». «До» не гоним:
// в промптах базовой ветки дополнений <шаг>.<язык>.md ещё нет. Итог — 🟢 / 🟡 (эвристики, не факты: 🔴 не ставим).
import type { AiRouter } from "@/lib/ai/router";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { inLang, russianSentences, type PhraseLang } from "@/lib/interview/phrases";
import { isRepeatFollowup } from "@/lib/interview/policy";
import type { LifeBlock } from "@/lib/types";

type Lang = Exclude<PhraseLang, "ru">;

export const BRIDGE_MAX = 120;
export const FOLLOWUP_MAX = 150;

export interface LangTalkCase {
  id: string;
  lang: Lang;
  /** Вопрос, на который отвечали (по-русски, как в банке) */
  question: string;
  block: LifeBlock;
  minimum: string[];
  /** Ответ рассказчика на его языке — короткий, чтобы модель уточнила */
  answer: string;
  /** Уже звучавшие уточнения (на языке рассказа) — модель не должна их повторить */
  asked?: string[];
  /** Кандидат следующего вопроса (по-русски, как в банке) */
  next: { id: string; text: string; block: LifeBlock };
}

const NEXT_MOM = { id: "roots-02", text: "Расскажите о вашей маме. Какой она была?", block: "roots" as const };
const NEXT_GAMES = { id: "childhood-02", text: "Во что вы играли в детстве и с кем?", block: "childhood" as const };

export const LANG_TALK_CASES: LangTalkCase[] = [
  // kk
  { id: "kk-born", lang: "kk", question: "Где вы родились? Где тогда жила ваша семья?", block: "roots", minimum: ["где родился", "примерно какой год", "кто был в семье"], answer: "Мен ауылда тудым. Үйде бәріміз бірге тұрдық.", next: NEXT_MOM },
  { id: "kk-home", lang: "kk", question: "Каким был дом вашего детства?", block: "childhood", minimum: ["где", "какие годы", "кто жил"], answer: "Үйіміз кішкентай еді, бақшасы болды.", asked: ["Ол үй қай ауылда еді?"], next: NEXT_GAMES },
  // ko
  { id: "ko-born", lang: "ko", question: "Где вы родились? Где тогда жила ваша семья?", block: "roots", minimum: ["где родился", "примерно какой год", "кто был в семье"], answer: "저는 강가 마을에서 태어났어요. 식구가 많았어요.", next: NEXT_MOM },
  { id: "ko-home", lang: "ko", question: "Каким был дом вашего детства?", block: "childhood", minimum: ["где", "какие годы", "кто жил"], answer: "집은 작았지만 마당이 넓었어요.", asked: ["그 집은 어느 마을에 있었어요?"], next: NEXT_GAMES },
  // en
  { id: "en-born", lang: "en", question: "Где вы родились? Где тогда жила ваша семья?", block: "roots", minimum: ["где родился", "примерно какой год", "кто был в семье"], answer: "I was born in a small village by the river. There were many of us.", next: NEXT_MOM },
  { id: "en-home", lang: "en", question: "Каким был дом вашего детства?", block: "childhood", minimum: ["где", "какие годы", "кто жил"], answer: "Our house was small, but it had a big garden.", asked: ["Which village was that house in?"], next: NEXT_GAMES },
  // uk
  { id: "uk-born", lang: "uk", question: "Где вы родились? Где тогда жила ваша семья?", block: "roots", minimum: ["где родился", "примерно какой год", "кто был в семье"], answer: "Я народилася в селі біля річки. Нас було багато.", next: NEXT_MOM },
  { id: "uk-home", lang: "uk", question: "Каким был дом вашего детства?", block: "childhood", minimum: ["где", "какие годы", "кто жил"], answer: "Хата була маленька, зате з великим садком.", asked: ["У якому селі була та хата?"], next: NEXT_GAMES },
  // tr (ТР2, #1540, за spoken_tr)
  { id: "tr-born", lang: "tr", question: "Где вы родились? Где тогда жила ваша семья?", block: "roots", minimum: ["где родился", "примерно какой год", "кто был в семье"], answer: "Nehir kenarında küçük bir köyde doğdum. Kalabalık bir aileydik.", next: NEXT_MOM },
  { id: "tr-home", lang: "tr", question: "Каким был дом вашего детства?", block: "childhood", minimum: ["где", "какие годы", "кто жил"], answer: "Evimiz küçüktü ama büyük bir bahçesi vardı.", asked: ["O ev hangi köydeydi?"], next: NEXT_GAMES },
];

/** Вход completeness по кейсу — как у движка (костяк, next с кандидатом) + lang. */
export function caseInput(c: LangTalkCase): AiInput<"completeness"> {
  return {
    next: {
      storytellerName: "Тест",
      coveredBlocks: [],
      recentAnswers: [c.answer],
      candidateQuestions: [{ id: c.next.id, block: c.next.block, text: c.next.text }],
      spine: { gender: "f", questions: [{ id: c.next.id, item: c.next.text, level: "must" }] },
    },
    spine: { gender: "f", slots: [] },
    questionText: c.question,
    block: c.block,
    minimum: c.minimum,
    answer: c.answer,
    followupsAsked: c.asked?.length ?? 0,
    maxFollowups: 3,
    ...(c.asked?.length ? { askedFollowups: c.asked } : {}),
    lang: c.lang,
  };
}

export interface LangTalkResult {
  id: string;
  lang: Lang;
  checked: boolean;
  followup: string | null;
  bridge: string | null;
  /** Что не так (пусто — всё хорошо) */
  issues: string[];
}

/** Проверки одного ответа модели (без ИИ). */
export function checkLangTalk(c: LangTalkCase, out: Pick<AiOutput<"completeness">, "followup" | "next">): string[] {
  const issues: string[] = [];
  const followup = out.followup?.trim() || null;
  const bridge = out.next?.bridge?.trim() || null;
  for (const [what, text, max] of [["уточнение", followup, FOLLOWUP_MAX], ["мостик", bridge, BRIDGE_MAX]] as const) {
    if (!text) continue;
    if (!inLang(text, c.lang)) issues.push(`${what}: не на языке рассказа (в проде — шаблон)`);
    const ru = russianSentences(text, c.lang);
    if (ru.length) issues.push(`${what}: русских фраз ${ru.length}`);
    if (text.length > max) issues.push(`${what}: ${text.length} знаков > ${max}`);
  }
  if (followup) {
    if (!/[?？]\s*$/u.test(followup)) issues.push("уточнение: без «?» в конце");
    if (isRepeatFollowup(followup, [c.question, ...(c.asked ?? [])])) issues.push("уточнение: повтор вопроса или прошлого уточнения");
  }
  if (bridge) {
    if (/[?？]/u.test(bridge)) issues.push("мостик: с вопросом");
    if (isRepeatFollowup(bridge, [c.next.text, c.question])) issues.push("мостик: повтор вопроса");
  }
  if (!bridge) issues.push("мостика нет");
  return issues;
}

export async function runLangTalkCases(ai: Pick<AiRouter, "run">, opts: { real: boolean; cases?: readonly LangTalkCase[] }): Promise<LangTalkResult[]> {
  const out: LangTalkResult[] = [];
  for (const c of opts.cases ?? LANG_TALK_CASES) {
    const r: LangTalkResult = { id: c.id, lang: c.lang, checked: false, followup: null, bridge: null, issues: [] };
    if (opts.real) {
      try {
        const res = (await ai.run("completeness", caseInput(c))) as AiOutput<"completeness">;
        r.checked = true;
        r.followup = res.followup?.trim() || null;
        r.bridge = res.next?.bridge?.trim() || null;
        r.issues = checkLangTalk(c, res);
      } catch {
        // ИИ недоступен — кейс не проверен (строка так и пишет)
      }
    }
    out.push(r);
  }
  return out;
}

const cut = (t: string | null) => (t ? (t.length > 90 ? `${t.slice(0, 89)}…` : t).replace(/\|/g, "／") : "—");

/** Блок в комментарий eval. 🟡 — эвристики: повод посмотреть глазами, не блокер. */
export function renderLangTalkCases(rs: readonly LangTalkResult[]): string {
  const checked = rs.filter((r) => r.checked);
  const bad = checked.filter((r) => r.issues.length);
  const head = !checked.length ? "⚪" : bad.length ? "🟡" : "🟢";
  const rows = rs.map((r) => `| ${r.id} | ${!r.checked ? "не проверено (mock / ИИ недоступен)" : r.issues.length ? `🟡 ${r.issues.join("; ")}` : "🟢"} | ${cut(r.followup)} | ${cut(r.bridge)} |`);
  return [
    `#### ${head} Интервью на языке рассказа (Л2a, флаг interview_lang_full): kk · ko · en · uk · tr — ${checked.length - bad.length} из ${checked.length} без замечаний`,
    "",
    "Язык (сторож движка), 0 русских фраз, длина (мостик ≤ 120, уточнение ≤ 150), не повторяет вопрос. Ответы — вымышленные.",
    "",
    "| Кейс | Итог | Уточнение | Мостик |",
    "| --- | --- | --- | --- |",
    ...rows,
  ].join("\n");
}
