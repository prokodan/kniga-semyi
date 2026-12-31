// Ф1 (#2166): строка book_photos → BookPhoto. Даты — ISO, captions — только строки.
import type { Selectable } from "kysely";
import type { BookPhotos } from "../sql/schema";
import type { BookPhoto } from "@/lib/photos/types";

const iso = (t: string | Date): string => new Date(t).toISOString();

export function asPhoto(r: Selectable<BookPhotos>): BookPhoto {
  const raw = r.captions && typeof r.captions === "object" && !Array.isArray(r.captions) ? r.captions : {};
  return {
    id: r.id,
    family_id: r.family_id,
    slot: r.slot,
    in_print: r.in_print,
    story_id: r.story_id,
    session_id: r.session_id,
    storyteller_id: r.storyteller_id,
    screen_path: r.screen_path,
    print_path: r.print_path,
    width: Number(r.width),
    height: Number(r.height),
    bytes: Number(r.bytes),
    sha256: r.sha256,
    caption: r.caption,
    caption_lang: r.caption_lang,
    captions: Object.fromEntries(Object.entries(raw).filter((e): e is [string, string] => typeof e[1] === "string")),
    created_at: iso(r.created_at),
    updated_at: iso(r.updated_at),
    removed_at: r.removed_at ? iso(r.removed_at) : null,
  };
}

/** Время нового фото: строго позже прежних фото книги — порядок «как добавляли» не сбивается, даже если два пришли в одну миллисекунду. */
export function addedAt(before: readonly { created_at: string }[]): string {
  return new Date(Math.max(Date.now(), ...before.map((p) => Date.parse(p.created_at) + 1))).toISOString();
}
