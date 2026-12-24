// #1127 (ADR 0002 §7): ключ семьи между регионами без чужого KEK. У региона — пара ключей RSA (OAEP, SHA-256): открытый
// (REGION_SEAL_KEYS, одинаковый на всех выкладках) умеет только запечатать DEK семьи, распечатать может только регион —
// закрытый ключ лежит у него (KMS облака или секрет окружения). Чистый модуль: без окружения, базы и server-only.
//
//   запечатанный DEK = RSA-OAEP-SHA256( DEK 32 ‖ sha256(AAD семьи и версии) 32 ), kek_id = seal.<отпечаток открытого ключа>
//
// У OAEP нет AAD (у KMS Yandex Cloud — тоже), поэтому хэш AAD лежит внутри: запечатанный ключ одной семьи (или версии) не
// подставить другой. В ошибках нет ни ключей, ни обёрток.
import { constants, createHash, createPublicKey, createPrivateKey, privateDecrypt, publicEncrypt, timingSafeEqual, type KeyObject } from "node:crypto";
import { DEK_BYTES, type Kms } from "./index";

const PREFIX = "seal.";
/** RSA не короче 3072 бит; длиннее 4096 не нужен — обёртка не влезет в keystore (512 байт). */
const MIN_BITS = 3072;
const MAX_BITS = 4096;

/** Обёртка открытым ключом региона (а не KEK): её надо открыть закрытым ключом и перевыпустить под свой KEK. */
export const isSealedId = (kekId: string): boolean => kekId.startsWith(PREFIX);

/** Id пары ключей — отпечаток открытого ключа (пишется в kek_id; сам ключ не раскрывает ничего). */
export function sealId(pub: KeyObject): string {
  return PREFIX + createHash("sha256").update(pub.export({ type: "spki", format: "der" })).digest("hex").slice(0, 32);
}

const aadHash = (aad: string) => createHash("sha256").update(aad, "utf8").digest();

function checkRsa(k: KeyObject): KeyObject | null {
  const bits = k.asymmetricKeyDetails?.modulusLength ?? 0;
  return k.asymmetricKeyType === "rsa" && bits >= MIN_BITS && bits <= MAX_BITS ? k : null;
}

/** Открытый ключ: PEM (как отдаёт KMS) или base64 от DER SPKI одной строкой. Не RSA 3072–4096 — null. */
export function parseSealPublicKey(v: string | null | undefined): KeyObject | null {
  const s = v?.trim();
  if (!s) return null;
  try {
    // приватный PEM createPublicKey тоже принимает — в настройке открытых ключей ему не место
    if (/PRIVATE KEY/.test(s)) return null;
    return checkRsa(s.includes("BEGIN") ? createPublicKey(s.replace(/\\n/g, "\n")) : createPublicKey({ key: Buffer.from(s, "base64"), format: "der", type: "spki" }));
  } catch {
    return null;
  }
}

/** Закрытый ключ из секрета окружения: PEM или base64 от DER PKCS#8. Не RSA 3072–4096 — null. */
export function parseSealPrivateKey(v: string | null | undefined): KeyObject | null {
  const s = v?.trim();
  if (!s) return null;
  try {
    return checkRsa(s.includes("BEGIN") ? createPrivateKey(s.replace(/\\n/g, "\n")) : createPrivateKey({ key: Buffer.from(s, "base64"), format: "der", type: "pkcs8" }));
  } catch {
    return null;
  }
}

/** «eu=<base64 DER>;kz1=<base64 DER>» → открытые ключи регионов. bad — имена регионов с негодным значением (для health). */
export function parseSealKeys(v: string | null | undefined): { keys: Map<string, KeyObject>; bad: string[] } {
  const keys = new Map<string, KeyObject>();
  const bad: string[] = [];
  for (const part of (v ?? "").split(/[;\n]/)) {
    const p = part.trim();
    if (!p) continue;
    const eq = p.indexOf("=");
    const id = eq > 0 ? p.slice(0, eq).trim() : "";
    const key = parseSealPublicKey(p.slice(eq + 1));
    if (id && key) keys.set(id, key);
    else bad.push(id || "?");
  }
  return { keys, bad };
}

