// Ф7: копия в папку на компьютере и файл настроек. Данные вымышленные; круг с настоящим Postgres — pg.test.ts.
import { generateKeyPairSync, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { EnvUnsealer } from "../db/keys/sealed";
import { bytesStream } from "../db/storage/crypto";
import { MemoryObjectStore } from "../db/storage/memory";
import { getBytes, listTree, type ObjectStore } from "../db/storage/types";
import { createKeys, KEY_FILES, unsealer } from "../../scripts/backup-env";
import { readIndexes, runCopy, type CopyOptions } from "./copy";
import { FolderStore } from "./folder";
import { restoreFiles, pickRun, verifyCopy } from "./restore";
import { databaseUrl, parseSettings, projectOf, SETTINGS_TEMPLATE } from "./settings";

const SECRET = "Выдуманная бабушка Аграфена";
const bytes = (s: string) => new Uint8Array(Buffer.from(s, "utf8"));
let home = "";
beforeEach(() => void (home = mkdtempSync(path.join(tmpdir(), "backup-local-"))));
afterEach(() => rmSync(home, { recursive: true, force: true }));

/** Все файлы папки: имя → содержимое. */
const disk = () =>
  readdirSync(path.join(home, "copy"), { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.join(e.parentPath, e.name));

describe("копия в папке", () => {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 3072 });
  const world = async () => {
    const source = new MemoryObjectStore();
    await source.put("audio", "семья/голос.m4a", new Uint8Array(randomBytes(200_000)), { contentType: "audio/mp4" });
    await source.put("photos", "семья/Аграфена.jpg", bytes(SECRET), { contentType: "image/jpeg" });
    const store = new FolderStore(home);
    const o: CopyOptions = {
      source,
      target: store,
      bucket: "copy",
      pub: publicKey,
      nameKey: randomBytes(32),
      dumps: { migrations: async () => ["1"], main: () => bytesStream(bytes(SECRET.repeat(20))), keystore: () => bytesStream(bytes("ключи ".repeat(20))) },
      now: new Date("2027-01-05T10:00:00Z"),
      maxNewBytes: 1024 * 1024,
      keepDays: 0,
    };
    return { source, store, o, copy: { store, bucket: "copy", unsealer: new EnvUnsealer(privateKey) } };
  };

  it("туда и обратно те же байты; на диске ни имён, ни текста; имена годятся для Windows", async () => {
    const w = await world();
    await runCopy(w.o);
    expect(await verifyCopy(w.copy)).toMatchObject({ files: 2 });
    const back = new MemoryObjectStore();
    await restoreFiles(w.copy, (await pickRun(w.copy)).manifest, back);
    for (const [b, p] of [["audio", "семья/голос.m4a"], ["photos", "семья/Аграфена.jpg"]] as const) expect((await getBytes(back, b, p))!.bytes).toEqual((await getBytes(w.source, b, p))!.bytes);
    for (const f of disk()) {
      expect(path.relative(home, f)).toMatch(/^[\w./\\-]+$/);
      expect(readFileSync(f).includes(Buffer.from("Аграфена"))).toBe(false);
    }
  });

  it("хранится одна копия: удачная новая заменяет прежнюю, оборванная — оставляет", async () => {
    const w = await world();
    await runCopy(w.o);
    await w.source.delete("photos", ["семья/Аграфена.jpg"]);
    await expect(
      runCopy({ ...w.o, now: new Date("2027-01-05T11:00:00Z"), dumps: { ...w.o.dumps, keystore: () => new ReadableStream({ start: (c) => c.error(new Error("обрыв")) }) } }),
    ).rejects.toThrow("обрыв");
    expect(await verifyCopy(w.copy)).toMatchObject({ run: "2027-01-05T10-00-00Z", files: 2 });
    expect(disk().some((f) => f.endsWith(".part"))).toBe(false);

    const r = await runCopy({ ...w.o, now: new Date("2027-01-05T12:00:00Z") });
    expect(r).toMatchObject({ files: 1, newFiles: 0, runsKept: 1, shrunk: false });
    expect((await readIndexes(w.store, "copy")).map((x) => x.run)).toEqual(["2027-01-05T12-00-00Z"]);
    expect(disk()).toHaveLength(5); // список, база, ключи, описание и один файл: удалённого из прода больше нет
    expect(await verifyCopy(w.copy)).toMatchObject({ files: 1 });
  });

  it("испорченный или пропавший файл — ошибка, а не «всё хорошо»", async () => {
    const w = await world();
    await runCopy(w.o);
    const db = disk().find((f) => f.includes(`${path.sep}db${path.sep}`))!;
    const was = readFileSync(db);
    const bad = Buffer.from(was);
    bad[bad.length - 20]! ^= 1;
    writeFileSync(db, bad);
    await expect(verifyCopy(w.copy)).rejects.toThrow();
    writeFileSync(db, was);
    rmSync(disk().find((f) => f.includes(`${path.sep}files${path.sep}`))!);
    await expect(verifyCopy(w.copy)).rejects.toThrow("не хватает");
  });

  it("из папки не выйти; «.DS_Store» и пустая папка не мешают", async () => {
    const store = new FolderStore(home);
    for (const p of ["../x", "a/../../x", "a\\..\\x", "имя"]) await expect(store.get("copy", p)).rejects.toThrow("недопустимое имя");
    expect(await store.list("copy", "")).toEqual([]);
    expect(await store.get("copy", "none")).toBeNull();
    await store.put("copy", "index/a.json", bytes("{}"), { contentType: "x" });
    writeFileSync(path.join(home, "copy", ".DS_Store"), "x");
    expect((await listTree(store as unknown as ObjectStore, "copy", "", 3)).map((e) => e.path)).toEqual(["index/a.json"]);
  });
});

