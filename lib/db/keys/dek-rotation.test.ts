// А4-3 (#1045): ротация DEK семьи — версия ключа + 1, фоновая перешифровка файлов (проход rekeyFamily, задание keys.dek_rotate),
// чтение до / во время / после ротации по версии в заголовке файла, удаление старой версии после окна; идемпотентность прохода,
// задания и ручки (отсечка before). Keystore — память и PGlite (миграции, роль keystore_app).
import { randomBytes } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { DEK_GRACE_MS, DEK_RETRY_MS, dekRotateSpec, isDekRotatePayload, runDekRotate, sweepDekRotations, type DekRotatePayload } from "@/lib/jobs/keys";
import type { EnqueueSpec } from "@/lib/jobs/types";
import { noise } from "../storage/contract";
import { EncryptedObjectStore } from "../storage/encrypted";
import { MemoryObjectStore } from "../storage/memory";
import { rekeyFamily, REKEY_QUIET_MS } from "../storage/rekey";
import { getBytes } from "../storage/types";
import { EnvKms, FamilyKeys, MemoryKeyStore, type KeyStore } from "./index";
import { dekRotateStep } from "./ops";
import { SqlKeyStore } from "./sql";

const A = "0b7c2a43-5f6e-4d1c-9a8b-7e6f5d4c3b2a";
const B = "9a1b2c3d-4e5f-4061-8a7b-8c9d0e1f2a3b";
const C = "c0ffee00-1111-4222-8333-444455556666";
const KB = 1024;
const same = (a: Uint8Array, b: Uint8Array) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

/** Часы теста: начинаются с «сейчас» (листинг памяти ставит настоящее время записи) и двигаются вручную. */
function clock() {
  let t = Date.now();
  return { now: () => t, add: (ms: number) => (t += ms) };
}

function setup(store: KeyStore = new MemoryKeyStore(), c = clock()) {
  const inner = new MemoryObjectStore();
  const keys = new FamilyKeys(store, new EnvKms(new Uint8Array(randomBytes(32))), { now: c.now });
  const files = new EncryptedObjectStore(inner, { keys, mediaSecret: "m".repeat(48), active: true });
  return { inner, keys, files, keyStore: store, c };
}

/** Файлы семьи A: аудио, фото, PDF и сборный архив — разные бакеты и размеры. */
async function seed(files: EncryptedObjectStore) {
  const want = new Map<string, { bucket: string; bytes: Uint8Array }>();
  const put = async (bucket: string, path: string, bytes: Uint8Array) => {
    await files.put(bucket, path, bytes, { contentType: "application/octet-stream" });
    want.set(`${bucket}:${path}`, { bucket, bytes });
  };
  await put("audio", `${A}/st/story-1.webm`, noise(150 * KB, 1));
  await put("audio", `${A}/st/story-2.webm`, noise(10, 2));
  await put("photos", `${A}/st.jpg`, noise(5 * KB, 3));
  await put("books", `${A}/kniga.pdf`, noise(70 * KB, 4));
  await put("books", `${A}/export/work/p0`, noise(66 * KB, 5));
  await files.compose("books", [`${A}/export/work/p0`], `${A}/export/archive.zip`, { contentType: "application/zip", tail: noise(100, 6) });
  want.set(`books:${A}/export/archive.zip`, { bucket: "books", bytes: new Uint8Array(Buffer.concat([noise(66 * KB, 5), noise(100, 6)])) });
  await files.put("audio", `${B}/st/story-1.webm`, noise(1000, 7), { contentType: "audio/webm" }); // чужая семья — не трогается
  return want;
}

async function readsAll(files: EncryptedObjectStore, want: Map<string, { bucket: string; bytes: Uint8Array }>) {
  for (const [k, w] of want) {
    const got = await getBytes(files, w.bucket, k.slice(w.bucket.length + 1));
    expect(got && same(got.bytes, w.bytes), k).toBe(true);
  }
}

