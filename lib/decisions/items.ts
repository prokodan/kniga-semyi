// #452 (волна 5, чат E; флаг book_assembler): из чего состоит блок «Решения» на странице семьи — чистые функции.
// «Решения» — консоль семьи для решения вопросов (решение Данила 02.12): только страница семьи, в PDF не идёт. Сами в
// тексте книги ничего не правим: семья открывает рассказ и правит его или отвечает «оставить как есть».
//   • вопросы (счётчик): противоречия между главами (сверка 3a), расхождения с анкетой (#548), неразборчивые места (#428);
//   • «Рецепт семьи» — карточка и «не печатать в книге» (подфлаг family_recipe);
//   • «Как показывать главы» — главой или рассказами (то же правило, что в /admin/chapters: lib/book/level/review.ts).
// Подпись вопроса (key) строится из того, ЧТО расходится: семья поправила рассказ — вопрос исчез сам, а не «решён».
import { BLOCKS } from "@/content/questions/blocks";
import { sha256, stableStringify } from "@/lib/ai/util";
import { chapterNumber } from "@/lib/book/chapters";
import type { BookLevel } from "@/lib/book/level";
import type { FactConflict } from "@/lib/book/level/conflicts";
import type { ProfileConflict } from "@/lib/book/level/profile";
import type { FamilyRecipe } from "@/lib/book/level/recipe";
import { activeReview, canShowAnyway, canShowAsStories, isMainRow } from "@/lib/book/level/review";
import type { UnclearPlace } from "@/lib/book/level/unclear";
import type { BookChapter, LifeBlock } from "@/lib/types";
import type { DecisionChoice, DecisionKind } from "./shared";
import { FAMILY_BY } from "./shared";
import { blockIn, blockNameIn, decisionsCountIn } from "@/lib/i18n/tails";
import { makeT, type T } from "@/lib/i18n/translate";
import { upperIn } from "@/lib/i18n/case";
import type { Locale } from "@/lib/i18n/locales";
import type { WordCheck } from "./words";

export interface DecisionAction {
  choice: DecisionChoice;
  label: string;
}

export interface DecisionLink {
  href: string;
  label: string;
}

export interface DecisionItem {
  ref: { type: DecisionKind; id: string };
  title: string;
  text: string;
  links: DecisionLink[];
  actions: DecisionAction[];
  /** Вопрос закрыт — как решили («Оставили как есть»); null — открыт */
  done: string | null;
  /** «Рецепт семьи» — карточка для показа */
  recipe?: FamilyRecipe;
  /** Текст главы, которую предлагаем показать главой, — чтобы решать не вслепую */
  preview?: string;
  /**
   * U1 (#770, флаг book_nav): что расходится — «было → стало» для страницы «Решения» (Факты). Прежний блок «Решения»
   * на странице семьи это поле не читает.
   */
  change?: DecisionChange;
  /** U1: «Как в рассказе» поправит анкету сама (год / место рождения); #772 — и имя мамы / папы на древе */
  fromStory?: boolean;
  /**
   * #772: расхождение между главами — «Как в главе «…»»: правка ДРУГОГО рассказа с подсказкой значения (текст сами не
   * правим — семья поправит и сохранит). По одной ссылке на каждую сторону.
   */
  asIn?: DecisionLink[];
  /** #772: расхождение с именем мамы / папы на древе — «Исправить» ведёт на древо */
  onTree?: boolean;
  /** U1: раздел главы (показ главой / рассказами) — для превью обоих вариантов */
  block?: LifeBlock;
  /** U1: текст собранной главы — превью варианта «главой» (и когда сейчас она показана рассказами) */
  chapterText?: string;
  /** U1: сейчас раздел показан главой (true) или рассказами (false) */
  shownAsChapter?: boolean;
}

