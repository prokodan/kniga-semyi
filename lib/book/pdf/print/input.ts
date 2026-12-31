// П5: из входа экранной книги — вход печатной. Документы вёрстки (../document*.tsx) одни на экран и печать: печать берёт готовую вёрстку и
// меняет только то, чем бумага отличается от экрана.
//
// Ф3 (#2170), фото у глав: вёрстка одна на экран и печать (../photos.ts), но экран берёт уменьшенные файлы, а блок — оригиналы. Дальше печать
// сама уберёт лишние точки (до spec.imageDpi), посчитает мелкие фото (photosSmall) и страницы с фото (pages.photo) — по тому, что реально
// напечатано. Обложке фото глав не нужны.
import type { ChapterText } from "../../chapters";
import type { AnyBookInput } from "../any";
import type { BookInput } from "../model";

/** Блок: первая страница — титул. Портрет рассказчика — на обложке, на титуле его не повторяем: лишняя страница с фото стоит семье денег. */
export const blockInput = (input: BookInput): BookInput => ({
  ...input,
  photo: null,
  ...(input.photos ? { photos: input.photos.map((p) => ({ ...p, size: "print" as const })) } : {}),
});

/** Обложка — первая страница той же книги, с портретом. Тексты глав сокращены до слова: состав прежний, а вёрстка — секунды, не минуты. */
export function coverInput(input: BookInput): BookInput {
  return {
    ...input,
    stories: input.stories.map((s) => ({ ...s, text_ru: word(s.text_ru), text_ko: word(s.text_ko), quote: null, quote_ko: null })),
    ...(input.texts ? { texts: input.texts.map((t) => ({ ...t, text: word(t.text), quote: null })) } : {}),
    tree: null,
    inserts: null,
    extraLangs: [],
    ...(input.photos ? { photos: [] } : {}),
    ...(input.sections ? { sections: input.sections.map(short) } : {}),
    ...(input.narrators ? { narrators: input.narrators.map((n) => ({ ...n, sections: n.sections.map(short) })) } : {}),
    ...(input.any ? { any: shortAny(input.any) } : {}),
  };
}

const word = <T extends string | null | undefined>(text: T): T => (text?.trim() ? (text.trim().split(/\s+/)[0] as T) : text);

function short<T extends { texts: object }>(section: T): T {
  const texts = Object.fromEntries(
    Object.entries(section.texts as Record<string, ChapterText | undefined>).map(([lang, t]) => [lang, t && { ...t, epigraph: null, pieces: t.pieces.filter((p) => p.kind === "para").slice(0, 1).map((p) => (p.kind === "para" ? { ...p, text: word(p.text) } : p)) }]),
  );
  return { ...section, texts };
}

const shortAny = (any: AnyBookInput): AnyBookInput => ({
  ...any,
  behest: null,
  sections: any.sections.map(short),
  ...(any.narrators ? { narrators: any.narrators.map((n) => ({ ...n, sections: n.sections.map(short) })) } : {}),
});
