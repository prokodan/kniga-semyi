import "server-only";
// Ц8: тексты обращений и адреса доставки лежат шифртекстом (AES-256-GCM, ключ аккаунтов региона). Подпись — таблица, строка и поле:
// строку нельзя переставить в чужое обращение. Нет ключа — не пишем вовсе: открытого текста в базе не бывает.
import { regionAuthKeys } from "@/lib/auth/config";
import { decryptField, encryptField } from "@/lib/auth/crypto";
import { familyRegion } from "@/lib/db/region-scope";
import { dataRegion } from "@/lib/hosting";
import { regionInfo } from "@/lib/regions/registry";

const FIELDS = { org_prints: "delivery", org_ticket_messages: "body" } as const;
export type SecretTable = keyof typeof FIELDS;

const aad = (table: SecretTable, id: string) => `org:${table}:${id}:${FIELDS[table]}`;

/** Ключ шифрования того региона, чья база сейчас открыта. */
function regionKey(): Buffer | null {
  const region = familyRegion();
  return regionAuthKeys(region, dataRegion(), regionInfo(region)?.envPrefix ?? null)?.key ?? null;
}

/** null — ключа нет: вызывающий останавливается. */
export function sealText(table: SecretTable, id: string, text: string): string | null {
  const key = regionKey();
  return key ? encryptField(key, text, aad(table, id)) : null;
}

/** null — прочитать нельзя: ключа нет, строка чужая или уже стёрта. */
export function openText(table: SecretTable, id: string, enc: string): string | null {
  const key = enc ? regionKey() : null;
  return key ? decryptField(key, enc, aad(table, id)) : null;
}
