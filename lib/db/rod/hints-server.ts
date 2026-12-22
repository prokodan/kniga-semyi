import "server-only";
// Р5д (флаг rod_v1): хранилище подсказок и шифр процесса — в базе и с ключами региона семьи, как у rodStore().
import { randomBytes } from "node:crypto";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "@/lib/db/keys";
import { familyKeysFor } from "@/lib/db/keys/server";
import { filesEncState } from "@/lib/db/storage/files-enc";
import type { FamilyEntity } from "@/lib/types";
import { familyRegion } from "../region-scope";
import { sqlFor } from "../sql";
import { familyHintCipher, type HintCipher } from "./hint-crypto";
import { MemoryHintStore, SqlHintStore, type HintStore } from "./hints";
import { MemoryRodStore, rodStore } from "./index";

const g = globalThis as { __rodHintMemory?: MemoryHintStore; __rodHintKeys?: FamilyKeys; __entityMemory?: Map<string, FamilyEntity> };

function memoryHints(rod: MemoryRodStore): MemoryHintStore {
  if (g.__rodHintMemory?.rod !== rod) {
    g.__rodHintMemory = new MemoryHintStore(rod, (_family, person) => {
      const e = g.__entityMemory?.get(person);
      return e ? { birth_year: e.birth_year ?? null, death_year: e.death_year ?? null } : null;
    });
  }
  return g.__rodHintMemory;
}

/**
 * null — подсказок нет: Рода нет или ключи семьи не настроены (FAMILY_KEK…). Открытым текстом чужую подсказку не храним, поэтому
 * запасного пути без ключей нет. Только в памяти процесса (локально, без базы) — ключ этого процесса.
 */
export function hintBackend(): { store: HintStore; cipher: HintCipher } | null {
  const db = sqlFor("rod", familyRegion());
  if (db) {
    const keys = filesEncState(process.env, familyRegion()).configured ? familyKeysFor(familyRegion()) : null;
    return keys ? { store: new SqlHintStore(db), cipher: familyHintCipher(keys) } : null;
  }
  const rod = rodStore();
  if (!(rod instanceof MemoryRodStore)) return null;
  g.__rodHintKeys ??= new FamilyKeys(new MemoryKeyStore(), new EnvKms(new Uint8Array(randomBytes(32))));
  return { store: memoryHints(rod), cipher: familyHintCipher(g.__rodHintKeys) };
}

/** Для ротации ключа книги (keys.dek_rotate): непринятые подсказки — под новую версию. Без флага: строки могли остаться с тех пор, как он был включён. */
export function hintRekey(region: string, keys: Pick<FamilyKeys, "forWrite" | "forRead">): ((family: string, version: number) => Promise<number>) | undefined {
  const db = sqlFor("rod", region);
  return db ? (family, version) => new SqlHintStore(db).rekey(family, version, familyHintCipher(keys)) : undefined;
}
