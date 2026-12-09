// А1е: как админка называет семью. Демо (families.is_demo — Пак, Хан, фикстуры) и раскрытая по «Показать данные семьи»
// — по имени; остальные — псевдонимом бота «fam-…» (BOT_PSEUDO_SALT), без соли — коротким id. Чистые функции.
import { pseudo } from "./pseudo";

export type LabelFamily = { id: string; name?: string | null; is_demo?: boolean | null };

/** Можно ли показывать содержимое семьи (имя, рассказчика, тексты, ссылки с токеном) в админке. */
export function canSeeFamily(f: Pick<LabelFamily, "id" | "is_demo">, revealed: ReadonlySet<string>): boolean {
  return Boolean(f.is_demo) || revealed.has(f.id.toLowerCase());
}

/** Обезличенная подпись: «fam-3k9x2a» или «семья 1a2b3c4d». */
export function anonLabel(familyId: string, salt: string | undefined): string {
  return pseudo(familyId, salt) ?? `семья ${familyId.slice(0, 8)}`;
}

/** Подпись семьи в админке: имя — только демо и раскрытым; иначе псевдоним. */
export function familyTitle(f: LabelFamily, revealed: ReadonlySet<string>, salt: string | undefined): string {
  if (canSeeFamily(f, revealed) && f.name?.trim()) return f.name;
  return anonLabel(f.id, salt);
}

/** Имя рассказчика: демо и раскрытым — имя; иначе «рассказчик». */
export function tellerTitle(name: string | null | undefined, open: boolean): string {
  return open && name?.trim() ? name : "рассказчик";
}

/** Заглушка вместо текста семьи. */
export const HIDDEN_TEXT = "скрыто — «Показать данные семьи» в «Семьи»";
