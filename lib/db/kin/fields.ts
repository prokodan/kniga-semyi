// В2a (#1487): поля вопросов родных (текст вопроса, имя) — шифртекстом ключом семьи (ADR 0002 §2: AES-256-GCM, AAD — семья).
// Чистый модуль: ключ даёт вызывающий (lib/db/kin/index.ts берёт его у FamilyKeys региона семьи). Формат значения:
//   e1:<версия ключа семьи>:<base64(nonce 12 ‖ шифртекст ‖ тег 16)> — ключ полей = HKDF-SHA256(ключ файлов версии, "kin-fields");
//   p:<текст> — шифрование не настроено (как остальное содержимое семьи до А4), читается как есть.
// AAD — семья, строка и поле: шифртекст не подставить ни другой семье, ни другой строке, ни другому полю.
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";

export type KinField = "question" | "asker";

export const kinAad = (familyId: string, rowId: string, field: KinField) => `kin:${familyId.toLowerCase()}:${rowId.toLowerCase()}:${field}`;

/** Ключ полей вопросов родных из ключа файлов семьи (своё назначение HKDF — ключ файлов сам не используется). */
export function kinFieldsKey(filesKey: Uint8Array): Uint8Array {
  return new Uint8Array(hkdfSync("sha256", filesKey, new Uint8Array(0), "kin-fields", 32));
}

export function sealPlain(text: string): string {
  return `p:${text}`;
}

export function sealWith(filesKey: Uint8Array, version: number, text: string, aad: string): string {
  const key = kinFieldsKey(filesKey);
  try {
    const nonce = randomBytes(12);
    const c = createCipheriv("aes-256-gcm", key, nonce);
    c.setAAD(Buffer.from(aad, "utf8"));
    const body = Buffer.concat([c.update(text, "utf8"), c.final()]);
    return `e1:${version}:${Buffer.concat([nonce, body, c.getAuthTag()]).toString("base64")}`;
  } finally {
    key.fill(0);
  }
}

/** Что лежит в поле: открытый текст, шифртекст с версией ключа или мусор. */
export function parseSealed(value: string): { kind: "plain"; text: string } | { kind: "enc"; version: number; data: Buffer } | null {
  if (value.startsWith("p:")) return { kind: "plain", text: value.slice(2) };
  const m = /^e1:(\d{1,6}):([A-Za-z0-9+/=]+)$/.exec(value);
  if (!m) return null;
  const data = Buffer.from(m[2]!, "base64");
  return data.length >= 28 ? { kind: "enc", version: Number(m[1]), data } : null;
}

/** Расшифровать поле ключом файлов нужной версии. Чужая семья / строка / поле или испорченный шифртекст — ошибка. */
export function openWith(filesKey: Uint8Array, data: Buffer, aad: string): string {
  const key = kinFieldsKey(filesKey);
  try {
    const d = createDecipheriv("aes-256-gcm", key, data.subarray(0, 12));
    d.setAAD(Buffer.from(aad, "utf8"));
    d.setAuthTag(data.subarray(data.length - 16));
    return Buffer.concat([d.update(data.subarray(12, data.length - 16)), d.final()]).toString("utf8");
  } finally {
    key.fill(0);
  }
}
