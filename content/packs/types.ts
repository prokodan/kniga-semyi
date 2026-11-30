// Культурные пакеты банка вопросов (#230, docs/v2/LANGUAGES.md §2): костяк general + слои-патчи.
import type { LifeBlock } from "@/lib/types";

/** Языки, на которых пишутся тексты вопросов. */
export type PackLang = "ru" | "ko" | "kk";
export type PackText = { ru: string } & Partial<Record<Exclude<PackLang, "ru">, string>>;

/** Вопрос костяка или вопрос, который слой добавляет. */
export interface PackQuestion {
  id: string;
  block: LifeBlock;
  text: PackText;
  /** Минимум полноты ответа (что должно прозвучать) */
  minimum: string[];
}

/** Патч слоя к костяку. Порядок операций внутри слоя = порядок применения. */
export type PackOp =
  /** Вставить вопрос сразу после `after` (после уже добавленных к нему же — в порядке слоёв) */
  | { op: "add"; after: string; question: PackQuestion }
  /**
   * Переформулировать вопрос (смысл тот же); `minimum` — заменить минимум формулировкой этой культуры.
   * #233: `text` заменяет тексты вопроса ЦЕЛИКОМ: языки, которых в reword нет, у вопроса пропадают (иначе ru был бы
   * про Наурыз, а ko / kk — старый общий вопрос). Нет текста для языка рассказа — resolveBank скажет, что слой не готов.
   */
  | { op: "reword"; id: string; text: PackText; minimum?: string[] }
  /** Дополнить минимум полноты */
  | { op: "minimum+"; id: string; add: string[] }
  /** Скрыть вопрос костяка */
  | { op: "hide"; id: string };

export interface CulturePack {
  id: string;
  /** Как пакет называется для семьи */
  title: string;
  ops: PackOp[];
  /** Слова и реалии культуры для расшифровки, редактуры и перевода. Глоссарий корё-сарам пока живёт в docs/glossary.md. */
  glossary?: { file?: string; words?: { term: string; meaning: string }[] };
  /** Термины родства → отношение древа (#235): «нағашы ата» → «дедушка по маме» */
  kinship?: { term: string; relation: string }[];
  /** Подсказки расшифровке: имена, места */
  hints?: string[];
  /**
   * #418 (флаг spoken_mixed): слова, которые модель расшифровки должна знать в смешанной речи (родство, быт, роды —
   * в написании их языка). В отличие от `hints`, НЕ идут в сверку имён (reconcileNames) и переспрос интервью: короткие
   * слова вроде «мамо» / «тато» сверка «поправила» бы из русских «мама» / «то». Только подсказка модели.
   */
  asr?: string[];
  /** Трудные темы: только в hardship, не первыми, с разрешением не отвечать */
  sensitive?: { topic: string; questionIds?: string[] }[];
  /** Правила обращения для вопросов и перевода */
  tone?: string[];
  /**
   * #233: контент слоя ещё черновой — чей и что сделать (например, «контент Влада: вычитать вопросы, #NNN»).
   * Флаг culture_packs для семей не включаем, пока у слоя есть draft (видно в коде и в тесте).
   */
  draft?: string;
}