/** U1: «было → стало»: как в одном месте (анкета, глава) и как в другом (рассказ, другая глава). */
export interface DecisionChange {
  /** «Год рождения», «Древо: имя мамы», «родилась» */
  what: string;
  was: string;
  wasWhere: string;
  now: string;
  nowWhere: string;
}

export interface DecisionsView {
  /** Вопросы, которые ждут семью */
  open: DecisionItem[];
  /** Закрытые вопросы (можно вернуть) */
  done: DecisionItem[];
  recipes: DecisionItem[];
  /** Как показывать главы */
  views: DecisionItem[];
  /** Чат C (флаг asr_review): «Проверьте слово» — сомнительные места расшифровки; без флага — пусто */
  words: WordCheck[];
  /** Счётчик у заголовка: сколько вопросов ждут (и «Проверьте слово») */
  count: number;
}

export interface StoredChoice {
  kind: DecisionKind;
  key: string;
  choice: string | null;
}

const key = (...parts: unknown[]) => sha256(stableStringify(parts)).slice(0, 16);

export const conflictKey = (c: FactConflict) => key("conflict", c.kind, c.a.storyId, c.a.value, c.b.storyId, c.b.value);
export const profileKey = (c: ProfileConflict) => key("profile", c.field, c.profile, c.story.storyId, c.story.value);
/** Неразборчивое место: история и число мест (дописали и перезаписали — мест стало меньше — вопрос новый). */
export const unclearKey = (p: UnclearPlace) => key("unclear", p.storyId, p.count);

const linkTo = (token: string, storyId: string, label: string): DecisionLink => ({ href: `/chapter/${storyId}?token=${encodeURIComponent(token)}`, label });
/** #772: правка рассказа с подсказкой из «Решений»: сейчас здесь was, а в главе where — now. */
export const draftHint = (token: string, storyId: string, hint: { was: string; now: string; where: string }): string =>
  `/draft/${storyId}?${new URLSearchParams({ token, was: hint.was, now: hint.now, where: hint.where }).toString()}`;
const capIn = (s: string, locale: Locale) => (s ? upperIn(s[0]!, locale) + s.slice(1) : s);

export interface DecisionsInput {
  token: string;
  level: Pick<BookLevel, "conflicts" | "profile" | "unclear" | "recipes">;
  /** Строки book_chapters семьи */
  rows: readonly BookChapter[];
  storytellerId: string | null | undefined;
  /** Разделы, в которых есть рассказы (для номера главы) */
  blocks: readonly (LifeBlock | null)[];
  stored: readonly StoredChoice[];
  /** Чат C (флаг asr_review): карточки «Проверьте слово» (lib/decisions/words-db.ts); нет — пусто */
  words?: readonly WordCheck[];
  /** Ф2 (#1450): язык подписей (ключи tl.dec.* словаря); не задан — русский, как было */
  locale?: Locale;
}

