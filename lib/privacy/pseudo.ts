// Принцип приватности №1 (07.12): псевдоним семьи — один для бота (P1a) и админки (А1е). Перенесено из lib/bot/privacy.ts
// (там остался реэкспорт): один и тот же «fam-…» в тревоге бота и в карточке /admin/families — оператор сопоставляет их
// без имени семьи. Соль — BOT_PSEUDO_SALT; без соли псевдонима нет (null).
import { createHmac } from "node:crypto";

/** Псевдоним семьи: «fam-3k9x2a». Одна семья — один псевдоним при той же соли; обратно не восстановить. */
export function pseudo(familyId: string, salt: string | undefined): string | null {
  if (!salt || !familyId) return null;
  const h = createHmac("sha256", salt).update(familyId.toLowerCase()).digest();
  // 6 символов base32 (30 бит) — коллизия на сотнях семей практически исключена, а строка короткая.
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[h[i]! % 32];
  return `fam-${out}`;
}

/** Соль псевдонимов из окружения (та же, что у бота). */
export function pseudoSalt(): string | undefined {
  const v = process.env.BOT_PSEUDO_SALT?.trim();
  return v ? v : undefined;
}
