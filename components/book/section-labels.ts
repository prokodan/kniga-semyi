// Л9c (#1177): подписи страницы раздела — общие для SectionPage и SectionPageV3. Без `tx` — русские, как было (центр и киоск).
import type { SectionView } from "@/lib/book/view/types";
import type { TX } from "@/lib/i18n/ru-t";

/** «Перевод главы целиком на … ещё проверяем…» — запасная строка, когда маршрут не дал готовую (флаг book_any_lang) */
export function byStoriesText(lang: string, { t }: TX): string {
  if (lang === "ko" || lang === "kk") return t(`ch.byStories.${lang}`);
  return t("ch.byStories.other", { lang });
}

/** Подпись к списку рассказов; семья правит имена и даты, центр и киоск — нет (U5) */
export function storiesLabel(s: SectionView, canEdit: boolean, { t }: TX): string | undefined {
  if (!s.stories.length && !s.chapter) return undefined;
  const base = s.chapter ? "ch.storiesOfChapter" : "ch.storiesOfSection";
  return t(canEdit ? `${base}Edit` : base);
}

export function fragmentsLabel(s: SectionView, { t }: TX): string | undefined {
  if (s.stories.length > 0) return t("ch.fragsOwn");
  return s.fragments.length ? t("ch.fragsOnly") : undefined;
}