export function decisionsView(o: DecisionsInput): DecisionsView {
  const locale = o.locale ?? "ru";
  const t: T = makeT(locale);
  // названия глав в данных — русские названия разделов («Детство»): на языке интерфейса
  const ch = (name: string) => blockNameIn(locale, name);
  const KEEP: DecisionAction = { choice: "keep", label: t("tl.dec.keep") };
  const REOPEN: DecisionAction = { choice: "reopen", label: t("tl.dec.reopen") };
  const storyLink = (token: string, storyId: string, label: string): DecisionLink => linkTo(token, storyId, label);
  const choiceOf = (kind: DecisionKind, k: string) => o.stored.find((d) => d.kind === kind && d.key === k)?.choice ?? null;
  const questions: DecisionItem[] = [];
  const question = (item: Omit<DecisionItem, "actions" | "done">) => {
    const kept = choiceOf(item.ref.type, item.ref.id) === "keep";
    questions.push({ ...item, actions: kept ? [REOPEN] : [KEEP], done: kept ? t("tl.dec.kept") : null });
  };

  for (const c of o.level.conflicts) {
    const year = (v: string) => (c.kind === "year" ? t("tl.dec.year", { v }) : v);
    // как conflictText (lib/book/level/conflicts.ts): «год» — только у первого значения
    const fact = t("tl.dec.conflict.fact", { subject: c.subject, a: ch(c.a.chapter), va: year(c.a.value), b: ch(c.b.chapter), vb: c.b.value });
    question({
      ref: { type: "conflict", id: conflictKey(c) },
      title: c.kind === "year" ? t("tl.dec.conflict.year") : t("tl.dec.conflict.place"),
      text: t("tl.dec.conflict.text", { fact }),
      links: [c.a, c.b].map((side) => storyLink(o.token, side.storyId, t("tl.dec.storyIn", { title: side.title, chapter: ch(side.chapter) }))),
      change: { what: c.subject, was: year(c.a.value), wasWhere: t("tl.dec.inChapter", { chapter: ch(c.a.chapter) }), now: year(c.b.value), nowWhere: t("tl.dec.inChapter", { chapter: ch(c.b.chapter) }) },
      // #772: «Как в главе «А»» — открыть рассказ стороны Б и поправить там значение на значение А (и наоборот)
      asIn: [
        { href: draftHint(o.token, c.b.storyId, { was: c.b.value, now: c.a.value, where: c.a.chapter }), label: t("tl.dec.asIn", { chapter: ch(c.a.chapter) }) },
        { href: draftHint(o.token, c.a.storyId, { was: c.a.value, now: c.b.value, where: c.b.chapter }), label: t("tl.dec.asIn", { chapter: ch(c.b.chapter) }) },
      ],
    });
  }
  for (const c of o.level.profile) {
    const birth = c.field === "birth_year" || c.field === "birth_place";
    const value = (v: string) => (c.field === "birth_year" ? t("tl.dec.year", { v }) : v);
    const what = t(`tl.dec.field.${c.field}`);
    // как profileConflictText (lib/book/level/profile.ts)
    const fact = t("tl.dec.profile.fact", { what: capIn(what, locale), p: value(c.profile), title: c.story.title, chapter: ch(c.story.chapter), s: value(c.story.value) });
    question({
      ref: { type: "profile", id: profileKey(c) },
      title: t("tl.dec.profile.title"),
      text: t("tl.dec.profile.text", { fact, where: birth ? t("tl.dec.profile.cover") : t("tl.dec.profile.tree") }),
      links: [storyLink(o.token, c.story.storyId, t("tl.dec.storyIn", { title: c.story.title, chapter: ch(c.story.chapter) }))],
      change: {
        what: birth ? capIn(what, locale) : t("tl.dec.tree", { what }),
        was: value(c.profile),
        wasWhere: birth ? t("tl.dec.inForm") : t("tl.dec.onTree"),
        now: value(c.story.value),
        nowWhere: t("tl.dec.inStory", { title: c.story.title }),
      },
      // #772: имя мамы / папы «Как в рассказе» — переименовать человека древа (applyProfileFromStory)
      fromStory: true,
      ...(birth ? {} : { onTree: true }),
    });
  }
  for (const p of o.level.unclear) {
    question({
      ref: { type: "unclear", id: unclearKey(p) },
      title: t("tl.dec.unclear.title"),
      text: `${unclearIn(t, p)}${p.around.length ? t("tl.dec.unclear.heard", { list: p.around.map((a) => `«${a}»`).join(", ") }) : ""}`,
      links: [storyLink(o.token, p.storyId, p.title ? t("tl.dec.open", { title: p.title }) : t("tl.dec.openStory"))],
    });
  }

  const recipes: DecisionItem[] = o.level.recipes.map((r) => {
    const hidden = choiceOf("recipe", r.storyId) === "hide";
    // Д8b (флаг family_recipe_v2): рецепт, записанный блоком «Рецепт семьи», — свой раздел после «Наказа внукам»
    const voice = "voiceStoryId" in r;
    return {
      ref: { type: "recipe", id: r.storyId },
      title: r.dish ? t("tl.dec.recipe.dish", { dish: r.dish }) : t("tl.dec.recipe"),
      text: hidden ? t("tl.dec.recipe.hidden") : voice ? t("tl.dec.recipe.voice") : t("tl.dec.recipe.story"),
      links: [
        voice
          ? { href: `/f/${encodeURIComponent(o.token)}/recipes`, label: t("tl.dec.recipes") }
          : storyLink(o.token, r.storyId, r.storyTitle ? t("tl.dec.recipe.storyLink", { title: r.storyTitle }) : t("tl.dec.openStory")),
      ],
      actions: [hidden ? { choice: "show", label: t("tl.dec.print") } : { choice: "hide", label: t("tl.dec.noPrint") }],
      done: hidden ? t("tl.dec.notPrinted") : null,
      recipe: r,
    };
  });

  const views: DecisionItem[] = [];
  for (const row of o.rows) {
    if (!o.storytellerId || row.storyteller_id !== o.storytellerId || !isMainRow(row)) continue;
    const review = activeReview(row);
    const name = t("tl.dec.chapterName", { n: chapterNumber(row.block, o.blocks), title: blockIn(locale, row.block, row.block) });
    const who = review ? t("tl.dec.who", { by: review.by === FAMILY_BY ? t("tl.dec.by.family") : review.by }) : "";
    if (canShowAsStories(row)) {
      const asStories = review?.show === "stories";
      views.push({
        ref: { type: "chapter", id: row.id },
        title: name,
        text: asStories ? t("tl.dec.asStories", { who }) : t("tl.dec.asChapter"),
        links: [],
        actions: [asStories ? { choice: "reset", label: t("tl.dec.showChapter") } : { choice: "stories", label: t("tl.dec.showStories") }],
        done: null,
        block: row.block,
        chapterText: row.text?.trim() || undefined,
        shownAsChapter: !asStories,
      });
    } else if (canShowAnyway(row)) {
      const released = review?.show === "chapter";
      views.push({
        ref: { type: "chapter", id: row.id },
        title: name,
        text: released ? t("tl.dec.released", { who }) : t("tl.dec.held"),
        links: [],
        actions: [released ? { choice: "reset", label: t("tl.dec.showStories") } : { choice: "chapter", label: t("tl.dec.showChapter") }],
        done: null,
        block: row.block,
        chapterText: row.text?.trim() || undefined,
        shownAsChapter: released,
        ...(released ? {} : { preview: row.text?.trim() || undefined }),
      });
    }
  }
  const order = BLOCKS.map((b) => b.id);
  const blockOf = new Map(o.rows.map((r) => [r.id, r.block]));
  views.sort((a, b) => order.indexOf(blockOf.get(a.ref.id)!) - order.indexOf(blockOf.get(b.ref.id)!));

  const open = questions.filter((q) => !q.done);
  const words = [...(o.words ?? [])];
  return { open, done: questions.filter((q) => q.done), recipes, views, words, count: open.length + words.length };
}

/** «3 вопроса ждут вас» / «1 вопрос ждёт вас»; Ф2 (#1450): на языке интерфейса — decisionsCountIn (lib/i18n/tails.ts). */
export function decisionsCountText(n: number): string {
  return decisionsCountIn("ru", n);
}

/** Как unclearText (lib/book/level/unclear.ts) — на языке подписей. */
function unclearIn(t: T, p: UnclearPlace): string {
  return t("tl.dec.unclear.text", {
    where: p.title ? t("tl.dec.unclear.where", { title: p.title }) : t("tl.dec.unclear.whereAny"),
    what: p.count === 1 ? t("tl.dec.unclear.one") : t("tl.dec.unclear.many"),
    mark: p.inText ? t("tl.dec.unclear.marked") : t("tl.dec.unclear.missing"),
  });
}
