// А4-1: шифрование файлов семьи над адаптерами ObjectStore — контракт на memory / supabase / s3 (заглушка), шифртекст
// в хранилище, старые открытые файлы, уничтожение ключа, ссылки /api/media, загрузка голоса через приложение.
import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "../keys";
import { noise, objectStoreContract } from "./contract";
import { HEADER_BYTES, isEncryptedHead, streamBytes } from "./crypto";
import { EncryptedObjectStore, familyOfPath, MAX_UPLOAD_PARTS, UploadError, uploadPartPath, type FileKeys } from "./encrypted";
import { filesEncState, withFileEncryption } from "./files-enc";
import { MEDIA_PREFIX, MEDIA_UPLOAD_PREFIX, UPLOAD_PART_BYTES, verifyMedia } from "./media";
import { MemoryObjectStore } from "./memory";
import { S3ObjectStore } from "./s3";
import { SupabaseObjectStore } from "./supabase";
import { fakeSupabaseStorage, startS3Stub } from "./testing";
import { getBytes, type ObjectStore } from "./types";

const FAM = "0b7c2a43-5f6e-4d1c-9a8b-7e6f5d4c3b2a";
const OTHER = "9a1b2c3d-4e5f-4061-8a7b-8c9d0e1f2a3b";
const SECRET = "m".repeat(48);
const S3 = { region: "us-east-1", accessKeyId: "test", secretAccessKey: "test-secret", bucketPrefix: "kniga-", forcePathStyle: true };
const enc = (s: string) => new TextEncoder().encode(s);
const same = (a: Uint8Array, b: Uint8Array) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

function keysFor() {
  return new FamilyKeys(new MemoryKeyStore(), new EnvKms(new Uint8Array(randomBytes(32))));
}

function wrap(inner: ObjectStore, o: { active?: boolean; keys?: FileKeys | null; alarm?: () => void } = {}) {
  const keys = o.keys === undefined ? keysFor() : o.keys;
  return new EncryptedObjectStore(inner, { keys, mediaSecret: SECRET, active: o.active ?? true, baseUrl: "https://app.test", ...(o.alarm ? { alarm: o.alarm } : {}) });
}

// ── контракт порта: обёртка ведёт себя как адаптер, но файлы в папке семьи — шифртекст ──
const ENC = { root: FAM, listSizes: false };
objectStoreContract("шифрование · memory", async () => ({ store: wrap(new MemoryObjectStore()), bucket: "audio" }), ENC);
objectStoreContract("шифрование · supabase (двойник, поток)", async () => ({ store: wrap(new SupabaseObjectStore(fakeSupabaseStorage(), { stream: true })), bucket: "audio" }), ENC);
objectStoreContract(
  "шифрование · s3 (HTTP-заглушка, multipart)",
  async () => {
    const stub = await startS3Stub();
    return { store: wrap(new S3ObjectStore({ ...S3, endpoint: stub.endpoint, multipartBytes: 100_000 })), bucket: "audio", close: stub.close };
  },
  ENC,
);
// и вне папки семьи (демо, общие файлы) — открыто, как раньше
objectStoreContract("шифрование · memory · путь без семьи", async () => ({ store: wrap(new MemoryObjectStore()), bucket: "audio" }));