describe("#1045 FamilyKeys.rotate / dropBelow", () => {
  it("версия + 1: новые записи — новой версией, старые читаются по заголовку; удаление старой — файлы старой версии нечитаемы", async () => {
    const { files, keys, keyStore } = setup();
    const old = noise(1000, 1);
    await files.put("audio", `${A}/a.webm`, old, { contentType: "audio/webm" });
    expect(await keys.rotate(A)).toEqual({ from: 1, to: 2 });
    await files.put("audio", `${A}/b.webm`, noise(1000, 2), { contentType: "audio/webm" });
    expect(await files.keyVersions("audio", `${A}/a.webm`)).toEqual([1]);
    expect(await files.keyVersions("audio", `${A}/b.webm`)).toEqual([2]);
    expect(same((await getBytes(files, "audio", `${A}/a.webm`))!.bytes, old)).toBe(true);
    expect((await keyStore.versions(A)).map((v) => v.keyVersion)).toEqual([1, 2]);
    expect(await keyStore.rotating(null, 10)).toEqual([expect.objectContaining({ familyId: A, versions: 2, current: 2 })]);
    expect(await keys.rotate(C)).toBeNull(); // ключа нет — нечего ротировать
    expect(await keys.dropBelow(A, 2)).toBe(1);
    await expect(getBytes(files, "audio", `${A}/a.webm`)).rejects.toThrow(); // старая версия уничтожена — как удаление семьи
    expect(await keyStore.rotating(null, 10)).toEqual([]);
  });
});

describe("#1045 проход перешифровки rekeyFamily", () => {
  it("dry run считает; apply переписывает; повтор — ничего (идемпотентно); читается до, во время (курсор) и после; старую версию можно удалить", async () => {
    const { files, keys, c } = setup();
    const want = await seed(files);
    await readsAll(files, want); // до ротации
    await keys.rotate(A);
    await readsAll(files, want); // сразу после ротации: всё под старой версией
    c.add(REKEY_QUIET_MS + 60_000);

    const dry = await rekeyFamily(files, A, { target: 2, apply: false, now: c.now });
    expect(dry).toMatchObject({ done: true, files: 6, old: 6, current: 0, rewritten: 0, failed: 0 });

    // во время: срок кончается после первого файла — курсор, часть переписана, всё читается
    let calls = 0;
    const late = () => c.now() + (calls++ > 1 ? 1e9 : 0); // срок кончается после пары файлов
    const tight = await rekeyFamily(files, A, { target: 2, apply: true, deadline: c.now() + 1, now: late });
    expect(tight.done).toBe(false);
    expect(tight.rewritten).toBeGreaterThanOrEqual(1);
    await readsAll(files, want);
    const rest = await rekeyFamily(files, A, { target: 2, apply: true, after: tight.next, now: () => c.now() });
    expect(rest).toMatchObject({ done: true, failed: 0 });
    expect(tight.rewritten + rest.rewritten).toBe(6);
    await readsAll(files, want);

    const again = await rekeyFamily(files, A, { target: 2, apply: true, now: c.now });
    expect(again).toMatchObject({ done: true, files: 6, current: 6, old: 0, rewritten: 0 });
    for (const k of want.keys()) {
      const [bucket, path] = [k.split(":")[0]!, k.slice(k.indexOf(":") + 1)];
      expect(await files.keyVersions(bucket, path), k).toEqual([2]);
    }
    await keys.dropBelow(A, 2);
    keys.clear();
    await readsAll(files, want); // после удаления старой версии — всё читается новой
    expect(await files.keyVersions("audio", `${B}/st/story-1.webm`)).toEqual([1]); // чужая семья не тронута
  });

  it("файл менялся недавно — «занят», не переписывается сейчас", async () => {
    const { files, keys, c } = setup();
    await files.put("audio", `${A}/a.webm`, noise(100, 1), { contentType: "audio/webm" });
    await keys.rotate(A);
    expect(await rekeyFamily(files, A, { target: 2, apply: true, now: c.now })).toMatchObject({ busy: 1, rewritten: 0 });
    c.add(REKEY_QUIET_MS + 60_000);
    expect(await rekeyFamily(files, A, { target: 2, apply: true, now: c.now })).toMatchObject({ busy: 0, rewritten: 1 });
  });

  it("при выключенном files_enc перешифровка всё равно пишет шифртекст (не понижает до открытого)", async () => {
    const { inner, keys, files, c } = setup();
    await files.put("audio", `${A}/a.webm`, noise(100, 1), { contentType: "audio/webm" });
    await keys.rotate(A);
    const off = new EncryptedObjectStore(inner, { keys, mediaSecret: "m".repeat(48), active: false });
    c.add(REKEY_QUIET_MS + 60_000);
    expect(await rekeyFamily(off, A, { target: 2, apply: true, now: c.now })).toMatchObject({ rewritten: 1 });
    expect(await off.keyVersions("audio", `${A}/a.webm`)).toEqual([2]);
  });
});

