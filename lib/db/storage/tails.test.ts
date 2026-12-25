// А4-2: хвосты шифрования файлов — удаление семьи уничтожает ключ (файлы нечитаемы), перешифровка старых открытых файлов
// (идемпотентна), озвучка семьи в папке семьи (общие клипы — как были), короткий срок ссылок /api/media, уборка частей.
import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { executeFamilyDeletion, collectFamilyFiles, type FamilyDeleteRows } from "../family-delete/core";
import { cleanupParts, partsCleanupSpec, PARTS_MAX_AGE_MS } from "@/lib/jobs/files";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "../keys";
import { isEncryptedHead, streamBytes } from "./crypto";
import { EncryptedObjectStore, isFamilyObject, MEDIA_LINK_MAX_TTL_SEC, uploadPartPath } from "./encrypted";
import { filesEncState, withRegionKeys } from "./files-enc";
import { MEDIA_PREFIX, verifyMedia } from "./media";
import { MemoryObjectStore } from "./memory";
import { reencryptFamilies, reencryptFamily } from "./reencrypt";
import { getBytes, type ObjectStore } from "./types";

const FAM = "0b7c2a43-5f6e-4d1c-9a8b-7e6f5d4c3b2a";
const OTHER = "9a1b2c3d-4e5f-4061-8a7b-8c9d0e1f2a3b";
const SECRET = "m".repeat(48);
const bytes = (n: number) => new Uint8Array(randomBytes(n));
const same = (a: Uint8Array, b: Uint8Array) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

function setup(o: { active?: boolean } = {}) {
  const inner = new MemoryObjectStore();
  const keyStore = new MemoryKeyStore();
  const keys = new FamilyKeys(keyStore, new EnvKms(new Uint8Array(randomBytes(32))));
  const store = new EncryptedObjectStore(inner, { keys, mediaSecret: SECRET, active: o.active ?? true, baseUrl: "https://app.test" });
  return { inner, keyStore, keys, store };
}

async function rawHead(inner: ObjectStore, bucket: string, path: string): Promise<Uint8Array> {
  const obj = await inner.get(bucket, path, { range: [0, 3] });
  return streamBytes(obj!.body);
}

/** Строки удаления в памяти: строк семьи нет, ключ — через сервис ключей. Сбой шага — по имени. */
function memRows(keys: FamilyKeys, fail: Partial<Record<"family", boolean>> = {}): FamilyDeleteRows {
  return {
    stories: async () => [],
    otherPaths: async () => [],
    voiceClips: async () => [],
    cacheRefs: async () => [],
    deleteVoiceClips: async () => undefined,
    deleteAiCache: async () => undefined,
    detachAiUsage: async () => undefined,
    anonymizeOrders: async () => undefined,
    deleteFamily: async () => (fail.family ? 0 : 1),
    destroyFamilyKeys: (id) => keys.destroy(id),
  };
}