describe("файлы семьи: шифртекст в хранилище, прозрачное чтение", () => {
  const drivers: [string, () => Promise<{ inner: ObjectStore; close?: () => Promise<void> }>][] = [
    ["memory", async () => ({ inner: new MemoryObjectStore() })],
    ["supabase", async () => ({ inner: new SupabaseObjectStore(fakeSupabaseStorage(), { stream: true }) })],
    [
      "s3",
      async () => {
        const stub = await startS3Stub();
        return { inner: new S3ObjectStore({ ...S3, endpoint: stub.endpoint, multipartBytes: 100_000 }), close: stub.close };
      },
    ],
  ];

  for (const [name, make] of drivers) {
    it(`${name}: аудио, фото, PDF, иллюстрация, архив — в хранилище шифртекст с заголовком; чтение — открытые байты`, async () => {
      const { inner, close } = await make();
      try {
        const s = wrap(inner);
        const files: [string, string][] = [
          ["audio", `${FAM}/st/story-1.webm`],
          ["photos", `${FAM}/people/p.jpg`],
          ["books", `${FAM}/kniga-1.pdf`],
          ["illustrations", `${FAM}/tale/p1.png`],
          ["books", `${FAM}/export/archive.zip`],
        ];
        for (const [b, p] of files) {
          const plain = noise(150_000, p.length);
          await s.put(b, p, plain, { contentType: "application/octet-stream" });
          const raw = (await getBytes(inner, b, p))!.bytes;
          expect(isEncryptedHead(raw), `${b}/${p}`).toBe(true);
          expect(Buffer.from(raw).includes(Buffer.from(plain.subarray(1000, 1064)))).toBe(false);
          expect(same((await getBytes(s, b, p))!.bytes, plain)).toBe(true);
          expect((await s.head(b, p))?.size).toBe(plain.length);
        }
        // voice-public и voice (озвучка, пока без семьи в пути) не шифруются; путь без семьи + familyId в опциях — шифруется
        await s.put("voice-public", `${FAM}/clip.mp3`, enc("общий"), { contentType: "audio/mpeg" });
        expect(new TextDecoder().decode((await getBytes(inner, "voice-public", `${FAM}/clip.mp3`))!.bytes)).toBe("общий");
        await s.put("voice", "clips/ab/abcd.wav", enc("клип"), { contentType: "audio/wav", familyId: FAM });
        expect(new TextDecoder().decode((await getBytes(inner, "voice", "clips/ab/abcd.wav"))!.bytes)).toBe("клип");
        await s.put("illustrations", "cache/ab/abcd.png", enc("картинка семьи"), { contentType: "image/png", familyId: FAM });
        expect(isEncryptedHead((await getBytes(inner, "illustrations", "cache/ab/abcd.png"))!.bytes)).toBe(true);
        expect(new TextDecoder().decode((await getBytes(s, "illustrations", "cache/ab/abcd.png"))!.bytes)).toBe("картинка семьи");
      } finally {
        await close?.();
      }
    });
  }

  it("старые открытые файлы (до флага) читаются как были, и целиком, и с Range", async () => {
    const inner = new MemoryObjectStore();
    await inner.put("audio", `${FAM}/st/old.m4a`, enc("старая запись"), { contentType: "audio/mp4" });
    const s = wrap(inner);
    expect(new TextDecoder().decode((await getBytes(s, "audio", `${FAM}/st/old.m4a`))!.bytes)).toBe("старая запись");
    const part = await s.get("audio", `${FAM}/st/old.m4a`, { range: [0, 11] }); // «старая» — 12 байт UTF-8
    expect(new TextDecoder().decode(await streamBytes(part!.body))).toBe("старая");
    expect(await s.isEncrypted("audio", `${FAM}/st/old.m4a`)).toBe(false);
    expect(await s.isEncrypted("audio", `${FAM}/st/нет.m4a`)).toBeNull();
  });

  it("уничтожение ключа семьи — её файлы нечитаемы (и копия хранилища тоже); чужая семья читается", async () => {
    const inner = new MemoryObjectStore();
    const keys = keysFor();
    const s = wrap(inner, { keys });
    await s.put("audio", `${FAM}/st/a.webm`, enc("голос семьи"), { contentType: "audio/webm" });
    await s.put("audio", `${OTHER}/st/b.webm`, enc("голос другой семьи"), { contentType: "audio/webm" });
    expect(await keys.destroy(FAM)).toBe(1);
    await expect(s.get("audio", `${FAM}/st/a.webm`)).rejects.toThrow(/ключа семьи 0b7c2a43 нет/);
    await expect(s.get("audio", `${FAM}/st/a.webm`, { range: [0, 3] })).rejects.toThrow(/нет/);
    // «копия хранилища» — те же байты в другом процессе со свежим кэшем: без ключа их не открыть
    const raw = (await getBytes(inner, "audio", `${FAM}/st/a.webm`))!.bytes;
    expect(Buffer.from(raw).includes(Buffer.from("голос"))).toBe(false);
    expect(new TextDecoder().decode((await getBytes(s, "audio", `${OTHER}/st/b.webm`))!.bytes)).toBe("голос другой семьи");
  });

  it("флаг выключен: новые файлы пишутся открыто и ссылки — хранилища, но шифртекст по-прежнему читается", async () => {
    const inner = new MemoryObjectStore();
    const keys = keysFor();
    await wrap(inner, { keys }).put("audio", `${FAM}/st/enc.webm`, enc("тайна"), { contentType: "audio/webm" });
    const off = wrap(inner, { keys, active: false });
    await off.put("audio", `${FAM}/st/plain.webm`, enc("открыто"), { contentType: "audio/webm" });
    expect(new TextDecoder().decode((await getBytes(inner, "audio", `${FAM}/st/plain.webm`))!.bytes)).toBe("открыто");
    expect(new TextDecoder().decode((await getBytes(off, "audio", `${FAM}/st/enc.webm`))!.bytes)).toBe("тайна");
    expect(await off.signGet("audio", `${FAM}/st/plain.webm`, 60)).toMatch(/^memory:\/\//);
    expect((await off.signPut("audio", `${FAM}/st/new.webm`)).url).toMatch(/^memory:\/\//);
  });

  it("#1146: флаг выключен (read_only), файл зашифрован — ссылка через /api/media и открывается; открытый — ссылка хранилища", async () => {
    const inner = new MemoryObjectStore();
    const keys = keysFor();
    await wrap(inner, { keys }).put("audio", `${FAM}/st/enc.webm`, enc("тайна"), { contentType: "audio/webm" }); // зашифровано, пока флаг был
    await wrap(inner, { keys, active: false }).put("audio", `${FAM}/st/plain.webm`, enc("открыто"), { contentType: "audio/webm" });
    const off = wrap(inner, { keys, active: false }); // флаг выключили после перешифровки
    const url = await off.signGet("audio", `${FAM}/st/enc.webm`, 600, { downloadName: "голос.webm" });
    expect(url.startsWith(`https://app.test${MEDIA_PREFIX}`)).toBe(true);
    const claim = verifyMedia(SECRET, url.slice(`https://app.test${MEDIA_PREFIX}`.length), "get");
    expect(claim).toMatchObject({ b: "audio", p: `${FAM}/st/enc.webm`, d: "голос.webm" });
    // ручка /api/media читает через getRanged — открытые байты, не шифртекст
    const r = await off.getRanged("audio", claim!.p, () => null);
    expect(r).not.toBeNull();
    expect(r).not.toBe("bad");
    expect(new TextDecoder().decode(await streamBytes((r as { obj: { body: ReadableStream<Uint8Array> } }).obj.body))).toBe("тайна");
    expect(await off.signGet("audio", `${FAM}/st/plain.webm`, 60)).toMatch(/^memory:\/\//);
    // пачка: зашифрованный — приложение, открытый — хранилище, отсутствующего нет
    const many = await off.signGetMany("audio", [`${FAM}/st/enc.webm`, `${FAM}/st/plain.webm`, `${FAM}/st/нет.webm`], 60);
    expect([...many.keys()].sort()).toEqual([`${FAM}/st/enc.webm`, `${FAM}/st/plain.webm`]);
    expect(many.get(`${FAM}/st/enc.webm`)).toContain(MEDIA_PREFIX);
    expect(many.get(`${FAM}/st/plain.webm`)).toMatch(/^memory:\/\//);
    // файл вне бакетов семьи и общие клипы озвучки — как раньше, заголовок не читаем
    expect(await off.signGet("voice", "clips/x.mp3", 60).catch(() => "нет файла")).not.toContain(MEDIA_PREFIX);
  });

  it("#1146: флаг выключен, ключей нет, файл зашифрован — ошибка и тревога вместо ссылки на шифртекст; открытые файлы живут", async () => {
    const inner = new MemoryObjectStore();
    const keys = keysFor();
    await wrap(inner, { keys }).put("audio", `${FAM}/st/enc.webm`, enc("тайна"), { contentType: "audio/webm" });
    await wrap(inner, { keys, active: false }).put("audio", `${FAM}/st/plain.webm`, enc("открыто"), { contentType: "audio/webm" });
    let alarms = 0;
    const lost = wrap(inner, { keys: null, active: false, alarm: () => alarms++ });
    await expect(lost.signGet("audio", `${FAM}/st/enc.webm`, 60)).rejects.toThrow(/ключи семей не настроены/);
    expect(alarms).toBe(1);
    await expect(lost.signGetMany("audio", [`${FAM}/st/plain.webm`, `${FAM}/st/enc.webm`], 60)).rejects.toThrow(/ключи семей не настроены/);
    expect(alarms).toBe(2);
    await expect(lost.get("audio", `${FAM}/st/enc.webm`)).rejects.toThrow(/ключи семей не настроены/);
    expect(alarms).toBe(3);
    // открытый файл ключей не требует — ни ошибки, ни тревоги
    expect(await lost.signGet("audio", `${FAM}/st/plain.webm`, 60)).toMatch(/^memory:\/\//);
    expect((await lost.signGetMany("audio", [`${FAM}/st/plain.webm`], 60)).size).toBe(1);
    expect(alarms).toBe(3);
  });

  it("ключи не настроены, а файл зашифрован — понятная ошибка без ключей и содержимого", async () => {
    const inner = new MemoryObjectStore();
    await wrap(inner).put("photos", `${FAM}/p.jpg`, enc("лицо"), { contentType: "image/jpeg" });
    await expect(wrap(inner, { keys: null }).get("photos", `${FAM}/p.jpg`)).rejects.toThrow(/ключи семей не настроены/);
  });
});

describe("ссылки: /api/media вместо ссылок хранилища", () => {
  it("signGet / signGetMany — токен приложения с бакетом, путём, сроком; файла нет — как у адаптера", async () => {
    const s = wrap(new SupabaseObjectStore(fakeSupabaseStorage(), { stream: true }), {});
    await s.put("audio", `${FAM}/st/a.m4a`, enc("x"), { contentType: "audio/mp4" });
    const url = await s.signGet("audio", `${FAM}/st/a.m4a`, 600, { downloadName: "голос.m4a" });
    expect(url.startsWith(`https://app.test${MEDIA_PREFIX}`)).toBe(true);
    const claim = verifyMedia(SECRET, url.slice(`https://app.test${MEDIA_PREFIX}`.length), "get");
    expect(claim).toMatchObject({ b: "audio", p: `${FAM}/st/a.m4a`, d: "голос.m4a" });
    await expect(s.signGet("audio", `${FAM}/st/нет.m4a`, 600)).rejects.toThrow(/not found/i);
    const many = await s.signGetMany("audio", [`${FAM}/st/a.m4a`, `${FAM}/st/нет.m4a`], 60);
    expect([...many.keys()]).toEqual([`${FAM}/st/a.m4a`]);
    expect(many.get(`${FAM}/st/a.m4a`)).toContain(MEDIA_PREFIX);
    // voice-public и не-семейные бакеты — ссылки хранилища, как раньше
    await s.put("voice-public", "c.mp3", enc("c"), { contentType: "audio/mpeg" });
    expect(await s.signGet("voice-public", "c.mp3", 60)).toMatch(/^https:\/\/sb\.test\//);
  });

  it("signPut: путь семьи — /api/media/upload с версией ключа; путь без семьи (демо) — ссылка хранилища", async () => {
    const s = wrap(new MemoryObjectStore());
    const put = await s.signPut("audio", `${FAM}/st/story-1.webm`, { ttlSec: 600 });
    expect(put.url.startsWith(`https://app.test${MEDIA_UPLOAD_PREFIX}`)).toBe(true);
    const c = verifyMedia(SECRET, put.url.slice(`https://app.test${MEDIA_UPLOAD_PREFIX}`.length), "put");
    expect(c).toMatchObject({ b: "audio", p: `${FAM}/st/story-1.webm`, f: FAM, k: 1, m: "audio/webm" });
    expect((await s.signPut("audio", "demo/consent.m4a")).url).toMatch(/^memory:\/\//);
    expect(familyOfPath(`${FAM.toUpperCase()}/x`)).toBe(FAM);
    expect(familyOfPath("demo/x")).toBeNull();
  });
});

describe("запись голоса через приложение (/api/media/upload)", () => {
  async function claimFor(s: EncryptedObjectStore, path: string) {
    const { url } = await s.signPut("audio", path);
    return verifyMedia(SECRET, url.split(MEDIA_UPLOAD_PREFIX)[1]!, "put")!;
  }

  it("одним запросом: тело потоком → шифртекст; повтор с x-upsert:false — «уже есть»", async () => {
    const inner = new MemoryObjectStore();
    const s = wrap(inner);
    const c = await claimFor(s, `${FAM}/st/story-1.webm`);
    const voice = noise(700_000, 21);
    expect((await s.acceptUpload(c, { part: 0, last: true, upsert: false }, new Blob([voice as BlobPart]).stream())).bytes).toBe(voice.length);
    expect(isEncryptedHead((await getBytes(inner, "audio", c.p))!.bytes)).toBe(true);
    const back = await getBytes(s, "audio", c.p);
    expect(same(back!.bytes, voice)).toBe(true);
    expect(back!.contentType).toBe("audio/webm");
    await expect(s.acceptUpload(c, { part: 0, last: true, upsert: false }, new Blob([voice as BlobPart]).stream())).rejects.toThrow(/exists/);
  });

  for (const [name, make] of [
    ["memory", async () => ({ inner: new MemoryObjectStore() as ObjectStore, close: async () => undefined })],
    [
      "s3",
      async () => {
        const stub = await startS3Stub();
        return { inner: new S3ObjectStore({ ...S3, endpoint: stub.endpoint, multipartBytes: 5 * 1024 * 1024 }) as ObjectStore, close: stub.close };
      },
    ],
  ] as const) {
    it(`${name}: файл больше 4 МБ частями — части во временных объектах, сборка потоком, временные убраны; Range работает`, async () => {
      const { inner, close } = await make();
      try {
        const s = wrap(inner);
        const c = await claimFor(s, `${FAM}/st/story-2.m4a`);
        const voice = noise(2 * UPLOAD_PART_BYTES + 123_457, 33);
        const slice = (i: number) => new Blob([voice.subarray(i * UPLOAD_PART_BYTES, (i + 1) * UPLOAD_PART_BYTES) as BlobPart]).stream();
        await s.acceptUpload(c, { part: 0, last: false, upsert: true }, slice(0));
        await s.acceptUpload(c, { part: 1, last: false, upsert: true }, slice(1));
        expect(await inner.head("audio", uploadPartPath(c.p, 1))).not.toBeNull();
        expect(await s.get("audio", c.p)).toBeNull(); // файла ещё нет
        const r = await s.acceptUpload(c, { part: 2, last: true, upsert: false }, slice(2));
        expect(r.bytes).toBe(voice.length);
        expect(same((await getBytes(s, "audio", c.p))!.bytes, voice)).toBe(true);
        expect(await inner.head("audio", uploadPartPath(c.p, 0))).toBeNull();
        expect(await inner.head("audio", uploadPartPath(c.p, 1))).toBeNull();
        const mid = await s.get("audio", c.p, { range: [UPLOAD_PART_BYTES - 5, UPLOAD_PART_BYTES + 4] });
        expect(same(await streamBytes(mid!.body), voice.subarray(UPLOAD_PART_BYTES - 5, UPLOAD_PART_BYTES + 5))).toBe(true);
      } finally {
        await close();
      }
    }, 30_000);
  }

  it("части: не 4 МБ — part_size; пропущенная — part_missing; номер вне пределов — bad_part", async () => {
    const s = wrap(new MemoryObjectStore());
    const c = await claimFor(s, `${FAM}/st/story-3.webm`);
    await expect(s.acceptUpload(c, { part: 0, last: false, upsert: true }, new Blob([noise(1000) as BlobPart]).stream())).rejects.toMatchObject({ code: "part_size" });
    await expect(s.acceptUpload(c, { part: 1, last: true, upsert: true }, new Blob([noise(10) as BlobPart]).stream())).rejects.toMatchObject({ code: "part_missing" });
    await expect(s.acceptUpload(c, { part: MAX_UPLOAD_PARTS, last: true, upsert: true }, new Blob([]).stream())).rejects.toBeInstanceOf(UploadError);
    await expect(s.acceptUpload(c, { part: 1, last: true, upsert: true }, new Blob([noise(UPLOAD_PART_BYTES + 1) as BlobPart]).stream())).rejects.toBeInstanceOf(UploadError);
  });
});

describe("включение: окружение и флаг", () => {
  const full = { FAMILY_KEK: "a".repeat(64), MEDIA_URL_SECRET: SECRET, DATABASE_URL: "postgres://x" };

  it("не настроено — без обёртки (как раньше), имена недостающих переменных без значений", () => {
    const inner = new MemoryObjectStore();
    expect(withFileEncryption(inner, {}, {})).toBe(inner);
    expect(filesEncState({ FAMILY_KEK: "short" }).missing).toEqual(["FAMILY_KEK", "MEDIA_URL_SECRET", "DATABASE_URL"]);
  });

  it("настроено: Production без FLAGS_ON — только чтение шифртекста; Preview / FLAGS_ON=files_enc — шифрует", () => {
    const inner = new MemoryObjectStore();
    const prod = withFileEncryption(inner, {}, { ...full, VERCEL_ENV: "production" });
    expect(prod).toBeInstanceOf(EncryptedObjectStore);
    expect((prod as EncryptedObjectStore).active).toBe(false);
    expect(filesEncState({ ...full, VERCEL_ENV: "production", FLAGS_ON: "files_enc" }).flag).toBe(true);
    expect((withFileEncryption(inner, {}, { ...full, VERCEL_ENV: "preview" }) as EncryptedObjectStore).active).toBe(true);
    expect((withFileEncryption(inner, {}, { ...full, VERCEL_ENV: "preview", FLAGS_ON: "none" }) as EncryptedObjectStore).active).toBe(false);
  });

  it("#1146: задан только MEDIA_URL_SECRET — обёртка-сторож (ключей нет, не шифрует); секрета нет — без обёртки", () => {
    const inner = new MemoryObjectStore();
    const guard = withFileEncryption(inner, {}, { MEDIA_URL_SECRET: SECRET, VERCEL_ENV: "preview" });
    expect(guard).toBeInstanceOf(EncryptedObjectStore);
    expect((guard as EncryptedObjectStore).active).toBe(false);
    expect(withFileEncryption(inner, {}, { FAMILY_KEK: "a".repeat(64), VERCEL_ENV: "preview" })).toBe(inner);
  });

  it("заголовок занимает 48 байт — магию видно в первых байтах объекта", () => {
    expect(HEADER_BYTES).toBe(48);
  });
});
