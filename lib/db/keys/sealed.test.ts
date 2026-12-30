// #1127: ключ семьи, запечатанный открытым ключом региона; KMS облака — по ответам из документации (сети нет).
import { createPublicKey, generateKeyPairSync, privateDecrypt, constants, randomBytes, type KeyObject } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { dekAad, EnvKms, FamilyKeys, MemoryKeyStore, rewrapKeys } from "./index";
import { EnvUnsealer, isSealedId, parseSealKeys, parseSealPrivateKey, parseSealPublicKey, RemoteUnsealer, sealDek, sealId, UnsealingKms } from "./sealed";
import { keystoreFor, ownUnsealer, sealedKeystoreFor } from "./server";
import { LeavingKms, metadataToken, YandexCrypto, YandexKms, type KmsFetch } from "./yandex";

const F = "11111111-1111-4111-8111-111111111111";
const rsa = (bits = 3072) => generateKeyPairSync("rsa", { modulusLength: bits });
const der = (k: KeyObject) => k.export({ type: "spki", format: "der" }).toString("base64");
const pem = (k: KeyObject) => k.export({ type: "pkcs8", format: "pem" }).toString();
const dek = () => new Uint8Array(randomBytes(32));

describe("пара ключей региона", () => {
  const a = rsa();
  const b = rsa();

  it("запечатанный ключ открывает только закрытый ключ региона и только для той же семьи и версии", async () => {
    const d = dek();
    const sealed = sealDek(a.publicKey, d, dekAad(F, 1));
    expect(sealed.length).toBeLessThanOrEqual(512); // предел keystore.wrapped_dek
    expect(await new EnvUnsealer(a.privateKey).open(sealed, dekAad(F, 1))).toEqual(d);
    await expect(new EnvUnsealer(a.privateKey).open(sealed, dekAad(F, 2))).rejects.toThrow("не от этой семьи");
    await expect(new EnvUnsealer(b.privateKey).open(sealed, dekAad(F, 1))).rejects.toThrow();
    // закрытый ключ в KMS: тот же RSA-OAEP SHA-256 — расшифровку делает KMS, проверка семьи — здесь
    const kms = new RemoteUnsealer(a.publicKey, async (c) => new Uint8Array(privateDecrypt({ key: a.privateKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, c)));
    expect(await kms.open(sealed, dekAad(F, 1))).toEqual(d);
  });

  it("разбор ключей: PEM и base64; короткие, закрытые и мусор — негодные", () => {
    expect(sealId(parseSealPublicKey(der(a.publicKey))!)).toBe(sealId(a.publicKey));
    expect(sealId(parseSealPublicKey(a.publicKey.export({ type: "spki", format: "pem" }).toString())!)).toBe(sealId(a.publicKey));
    expect(sealId(a.publicKey)).toMatch(/^[A-Za-z0-9._:-]{1,64}$/); // CHECK keystore.kek_id
    expect(parseSealPublicKey(der(rsa(2048).publicKey))).toBeNull();
    expect(parseSealPublicKey(pem(a.privateKey))).toBeNull();
    expect(parseSealPrivateKey("abc")).toBeNull();
    const k = parseSealKeys(`eu=${der(a.publicKey)};kz1=${der(b.publicKey)};ru1=xxx`);
    expect([...k.keys.keys()]).toEqual(["eu", "kz1"]);
    expect(k.bad).toEqual(["ru1"]);
  });

  it("первое чтение в регионе перевыпускает ключ под свой KEK; ротация KEK делает то же для всех", async () => {
    const store = new MemoryKeyStore();
    const kms = new UnsealingKms(new EnvKms(dek(), "kz-1"), new EnvUnsealer(a.privateKey));
    const d = dek();
    const row = (v: number) => ({ familyId: F, keyVersion: v, wrappedDek: sealDek(a.publicKey, d, dekAad(F, v)), kekId: sealId(a.publicKey) });
    await store.insert(row(1));
    await store.insert(row(2));
    const keys = new FamilyKeys(store, kms);
    const k1 = await keys.forRead(F, 1);
    expect((await store.version(F, 1))!.kekId).toBe("kz-1");
    expect(isSealedId((await store.version(F, 2))!.kekId)).toBe(true);
    keys.clear();
    expect(await keys.forRead(F, 1)).toEqual(k1);
    expect(await rewrapKeys(store, kms, { apply: true })).toMatchObject({ rewrapped: 1, failed: 0 });
    expect((await store.version(F, 2))!.kekId).toBe("kz-1");
  });

  it("перевыпуск не удался — ключ всё равно открыт", async () => {
    const store = new MemoryKeyStore();
    await store.insert({ familyId: F, keyVersion: 1, wrappedDek: sealDek(a.publicKey, dek(), dekAad(F, 1)), kekId: sealId(a.publicKey) });
    store.rewrap = async () => {
      throw new Error("база");
    };
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    await expect(new FamilyKeys(store, new UnsealingKms(new EnvKms(dek()), new EnvUnsealer(a.privateKey))).forRead(F, 1)).resolves.toHaveLength(32);
    expect(warn.mock.calls.join()).not.toContain(F);
    warn.mockRestore();
  });

  it("#1748: KMS региона вернул не ту обёртку — запечатанный ключ остаётся, следующее чтение перевыпускает его верно", async () => {
    const store = new MemoryKeyStore();
    const own = new EnvKms(dek(), "kz1-1");
    const d = dek();
    await store.insert({ familyId: F, keyVersion: 1, wrappedDek: sealDek(a.publicKey, d, dekAad(F, 1)), kekId: sealId(a.publicKey) });
    let broken = true;
    const flaky = Object.assign(Object.create(own), { wrap: (x: Uint8Array, aad: string) => own.wrap(broken ? dek() : x, aad) }) as EnvKms;
    const kms = new UnsealingKms(flaky, new EnvUnsealer(a.privateKey));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const first = await new FamilyKeys(store, kms).forRead(F, 1);
    expect(isSealedId((await store.current(F))!.kekId)).toBe(true);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
    broken = false;
    expect(await new FamilyKeys(store, kms).forRead(F, 1)).toEqual(first);
    const row = (await store.current(F))!;
    expect(row.kekId).toBe("kz1-1");
    expect(await own.unwrap(row.wrappedDek, "kz1-1", dekAad(F, 1))).toEqual(d);
  });

  it("настройка из окружения: своя пара должна совпасть с открытым ключом; чужому региону нужна база и открытый ключ", () => {
    const keysVar = `eu=${der(a.publicKey)};kz1=${der(b.publicKey)}`;
    const eu = { REGION_SEAL_KEYS: keysVar, FAMILY_SEAL_PRIVATE_KEY: pem(a.privateKey) };
    expect(ownUnsealer(eu)?.id).toBe(sealId(a.publicKey));
    expect(ownUnsealer({ ...eu, FAMILY_SEAL_PRIVATE_KEY: pem(b.privateKey) })).toBeNull();
    expect(ownUnsealer({ ...eu, DATA_REGION: "kz1" })).toBeNull();
    expect(ownUnsealer({ REGION_SEAL_KEYS: keysVar, DATA_REGION: "kz1", FAMILY_SEAL_KMS_KEY_ID: "abj0123456789abcdef0" })?.id).toBe(sealId(b.publicKey));
    const ask = async () => new Uint8Array(0);
    const db = { KZ1_DATABASE_URL: "postgres://u:p@127.0.0.1:1/kz" };
    expect(sealedKeystoreFor("kz1", ask, { ...eu, ...db })?.kms.kekId).toBe(sealId(b.publicKey));
    expect(sealedKeystoreFor("kz1", ask, eu)).toBeNull();
    expect(sealedKeystoreFor("eu", ask, { ...eu, ...db, DATABASE_URL: "postgres://u:p@127.0.0.1:1/eu" })).toBeNull();
    // без KEK kz1 обычные ключи kz1 здесь по-прежнему «не настроены» — вне переезда их никто не спросит
    expect(keystoreFor("kz1", { ...eu, ...db })).toBeNull();
  });
});

describe("KMS Yandex Cloud (ответы — по документации)", () => {
  const seen: { url: string; headers: Record<string, string>; body?: string }[] = [];
  const box = new Map<string, string>();
  const f: KmsFetch = async (url, init) => {
    seen.push({ url, headers: init.headers, ...(init.body ? { body: init.body } : {}) });
    const ok = (v: unknown) => ({ ok: true, status: 200, json: async () => v });
    if (url.startsWith("http://169.254.169.254/")) return ok({ access_token: "t1", expires_in: 3600 });
    const b = JSON.parse(init.body!) as Record<string, string>;
    if (url.endsWith(":encrypt")) {
      const c = randomBytes(80).toString("base64");
      box.set(`${c}|${b.aadContext}`, b.plaintext!);
      return ok({ ciphertext: c });
    }
    const p = box.get(`${b.ciphertext}|${b.aadContext}`);
    return p ? ok({ plaintext: p }) : { ok: false, status: 400, json: async () => ({ message: "secret detail" }) };
  };

  it("обернуть и открыть; чужая семья — ошибка без подробностей; токен берётся один раз; прежний KEK окружения открывается", async () => {
    const env = new EnvKms(dek(), "env-1");
    const kms = new YandexKms(new YandexCrypto(f, metadataToken(f)), "abj0123456789abcdef0", env);
    const d = dek();
    const w = await kms.wrap(d, dekAad(F, 1));
    expect(await kms.unwrap(w, kms.kekId, dekAad(F, 1))).toEqual(d);
    await expect(kms.unwrap(w, kms.kekId, dekAad(F, 2))).rejects.toThrow(/^kms: ответ 400$/);
    expect(await kms.unwrap(await env.wrap(d, dekAad(F, 1)), "env-1", dekAad(F, 1))).toEqual(d);
    expect(seen.filter((x) => x.url.includes("169.254")).length).toBe(1);
    const enc = seen.find((x) => x.url.endsWith(":encrypt"))!;
    expect(enc.url).toBe("https://dpl.kms.api.yandexcloud.kz/kms/v1/keys/abj0123456789abcdef0:encrypt");
    expect(enc.headers.authorization).toBe("Bearer t1");
  });

  it("#1749 обратный ход: обёртки KMS открываются и перевыпускаются под FAMILY_KEK — код без KMS их прочтёт", async () => {
    const env = new EnvKms(dek(), "env-1");
    const inCloud = new YandexKms(new YandexCrypto(f, metadataToken(f)), "abj0123456789abcdef0", env);
    const store = new MemoryKeyStore();
    const d = await new FamilyKeys(store, inCloud).forWrite(F);
    const back = new LeavingKms(env, new YandexKms(new YandexCrypto(f, metadataToken(f)), "abj0123456789abcdef0"));
    expect(back.knownIds()).toEqual(["env-1", inCloud.kekId]);
    const r = await rewrapKeys(store, back, { apply: true, after: null, deadline: Date.now() + 5_000 });
    expect(r).toMatchObject({ total: 1, rewrapped: 1, failed: 0 });
    expect(await new FamilyKeys(store, env).forRead(F, d.version)).toEqual(d.key);
  });

  it("#1749 отозванный токен берётся заново, обрыв повторяется один раз, отказ по делу — нет", async () => {
    let issued = 0;
    const answers: (number | "обрыв")[] = [];
    const used: string[] = [];
    const net: KmsFetch = async (url, init) => {
      if (url.includes("169.254")) return { ok: true, status: 200, json: async () => ({ access_token: `t${++issued}`, expires_in: 43_200 }) };
      used.push(init.headers.authorization!);
      const a = answers.shift() ?? 200;
      if (a === "обрыв") throw new DOMException("timeout", "TimeoutError");
      return { ok: a === 200, status: a, json: async () => ({ plaintext: "eA==" }) };
    };
    const c = new YandexCrypto(net, metadataToken(net));
    const open = (...a: (number | "обрыв")[]) => {
      answers.splice(0, answers.length, ...a);
      used.length = 0;
      return c.decrypt("abj0123456789abcdef0", new Uint8Array([1]), "a");
    };
    await open(200);
    await open(401, 200);
    expect(used).toEqual(["Bearer t1", "Bearer t2"]);
    await open("обрыв", 200);
    await open(503, 200);
    expect(used).toEqual(["Bearer t2", "Bearer t2"]);
    await expect(open(401, 401)).rejects.toThrow(/^kms: ответ 401$/);
    await expect(open("обрыв", "обрыв")).rejects.toThrow("timeout");
    await expect(open(403, 200)).rejects.toThrow(/^kms: ответ 403$/);
    expect(used).toHaveLength(1);
  });

  it("закрытый ключ пары — в KMS: адрес и тело запроса", async () => {
    const calls: string[] = [];
    const c = new YandexCrypto(
      async (url, init) => {
        calls.push(url, init.body!);
        return { ok: true, status: 200, json: async () => ({ keyId: "k", plaintext: Buffer.from("x").toString("base64") }) };
      },
      async () => "t",
    );
    await c.decryptAsymmetric("abj0123456789abcdef0", new Uint8Array([1, 2]));
    expect(calls).toEqual(["https://cpl.kms.api.yandexcloud.kz/kms/v1/asymmetricEncryptionKeys/abj0123456789abcdef0:decrypt", '{"ciphertext":"AQI="}']);
  });
});

it("createPublicKey от закрытого — та же пара (EnvUnsealer.id)", () => {
  const p = rsa();
  expect(new EnvUnsealer(p.privateKey).id).toBe(sealId(createPublicKey(p.privateKey)));
});