describe("#1022 удаление семьи = уничтожение ключа", () => {
  it("ключ уничтожается первым: даже если файлы физически остались (сбой хранилища), они нечитаемы", async () => {
    const { inner, keyStore, keys, store } = setup();
    const audio = bytes(200_000);
    await store.put("audio", `${FAM}/st/story-1.webm`, audio, { contentType: "audio/webm" });
    await store.put("photos", `${FAM}/st.jpg`, bytes(5000), { contentType: "image/jpeg" });
    await store.put("audio", `${OTHER}/st/story-1.webm`, bytes(1000), { contentType: "audio/webm" });
    expect(same((await getBytes(store, "audio", `${FAM}/st/story-1.webm`))!.bytes, audio)).toBe(true);

    // хранилище отказывает в удалении — шаг storage падает, семья остаётся, но ключ уже уничтожен
    const broken: ObjectStore = Object.create(store, { delete: { value: async () => Promise.reject(new Error("storage down")) } });
    const f = await collectFamilyFiles(store, memRows(keys), FAM);
    const res = await executeFamilyDeletion(broken, memRows(keys), FAM, f);
    expect(res.status).toBe("partial");
    expect(res.failedStep).toBe("storage");
    expect(res.done).toEqual(["keys"]);
    expect(res.keys).toBe(1);
    expect(await keyStore.current(FAM)).toBeNull();

    // файл на месте (шифртекст), а прочитать нельзя — ни этим процессом, ни новым (свой кэш)
    expect(isEncryptedHead(await rawHead(inner, "audio", `${FAM}/st/story-1.webm`))).toBe(true);
    await expect(getBytes(store, "audio", `${FAM}/st/story-1.webm`)).rejects.toThrow(/ключа семьи/);
    const fresh = new EncryptedObjectStore(inner, { keys: new FamilyKeys(keyStore, new EnvKms(new Uint8Array(32))), mediaSecret: SECRET, active: true });
    await expect(getBytes(fresh, "photos", `${FAM}/st.jpg`)).rejects.toThrow();
    // чужая семья — читается
    expect((await getBytes(store, "audio", `${OTHER}/st/story-1.webm`))!.bytes.length).toBe(1000);
  });

  it("повтор доделывает: ключей уже нет (0), файлы папки семьи (и озвучки семьи) удалены, семья — удалена", async () => {
    const { inner, keys, store } = setup();
    await store.put("audio", `${FAM}/st/story-1.webm`, bytes(3000), { contentType: "audio/webm" });
    await store.put("voice", `${FAM}/clips/ab/${"a".repeat(64)}.mp3`, bytes(3000), { contentType: "audio/mpeg" });
    await keys.destroy(FAM);
    const f = await collectFamilyFiles(store, memRows(keys), FAM);
    expect(f.files.voice).toHaveLength(1);
    const res = await executeFamilyDeletion(store, memRows(keys), FAM, f);
    expect(res).toMatchObject({ status: "deleted", keys: 0, removedFiles: 2 });
    expect(await inner.head("audio", `${FAM}/st/story-1.webm`)).toBeNull();
    expect(await inner.head("voice", `${FAM}/clips/ab/${"a".repeat(64)}.mp3`)).toBeNull();
  });

  it("keystore недоступен — семья не удаляется (ключ не должен пережить семью)", async () => {
    const { keys, store } = setup();
    const rows = { ...memRows(keys), destroyFamilyKeys: async () => Promise.reject(new Error("нет подключения к базе")) };
    const f = await collectFamilyFiles(store, rows, FAM);
    const res = await executeFamilyDeletion(store, rows, FAM, f);
    expect(res).toMatchObject({ status: "partial", failedStep: "keys", done: [] });
  });
});