/** Запечатать DEK открытым ключом региона. */
export function sealDek(pub: KeyObject, dek: Uint8Array, aad: string): Uint8Array {
  if (dek.length !== DEK_BYTES) throw new Error("ключ неверной длины");
  const plain = Buffer.concat([dek, aadHash(aad)]);
  try {
    return new Uint8Array(publicEncrypt({ key: pub, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, plain));
  } finally {
    plain.fill(0);
  }
}

/** Проверить распечатанное и отдать DEK; открытый текст обнуляется. */
function openPlain(plain: Uint8Array, aad: string): Uint8Array {
  try {
    if (plain.length !== DEK_BYTES * 2 || !timingSafeEqual(plain.subarray(DEK_BYTES), aadHash(aad))) throw new Error("запечатанный ключ не от этой семьи");
    return new Uint8Array(plain.subarray(0, DEK_BYTES)).slice();
  } finally {
    plain.fill(0);
  }
}

/** Закрытая часть пары региона. Живёт только в самом регионе. */
export interface Unsealer {
  readonly id: string;
  open(sealed: Uint8Array, aad: string): Promise<Uint8Array>;
}

/** Закрытый ключ — секрет окружения (стек без KMS). */
export class EnvUnsealer implements Unsealer {
  readonly id: string;
  constructor(private readonly key: KeyObject) {
    this.id = sealId(createPublicKey(key));
  }
  async open(sealed: Uint8Array, aad: string): Promise<Uint8Array> {
    return openPlain(privateDecrypt({ key: this.key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, sealed), aad);
  }
}

/** Закрытый ключ — в KMS облака: наружу не выходит, приложение только просит расшифровать (decrypt). */
export class RemoteUnsealer implements Unsealer {
  readonly id: string;
  constructor(
    pub: KeyObject,
    private readonly decrypt: (sealed: Uint8Array) => Promise<Uint8Array>,
  ) {
    this.id = sealId(pub);
  }
  async open(sealed: Uint8Array, aad: string): Promise<Uint8Array> {
    return openPlain(await this.decrypt(sealed), aad);
  }
}

/** Kms самого региона: свои обёртки — своим KEK, запечатанные другим регионом — закрытым ключом. Новые — всегда своим KEK. */
export class UnsealingKms implements Kms {
  constructor(
    private readonly own: Kms,
    private readonly unsealer: Unsealer,
  ) {}
  get kekId(): string {
    return this.own.kekId;
  }
  knownIds(): string[] {
    return [...(this.own.knownIds?.() ?? []), this.unsealer.id];
  }
  wrap(dek: Uint8Array, aad: string): Promise<Uint8Array> {
    return this.own.wrap(dek, aad);
  }
  async unwrap(wrapped: Uint8Array, kekId: string, aad: string): Promise<Uint8Array> {
    if (!isSealedId(kekId)) return this.own.unwrap(wrapped, kekId, aad);
    if (kekId !== this.unsealer.id) throw new Error("ключ запечатан другой парой региона");
    return this.unsealer.open(wrapped, aad);
  }
}

/** Попросить регион открыть ключ семьи: ответ — DEK, запечатанный открытым ключом того, кто спросил. */
export type AskRegionKey = (aad: string) => Promise<Uint8Array>;

/**
 * Kms ЧУЖОГО региона глазами воркера переезда: KEK того региона здесь нет. wrap — запечатать открытым ключом региона;
 * unwrap — спросить сам регион (он открывает своим закрытым ключом / KEK и отвечает запечатанным для нас) и открыть ответ
 * своим закрытым ключом. Так сверка «в приёмнике ключ открывается и он тот же» — настоящая: её делает приёмник.
 */
export class SealingKms implements Kms {
  readonly kekId: string;
  constructor(
    private readonly pub: KeyObject,
    private readonly mine: Unsealer,
    private readonly ask: AskRegionKey,
  ) {
    this.kekId = sealId(pub);
  }
  async wrap(dek: Uint8Array, aad: string): Promise<Uint8Array> {
    return sealDek(this.pub, dek, aad);
  }
  async unwrap(_wrapped: Uint8Array, _kekId: string, aad: string): Promise<Uint8Array> {
    return this.mine.open(await this.ask(aad), aad);
  }
}
