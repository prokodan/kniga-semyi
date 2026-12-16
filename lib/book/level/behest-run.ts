// #548 (флаг book_assembler): перевод фраз «Наказа внукам» на язык книги — тем же переводом главы и с теми же
// проверками. Фразы идут одним «текстом главы» (фраза = абзац): перевод обязан вернуть столько же абзацев; правила без
// ИИ (kr-check / kk-check, годы, старшинство), имена по словарю семьи (#529), потом обратный перевод другой моделью
// (#494). Годен перевод фразы или нет — решает код:
//   • перевод не прошёл проверки главы (флажки major, абзацев не столько же) — годных нет;
//   • имя фразы не по словарю семьи — эта фраза не годна;
//   • обратный перевод: флажок major указывает на фрагмент — не годна фраза с этим фрагментом; major без фрагмента или
//     смысл ≤ 3 — не годен весь перевод.
// Негодная фраза остаётся только на языке рассказа — вставка не пропадает. Без базы: сервер (job.ts) и eval.
import type { AiRouter } from "@/lib/ai/router";
import { mentionsRu } from "@/lib/pipeline/name-dict";
import type { NamePair } from "@/lib/pipeline/names";
import type { BookLang } from "@/lib/types";
import { BACK_MEANING_REVIEW, backTranslateChapter } from "../assemble/back";
import { translateChapter } from "../assemble/translate";

type Ai = Pick<AiRouter, "run" | "runWithMeta">;
type RunOpts = Parameters<AiRouter["run"]>[2];

export interface BehestTranslateInput {
  /** Фразы дословно, на языке рассказа */
  phrases: readonly string[];
  /** Язык фраз (Л2b-1: любой язык книги — язык оригинала главы) */
  from: BookLang;
  /** Язык перевода */
  lang: BookLang;
  names: NamePair[];
  required: NamePair[];
}

export interface BehestTranslated {
  /** Перевод каждой фразы; null — годного перевода нет */
  texts: (string | null)[];
  /** Почему фразы без перевода (для логов и отчёта eval) */
  reasons: string[];
  /** Модель перевода и модель проверки */
  models: { translate?: string; back?: string };
}

const compact = (s: string) => s.replace(/\s+/g, "");
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export async function translateBehest(ai: Ai, input: BehestTranslateInput, opts?: RunOpts & { avoidModels?: readonly string[] }): Promise<BehestTranslated> {
  const n = input.phrases.length;
  const none = (reason: string): BehestTranslated => ({ texts: input.phrases.map(() => null), reasons: [reason], models: {} });
  if (!n) return { texts: [], reasons: [], models: {} };
  const { avoidModels, ...runOpts } = opts ?? {};
  const t = await translateChapter(
    ai,
    {
      lang: input.lang,
      from: input.from,
      block: "legacy",
      chapter: { paragraphs: input.phrases.map((text) => ({ text: oneLine(text), ladder: false, stories: [] })), captions: [], epigraph: "", subtitle: "" },
      names: input.names,
      required: input.required,
    },
    runOpts,
  );
  const parts = t.text.split(/\n{2,}/).map(oneLine).filter(Boolean);
  if (!t.ok || parts.length !== n) return none(`перевод не прошёл проверки: ${t.flags.filter((f) => f.severity === "major").map((f) => f.detail).join("; ").slice(0, 200) || `абзацев ${parts.length} вместо ${n}`}`);
  const texts: (string | null)[] = [...parts];
  const reasons: string[] = [];
  // имена по словарю (#529): фраза, где названо имя с расхождением, — без перевода
  for (const e of t.nameErrors) {
    input.phrases.forEach((p, i) => {
      if (texts[i] !== null && mentionsRu(p, e.ru)) {
        texts[i] = null;
        reasons.push(`«${e.ru}» не по словарю семьи (${e.ko})`);
      }
    });
  }
  // обратный перевод есть только у ru → ko и ru → kk (Л2b-1: en / uk — без него, как kk → ru)
  if (input.lang === "ru" || input.from !== "ru" || (input.lang !== "ko" && input.lang !== "kk")) return { texts, reasons, models: {} };
  // обратный перевод другой моделью (#494) — только то, что ещё годно
  const alive = texts.map((x, i) => (x === null ? -1 : i)).filter((i) => i >= 0);
  if (!alive.length) return { texts, reasons, models: {} };
  const back = await backTranslateChapter(
    ai,
    { id: "legacy:behest", lang: input.lang, textRu: alive.map((i) => oneLine(input.phrases[i]!)).join("\n\n"), text: alive.map((i) => texts[i]!).join("\n\n") },
    { ...runOpts, ...(avoidModels?.length ? { avoidModels } : {}) },
  );
  if (back.meaning !== null && back.meaning <= BACK_MEANING_REVIEW) {
    for (const i of alive) texts[i] = null;
    reasons.push(`обратный перевод: смысл ${back.meaning} из 5`);
    return { texts, reasons, models: { back: back.model } };
  }
  for (const f of back.major) {
    const frag = compact(f.fragment);
    const hit = frag ? alive.filter((i) => texts[i] !== null && compact(texts[i]!).includes(frag)) : [];
    // фрагмент не нашёлся ни в одной фразе — не знаем, какая из них неверна: без перевода все
    for (const i of hit.length ? hit : alive) texts[i] = null;
    reasons.push(`обратный перевод: ${f.issue}`.slice(0, 200));
  }
  return { texts, reasons, models: { back: back.model } };
}