describe("#1019 перешифровка старых открытых файлов", () => {
  async function seedPlain(inner: ObjectStore) {
    const files = {
      [`audio|${FAM}/st/story-1.webm`]: bytes(150_000),
      [`audio|${FAM}/st/story-1.aac.m4a`]: bytes(70_000),
      [`photos|${FAM}/st.jpg`]: bytes(9000),
      [`books|${FAM}/book.pdf`]: bytes(20_000),
      [`illustrations|${FAM}/cache/x.png`]: bytes(4000),
      [`voice|${FAM}/clips/ab/${"b".repeat(64)}.mp3`]: bytes(5000),
    };
    for (const [k, b] of Object.entries(files)) {
      const [bucket, path] = k.split("|") as [string, string];
      await inner.put(bucket, path, b, { contentType: "application/octet-stream" });
    }
    // временная часть загрузки — не трогаем; общий клип озвучки и демо — вне папки семьи
    await inner.put("audio", uploadPartPath(`${FAM}/st/story-2.m4a`, 0), bytes(100), { contentType: "application/octet-stream" });
    await inner.put("voice", `clips/cd/${"c".repeat(64)}.mp3`, bytes(100), { contentType: "audio/mpeg" });
    return files;
  }

  it("dry run только считает; apply шифрует тем же путём, содержимое то же; повтор ничего не пишет (идемпотентно)", async () => {
    const { inner, store } = setup();
    const files = await seedPlain(inner);
    // один файл уже записан шифртекстом (новый)
    await store.put("audio", `${FAM}/st/story-3.webm`, bytes(1000), { contentType: "audio/webm" });

    const dry = await reencryptFamily(store, FAM, { apply: false });
    expect(dry).toMatchObject({ families: 1, files: 7, already: 1, plain: 6, encrypted: 0, skipped: 1, failed: 0 });
    for (const k of Object.keys(files)) {
      const [bucket, path] = k.split("|") as [string, string];
      expect(isEncryptedHead(await rawHead(inner, bucket, path))).toBe(false);
    }

    const run = await reencryptFamily(store, FAM, { apply: true });
    expect(run).toMatchObject({ plain: 6, encrypted: 6, failed: 0 });
    expect(run.bytes).toBe(Object.values(files).reduce((a, b) => a + b.length, 0));
    for (const [k, b] of Object.entries(files)) {
      const [bucket, path] = k.split("|") as [string, string];
      expect(isEncryptedHead(await rawHead(inner, bucket, path)), path).toBe(true);
      expect(same((await getBytes(store, bucket, path))!.bytes, b), path).toBe(true);
    }
    // общий клип и часть загрузки — как были
    expect(isEncryptedHead(await rawHead(inner, "voice", `clips/cd/${"c".repeat(64)}.mp3`))).toBe(false);
    expect(isEncryptedHead(await rawHead(inner, "audio", uploadPartPath(`${FAM}/st/story-2.m4a`, 0)))).toBe(false);

    const again = await reencryptFamily(store, FAM, { apply: true });
    expect(again).toMatchObject({ files: 7, already: 7, plain: 0, encrypted: 0, failed: 0 });
  });

  it("files_enc выключен на цели — ничего не трогаем (иначе ссылки хранилища на шифртекст сломались бы)", async () => {
    const { inner, store: off } = setup({ active: false });
    await seedPlain(inner);
    const r = await reencryptFamilies([{ id: FAM, region: null }], () => off, { apply: true });
    expect(r).toMatchObject({ off: true, encrypted: 0, families: 0 });
    const plainStore = await reencryptFamilies([{ id: FAM, region: null }], () => inner, { apply: true });
    expect(plainStore.off).toBe(true);
  });

  it("порция по времени: остановка между семьями, курсор — последняя пройденная", async () => {
    const { inner, store } = setup();
    await seedPlain(inner);
    let t = 0;
    const r = await reencryptFamilies(
      [
        { id: FAM, region: null },
        { id: OTHER, region: null },
      ],
      () => store,
      { apply: true, deadline: 5, now: () => (t += 10) },
    );
    expect(r).toMatchObject({ stopped: true, last: null, families: 0 });
    const all = await reencryptFamilies([{ id: FAM, region: null }, { id: OTHER, region: null }], () => store, { apply: true });
    expect(all).toMatchObject({ stopped: false, last: OTHER, families: 2, encrypted: 6 });
  });
});

