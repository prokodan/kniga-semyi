// В2b (#1485): включены ли «Голоса семьи» семье и сколько голосов на книгу. Отдельно от server.ts — лёгкий импорт для
// оглавления книги и страниц (без конвейера ИИ).
import { flagFor } from "@/lib/source-flag";
import type { FamilyView } from "@/lib/db/access";
import { VOICES_MAX } from "./core";

export type FamilyCtx = Pick<FamilyView["family"], "id" | "labs" | "source">;

/** Голоса включены семье: флаг book_editions. TODO(#1488): и версия «Полная» по профилю (content/editions.ts, В1a). */
export function voicesOn(f: FamilyCtx): boolean {
  return flagFor("book_editions", { familyId: f.id, labs: f.labs ?? null, source: f.source });
}

/** Сколько голосов можно на книгу. TODO(#1488): из профиля Полной версии (В1a). */
export function voiceLimit(f: FamilyCtx): number {
  return voicesOn(f) ? VOICES_MAX : 0;
}

