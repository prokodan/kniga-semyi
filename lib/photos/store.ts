// Ф1 (#2166): контракт хранилища фото у глав. Реализации — lib/db/book-photos (память и Kysely, один тест на обе). Загрузка в два шага: begin
// кладёт строку уже «снятой» (removed_at), потом пишутся файлы, activate делает её видимой. Функцию убили посередине — строку и файлы
// уберёт photos.sweep, наполовину загруженного фото в книге не бывает.
import type { BookPhoto } from "./types";

export type NewBookPhoto = Pick<BookPhoto, "id" | "family_id" | "slot" | "screen_path" | "print_path" | "width" | "height" | "bytes" | "sha256"> &
  Partial<Pick<BookPhoto, "story_id" | "session_id" | "storyteller_id" | "caption" | "caption_lang" | "captions">> & { created_by?: string | null };

export type PhotoPatch = Partial<Pick<BookPhoto, "caption" | "caption_lang" | "captions" | "story_id" | "session_id" | "storyteller_id">>;

export type Activated =
  /** same — такой же снимок уже есть (повтор загрузки): вернули прежнюю строку, новая осталась снятой */
  | { ok: true; photo: BookPhoto; same: boolean }
  /** full — у главы уже столько фото без рассказа, сколько можно; gone — строки нет */
  | { ok: false; code: "full" | "gone" };

export interface BookPhotoStore {
  readonly kind: "memory" | "sql";
  /** Живые фото книги, старые первыми */
  list(familyId: string): Promise<BookPhoto[]>;
  /** Живое фото или null */
  get(familyId: string, id: string): Promise<BookPhoto | null>;
  bySha(familyId: string, sha256: string): Promise<BookPhoto | null>;
  begin(p: NewBookPhoto): Promise<void>;
  /** Сделать видимым. В печать — если у места ещё нет печатного фото. perSlot — предел фото главы без рассказа. */
  activate(familyId: string, id: string, o: { perSlot: number }): Promise<Activated>;
  /** Печатать это фото в его главе; прежнее печатное остаётся на сайте. false — фото нет или у него нет места. */
  print(familyId: string, id: string): Promise<boolean>;
  /**
   * Переставить на другое место (книгу дополнили; рассказ попал в главу). fill — встать в печать, если место свободно; keep — печатное
   * остаётся печатным, если место свободно, непечатное — непечатным.
   */
  place(familyId: string, id: string, slot: string | null, print: "fill" | "keep"): Promise<BookPhoto | null>;
  patch(familyId: string, id: string, p: PhotoPatch): Promise<BookPhoto | null>;
  /** Снять: не видно сразу, описание стёрто. Строку вернули — убрать файлы и purge. null — уже снято. */
  remove(familyId: string, id: string): Promise<BookPhoto | null>;
  /** Снятые до этого момента (все книги региона) — для уборки */
  removed(before: Date, limit: number): Promise<Pick<BookPhoto, "id" | "family_id" | "screen_path" | "print_path">[]>;
  /** Удалить строку снятого фото. Живое не трогает. */
  purge(familyId: string, id: string): Promise<void>;
}
