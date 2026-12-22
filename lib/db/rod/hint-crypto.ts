// Р5д (docs/adr/0002-encryption-keys.md §2.4): текст подсказки «Уточните…» — шифртекстом ключом книги-ПОЛУЧАТЕЛЯ. Пишет чужая семья, но
// от имени системы и в область получателя: прочесть обратно автор не может, а с удалением книги уходит и её ключ.
//   e1:<версия ключа семьи>:<base64(nonce 12 ‖ шифртекст ‖ тег 16)>; ключ — HKDF-SHA256(ключ файлов версии, "rod-hint").
// AAD — книга-получатель и строка: шифртекст не подставить ни другой книге, ни другой подсказке. Открытого формата нет: нет ключей —
// нет подсказок. Чистый модуль: ключи даёт вызывающий.
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { FamilyKeyError, type FamilyKeys } from "@/lib/db/keys";

export interface HintCipher {
  seal(toFamily: string, hintId: string, text: string): Promise<string>;
  /** null — не прочесть: ключа нет, чужая строка, порча. Ключи недоступны — ошибка. */
  open(toFamily: string, hintId: string, value: string): Promise<string | null>;
}

const aad = (family: string, id: string) => Buffer.from(`rod-hint:${family.toLowerCase()}:${id.toLowerCase()}`, "utf8");
const fieldKey = (filesKey: Uint8Array) => new Uint8Array(hkdfSync("sha256", filesKey, new Uint8Array(0), "rod-hint", 32));

/** Версия ключа, которой зашифровано; null — не наш формат (или текст уже стёрт). */
export function sealedVersion(value: string): number | null {
  const m = /^e1:(\d{1,6}):[A-Za-z0-9+/=]+$/.exec(value);
  return m ? Number(m[1]) : null;
}

export function sealHint(filesKey: Uint8Array, version: number, family: string, id: string, text: string): string {
  const key = fieldKey(filesKey);
  try {
    const nonce = randomBytes(12);
    const c = createCipheriv("aes-256-gcm", key, nonce);
    c.setAAD(aad(family, id));
    const body = Buffer.concat([c.update(text, "utf8"), c.final()]);
    return `e1:${version}:${Buffer.concat([nonce, body, c.getAuthTag()]).toString("base64")}`;
  } finally {
    key.fill(0);
  }
}

export function openHint(filesKey: Uint8Array, family: string, id: string, value: string): string | null {
  const data = Buffer.from(value.split(":")[2] ?? "", "base64");
  if (data.length < 28) return null;
  const key = fieldKey(filesKey);
  try {
    const d = createDecipheriv("aes-256-gcm", key, data.subarray(0, 12), { authTagLength: 16 });
    d.setAAD(aad(family, id));
    d.setAuthTag(data.subarray(data.length - 16));
    return Buffer.concat([d.update(data.subarray(12, data.length - 16)), d.final()]).toString("utf8");
  } catch {
    return null;
  } finally {
    key.fill(0);
  }
}

export function familyHintCipher(keys: Pick<FamilyKeys, "forWrite" | "forRead">): HintCipher {
  return {
    async seal(family, id, text) {
      const { version, key } = await keys.forWrite(family);
      try {
        return sealHint(key, version, family, id, text);
      } finally {
        key.fill(0);
      }
    },
    async open(family, id, value) {
      const version = sealedVersion(value);
      if (version === null) return null;
      let key: Uint8Array;
      try {
        key = await keys.forRead(family, version);
      } catch (e) {
        if (e instanceof FamilyKeyError && e.code === "missing") return null; // такой версии ключа больше нет
        throw e;
      }
      try {
        return openHint(key, family, id, value);
      } finally {
        key.fill(0);
      }
    },
  };
}
