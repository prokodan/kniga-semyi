// А1 (#1519): план дорожки B «Голос рассказчика» — чистая функция (без базы, без звука). Источник — готовые рассказы
// рассказчика (основная запись + голосовые ответы на уточнения), главы — по версии книги (content/editions.ts).
//
//   язык дорожки  язык рассказа: язык оригинала большинства рассказов (поровну — первый по книге); у каждого рассказа вопрос
//                 звучит на его языке (смешанная книга не теряет ответов)
//   главы         главы версии по порядку; глава без ответов в аудиокнигу не входит, номера — подряд среди вошедших
//                 (как chapterNumber в книге)
//   порядок       внутри главы — по разделам главы, затем sort_order, затем время записи
//   вопрос        клип библиотеки: прозвучавшая формулировка (question_text), иначе вопрос банка по question_id на языке
//                 рассказа; клипа нет (имя вплетено, вопрос модели) — ответ звучит без вопроса. Уточнения — без вопроса
//                 (их формулирует модель, в библиотеке их нет), сразу после основного ответа.
import type { EditionChapter } from "@/content/editions";
import { chapterLabel, chapterNumberText, chapterTitleText } from "./intro";

export interface PlanFile {
  path: string;
  durationSec: number | null;
}

export interface PlanStory {
  id: string;
  block: string | null;
  sort_order: number | null;
  created_at: string;
  question_id: string | null;
  question_text?: string | null;
  /** Язык оригинала рассказа (lib/book/texts.ts storyLang) */
  lang: string;
  /** Файлы основной записи по порядку (запись частями — все части) */
  files: PlanFile[];
  /** Голосовые ответы на уточнения по времени записи — их файлы по порядку */
  followups: PlanFile[][];
}

export interface PlanAnswer {
  storyId: string;
  /** Номер куска внутри рассказа (основная запись и уточнения подряд) — для имени промежуточного файла */
  part: number;
  path: string;
  /** Длительность записи (с), если известна — для оценки времени склейки главы */
  durationSec: number | null;
}

export interface PlanItem {
  storyId: string;
  lang: string;
  /** Тексты вопроса для поиска клипа по порядку предпочтения; пусто — без вопроса */
  question: string[];
  /** Х1 (#1574): фраза диктора вместо клипа вопроса (вопрос родного, подпись голоса) — синтез с кэшем, BuildBDeps.say */
  say?: string;
  answers: PlanAnswer[];
}

export interface PlanChapter {
  n: number;
  id: string;
  blocks: string[];
  /** «Глава N. Название» — метка .m4b и тег MP3 */
  label: string;
  /** Тексты заставки (клипы): «Глава N.», «Название.» */
  intro: string[];
  /** Х1 (#1574): название новой главы читает диктор (клипа в библиотеке нет) */
  sayIntro?: string;
  items: PlanItem[];
}

export interface TrackBPlan {
  lang: string;
  chapters: PlanChapter[];
  answers: number;
}

const byTime = (a: PlanStory, b: PlanStory) =>
  (a.sort_order ?? Number.MAX_SAFE_INTEGER) - (b.sort_order ?? Number.MAX_SAFE_INTEGER) || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id);

/** Язык дорожки: большинство рассказов; поровну — язык первого по порядку книги; рассказов нет — fallback. */
export function trackLang(storiesInBookOrder: readonly Pick<PlanStory, "lang">[], fallback = "ru"): string {
  const n = new Map<string, number>();
  for (const s of storiesInBookOrder) n.set(s.lang, (n.get(s.lang) ?? 0) + 1);
  let best = fallback;
  let max = 0;
  for (const s of storiesInBookOrder) {
    const c = n.get(s.lang)!;
    if (c > max) {
      max = c;
      best = s.lang;
    }
  }
  return best;
}

export function planTrackB(
  chapters: readonly EditionChapter[],
  stories: readonly PlanStory[],
  o: { bankText: (questionId: string, lang: string) => string | null; lang?: string },
): TrackBPlan {
  const usable = stories.filter((s) => s.block && [...s.files, ...s.followups.flat()].some((f) => f.path && !/^https?:\/\//i.test(f.path)));
  const grouped = chapters.map((ch) => ({
    ch,
    stories: ch.blocks.flatMap((b) => usable.filter((s) => s.block === b).sort(byTime)),
  }));
  const inBook = grouped.flatMap((g) => g.stories);
  const lang = o.lang ?? trackLang(inBook);
  let n = 0;
  let answers = 0;
  const out: PlanChapter[] = [];
  for (const g of grouped) {
    if (!g.stories.length) continue;
    n += 1;
    const items: PlanItem[] = g.stories.map((s) => {
      const files = [...s.files, ...s.followups.flat()].filter((f) => f.path && !/^https?:\/\//i.test(f.path));
      const question = [s.question_text?.trim() || null, s.question_id ? o.bankText(s.question_id, s.lang) : null].filter(
        (t, i, all): t is string => Boolean(t) && all.indexOf(t) === i,
      );
      answers += files.length;
      return { storyId: s.id, lang: s.lang, question, answers: files.map((f, part) => ({ storyId: s.id, part, path: f.path, durationSec: f.durationSec })) };
    });
    out.push({
      n,
      id: g.ch.id,
      blocks: [...g.ch.blocks],
      label: chapterLabel(g.ch, lang, n),
      intro: [chapterNumberText(lang, n), chapterTitleText(g.ch, lang)].filter((t): t is string => Boolean(t)),
      items,
    });
  }
  return { lang, chapters: out, answers };
}
