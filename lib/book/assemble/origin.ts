// #495 (docs/v2/BOOK_ASSEMBLER.md §3.6, флаг book_assembler): язык оригинала главы.
// Рассказ по-казахски: редактор пишет text_ru — русскую версию (перевод). Сборщик складывал главу из неё и переводил
// обратно на казахский: «перевод → сборка → перевод обратно», слова рассказчика терялись дважды, а «Голос» мерить было
// нечем. Теперь язык главы решает сам рассказ: если ответы раздела в основном казахские, глава собирается из оригинала —
// слов рассказчика на языке рассказа, — «Голос» считается по этим же ответам, а русская глава получается переводом
// kk → ru. Рассказ по-русски с казахскими словами (книга ru,kk) — как раньше: оригинал — text_ru после редактора.
// Чистые функции: их читают сервер (job.ts) и eval (eval/assembler-after.ts).

const KK_LETTER = /[әғқңөұүһі]/i;

/** Частые казахские слова без казахских букв (и не русские): по ним узнаём казахскую фразу без «ә ғ қ ң ө ұ ү һ і». */
const KK_WORDS = new Set(
  (
    "мен сен ол сол мына осы олар бар жоқ еді екен емес деп деген дейді деді және бірақ содан сосын тағы ғой неге қалай қашан қайда " +
    "болды болған болып болатын келді келген кетті кеткен айтты берді алды қалды тұрды жүрді отыр жатыр жылы жылдары жаста жасымда " +
    "бала балам балалар апам атам анам туған тудым адам жер мал ауыл ауылда мектеп мектепте оқыдым жұмыс істедім жақсы жаман " +
    "үлкен кішкентай көп аз бәрі барлық сонда қазір бұрын кейде ешқашан әрқашан"
  ).split(/\s+/),
);

const words = (s: string) => s.toLowerCase().match(/[\p{L}]+/gu) ?? [];

/** Доля казахских слов текста: слово с казахской буквой или частое казахское слово. Цифры и знаки не считаем. */
export function kazakhShare(text: string): number {
  const w = words(text);
  if (!w.length) return 0;
  return w.filter((x) => KK_LETTER.test(x) || KK_WORDS.has(x)).length / w.length;
}

/** Меньше слов — язык по тексту не судим (одно «Иә, балам» ничего не значит). */
export const ORIGIN_MIN_WORDS = 12;
/**
 * Порог казахского оригинала. Казахская речь даёт 0,45–0,7 (остальное — имена, советские слова, общие слова); русская
 * со вставками (Сәуле: «Көке мой шофёром работал, апа в колхозе») — 0,05–0,25.
 */
export const ORIGIN_KK_SHARE = 0.4;

export function isKazakhText(text: string | null | undefined): boolean {
  const t = text ?? "";
  return words(t).length >= ORIGIN_MIN_WORDS && kazakhShare(t) >= ORIGIN_KK_SHARE;
}

export type ChapterOrigin = "ru" | "kk";

export interface OriginStory {
  /** Слова рассказчика: основной ответ и ответы на уточнения (расшифровка) */
  answers: readonly string[];
  /** Текст истории после редактора (stories.text_ru) */
  textRu: string;
  /** Оригинал на языке рассказа, если он уже есть отдельным текстом (eval: text_kk рассказа по-казахски) */
  textKk?: string | null;
}

/** Язык оригинала главы: казахский — если слова рассказчика в разделе в основном казахские; иначе русский. */
export function chapterOrigin(stories: readonly Pick<OriginStory, "answers">[]): ChapterOrigin {
  return isKazakhText(stories.flatMap((s) => s.answers).join("\n")) ? "kk" : "ru";
}

const clean = (s: string) => s.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();

/**
 * Текст истории для сборки главы на языке оригинала `origin`.
 * ru — text_ru, как всегда. kk — по порядку: готовый казахский текст истории; text_ru, если редактор оставил рассказ
 * по-казахски (тогда это и есть очищенный оригинал); иначе — сами слова рассказчика (ответ и ответы на уточнения,
 * каждый — своим абзацем). История раздела, рассказанная по-русски, остаётся русской: как сказано.
 */
export function originalText(story: OriginStory, origin: ChapterOrigin): { text: string; lang: ChapterOrigin } {
  if (origin === "ru") return { text: story.textRu, lang: "ru" };
  if (story.textKk?.trim()) return { text: clean(story.textKk), lang: "kk" };
  if (isKazakhText(story.textRu) || kazakhShare(story.textRu) >= ORIGIN_KK_SHARE) return { text: story.textRu, lang: "kk" };
  const said = story.answers.map(clean).filter(Boolean).join("\n\n");
  if (said && kazakhShare(said) >= ORIGIN_KK_SHARE) return { text: said, lang: "kk" };
  return { text: story.textRu, lang: "ru" };
}
