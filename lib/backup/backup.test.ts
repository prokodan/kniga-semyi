// Р-Ф2: копия прода вне Supabase. Данные вымышленные, хранилища в памяти; база — поддельный дамп (настоящий Postgres — pg.test.ts).
import { generateKeyPairSync, randomBytes } from "node:crypto";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { BUCKETS } from "../db";
import { EnvUnsealer } from "../db/keys/sealed";
import { bytesStream } from "../db/storage/crypto";
import { MemoryObjectStore } from "../db/storage/memory";
import { getBytes, listTree, ObjectStoreError } from "../db/storage/types";
import { safeError } from "../../scripts/backup-env";
import { BACKUP_BUCKETS, readIndexes, runCopy, type CopyOptions } from "./copy";
import { latestKeys, openObject, pickRun, restoreFiles, verifyCopy } from "./restore";
import { open, seal } from "./seal";

vi.mock("server-only", () => ({}));

const B = "copy";
const FAMILY = "11111111-2222-4333-8444-555555555555";
const OTHER = "99999999-8888-4777-8666-555555555555";
const SECRET = "Выдуманная бабушка Аграфена рассказала про сад";
const DAY = 24 * 3600 * 1000;
const T0 = Date.now() + DAY;

const pair = () => generateKeyPairSync("rsa", { modulusLength: 3072 });
let mine: ReturnType<typeof pair>;
let alien: ReturnType<typeof pair>;
beforeAll(() => {
  mine = pair();
  alien = pair();
});

const bytes = (s: string) => new Uint8Array(Buffer.from(s, "utf8"));
const text = async (s: ReadableStream<Uint8Array>) => new Response(s).text();

async function world() {
  const source = new MemoryObjectStore();
  const target = new MemoryObjectStore();
  await source.put("audio", `${FAMILY}/stories/a.m4a`, new Uint8Array(randomBytes(200_000)), { contentType: "audio/mp4" });
  await source.put("photos", `${FAMILY}/аграфена.jpg`, bytes(SECRET), { contentType: "image/jpeg" });
  await source.put("photos", `${OTHER}/deep/a/b/c/d/x.jpg`, bytes("другая семья"), { contentType: "image/jpeg" });
  await source.put("books", `${OTHER}/empty.pdf`, new Uint8Array(), { contentType: "application/pdf" });
  await source.put("voice-public", "hello.mp3", bytes("общая озвучка"), { contentType: "audio/mpeg" });
  const db = { main: SECRET.repeat(50), keys: "обёртки ключей ".repeat(20) };
  const o: CopyOptions = {
    source,
    target,
    bucket: B,
    pub: mine.publicKey,
    nameKey: randomBytes(32),
    dumps: { migrations: async () => ["1", "2"], main: () => bytesStream(bytes(db.main)), keystore: () => bytesStream(bytes(db.keys)) },
    now: new Date(T0),
    maxNewBytes: 10 * 1024 * 1024,
  };
  const copy = { store: target, bucket: B, unsealer: new EnvUnsealer(mine.privateKey) };
  const week = (n: number, extra: Partial<CopyOptions> = {}) => runCopy({ ...o, now: new Date(T0 + n * 7 * DAY), ...extra });
  const names = async () => (await listTree(target, B, "", 5)).map((e) => e.path);
  return { source, target, db, o, copy, week, names };
}

