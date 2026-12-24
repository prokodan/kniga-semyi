// А4-1: ключи семьи (ADR 0002 §2) — минимальный E1 под шифрование файлов. Чистый модуль без окружения и без базы:
// порт Kms (EnvKms — KEK из секрета окружения), порт KeyStore (memory здесь, Kysely — ./sql.ts), сервис FamilyKeys
// с кэшем развёрнутого DEK на 5 минут и обнулением. Серверная сборка из окружения — ./server.ts.
//
//   KEK (Kms) ─ оборачивает ─ DEK семьи (32 случайных байта) → keystore.family_keys(family_id, key_version, wrapped_dek, kek_id)
//                               └─ HKDF-SHA256(DEK, info "files") → ключ файлов (lib/db/storage/crypto.ts)
//
// В лог и в тексты ошибок — только короткий id семьи, ни ключей, ни обёрток.
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";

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
  /** Какие KEK этот Kms умеет открыть (id, не ключи) — для отчёта ротации. */
  knownIds?(): string[];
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

  knownIds(): string[] {
    return [...this.keks.keys()];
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

/**
 * #1748: обернуть DEK и сразу открыть новую обёртку тем же Kms: в keystore попадает только то, что открывается в тот же ключ.
 * Не сошлось — ошибка, прежняя обёртка остаётся. Обёртку открытым ключом чужого региона (seal.) здесь открыть нечем — её после
 * записи проверяет сам регион (transferFamilyKey).
 */
export async function wrapChecked(kms: Kms, dek: Uint8Array, aad: string): Promise<Uint8Array> {
  const wrapped = await kms.wrap(dek, aad);
  if (kms.kekId.startsWith("seal.")) return wrapped;
  const back = await kms.unwrap(wrapped, kms.kekId, aad);
  try {
    if (back.length !== dek.length || !timingSafeEqual(back, dek)) throw new Error("новая обёртка ключа открылась в другой ключ");
  } finally {
    back.fill(0);
  }
  return wrapped;
}

// ── KeyStore ──

export interface KeyRow {
  familyId: string;
  keyVersion: number;
  wrappedDek: Uint8Array;
  kekId: string;
  /** Когда создана версия (мс). Keystore на SQL ставит время базы сам; память — это значение или «сейчас». */
  createdAt?: number;
}

/** А4-3 (#1045): версия ключа семьи без обёртки — для ротации DEK. */
export interface KeyVersionInfo {
  keyVersion: number;
  kekId: string;
  /** null — время неизвестно (старые строки без created_at не бывает, но тип базы допускает). */
  createdAt: number | null;
}

/** Семья посреди ротации DEK: версий ключа больше одной (старые ждут перешифровки файлов и удаления). */
export interface RotatingFamily {
  familyId: string;
  versions: number;
  /** Действующая (наибольшая) версия и когда создана. */
  current: number;
  currentAt: number | null;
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
  /** А4-2, ротация KEK: сколько обёрток под каждым KEK (id KEK → строк). */
  kekCounts(): Promise<Record<string, number>>;
  /** Обёртки не под этим KEK — порция после `after` по (семья, версия). */
  notWrappedBy(kekId: string, after: { familyId: string; keyVersion: number } | null, limit: number): Promise<KeyRow[]>;
  /** Заменить обёртку, только если строка всё ещё под `fromKekId` (две ротации одновременно не затрут друг друга). */
  rewrap(row: KeyRow, fromKekId: string): Promise<boolean>;
  /** А4-3 (#1045): все версии ключа семьи по возрастанию. */
  versions(familyId: string): Promise<KeyVersionInfo[]>;
  /** А4-3: удалить версии ниже `keyVersion` (после перешифровки файлов). Сколько строк. */
  deleteBelow(familyId: string, keyVersion: number): Promise<number>;
  /** А4-3: семьи с несколькими версиями ключа (ротация DEK не закончена) — порция после `after` по id. */
  rotating(after: string | null, limit: number): Promise<RotatingFamily[]>;
}

export class MemoryKeyStore implements KeyStore {
  readonly rows = new Map<string, KeyRow>(); // «семья:версия»
  private k = (f: string, v: number) => `${f.toLowerCase()}:${v}`;
  constructor(private readonly now: () => number = Date.now) {}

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
    if (!this.rows.has(k)) this.rows.set(k, { ...row, familyId: row.familyId.toLowerCase(), createdAt: row.createdAt ?? this.now() });
    return { ...this.rows.get(k)! };
  }
  async destroy(familyId: string) {
    let n = 0;
    for (const [k, r] of this.rows) if (r.familyId === familyId.toLowerCase() && this.rows.delete(k)) n++;
    return n;
  }
  async kekCounts() {
    const out: Record<string, number> = {};
    for (const r of this.rows.values()) out[r.kekId] = (out[r.kekId] ?? 0) + 1;
    return out;
  }
  async notWrappedBy(kekId: string, after: { familyId: string; keyVersion: number } | null, limit: number) {
    return [...this.rows.values()]
      .filter((r) => r.kekId !== kekId)
      .filter((r) => !after || r.familyId > after.familyId || (r.familyId === after.familyId && r.keyVersion > after.keyVersion))
      .sort((a, b) => (a.familyId === b.familyId ? a.keyVersion - b.keyVersion : a.familyId < b.familyId ? -1 : 1))
      .slice(0, limit)
      .map((r) => ({ ...r }));
  }
  async rewrap(row: KeyRow, fromKekId: string) {
    const k = this.k(row.familyId, row.keyVersion);
    const cur = this.rows.get(k);
    if (!cur || cur.kekId !== fromKekId) return false;
    this.rows.set(k, { ...cur, wrappedDek: row.wrappedDek, kekId: row.kekId });
    return true;
  }
  async versions(familyId: string) {
    return [...this.rows.values()]
      .filter((r) => r.familyId === familyId.toLowerCase())
      .sort((a, b) => a.keyVersion - b.keyVersion)
      .map((r) => ({ keyVersion: r.keyVersion, kekId: r.kekId, createdAt: r.createdAt ?? null }));
  }
  async deleteBelow(familyId: string, keyVersion: number) {
    let n = 0;
    for (const [k, r] of this.rows) if (r.familyId === familyId.toLowerCase() && r.keyVersion < keyVersion && this.rows.delete(k)) n++;
    return n;
  }
  async rotating(after: string | null, limit: number) {
    const by = new Map<string, KeyRow[]>();
    for (const r of this.rows.values()) by.set(r.familyId, [...(by.get(r.familyId) ?? []), r]);
    return [...by.entries()]
      .filter(([f, rs]) => rs.length > 1 && (!after || f > after))
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .slice(0, limit)
      .map(([familyId, rs]) => {
        const cur = rs.reduce((m, r) => (r.keyVersion > m.keyVersion ? r : m));
        return { familyId, versions: rs.length, current: cur.keyVersion, currentAt: cur.createdAt ?? null };
      });
  }
}