describe("#1045 задание keys.dek_rotate", () => {
  function ctx(c: ReturnType<typeof clock>) {
    return { now: c.now, deadline: c.now() + 50_000 };
  }

  it("bulk → final после окна → чисто → старая версия удалена; запись старой версией в окне (соседний процесс) доделывает final", async () => {
    const { files, keys, keyStore, c } = setup();
    const want = await seed(files);
    await keys.rotate(A);
    c.add(REKEY_QUIET_MS + 60_000);
    const deps = { store: files, keyStore, keys };
    const p: DekRotatePayload = { family: A, phase: "bulk" };

    const bulk = await runDekRotate(deps, p, ctx(c));
    expect(bulk.note).toMatchObject({ rewritten: 6, failed: 0 });
    const fin = bulk.then![0]!;
    expect(fin).toMatchObject({ kind: "keys.dek_rotate", key: `keys.dek_rotate:${A}`, payload: { family: A, phase: "final" } });
    const rotatedAt = (await keyStore.versions(A))[1]!.createdAt!;
    expect(fin.runAt).toBe(rotatedAt + DEK_GRACE_MS);

    // соседний процесс ещё помнил версию 1 и записал файл ею (кэш ключа / ссылка загрузки со старой версией)
    const stale = new FamilyKeys(keyStore, (keys as unknown as { kms: EnvKms }).kms, { now: c.now });
    const staleFiles = new EncryptedObjectStore(files.inner, { keys: { forWrite: async (f) => ({ version: 1, key: await stale.forRead(f, 1) }), forRead: (f, v) => stale.forRead(f, v) }, mediaSecret: "m".repeat(48), active: true });
    const late = noise(3000, 42);
    await staleFiles.put("audio", `${A}/st/story-3.webm`, late, { contentType: "audio/webm" });
    want.set(`audio:${A}/st/story-3.webm`, { bucket: "audio", bytes: late });

    // final раньше окна (ручной запуск) — проход делает (файл соседа переписан), но старую версию не удаляет: откладывается до окна
    const early = await runDekRotate(deps, { family: A, phase: "final" }, ctx(c));
    expect(early.note).toMatchObject({ rewritten: 1 });
    expect(early.then![0]!.runAt).toBe(rotatedAt + DEK_GRACE_MS);
    expect((await keyStore.versions(A)).length).toBe(2);

    c.add(DEK_GRACE_MS);
    const done = await runDekRotate(deps, { family: A, phase: "final" }, ctx(c));
    expect(done.note).toMatchObject({ rewritten: 0, old: 0, dropped: 1, done: 1 });
    expect(done.then ?? []).toEqual([]);
    expect((await keyStore.versions(A)).map((v) => v.keyVersion)).toEqual([2]);
    keys.clear();
    await readsAll(files, want);

    // повтор задания — ничего (одна версия ключа)
    expect((await runDekRotate(deps, { family: A, phase: "final" }, ctx(c))).note).toMatchObject({ done: 1, versions: 1 });
  });

  it("final не чистый (файл занят) — повтор через DEK_RETRY_MS, старая версия жива; срок шага — продолжение с курсором", async () => {
    const { files, keys, keyStore, c } = setup();
    await seed(files);
    await keys.rotate(A);
    c.add(DEK_GRACE_MS + REKEY_QUIET_MS);
    const deps = { store: files, keyStore, keys };
    // final без bulk (bulk упал / задание поставила страховка после окна) — делает всю работу сам
    const r1 = await runDekRotate(deps, { family: A, phase: "final" }, { now: c.now, deadline: c.now() + 50_000 });
    expect(r1.note).toMatchObject({ rewritten: 6, dropped: 1 });

    const s2 = setup();
    await seed(s2.files);
    await s2.keys.rotate(A);
    const deps2 = { store: s2.files, keyStore: s2.keyStore, keys: s2.keys };
    // часы задания — настоящие (файлы записаны только что — «заняты»), окно — по времени ключа: ключ «создан» до окна
    const busyNow = { now: () => Date.now(), deadline: Date.now() + 50_000 };
    const keyRow = (s2.keyStore as MemoryKeyStore).rows.get(`${A}:2`)!;
    keyRow.createdAt = Date.now() - DEK_GRACE_MS - 1;
    const r2 = await runDekRotate(deps2, { family: A, phase: "final" }, busyNow);
    expect(r2.note).toMatchObject({ busy: 6 });
    expect(r2.then![0]!.runAt).toBeGreaterThanOrEqual(busyNow.now() + DEK_RETRY_MS - 1000);
    expect((await s2.keyStore.versions(A)).length).toBe(2);

    // тесный срок — продолжение с курсором
    let t = 0;
    const r3 = await runDekRotate(deps2, { family: A, phase: "bulk" }, { now: () => (t++ < 2 ? 0 : 10_000_000_000_000), deadline: 5_001 });
    expect(r3.then![0]!.payload).toMatchObject({ phase: "bulk", after: expect.objectContaining({ b: expect.any(Number) }) });
    expect(isDekRotatePayload(r3.then![0]!.payload!)).toBe(true);
  });

  it("Р5д: тексты под ключом семьи (подсказки Рода) перешифровываются до удаления старой версии; остались под старой — версия жива, повтор позже", async () => {
    const { files, keys, keyStore, c } = setup();
    await keys.forWrite(A);
    await keys.rotate(A);
    c.add(DEK_GRACE_MS + 1);
    const seen: { family: string; version: number; alive: number }[] = [];
    let left = 1;
    const deps = {
      store: files,
      keyStore,
      keys,
      texts: async (family: string, version: number) => (seen.push({ family, version, alive: (await keyStore.versions(family)).length }), left),
    };
    const busy = await runDekRotate(deps, { family: A, phase: "final" }, ctx(c));
    expect(busy.note).toMatchObject({ texts: 1 });
    expect(busy.note).not.toHaveProperty("done");
    expect(busy.then![0]).toMatchObject({ payload: { family: A, phase: "final" }, runAt: c.now() + DEK_RETRY_MS });
    expect((await keyStore.versions(A)).length).toBe(2);

    left = 0;
    expect((await runDekRotate(deps, { family: A, phase: "final" }, ctx(c))).note).toMatchObject({ done: 1, dropped: 1 });
    expect(seen).toEqual([{ family: A, version: 2, alive: 2 }, { family: A, version: 2, alive: 2 }]);
  });

  it("страховка: семьи посреди ротации получают задание (bulk до окна, final после); дубль не считается", async () => {
    const { keys, keyStore, c } = setup();
    await keys.ensure(A);
    await keys.ensure(B);
    await keys.rotate(A);
    const got: EnqueueSpec[] = [];
    const seen = new Set<string>();
    const enqueue = async (s: EnqueueSpec) => {
      got.push(s);
      if (seen.has(s.key!)) return "duplicate" as const;
      seen.add(s.key!);
      return "queued" as const;
    };
    expect(await sweepDekRotations(keyStore, "eu", { now: c.now(), enqueue })).toEqual({ rotating: 1, queued: 1 });
    expect(got[0]!.payload).toMatchObject({ family: A, phase: "bulk" });
    expect(await sweepDekRotations(keyStore, "eu", { now: c.now() + DEK_GRACE_MS, enqueue })).toEqual({ rotating: 1, queued: 0 });
    expect(got[1]!.payload).toMatchObject({ phase: "final" });
    expect(dekRotateSpec({ family: A.toUpperCase(), phase: "bulk", region: "kz1" }).payload).toEqual({ family: A, phase: "bulk", region: "kz1" });
    expect(isDekRotatePayload({ family: "x", phase: "bulk" })).toBe(false);
  });
});

