// #1127: KMS Yandex Cloud (регион Казахстан) — KEK семей симметричным ключом KMS и закрытый ключ пары региона асимметричным.
// Ключи из KMS не выходят: приложение просит зашифровать / расшифровать. REST по документации (22.12.2026):
//   https://yandex.cloud/ru-kz/docs/kms/asymmetricencryption/api-ref/AsymmetricEncryptionCrypto/decrypt и страница SymmetricCrypto там же
// Доступ — IAM-токен сервисного аккаунта виртуальной машины (метаданные), постоянных ключей доступа нет.
// Включается только переменными FAMILY_KEK_KMS_KEY_ID / FAMILY_SEAL_KMS_KEY_ID (lib/db/keys/server.ts). На живом облаке не проверено:
// облако не куплено, первый запуск — по docs/KZ1_RUNBOOK.md. В ошибках — только код ответа.
import { DEK_BYTES, type Kms } from "./index";

export type KmsFetch = (url: string, init: { method: string; headers: Record<string, string>; body?: string; signal?: AbortSignal }) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

export interface YandexKmsHosts {
  /** Симметричное шифрование (data plane). */
  data: string;
  /** Асимметричное шифрование. */
  control: string;
}

export const KZ_KMS_HOSTS: YandexKmsHosts = { data: "https://dpl.kms.api.yandexcloud.kz", control: "https://cpl.kms.api.yandexcloud.kz" };

const METADATA_TOKEN_URL = "http://169.254.169.254/computeMetadata/v1/instance/service-accounts/default/token";
const KEY_ID_RE = /^[a-z0-9]{8,50}$/;

export const parseKmsKeyId = (v: string | null | undefined): string | null => (v && KEY_ID_RE.test(v.trim()) ? v.trim() : null);

const b64 = (u: Uint8Array) => Buffer.from(u).toString("base64");

/** IAM-токен из метаданных машины, в памяти — до срока минус пять минут. */
export function metadataToken(fetchImpl: KmsFetch, now: () => number = Date.now): () => Promise<string> {
  let cur: { token: string; until: number } | null = null;
  return async () => {
    if (cur && cur.until > now()) return cur.token;
    const r = await fetchImpl(METADATA_TOKEN_URL, { method: "GET", headers: { "Metadata-Flavor": "Google" }, signal: AbortSignal.timeout(3_000) });
    if (!r.ok) throw new Error(`kms: токен машины — ответ ${r.status}`);
    const v = (await r.json()) as { access_token?: unknown; expires_in?: unknown };
    if (typeof v.access_token !== "string" || !v.access_token) throw new Error("kms: токен машины не получен");
    const ttl = Number(v.expires_in);
    cur = { token: v.access_token, until: now() + Math.max(0, (Number.isFinite(ttl) ? ttl : 0) - 300) * 1000 };
    return cur.token;
  };
}

export class YandexCrypto {
  constructor(
    private readonly fetchImpl: KmsFetch,
    private readonly token: () => Promise<string>,
    private readonly hosts: YandexKmsHosts = KZ_KMS_HOSTS,
  ) {}

  private async call(url: string, body: Record<string, string>, field: "ciphertext" | "plaintext"): Promise<Uint8Array> {
    const r = await this.fetchImpl(url, {
      method: "POST",
      headers: { authorization: `Bearer ${await this.token()}`, "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) throw new Error(`kms: ответ ${r.status}`);
    const v = ((await r.json()) as Record<string, unknown>)[field];
    if (typeof v !== "string" || !v) throw new Error("kms: пустой ответ");
    return new Uint8Array(Buffer.from(v, "base64"));
  }

  encrypt(keyId: string, plain: Uint8Array, aad: string): Promise<Uint8Array> {
    return this.call(`${this.hosts.data}/kms/v1/keys/${keyId}:encrypt`, { aadContext: b64(Buffer.from(aad, "utf8")), plaintext: b64(plain) }, "ciphertext");
  }
  decrypt(keyId: string, cipher: Uint8Array, aad: string): Promise<Uint8Array> {
    return this.call(`${this.hosts.data}/kms/v1/keys/${keyId}:decrypt`, { aadContext: b64(Buffer.from(aad, "utf8")), ciphertext: b64(cipher) }, "plaintext");
  }
  decryptAsymmetric(keyId: string, cipher: Uint8Array): Promise<Uint8Array> {
    return this.call(`${this.hosts.control}/kms/v1/asymmetricEncryptionKeys/${keyId}:decrypt`, { ciphertext: b64(cipher) }, "plaintext");
  }
}

/** KEK — симметричный ключ KMS. Версию ключа KMS хранит в шифртексте сам: после ротации в облаке прежние обёртки открываются. */
export class YandexKms implements Kms {
  readonly kekId: string;
  constructor(
    private readonly crypto: YandexCrypto,
    private readonly keyId: string,
    /** Прежний KEK из секрета окружения: открыть обёртки, сделанные до перехода на KMS. */
    private readonly previous?: Kms,
  ) {
    this.kekId = `yc.${keyId}`;
  }
  knownIds(): string[] {
    return [this.kekId, ...(this.previous?.knownIds?.() ?? [])];
  }
  wrap(dek: Uint8Array, aad: string): Promise<Uint8Array> {
    return this.crypto.encrypt(this.keyId, dek, aad);
  }
  async unwrap(wrapped: Uint8Array, kekId: string, aad: string): Promise<Uint8Array> {
    if (kekId !== this.kekId) {
      if (this.previous) return this.previous.unwrap(wrapped, kekId, aad);
      throw new Error("нет KEK для обёртки");
    }
    const dek = await this.crypto.decrypt(this.keyId, wrapped, aad);
    if (dek.length !== DEK_BYTES) throw new Error("обёртка неверной длины");
    return dek;
  }
}
