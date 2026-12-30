// #1774: ротация ключа семьи (keys.dek_rotate) — тексты в базе, зашифрованные ключом семьи: вопросы родных (kin_questions) и адреса
// печати (print_deliveries). До удаления старой версии ключа каждая строка переписывается действующей. Непринятые подсказки Рода
// переписывает lib/db/rod/hints.ts — их поле устроено иначе. Без server-only: ключи и строки передаются (тесты — на PGlite).
// Новое место, где текст шифруется ключом семьи, обязано появиться здесь — следит lib/db/keys/texts.test.ts.
import { openWith, parseSealed, sealWith } from "../kin/fields";
import { FamilyKeyError, type FamilyKeys } from "./index";

type Keys = Pick<FamilyKeys, "forWrite" | "forRead">;

export interface SealedRow {
  /** Значения полей формата lib/db/kin/fields.ts и их AAD */
  fields: readonly { value: string; aad: string }[];
  /** Записать новые значения вместо прежних (строку успели изменить — ничего не делать) */
  save(values: readonly string[]): Promise<void>;
}

const old = (value: string, version: number) => {
  const v = parseSealed(value);
  return v?.kind === "enc" && v.version < version;
};

/** Текст поля; null — не читается уже сейчас (версии ключа нет, строка испорчена). Сбой KMS или базы — ошибка: старый ключ не удаляем. */
async function openField(keys: Keys, family: string, value: string, aad: string): Promise<string | null> {
  const v = parseSealed(value);
  if (v?.kind !== "enc") return null;
  let key: Uint8Array;
  try {
    key = await keys.forRead(family, v.version);
  } catch (e) {
    if (e instanceof FamilyKeyError && e.code === "missing") return null;
    throw e;
  }
  try {
    return openWith(key, v.data, aad);
  } catch {
    return null;
  } finally {
    key.fill(0);
  }
}

/** Переписать поля действующей версией. Ответ — сколько полей осталось под старой (процесс ещё помнит прежний ключ — следующий проход). */
export async function rekeySealed(rows: readonly SealedRow[], family: string, version: number, keys: Keys): Promise<number> {
  let left = 0;
  for (const r of rows) {
    const next: string[] = [];
    let changed = false;
    for (const f of r.fields) {
      const text = old(f.value, version) ? await openField(keys, family, f.value, f.aad) : null;
      if (text === null) {
        next.push(f.value); // свежее, открытое или уже нечитаемое — как есть
        continue;
      }
      const w = await keys.forWrite(family);
      try {
        if (w.version < version) {
          left++;
          next.push(f.value);
        } else {
          next.push(sealWith(w.key, w.version, text, f.aad));
          changed = true;
        }
      } finally {
        w.key.fill(0);
      }
    }
    if (changed) await r.save(next);
  }
  return left;
}