describe("#1045 ручка /api/ops/dek-rotate: dekRotateStep", () => {
  it("dry run считает; apply ротирует и ставит задания; повтор с той же отсечкой не ротирует второй раз; без очереди — ничего", async () => {
    const { keys, keyStore, c } = setup();
    await keys.ensure(A);
    await keys.ensure(B);
    const ks = { store: keyStore as never, kms: (keys as unknown as { kms: EnvKms }).kms, keys };
    const fams = [A, B, C].sort().map((id) => ({ id, region: null }));
    const page = async (after: string | null, limit: number) => fams.filter((f) => !after || f.id > after).slice(0, limit);
    const enq: EnqueueSpec[] = [];
    const base = { after: null, scope: "all" as const, deadline: c.now() + 40_000, now: c.now, page, keystore: () => ks, queueOk: true };
    const enqueue = async (s: EnqueueSpec) => (enq.push(s), "queued" as const);
    c.add(1000);
    const before = c.now();

    const dry = await dekRotateStep({ ...base, apply: false, before, enqueue });
    expect(dry).toMatchObject({ families: 3, noKey: 1, toRotate: 2, rotated: 0, queued: 0, next: null });
    expect(enq).toEqual([]);

    const off = await dekRotateStep({ ...base, apply: true, before, enqueue, queueOk: false });
    expect(off).toMatchObject({ rotated: 0, queueOff: true });
    expect((await keyStore.versions(A)).length).toBe(1);

    c.add(1000);
    const run = await dekRotateStep({ ...base, apply: true, before, enqueue });
    expect(run).toMatchObject({ toRotate: 2, rotated: 2, queued: 2, oldVersions: 2 });
    expect(enq.map((s) => s.payload?.phase)).toEqual(["bulk", "bulk"]);

    const again = await dekRotateStep({ ...base, apply: true, before, enqueue });
    expect(again).toMatchObject({ rotated: 0, rotating: 2, queued: 2 }); // задание снова (дубль отсечёт очередь), ротации нет
    expect((await keyStore.versions(A)).map((v) => v.keyVersion)).toEqual([1, 2]);

    // старые версии удалены заданием → семья «уже ротирована» после отсечки
    await keys.dropBelow(A, 2);
    expect(await dekRotateStep({ ...base, apply: true, before, enqueue, family: A })).toMatchObject({ families: 1, fresh: 1, rotated: 0 });
  });
});