describe("ключ и настройки", () => {
  it("ключ открывает то, что закрыл; повторный запуск старый ключ не затирает", () => {
    const dir = path.join(home, "key");
    mkdirSync(dir);
    const id = createKeys(dir);
    expect(unsealer(path.join(dir, KEY_FILES.secret)).id).toBe(id);
    expect(() => createKeys(dir)).toThrow("уже есть ключ");
    rmSync(path.join(dir, KEY_FILES.secret)); // закрытый ключ унесли в менеджер паролей
    expect(() => createKeys(dir)).toThrow("уже есть ключ");
    expect(existsSync(path.join(dir, KEY_FILES.secret))).toBe(false);
    expect(() => unsealer(path.join(dir, KEY_FILES.open))).toThrow("не закрытый ключ");
  });

  it("пароль с любыми знаками, кавычки, BOM и переносы Windows", () => {
    const fill = SETTINGS_TEMPLATE.replace(/^([A-Z0-9_]+)=$/gm, "$1=v").replace("DB_PASSWORD=v", 'DB_PASSWORD=p#a=s"%s@/ ').replace("REGION=v", 'REGION="eu"');
    const s = parseSettings(`\uFEFF${fill.replace(/\n/g, "\r\n")}`);
    expect(s).toMatchObject({ BACKUP_SOURCE_DB_PASSWORD: 'p#a=s"%s@/', BACKUP_SOURCE_S3_REGION: "eu" });
    expect(() => parseSettings(SETTINGS_TEMPLATE)).toThrow("BACKUP_SOURCE_DB_URL, BACKUP_SOURCE_DB_PASSWORD");
    const url = databaseUrl("postgresql://postgres.abcdefghijklmnopqrst:[YOUR-PASSWORD]@h.pooler.example:5432/postgres", s.BACKUP_SOURCE_DB_PASSWORD!);
    expect(decodeURIComponent(new URL(url).password)).toBe('p#a=s"%s@/');
  });

  it("не тот адрес и разные проекты — понятный отказ до копии", () => {
    expect(() => databaseUrl("что-то", "x")).toThrow("не адрес базы");
    expect(() => databaseUrl("https://a.example", "x")).toThrow("postgresql://");
    expect(() => databaseUrl("postgresql://a.b@h.example:6543/postgres", "x")).toThrow("Session pooler");
    const db = "postgresql://postgres.abcdefghijklmnopqrst:x@h.example:5432/postgres";
    expect(projectOf(db, "https://abcdefghijklmnopqrst.storage.supabase.co/storage/v1/s3")).toBe("abcdefghijklmnopqrst");
    expect(() => projectOf(db, "https://aaaaaaaaaaaaaaaaaaaa.supabase.co/storage/v1/s3")).toThrow("разных проектов");
    expect(() => projectOf(db, "abc")).toThrow("не адрес");
  });
});