describe("#1021 озвучка: клипы семьи — в папке семьи и шифруются, общие — как были", () => {
  it("voice/<семья>/… — шифртекст и ссылка /api/media; voice/clips/… — открыто и прямая ссылка хранилища", async () => {
    const { inner, store } = setup();
    const famClip = `${FAM}/clips/ab/${"a".repeat(64)}.mp3`;
    const shared = `clips/ab/${"a".repeat(64)}.mp3`;
    await store.put("voice", famClip, bytes(4000), { contentType: "audio/mpeg" });
    await store.put("voice", shared, bytes(4000), { contentType: "audio/mpeg", familyId: FAM }); // familyId общий клип не шифрует
    expect(isEncryptedHead(await rawHead(inner, "voice", famClip))).toBe(true);
    expect(isEncryptedHead(await rawHead(inner, "voice", shared))).toBe(false);
    const links = await store.signGetMany("voice", [famClip, shared], 3600);
    expect(links.get(famClip)).toMatch(new RegExp(`^https://app\\.test${MEDIA_PREFIX}`));
    expect(links.get(shared)).toMatch(/^memory:\/\//);
    expect(isFamilyObject("voice", famClip)).toBe(true);
    expect(isFamilyObject("voice", shared)).toBe(false);
    expect(isFamilyObject("voice-public", famClip)).toBe(false);
    expect(isFamilyObject("audio", "demo/x.webm")).toBe(true); // в бакетах семьи ручка /api/media отдаёт и открытые
  });
});

describe("#1020 ссылки /api/media: короткий срок, без токена семьи", () => {
  it("срок не больше часа, сколько бы ни просили (плеер главы просил 12 ч)", async () => {
    const { store } = setup();
    await store.put("audio", `${FAM}/st/story-1.webm`, bytes(100), { contentType: "audio/webm" });
    const now = Math.floor(Date.now() / 1000);
    const url = await store.signGet("audio", `${FAM}/st/story-1.webm`, 12 * 3600);
    const claim = verifyMedia(SECRET, url.split(MEDIA_PREFIX)[1]!, "get")!;
    expect(claim.e - now).toBeLessThanOrEqual(MEDIA_LINK_MAX_TTL_SEC + 1);
    expect(claim.e - now).toBeGreaterThan(MEDIA_LINK_MAX_TTL_SEC - 5);
    expect(JSON.stringify(claim)).not.toMatch(/token|access/i);
  });
});

describe("#1020 регион: переменные ключей региона свои", () => {
  const eu = { FAMILY_KEK: "a".repeat(64), MEDIA_URL_SECRET: SECRET, DATABASE_URL: "postgres://eu" };
  it("kz1 без KZ1_FAMILY_KEK / KZ1_DATABASE_URL не настроен, даже если eu настроен", () => {
    expect(filesEncState(eu, "kz1")).toMatchObject({ configured: false, missing: ["KZ1_FAMILY_KEK", "KZ1_DATABASE_URL"] });
    expect(filesEncState({ ...eu, KZ1_FAMILY_KEK: "b".repeat(64), KZ1_DATABASE_URL: "postgres://kz" }, "kz1").configured).toBe(true);
    expect(filesEncState(eu).configured).toBe(true);
    expect(() => filesEncState(eu, "mars")).toThrow(/неизвестный регион/);
  });
});

describe("#1022 уборка брошенных частей загрузки", () => {
  it("части старше суток — удаляются, свежие — остаются; путь не семьи — не трогаем", async () => {
    const inner = new MemoryObjectStore();
    const path = `${FAM}/st/story-9.m4a`;
    for (const n of [0, 1, 2]) await inner.put("audio", uploadPartPath(path, n), bytes(10), { contentType: "application/octet-stream" });
    await inner.put("audio", path, bytes(10), { contentType: "audio/mp4" }); // сам файл (если сборка была) — не часть
    const now = Date.now();
    expect(await cleanupParts(inner, { bucket: "audio", path }, now)).toEqual({ removed: 0, fresh: 3 });
    expect(await cleanupParts(inner, { bucket: "audio", path }, now + PARTS_MAX_AGE_MS + 1000)).toEqual({ removed: 3, fresh: 0 });
    expect(await inner.head("audio", uploadPartPath(path, 0))).toBeNull();
    expect(await inner.head("audio", path)).not.toBeNull();
    expect((await cleanupParts(inner, { bucket: "audio", path: "demo/x.m4a" }, now)).skipped).toBe("path");
    expect((await cleanupParts(inner, { bucket: "voice-public", path: `${FAM}/x` }, now)).skipped).toBe("path");
  });

  it("задание: одно на путь, через сутки, в ключе — хэш (не путь)", () => {
    const now = 1_000_000;
    const a = partsCleanupSpec({ bucket: "audio", path: `${FAM}/st/story-9.m4a` }, now);
    const b = partsCleanupSpec({ bucket: "audio", path: `${FAM}/st/story-9.m4a` }, now + 5);
    expect(a.key).toBe(b.key);
    expect(a.key).not.toContain(FAM);
    expect(a.runAt! - now).toBeGreaterThan(PARTS_MAX_AGE_MS);
  });
});

it("#1749: регион с ключами, а MEDIA_URL_SECRET нет — отказ, а не хранилище без шифрования", () => {
  const { inner, keys } = setup();
  expect(() => withRegionKeys(inner, "kz1", keys, { APP_ENV: "production" })).toThrow(/MEDIA_URL_SECRET/);
  expect(withRegionKeys(inner, "kz1", keys, { APP_ENV: "production", MEDIA_URL_SECRET: SECRET })).toBeInstanceOf(EncryptedObjectStore);
});