describe("#1045 keystore на PGlite (роль keystore_app): версии, удаление старых, семьи в ротации", () => {
  let pg: PGlite;
  beforeAll(async () => {
    pg = await migratedPglite();
  }, 120_000);
  afterAll(async () => {
    await pg?.close();
  });

  it("rotate → versions / rotating → dropBelow; файлы читаются до и после", async () => {
    const store = new SqlKeyStore(pgliteDb(pg).db);
    const { files, keys, c } = setup(store);
    const body = noise(80 * KB, 1);
    await files.put("audio", `${A}/a.webm`, body, { contentType: "audio/webm" });
    await keys.ensure(B);
    await keys.rotate(A);
    const v = await store.versions(A);
    expect(v.map((x) => x.keyVersion)).toEqual([1, 2]);
    expect(v[1]!.createdAt).toEqual(expect.any(Number));
    expect(await store.rotating(null, 10)).toEqual([expect.objectContaining({ familyId: A, versions: 2, current: 2 })]);
    c.add(REKEY_QUIET_MS + 60_000);
    expect(await rekeyFamily(files, A, { target: 2, apply: true, now: c.now })).toMatchObject({ rewritten: 1 });
    expect(await keys.dropBelow(A, 2)).toBe(1);
    keys.clear();
    expect(same((await getBytes(files, "audio", `${A}/a.webm`))!.bytes, body)).toBe(true);
    expect(await store.rotating(null, 10)).toEqual([]);
    expect((await pg.query<{ u: string }>("select current_user as u")).rows[0]?.u).not.toBe("keystore_app");
  });
});