// ── Ротация KEK (А4-2, ADR 0002 §2.2) ──

export interface RewrapReport {
  /** Обёрток всего / уже под действующим KEK — до прохода. */
  total: number;
  current: number;
  /** Под другим KEK (их и надо перевыпустить). */
  pending: number;
  /** Перевыпущено этим проходом (dry run — 0). */
  rewrapped: number;
  /** Не открылись прежним KEK (нет FAMILY_KEK_PREV с этим id, порча) или новая обёртка не прошла проверку (#1748) — остались как были. */
  failed: number;
  /** Порция не кончилась — продолжить с этого места; null — пройдено всё. */
  next: { familyId: string; keyVersion: number } | null;
}

/**
 * Перевыпуск обёрток DEK под действующий KEK (`kms.kekId`): DEK не меняется — файлы и их заголовки не трогаются, читать
 * можно всё время. Идемпотентно: строки уже под действующим KEK пропускаются; повтор после сбоя доделает остаток.
 * apply = false — только счётчики. В отчёте — только числа.
 */
export async function rewrapKeys(
  store: KeyStore,
  kms: Kms,
  o: { apply: boolean; limit?: number; after?: { familyId: string; keyVersion: number } | null; deadline?: number; now?: () => number },
): Promise<RewrapReport> {
  const counts = await store.kekCounts();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const current = counts[kms.kekId] ?? 0;
  const rep: RewrapReport = { total, current, pending: total - current, rewrapped: 0, failed: 0, next: null };
  if (!o.apply) return rep;
  const limit = Math.max(1, Math.min(o.limit ?? 200, 1000));
  const now = o.now ?? Date.now;
  let after = o.after ?? null;
  for (;;) {
    const rows = await store.notWrappedBy(kms.kekId, after, limit);
    for (const row of rows) {
      after = { familyId: row.familyId, keyVersion: row.keyVersion };
      const aad = dekAad(row.familyId, row.keyVersion);
      let dek: Uint8Array | null = null;
      try {
        dek = await kms.unwrap(row.wrappedDek, row.kekId, aad);
        const wrapped = await wrapChecked(kms, dek, aad);
        if (await store.rewrap({ ...row, wrappedDek: wrapped, kekId: kms.kekId }, row.kekId)) rep.rewrapped++;
      } catch {
        rep.failed++;
      } finally {
        dek?.fill(0);
      }
      if (o.deadline && now() > o.deadline) {
        rep.next = after;
        return rep;
      }
    }
    if (rows.length < limit) return rep;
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

  /** Ключ файлов для записи: действующая версия; у семьи ещё нет ключа — создаётся (новой семье — при создании, `ensure`;
   *  старой — лениво, при первой записи). */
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
        const wrapped = await wrapChecked(this.kms, dek, dekAad(id, 1));
        row = await this.store.insert({ familyId: id, keyVersion: 1, wrappedDek: wrapped, kekId: this.kms.kekId, createdAt: this.now() });
      } finally {
        dek.fill(0);
      }
    }
    const key = await this.open(row);
    this.currentVersion.set(id, { v: row.keyVersion, until: this.now() + this.cacheMs });
    return { version: row.keyVersion, key };
  }

  /**
   * А4-3 (#1045): ротация DEK семьи — новая версия (действующая + 1) со свежим DEK под действующим KEK. С этого момента новые
   * файлы этого процесса пишутся ею (соседние процессы — не позже чем через cacheMs); старые читаются по версии из заголовка,
   * пока проход перешифровки не перепишет их и не удалит старые версии (`dropBelow`). Ключа нет — null. Две ротации разом —
   * одна новая версия (вставка «если нет»).
   */
  async rotate(familyId: string): Promise<{ from: number; to: number } | null> {
    const id = familyId.toLowerCase();
    const row = await this.store.current(id);
    if (!row) return null;
    const v = row.keyVersion + 1;
    const dek = new Uint8Array(randomBytes(DEK_BYTES));
    let won: KeyRow;
    try {
      const wrapped = await wrapChecked(this.kms, dek, dekAad(id, v));
      won = await this.store.insert({ familyId: id, keyVersion: v, wrappedDek: wrapped, kekId: this.kms.kekId, createdAt: this.now() });
    } finally {
      dek.fill(0);
    }
    this.currentVersion.delete(id);
    return { from: row.keyVersion, to: won.keyVersion };
  }

  /** А4-3 (#1045): удалить версии ниже `keep` (все файлы уже перешифрованы) — строки keystore и кэш этого процесса. */
  async dropBelow(familyId: string, keep: number): Promise<number> {
    const id = familyId.toLowerCase();
    const n = await this.store.deleteBelow(id, keep);
    for (const [k, c] of this.cache) {
      const [f, v] = k.split(":");
      if (f === id && Number(v) < keep) {
        c.key.fill(0);
        this.cache.delete(k);
      }
    }
    return n;
  }

  /** Ключ семьи есть (создать, если нет) — при создании семьи (А4-2, #1020). Версия ключа. */
  async ensure(familyId: string): Promise<number> {
    const { version, key } = await this.forWrite(familyId);
    key.fill(0);
    return version;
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

  /**
   * #1127: отдать ключ семьи запечатанным (seal — открытым ключом другого региона), развёрнутый DEK наружу не выходит.
   * Нет такой версии — null. Запечатанная для этого региона обёртка при этом перевыпускается под свой KEK.
   */
  async sealVersion(familyId: string, keyVersion: number, seal: (dek: Uint8Array, aad: string) => Uint8Array): Promise<Uint8Array | null> {
    const id = familyId.toLowerCase();
    const row = await this.store.version(id, keyVersion);
    if (!row) return null;
    const dek = await this.openDek(row);
    try {
      return seal(dek, dekAad(id, keyVersion));
    } finally {
      dek.fill(0);
    }
  }

  private async openDek(row: KeyRow): Promise<Uint8Array> {
    const aad = dekAad(row.familyId, row.keyVersion);
    let dek: Uint8Array;
    try {
      dek = await this.kms.unwrap(row.wrappedDek, row.kekId, aad);
    } catch {
      throw new FamilyKeyError("unwrap", row.familyId);
    }
    // #1127: первое обращение в новом регионе — ключ приехал запечатанным открытым ключом региона; дальше он под своим KEK.
    // Не вышло перевыпустить (сбой базы, гонка, новая обёртка не прошла проверку) — не беда: ключ открыт, перевыпуск повторится при следующем чтении или ротации KEK.
    if (row.kekId.startsWith("seal.") && !this.kms.kekId.startsWith("seal.")) {
      try {
        await this.store.rewrap({ ...row, wrappedDek: await wrapChecked(this.kms, dek, aad), kekId: this.kms.kekId }, row.kekId);
      } catch {
        console.warn(`[keys] ключ семьи ${short(row.familyId)}: перевыпуск под KEK региона не удался, повторится`);
      }
    }
    return dek;
  }

  private async open(row: KeyRow): Promise<Uint8Array> {
    const dek = await this.openDek(row);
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
