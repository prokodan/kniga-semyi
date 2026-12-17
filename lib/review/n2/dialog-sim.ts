// Л4d (#1314, флаг review_v2): «Живой диалог» — смоделированное интервью вымышленного персонажа eval движком Л2a вместо
// реплик из каталога. Как в проде (lib/interview/engine.ts, флаг interview_lang_full): вопрос раздела звучит на языке
// рассказа → персонаж отвечает (его ответ из eval/personas/langs) → шаг completeness с `lang` пишет уточнение и мостик сразу
// на языке → сторож движка inLang: не на том языке — звучит шаблон каталога (как в проде) → персонаж отвечает на уточнение
// (сценарий персонажа) → мостик к следующему вопросу.
// Режим ИИ: заглушка (бесплатно, по умолчанию) или модель — только по кнопке с ценой (meter.ts). Живых семей нет и не будет.
// Без server-only: чистая логика (тесты); ИИ передаёт вызывающий.
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { QUESTIONS } from "@/content/questions/bank";
import { inLang, type PhraseLang } from "@/lib/interview/phrases";
import type { LifeBlock, ReviewTaskLang } from "@/lib/types";
import { phraseCards } from "@/app/review/_lib/v2/materials";
import type { LangPersona } from "@/eval/lang-paths";
import { metered, type Ai, type Spend } from "./meter";

/** Метка карточек смоделированного диалога (review_items.prompt_version) */
export const DIALOG_SIM_TAG = "dialog:sim";
/** Сколько рассказов раздела проходим: 3 вопроса → до 9 реплик ведущего */
export const SIM_STORIES = 3;

export interface SimTurn {
  ref: string;
  /** question — вопрос раздела, reask — уточнение модели, bridge — мостик модели */
  group: "question" | "reask" | "bridge";
  /** Реплика ведущего на языке рассказа */
  text: string;
  /** Ответ персонажа на эту реплику (на его языке); у мостика — пусто */
  said: string;
  /** Реплика модели не прошла сторож языка — звучит шаблон каталога (как в проде) */
  template: boolean;
}

export interface DialogSim {
  persona: string;
  lang: ReviewTaskLang;
  block: LifeBlock;
  turns: SimTurn[];
  mode: "mock" | "real";
  usd: number;
  calls: number;
}

const MINIMUM_FALLBACK = ["где и когда это было", "кто был рядом"];
const minimumOf = (questionId: string) => QUESTIONS.find((q) => q.id === questionId)?.minimum ?? MINIMUM_FALLBACK;
const ruQuestion = (questionId: string, fallback: string) => QUESTIONS.find((q) => q.id === questionId)?.ru ?? fallback;

/** Шаблон каталога движка на языке (как engine.ts, когда реплика модели не на языке рассказа). */
function template(lang: ReviewTaskLang, group: "reask" | "bridge", k: number): string | null {
  const pool = phraseCards(lang).filter((c) => c.group === group);
  return pool.length ? pool[k % pool.length]!.text : null;
}

/** Раздел для диалога: первый, где у персонажа ≥ 2 рассказа (иначе первый). */
export function simBlock(p: LangPersona): LifeBlock | null {
  return (p.chapters.find((c) => c.stories.length >= 2) ?? p.chapters[0])?.block ?? null;
}

export async function simulateDialog(p: LangPersona, o: { ai: Ai; real: boolean; block?: LifeBlock }): Promise<DialogSim> {
  const lang = p.lang as ReviewTaskLang;
  const block = o.block ?? simBlock(p);
  const ch = p.chapters.find((c) => c.block === block);
  if (!block || !ch) throw new Error("У персонажа нет рассказов для диалога");
  const spend: Spend = { usd: 0, calls: 0 };
  const ai = metered(o.ai, spend);
  const stories = ch.stories.slice(0, SIM_STORIES);
  const turns: SimTurn[] = [];
  const asked: string[] = [];
  const earlier: string[] = [];
  for (let i = 0; i < stories.length; i++) {
    const s = stories[i]!;
    const next = stories[i + 1] ?? null;
    turns.push({ ref: `${p.key}:${s.questionId}`, group: "question", text: s.question, said: s.answer, template: false });
    const input: AiInput<"completeness"> = {
      ...(next
        ? {
            next: {
              storytellerName: p.name,
              coveredBlocks: [],
              recentAnswers: [s.answer].slice(-5),
              candidateQuestions: [{ id: next.questionId, block, text: ruQuestion(next.questionId, next.question) }],
            },
          }
        : {}),
      questionText: ruQuestion(s.questionId, s.question),
      block,
      minimum: minimumOf(s.questionId),
      answer: s.answer,
      followupsAsked: 0,
      maxFollowups: 1,
      ...(asked.length ? { askedFollowups: asked.slice(-30) } : {}),
      ...(earlier.length ? { earlierAnswers: earlier.slice(-30) } : {}),
      lang: lang as Exclude<PhraseLang, "ru">,
    };
    let out: Partial<Pick<AiOutput<"completeness">, "followup" | "next">> = {};
    try {
      out = (await ai.run("completeness", input)) as AiOutput<"completeness">;
    } catch {
      out = {}; // ИИ недоступен — как в проде: уточнения нет, мостик — шаблон
    }
    earlier.push(s.answer);
    const fu = out.followup?.trim() || null;
    if (fu && s.followups.length) {
      const ok = inLang(fu, lang as PhraseLang);
      const text = ok ? fu : template(lang, "reask", i);
      if (text) {
        asked.push(text);
        const said = s.followups[0]!.answer;
        turns.push({ ref: `${p.key}:${s.questionId}:fu`, group: "reask", text, said, template: !ok });
        earlier.push(said);
      }
    }
    if (next) {
      const br = out.next?.bridge?.trim() || null;
      const ok = Boolean(br && inLang(br, lang as PhraseLang));
      const text = ok ? br! : template(lang, "bridge", i);
      if (text) turns.push({ ref: `${p.key}:${s.questionId}:br`, group: "bridge", text, said: "", template: !ok });
    }
  }
  return { persona: p.key, lang, block, turns, mode: o.real ? "real" : "mock", usd: Number(spend.usd.toFixed(5)), calls: spend.calls };
}
