// А4-1: ключи семьи (ADR 0002 §2) — минимальный E1 под шифрование файлов. Чистый модуль без окружения и без базы:
// порт Kms (EnvKms — KEK из секрета окружения), порт KeyStore (memory здесь, Kysely — ./sql.ts), сервис FamilyKeys
// с кэшем развёрнутого DEK на 5 минут и обнулением. Серверная сборка из окружения — ./server.ts.
//
//   KEK (Kms) ─ оборачивает ─ DEK семьи (32 случайных байта) → keystore.family_keys(family_id, key_version, wrapped_dek, kek_id)
//                               └─ HKDF-SHA256(DEK, info "files") → ключ файлов (lib/db/storage/crypto.ts)
//
// В лог и в тексты ошибок — только короткий id семьи, ни ключей, ни обёрток.
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";

export const DEK_BYTES = 32;
/** Кэш развёрнутого ключа (ADR 0002 §2: «кэш на 5 минут, затем обнуление»). */
export const KEY_CACHE_MS = 5 * 60_000;

const short = (id: string) => id.slice(0, 8);

export class FamilyKeyError extends Error {
  constructor(
    readonly code: "missing" | "unwrap" | "kms",
    familyId: string,
  ) {
    super(code === "missing" ? `ключа семьи ${short(familyId)} нет (уничтожен или не создавался)` : `ключ семьи ${short(familyId)} не открывается`);
    this.name = "FamilyKeyError";
  }
}

// ── Kms ──

export interface Kms {
  /** Какой KEK оборачивает новые ключи (пишется в keystore рядом с обёрткой). */
  readonly kekId: string;
  wrap(dek: Uint8Array, aad: string): Promise<Uint8Array>;
  unwrap(wrapped: Uint8Array, kekId: string, aad: string): Promise<Uint8Array>;
}

/**
 * KEK из секрета окружения (ADR 0002 §2: «EnvKms на текущем стеке»). Обёртка = nonce 12 ‖ AES-256-GCM(DEK) ‖ тег 16,
 * AAD — семья и версия ключа: обёртку одной семьи не подставить другой. Прежний KEK для ротации — `previous`.
 */
export class EnvKms implements Kms {
  private readonly keks: Map<string, Uint8Array>;
  constructor(
    kek: Uint8Array,
    readonly kekId = "env-1",
    previous: Record<string, Uint8Array> = {},
  ) {
    if (kek.length !== 32) throw new Error("KEK должен быть 32 байта");
    this.keks = new Map([...Object.entries(previous), [kekId, kek]]);
  }

  async wrap(dek: Uint8Array, aad: string): Promise<Uint8Array> {
    const nonce = randomBytes(12);
    const c = createCipheriv("aes-256-gcm", this.keks.get(this.kekId)!, nonce);
    c.setAAD(Buffer.from(aad, "utf8"));
    return new Uint8Array(Buffer.concat([nonce, c.update(dek), c.final(), c.getAuthTag()]));
  }

  async unwrap(wrapped: Uint8Array, kekId: string, aad: string): Promise<Uint8Array> {
    const kek = this.keks.get(kekId);
    if (!kek) throw new Error("нет KEK для обёртки");
    if (wrapped.length !== 12 + DEK_BYTES + 16) throw new Error("обёртка неверной длины");
    const d = createDecipheriv("aes-256-gcm", kek, wrapped.subarray(0, 12));
    d.setAAD(Buffer.from(aad, "utf8"));
    d.setAuthTag(wrapped.subarray(wrapped.length - 16));
    return new Uint8Array(Buffer.concat([d.update(wrapped.subarray(12, wrapped.length - 16)), d.final()]));
  }
}

/** AAD обёртки DEK. */
export const dekAad = (familyId: string, version: number) => `family-dek:${familyId.toLowerCase()}:${version}`;

// ── KeyStore ──

export interface KeyRow {
  familyId: string;
  keyVersion: number;
  wrappedDek: Uint8Array;
  kekId: string;
}

export interface KeyStore {
  /** Действующий ключ семьи — с наибольшей версией; нет — null. */
  current(familyId: string): Promise<KeyRow | null>;
  /** Ключ нужной версии; нет — null. */
  version(familyId: string, keyVersion: number): Promise<KeyRow | null>;
  /** Записать, если такой версии ещё нет; вернуть ту, что в хранилище (гонка двух процессов — выигрывает первый). */
  insert(row: KeyRow): Promise<KeyRow>;
  /** Уничтожить все версии ключа семьи (crypto-shredding, ADR 0002 §5 шаг 2). Сколько строк. */
  destroy(familyId: string): Promise<number>;
}

export class MemoryKeyStore implements KeyStore {
  readonly rows = new Map<string, KeyRow>(); // «семья:версия»
  private k = (f: string, v: number) => `${f.toLowerCase()}:${v}`;

