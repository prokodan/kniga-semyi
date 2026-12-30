import "server-only";
// П0 (docs/v3/PRINT.md §9): включены ли фото у глав и рассказ по снимку. Второе без первого не работает.
import { flag } from "@/lib/flags";

type FlagCtx = Parameters<typeof flag>[1];

export const bookPhotosOn = (ctx?: FlagCtx): boolean => flag("book_photos_v1", ctx);
export const photoStoryOn = (ctx?: FlagCtx): boolean => bookPhotosOn(ctx) && flag("photo_story_v1", ctx);