describe("копия и восстановление", () => {
  it("копируются все бакеты проекта", () => {
    expect([...BACKUP_BUCKETS].sort()).toEqual(Object.values(BUCKETS).sort());
  });

  it("туда и обратно: каждый файл, его тип и база — те же байты", async () => {
    const w = await world();
    expect(await w.week(0)).toMatchObject({ files: 5, newFiles: 5, gone: 0, shrunk: false });
    expect(await verifyCopy(w.copy)).toMatchObject({ files: 5 });
    const { index, manifest } = await pickRun(w.copy);
    expect(await text((await openObject(w.copy, index.db.name)).body)).toBe(w.db.main);
    expect(await text((await openObject(w.copy, await latestKeys(w.copy))).body)).toBe(w.db.keys);
    expect(manifest.migrations).toEqual(["1", "2"]);

    const fresh = new MemoryObjectStore();
    expect(await restoreFiles(w.copy, manifest, fresh)).toEqual({ put: 5, skipped: 0 });
    for (const b of BACKUP_BUCKETS) {
      const was = await listTree(w.source, b, "", 9);
      expect((await listTree(fresh, b, "", 9)).map((e) => e.path)).toEqual(was.map((e) => e.path));
      for (const e of was) expect(await getBytes(fresh, b, e.path)).toEqual(await getBytes(w.source, b, e.path));
    }
    expect(await restoreFiles(w.copy, manifest, fresh)).toEqual({ put: 0, skipped: 5 }); // повтор после обрыва
  });

  it("вторая копия читает из прода только новое и изменённое", async () => {
    const w = await world();
    await w.week(0);
    await w.source.put("photos", `${FAMILY}/new.jpg`, bytes("новое"), { contentType: "image/jpeg" });
    await w.source.put("photos", `${FAMILY}/аграфена.jpg`, bytes("заменили"), { contentType: "image/jpeg" });
    const read: string[] = [];
    const get = w.source.get.bind(w.source);
    w.source.get = (b, p, x) => (read.push(p), get(b, p, x));
    expect(await w.week(1)).toMatchObject({ files: 6, newFiles: 2 });
    expect(read.sort()).toEqual([`${FAMILY}/new.jpg`, `${FAMILY}/аграфена.jpg`].sort());
    await verifyCopy(w.copy);
  });
});

describe("без ключа копия не читается", () => {
  it("чужой ключ, чужое имя, порча и обрезка — отказ", async () => {
    const make = async (name = "db/1.bin") => new Uint8Array(await new Response(seal(mine.publicKey, name, { kind: "db" }, bytesStream(bytes(SECRET.repeat(5000))))).arrayBuffer());
    const read = async (key: typeof mine, name: string, b: Uint8Array) => text((await open(new EnvUnsealer(key.privateKey), name, bytesStream(b))).body);
    const good = await make();
    expect(await read(mine, "db/1.bin", good)).toBe(SECRET.repeat(5000));
    const flipped = good.slice();
    flipped[good.length - 100]! ^= 1;
    await expect(read(alien, "db/1.bin", good)).rejects.toThrow("не открывается");
    await expect(read(mine, "db/2.bin", good)).rejects.toThrow("не открывается");
    await expect(read(mine, "db/1.bin", flipped)).rejects.toThrow();
    await expect(read(mine, "db/1.bin", good.slice(0, good.length - 1000))).rejects.toThrow();
    await expect(read(mine, "db/1.bin", good.slice(0, 20))).rejects.toThrow("не открывается");
  });

  it("в хранилище нет ни содержимого, ни путей, ни номеров семей — ни в телах, ни в именах", async () => {
    const w = await world();
    await w.week(0);
    const names = await w.names();
    const dump = [names.join("\n")];
    for (const n of names) dump.push(Buffer.from((await getBytes(w.target, B, n))!.bytes).toString("latin1"));
    const all = dump.join("\n");
    for (const s of [SECRET, "Аграфена", "аграфена", FAMILY, OTHER, "stories", ".m4a", "обёртки"]) {
      expect(all.includes(s)).toBe(false);
      expect(all.includes(Buffer.from(s, "utf8").toString("latin1"))).toBe(false);
    }
    await expect(verifyCopy({ ...w.copy, unsealer: new EnvUnsealer(alien.privateKey) })).rejects.toThrow("другую пару ключей");
  });

  it("сменили пару ключей — файлы заливаются заново под новый ключ", async () => {
    const w = await world();
    await w.week(0);
    expect(await w.week(1, { pub: alien.publicKey })).toMatchObject({ newFiles: 5 });
    await verifyCopy({ ...w.copy, unsealer: new EnvUnsealer(alien.privateKey) });
  });
});