  async current(familyId: string) {
    let best: KeyRow | null = null;
    for (const r of this.rows.values()) if (r.familyId === familyId.toLowerCase() && (!best || r.keyVersion > best.keyVersion)) best = r;
    return best ? { ...best } : null;
  }
  async version(familyId: string, keyVersion: number) {
    const r = this.rows.get(this.k(familyId, keyVersion));
    return r ? { ...r } : null;
  }
  async insert(row: KeyRow) {
    const k = this.k(row.familyId, row.keyVersion);
    if (!this.rows.has(k)) this.rows.set(k, { ...row, familyId: row.familyId.toLowerCase() });
    return { ...this.rows.get(k)! };
  }
  async destroy(familyId: string) {
    let n = 0;
    for (const [k, r] of this.rows) if (r.familyId === familyId.toLowerCase() && this.rows.delete(k)) n++;
    return n;
  }
}

// ── FamilyKeys ──

/** Ключ файлов из DEK (ADR 0002 §2: HKDF("files")). */
export function filesKey(dek: Uint8Array): Uint8Array {
  return new Uint8Array(hkdfSync("sha256", dek, new Uint8Array(0), "files", 32));
}

interface Cached {
  key: Uint8Array;
  until: number;
}

export interface FamilyKeysOptions {
  cacheMs?: number;
  now?: () => number;
}

export class FamilyKeys {
  private readonly cache = new Map<string, Cached>(); // «семья:версия» → ключ файлов
  private readonly currentVersion = new Map<string, { v: number; until: number }>();
  private readonly cacheMs: number;
  private readonly now: () => number;

  constructor(
    private readonly store: KeyStore,
    private readonly kms: Kms,
    o: FamilyKeysOptions = {},
  ) {
    this.cacheMs = o.cacheMs ?? KEY_CACHE_MS;
    this.now = o.now ?? Date.now;
  }

  /** Ключ файлов для записи: действующая версия; у семьи ещё нет ключа — создаётся (ключ новой семье — при первом файле). */
  async forWrite(familyId: string): Promise<{ version: number; key: Uint8Array }> {
    const id = familyId.toLowerCase();
    this.sweep();
    const cur = this.currentVersion.get(id);
    if (cur && cur.until > this.now()) {
      const key = this.cached(id, cur.v);
      if (key) return { version: cur.v, key: key.slice() };
    }
    let row = await this.store.current(id);
    if (!row) {
      const dek = new Uint8Array(randomBytes(DEK_BYTES));
      try {
        const wrapped = await this.kms.wrap(dek, dekAad(id, 1));
        row = await this.store.insert({ familyId: id, keyVersion: 1, wrappedDek: wrapped, kekId: this.kms.kekId });
      } finally {
        dek.fill(0);
      }
    }
    const key = await this.open(row);
    this.currentVersion.set(id, { v: row.keyVersion, until: this.now() + this.cacheMs });
    return { version: row.keyVersion, key };
  }

  /** Ключ файлов для чтения нужной версии. Нет ключа (уничтожен) — FamilyKeyError("missing"). */
  async forRead(familyId: string, keyVersion: number): Promise<Uint8Array> {
    const id = familyId.toLowerCase();
    this.sweep();
    const hit = this.cached(id, keyVersion);
    if (hit) return hit.slice();
    const row = await this.store.version(id, keyVersion);
    if (!row) throw new FamilyKeyError("missing", id);
    return this.open(row);
  }

  /** Уничтожить ключ семьи: строки keystore и кэш этого процесса. Другие процессы забудут ключ не позже чем через cacheMs. */
  async destroy(familyId: string): Promise<number> {
    const id = familyId.toLowerCase();
    const n = await this.store.destroy(id);
    for (const [k, c] of this.cache) {
      if (k.startsWith(`${id}:`)) {
        c.key.fill(0);
        this.cache.delete(k);
      }
    }
    this.currentVersion.delete(id);
    return n;
  }

  /** Обнулить и забыть весь кэш (тесты, завершение). */
  clear(): void {
    for (const c of this.cache.values()) c.key.fill(0);
    this.cache.clear();
    this.currentVersion.clear();
  }

  private cached(id: string, v: number): Uint8Array | null {
    const c = this.cache.get(`${id}:${v}`);
    return c && c.until > this.now() ? c.key : null;
  }

  private async open(row: KeyRow): Promise<Uint8Array> {
    let dek: Uint8Array;
    try {
      dek = await this.kms.unwrap(row.wrappedDek, row.kekId, dekAad(row.familyId, row.keyVersion));
    } catch {
      throw new FamilyKeyError("unwrap", row.familyId);
    }
    try {
      const key = filesKey(dek);
      this.cache.set(`${row.familyId}:${row.keyVersion}`, { key, until: this.now() + this.cacheMs });
      // наружу — копия: кэш обнуляет свой экземпляр по сроку, а поток шифрования длинной загрузки ещё пишет своим
      return key.slice();
    } finally {
      dek.fill(0);
    }
  }

  /** Истёкшие ключи — обнулить и убрать. */
  private sweep(): void {
    const t = this.now();
    for (const [k, c] of this.cache) {
      if (c.until <= t) {
        c.key.fill(0);
        this.cache.delete(k);
      }
    }
  }
}
