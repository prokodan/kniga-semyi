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
import { conflictText, type FactConflict } from "@/lib/book/level/conflicts";
import { PROFILE_FIELD_RU, profileConflictText, type ProfileConflict } from "@/lib/book/level/profile";
import type { FamilyRecipe } from "@/lib/book/level/recipe";
import { activeReview, canShowAnyway, canShowAsStories, isMainRow } from "@/lib/book/level/review";
import { unclearText, type UnclearPlace } from "@/lib/book/level/unclear";
import type { BookChapter, LifeBlock } from "@/lib/types";
import type { DecisionChoice, DecisionKind } from "./shared";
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

const storyLink = (token: string, storyId: string, label: string): DecisionLink => ({ href: `/chapter/${storyId}?token=${encodeURIComponent(token)}`, label });
/** #772: правка рассказа с подсказкой из «Решений»: сейчас здесь was, а в главе where — now. */
export const draftHint = (token: string, storyId: string, hint: { was: string; now: string; where: string }): string =>
  `/draft/${storyId}?${new URLSearchParams({ token, was: hint.was, now: hint.now, where: hint.where }).toString()}`;
const KEEP: DecisionAction = { choice: "keep", label: "Оставить как есть" };
const REOPEN: DecisionAction = { choice: "reopen", label: "Вернуть вопрос" };
const blockTitle = (b: LifeBlock) => BLOCKS.find((x) => x.id === b)?.ru ?? b;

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
}

export function decisionsView(o: DecisionsInput): DecisionsView {
  const choiceOf = (kind: DecisionKind, k: string) => o.stored.find((d) => d.kind === kind && d.key === k)?.choice ?? null;
  const questions: DecisionItem[] = [];
  const question = (item: Omit<DecisionItem, "actions" | "done">) => {
    const kept = choiceOf(item.ref.type, item.ref.id) === "keep";
    questions.push({ ...item, actions: kept ? [REOPEN] : [KEEP], done: kept ? "Оставили как есть" : null });
  };

  for (const c of o.level.conflicts) {
    const year = (v: string) => (c.kind === "year" ? `${v} год` : v);
    question({
      ref: { type: "conflict", id: conflictKey(c) },
      title: c.kind === "year" ? "Год в двух главах разный" : "Место в двух главах разное",
      text: `${conflictText(c)} Мы ничего не меняли — откройте рассказ, где закралась неточность, и поправьте его. Если так и было — оставьте как есть.`,
      links: [c.a, c.b].map((side) => storyLink(o.token, side.storyId, `«${side.title}» · ${side.chapter}`)),
      change: { what: c.subject, was: year(c.a.value), wasWhere: `в главе «${c.a.chapter}»`, now: year(c.b.value), nowWhere: `в главе «${c.b.chapter}»` },
      // #772: «Как в главе «А»» — открыть рассказ стороны Б и поправить там значение на значение А (и наоборот)
      asIn: [
        { href: draftHint(o.token, c.b.storyId, { was: c.b.value, now: c.a.value, where: c.a.chapter }), label: `Как в главе «${c.a.chapter}»` },
        { href: draftHint(o.token, c.a.storyId, { was: c.a.value, now: c.b.value, where: c.b.chapter }), label: `Как в главе «${c.b.chapter}»` },
      ],
    });
  }
  for (const c of o.level.profile) {
    const birth = c.field === "birth_year" || c.field === "birth_place";
    const value = (v: string) => (c.field === "birth_year" ? `${v} год` : v);
    const what = PROFILE_FIELD_RU[c.field];
    question({
      ref: { type: "profile", id: profileKey(c) },
      title: "В анкете и в рассказе по-разному",
      text: `${profileConflictText(c)} В книге останется так, как рассказано; ${birth ? "на обложке — как в анкете" : "на древе — как вписали вы"}. Поправьте рассказ, если неточность в нём.`,
      links: [storyLink(o.token, c.story.storyId, `«${c.story.title}» · ${c.story.chapter}`)],
      change: {
        what: birth ? what[0]!.toUpperCase() + what.slice(1) : `Древо: ${what}`,
        was: value(c.profile),
        wasWhere: birth ? "в анкете" : "на древе",
        now: value(c.story.value),
        nowWhere: `в рассказе «${c.story.title}»`,
      },
      // #772: имя мамы / папы «Как в рассказе» — переименовать человека древа (applyProfileFromStory)
      fromStory: true,
      ...(birth ? {} : { onTree: true }),
    });
  }
  for (const p of o.level.unclear) {
    question({
      ref: { type: "unclear", id: unclearKey(p) },
      title: "Здесь было неразборчивое место",
      text: `${unclearText(p)}${p.around.length ? ` Расслышали так: ${p.around.map((a) => `«${a}»`).join(", ")}.` : ""}`,
      links: [storyLink(o.token, p.storyId, p.title ? `Открыть «${p.title}»` : "Открыть рассказ")],
    });
  }

  const recipes: DecisionItem[] = o.level.recipes.map((r) => {
    const hidden = choiceOf("recipe", r.storyId) === "hide";
    // Д8b (флаг family_recipe_v2): рецепт, записанный блоком «Рецепт семьи», — свой раздел после «Наказа внукам»
    const voice = "voiceStoryId" in r;
    return {
      ref: { type: "recipe", id: r.storyId },
      title: r.dish ? `Рецепт семьи: ${r.dish}` : "Рецепт семьи",
      text: hidden
        ? "Вы решили не печатать этот рецепт в книге."
        : voice
          ? "Рецепт разложен по шагам из ответов рассказчика — его словами, мы ничего не добавляли. В книге он будет в разделе «Рецепты нашей семьи», после «Наказа внукам»."
          : "Рецепт собран из рассказа — словами рассказчика, мы ничего не добавляли. В книге он встанет рядом с главой, где о нём рассказано.",
      links: [voice ? { href: `/f/${encodeURIComponent(o.token)}/recipes`, label: "Рецепты нашей семьи" } : storyLink(o.token, r.storyId, r.storyTitle ? `Рассказ «${r.storyTitle}»` : "Открыть рассказ")],
      actions: [hidden ? { choice: "show", label: "Печатать в книге" } : { choice: "hide", label: "Не печатать в книге" }],
      done: hidden ? "Не печатаем" : null,
      recipe: r,
    };
  });

  const views: DecisionItem[] = [];
  for (const row of o.rows) {
    if (!o.storytellerId || row.storyteller_id !== o.storytellerId || !isMainRow(row)) continue;
    const review = activeReview(row);
    const name = `Глава ${chapterNumber(row.block, o.blocks)} · ${blockTitle(row.block)}`;
    const who = review ? ` Так решили: ${review.by}.` : "";
    if (canShowAsStories(row)) {
      const asStories = review?.show === "stories";
      views.push({
        ref: { type: "chapter", id: row.id },
        title: name,
        text: asStories ? `Показывается рассказами.${who}` : "Показывается главой — одним связным текстом из рассказов.",
        links: [],
        actions: [asStories ? { choice: "reset", label: "Показывать главой" } : { choice: "stories", label: "Показывать рассказами" }],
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
        text: released
          ? `Показывается главой.${who}`
          : "Показывается рассказами: собранный текст главы читается не так гладко, как рассказы по отдельности. Прочитайте его и решите сами.",
        links: [],
        actions: [released ? { choice: "reset", label: "Показывать рассказами" } : { choice: "chapter", label: "Показывать главой" }],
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

/** «3 вопроса ждут вас» / «1 вопрос ждёт вас». */
export function decisionsCountText(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} вопрос ждёт вас`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} вопроса ждут вас`;
  return `${n} вопросов ждут вас`;
}
