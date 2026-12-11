// А4-4 (#1138): перезапись тем же путём (ротация DEK — rekeyFamily, перевод старых открытых файлов — reencryptFamily) не
// затирает свежую запись семьи, сделанную между нашим чтением и записью: etag до чтения → If-Match при записи → «занят».
import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "../keys";
import { noise } from "./contract";
import { isEncryptedHead, streamBytes } from "./crypto";
import { EncryptedObjectStore } from "./encrypted";
import { MemoryObjectStore } from "./memory";
import { reencryptFamily } from "./reencrypt";
import { rekeyFamily, REKEY_QUIET_MS } from "./rekey";
import { getBytes, type StoredObject } from "./types";

const A = "0b7c2a43-5f6e-4d1c-9a8b-7e6f5d4c3b2a";
const PATH = `${A}/st/manifest.json`;
const same = (a: Uint8Array, b: Uint8Array) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

/** Хранилище, в котором «семья» пишет файл ровно в тот момент, когда проход читает его тело целиком. */
class RacyStore extends MemoryObjectStore {
  hook: (() => Promise<void>) | null = null;
  async get(bucket: string, path: string, o?: { range?: [number, number] }): Promise<StoredObject | null> {
    const got = await super.get(bucket, path, o);
    if (!o?.range && path === PATH && this.hook) {
      const h = this.hook;
      this.hook = null;
      await h(); // запись семьи — после того, как проход прочитал старое тело, но до его записи
    }
    return got;
  }
}

function setup(now = () => Date.now()) {
  const inner = new RacyStore();
  const keys = new FamilyKeys(new MemoryKeyStore(), new EnvKms(new Uint8Array(randomBytes(32))), { now });
  const files = new EncryptedObjectStore(inner, { keys, mediaSecret: "m".repeat(48), active: true });
  return { inner, keys, files };
}

describe("#1138 условная запись при перешифровке тем же путём", () => {
  it("ротация DEK: семья переписала файл во время прохода — её запись цела, файл «занят»; повтор доделывает", async () => {
    let t = Date.now();
    const { inner, keys, files } = setup(() => t);
    await files.put("books", PATH, noise(5000, 1), { contentType: "application/json" });
    await keys.rotate(A);
    t += REKEY_QUIET_MS + 60_000;
    const fresh = noise(7000, 2);
    inner.hook = () => files.put("books", PATH, fresh, { contentType: "application/json" }); // семья пишет новой версией (2)

    const r = await rekeyFamily(files, A, { target: 2, apply: true, now: () => t });
    expect(r).toMatchObject({ busy: 1, rewritten: 0, failed: 0 });
    expect(same((await getBytes(files, "books", PATH))!.bytes, fresh)).toBe(true); // старое содержимое не вернулось

    // свежую запись семьи следующий проход видит уже под действующей версией — переписывать нечего
    const again = await rekeyFamily(files, A, { target: 2, apply: true, now: () => t + REKEY_QUIET_MS + 60_000 });
    expect(again).toMatchObject({ current: 1, rewritten: 0, busy: 0 });
    expect(same((await getBytes(files, "books", PATH))!.bytes, fresh)).toBe(true);
  });

  it("ротация DEK без гонки: условная запись проходит (etag не менялся)", async () => {
    let t = Date.now();
    const { keys, files } = setup(() => t);
    const body = noise(5000, 3);
    await files.put("books", PATH, body, { contentType: "application/json" });
    await keys.rotate(A);
    t += REKEY_QUIET_MS + 60_000;
    expect(await rekeyFamily(files, A, { target: 2, apply: true, now: () => t })).toMatchObject({ rewritten: 1, busy: 0, failed: 0 });
    expect(await files.keyVersions("books", PATH)).toEqual([2]);
    expect(same((await getBytes(files, "books", PATH))!.bytes, body)).toBe(true);
  });

  it("перевод открытых файлов: семья переписала файл во время прохода — её запись цела; повтор видит её и не трогает", async () => {
    const { inner, files } = setup();
    await inner.put("books", PATH, noise(4000, 4), { contentType: "application/json" }); // старый открытый файл
    const fresh = noise(6000, 5);
    inner.hook = () => files.put("books", PATH, fresh, { contentType: "application/json" }); // новая запись — уже шифртекстом

    const r = await reencryptFamily(files, A, { apply: true });
    expect(r).toMatchObject({ plain: 1, encrypted: 0, skipped: 1, failed: 0 });
    expect(same((await getBytes(files, "books", PATH))!.bytes, fresh)).toBe(true);
    const raw = await inner.get("books", PATH, { range: [0, 3] });
    expect(isEncryptedHead(await streamBytes(raw!.body))).toBe(true);

    expect(await reencryptFamily(files, A, { apply: true })).toMatchObject({ already: 1, plain: 0, encrypted: 0 });
  });
});