describe("сроки", () => {
  it("удалённая семья исчезает из копии через четыре недели, остальные — на месте", async () => {
    const w = await world();
    await w.week(0);
    const before = new Set(await w.names());
    await w.source.delete("audio", [`${FAMILY}/stories/a.m4a`]);
    await w.source.delete("photos", [`${FAMILY}/аграфена.jpg`]);
    for (const n of [1, 2, 3]) expect(await w.week(n)).toMatchObject({ files: 3, runsKept: n + 1 });
    expect((await w.names()).filter((n) => n.startsWith("files/"))).toHaveLength(5);
    expect(await w.week(4)).toMatchObject({ files: 3, runsKept: 4 });
    const after = await w.names();
    expect(after.filter((n) => n.startsWith("files/"))).toHaveLength(3);
    expect(after.filter((n) => before.has(n) && !n.startsWith("files/"))).toEqual([]);
    await verifyCopy(w.copy);
  });

  it("ключи семей — только у самой свежей копии", async () => {
    const w = await world();
    await w.week(0);
    await w.week(1);
    expect((await w.names()).filter((n) => n.startsWith("keys/"))).toEqual([await latestKeys(w.copy)]);
    const old = (await readIndexes(w.target, B))[1]!;
    await verifyCopy(w.copy, old.run); // старая копия открывается со свежими ключами
  });
});

describe("беда не портит прежние копии", () => {
  it("прод резко опустел — старые копии остаются, пока это не подтвердят", async () => {
    const w = await world();
    await w.week(0);
    for (const b of ["photos", "audio", "books"]) await w.source.delete(b, (await listTree(w.source, b, "", 9)).map((e) => e.path));
    expect(await w.week(1)).toMatchObject({ shrunk: true, removed: 0 });
    expect(await w.week(9)).toMatchObject({ shrunk: true, removed: 0, runsKept: 3 });
    const first = (await readIndexes(w.target, B)).at(-1)!;
    expect(await verifyCopy(w.copy, first.run)).toMatchObject({ files: 5 });
    expect(await w.week(10, { allowShrink: true })).toMatchObject({ shrunk: false, runsKept: 2 });
  });

  it("дамп оборвался — копии нет, прежняя цела; повтор убирает остатки", async () => {
    const w = await world();
    await w.week(0);
    const broken = () => {
      let n = 0;
      return new ReadableStream<Uint8Array>({ pull: (c) => (n++ < 3 ? c.enqueue(bytes("кусок")) : c.error(new Error("обрыв"))) });
    };
    await expect(w.week(1, { dumps: { ...w.o.dumps, keystore: broken } })).rejects.toThrow();
    expect(await readIndexes(w.target, B)).toHaveLength(1);
    await verifyCopy(w.copy);
    await w.week(2);
    expect((await w.names()).filter((n) => n.startsWith("db/"))).toHaveLength(2);
  });

  it("файл в копии пропал или укоротился — следующий прогон заливает его снова", async () => {
    const w = await world();
    await w.week(0);
    const [a, b] = (await w.names()).filter((n) => n.startsWith("files/"));
    await w.target.delete(B, [a!]);
    await w.target.put(B, b!, bytes("обрубок"), { contentType: "x" });
    await expect(verifyCopy(w.copy)).rejects.toThrow();
    expect(await w.week(1)).toMatchObject({ newFiles: 2 });
    await verifyCopy(w.copy);
  });

  it("новых файлов больше предела — из прода не прочитан ни один", async () => {
    const w = await world();
    let reads = 0;
    const get = w.source.get.bind(w.source);
    w.source.get = (...a) => (reads++, get(...a));
    await expect(w.week(0, { maxNewBytes: 1000 })).rejects.toThrow("разрешено");
    expect(reads).toBe(0);
  });

  it("испорченный список копий — остановка без удаления", async () => {
    const w = await world();
    await w.week(0);
    await w.target.put(B, "index/zzz.json", bytes("{"), { contentType: "application/json" });
    const n = (await w.names()).length;
    await expect(w.week(5)).rejects.toThrow("не читается");
    expect(await w.names()).toHaveLength(n);
  });

  it("в тексте ошибки нет ни пути, ни содержимого", () => {
    expect(safeError(new ObjectStoreError(`нет ${FAMILY}/аграфена.jpg`, "get"))).toBe("хранилище не ответило как надо (get)");
    expect(safeError(new TypeError(SECRET))).toBe("сбой (TypeError)");
  });
});
