// А4-4 (#1043): копия зашифрованной записи для iPhone < 17 — перекодировка webm/Opus → AAC m4a настоящим ffmpeg (ffmpeg-static
// или ffmpeg из PATH; нет — тесты с ffmpeg пропускаются с причиной), шифрование до и после, повтор идемпотентен.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "@/lib/db/keys";
import { isEncryptedHead } from "@/lib/db/storage/crypto";
import { EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { getBytes, readBytes } from "@/lib/db/storage/types";
import { compatCopy, compatFamily, compatPaths, compatSpec, formatCompatCursor, isCompatPayload, isStoryAudioPath, parseCompatCursor, type CompatDeps } from "./compat";
import { aacArgs, findFfmpeg, resetFfmpegForTests, toAac, TranscodeError } from "./ffmpeg";
import { copyOk, inspectMp4 } from "./mp4";

const FAM = "0b7c2a43-5f6e-4d1c-9a8b-7e6f5d4c3b2a";
const ST = "5d6e7f80-1a2b-4c3d-8e9f-0a1b2c3d4e5f";
const STORY = "7e8f9a0b-1c2d-4e3f-8a4b-5c6d7e8f9a0b";
const WEBM = new Uint8Array(readFileSync(join(__dirname, "testdata", "opus-4s.webm")));
const rec = (name: string) => `${FAM}/${ST}/story-${name}`;
const copyOf = (p: string) => p.replace(/\.[a-z0-9]+$/, ".aac.m4a");
const far = () => Date.now() + 120_000;

function setup(o: { active?: boolean } = {}) {
  const inner = new MemoryObjectStore();
  const keys = new FamilyKeys(new MemoryKeyStore(), new EnvKms(new Uint8Array(randomBytes(32))));
  const store = new EncryptedObjectStore(inner, { keys, mediaSecret: "m".repeat(48), active: o.active ?? true });
  return { inner, keys, store };
}

async function rawHead(inner: MemoryObjectStore, path: string): Promise<Uint8Array> {
  return readBytes((await inner.get("audio", path, { range: [0, 3] }))!);
}

/** Перекодировщик-заглушка: отдаёт готовую «копию» и честно считает вход. */
function fakeAac(bytes: Uint8Array, o: { short?: boolean } = {}): NonNullable<CompatDeps["transcode"]> {
  return async (input) => {
    const all = await new Response(input).arrayBuffer();
    return { bytes, inBytes: all.byteLength - (o.short ? 1 : 0) };
  };
}

let bin: string | null = null;
let realCopy: Uint8Array | null = null;

beforeAll(async () => {
  resetFfmpegForTests();
  bin = await findFfmpeg();
  if (bin) realCopy = (await toAac(new Blob([WEBM as BlobPart]).stream() as ReadableStream<Uint8Array>, { timeoutMs: 30_000 })).bytes;
}, 60_000);

describe("#1043 ffmpeg: webm/Opus → AAC m4a", () => {
  it("аргументы: вход только stdin (протокол pipe), AAC 96 кбит/с моно, moov в начале, предел длины", () => {
    const a = aacArgs("/x/copy.m4a");
    expect(a.slice(a.indexOf("-protocol_whitelist"), a.indexOf("-protocol_whitelist") + 4)).toEqual(["-protocol_whitelist", "pipe", "-i", "pipe:0"]);
    expect(a.join(" ")).toContain("-c:a aac -b:a 96k");
    expect(a.join(" ")).toContain("-movflags +faststart -f mp4");
    expect(a).toContain("-t");
  });

  it.skipIf(!process.env.CI && !hasFfmpegSync())("короткая запись webm → m4a: mp4, AAC, moov в начале, длительность ≈ 4 с", async () => {
    expect(bin, "ffmpeg не найден (ffmpeg-static не скачался и нет в PATH)").toBeTruthy();
    const i = inspectMp4(realCopy!);
    expect(i).toMatchObject({ ftyp: true, faststart: true, aac: true });
    expect(i.durationSec!).toBeGreaterThan(3.5);
    expect(i.durationSec!).toBeLessThan(4.6);
    expect(copyOk(i)).toBe(true);
  });

  it.skipIf(!process.env.CI && !hasFfmpegSync())("обрыв входа посреди записи — ошибка input, а не «короткая» копия", async () => {
    let sent = false;
    const broken = new ReadableStream<Uint8Array>({
      pull(ctl) {
        if (!sent) {
          sent = true;
          ctl.enqueue(WEBM.subarray(0, 4000));
        } else ctl.error(new Error("хранилище оборвало поток"));
      },
    });
    await expect(toAac(broken, { timeoutMs: 20_000 })).rejects.toMatchObject({ code: "input" });
  });

  it.skipIf(!process.env.CI && !hasFfmpegSync())("не аудио — ошибка ffmpeg с кодом, без текста ffmpeg", async () => {
    const junk = new Blob([new Uint8Array(randomBytes(5000)) as BlobPart]).stream() as ReadableStream<Uint8Array>;
    const e = await toAac(junk, { timeoutMs: 20_000 }).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(TranscodeError);
    expect((e as TranscodeError).message).toMatch(/^transcode: (ffmpeg|empty)$/);
  });

  it("нет ffmpeg — no_ffmpeg", async () => {
    const s = new Blob([WEBM as BlobPart]).stream() as ReadableStream<Uint8Array>;
    await expect(toAac(s, { timeoutMs: 5_000, bin: "/nonexistent/ffmpeg" })).rejects.toMatchObject({ code: "no_ffmpeg" });
  });
});

describe("#1043 mp4: проверка копии без ffprobe", () => {
  const box = (type: string, body: Uint8Array) => {
    const b = new Uint8Array(8 + body.length);
    new DataView(b.buffer).setUint32(0, b.length);
    b.set(Buffer.from(type, "latin1"), 4);
    b.set(body, 8);
    return b;
  };
  const mvhd = (scale: number, dur: number) => {
    const b = new Uint8Array(100);
    const dv = new DataView(b.buffer);
    dv.setUint32(12, scale);
    dv.setUint32(16, dur);
    return box("mvhd", b);
  };
  const cat = (...xs: Uint8Array[]) => new Uint8Array(Buffer.concat(xs));
  const moov = box("moov", cat(mvhd(1000, 4000), box("trak", Buffer.from("....mp4a....", "latin1"))));
  const ftyp = box("ftyp", Buffer.from("M4A isom", "latin1"));
  const mdat = box("mdat", new Uint8Array(64));

  it("moov перед mdat — годится; moov в конце (без faststart) — нет; без AAC — нет", () => {
    expect(inspectMp4(cat(ftyp, moov, mdat))).toEqual({ ftyp: true, faststart: true, aac: true, durationSec: 4 });
    expect(copyOk(inspectMp4(cat(ftyp, mdat, moov)))).toBe(false);
    const opus = box("moov", cat(mvhd(1000, 4000), box("trak", Buffer.from("....Opus....", "latin1"))));
    expect(copyOk(inspectMp4(cat(ftyp, opus, mdat)))).toBe(false);
    expect(copyOk(inspectMp4(new Uint8Array(randomBytes(300))))).toBe(false);
  });
});

describe("#1043 копия зашифрованной записи (compatCopy)", () => {
  it.skipIf(!process.env.CI && !hasFfmpegSync())("шифрование до и после: запись зашифрована → копия AAC тоже шифртекст ключом семьи; оригинал не тронут; повтор — «уже»", async () => {
    const { inner, store } = setup();
    const path = rec("a.webm");
    await store.put("audio", path, WEBM, { contentType: "audio/webm" });
    expect(isEncryptedHead(await rawHead(inner, path))).toBe(true); // до: запись — шифртекст
    const origRaw = (await getBytes(inner, "audio", path))!.bytes;

    const r = await compatCopy(store, path, { apply: true, deadline: far() });
    expect(r.outcome).toBe("made");
    expect(isEncryptedHead(await rawHead(inner, copyOf(path)))).toBe(true); // после: копия — шифртекст
    const copy = (await getBytes(store, "audio", copyOf(path)))!;
    expect(copy.contentType).toBe("audio/mp4");
    expect(copyOk(inspectMp4(copy.bytes))).toBe(true);
    expect(Buffer.from((await getBytes(inner, "audio", path))!.bytes).equals(Buffer.from(origRaw))).toBe(true); // оригинал байт в байт
    expect(Buffer.from(copy.bytes).includes(Buffer.from("Opus", "latin1"))).toBe(false);

    const again = await compatCopy(store, path, { apply: true, deadline: far() });
    expect(again.outcome).toBe("exists");
    expect(Buffer.from((await getBytes(store, "audio", copyOf(path)))!.bytes).equals(Buffer.from(copy.bytes))).toBe(true);
  });

  it("dry run — «нужна», ничего не пишет; mp3 — не нужна; m4a с AAC внутри — не нужна; m4a с Opus — нужна", async () => {
    const { inner, store } = setup();
    await store.put("audio", rec("a.webm"), WEBM, { contentType: "audio/webm" });
    expect((await compatCopy(store, rec("a.webm"), { apply: false, deadline: far() })).outcome).toBe("need");
    expect(await inner.head("audio", copyOf(rec("a.webm")))).toBeNull();
    await store.put("audio", rec("b.mp3"), new Uint8Array(randomBytes(500)), { contentType: "audio/mpeg" });
    expect((await compatCopy(store, rec("b.mp3"), { apply: true, deadline: far() })).outcome).toBe("not_needed");
    await store.put("audio", rec("c.m4a"), new Uint8Array(Buffer.from("....ftypM4A ....moov....mp4a....", "latin1")), { contentType: "audio/mp4" });
    expect((await compatCopy(store, rec("c.m4a"), { apply: true, deadline: far() })).outcome).toBe("not_needed");
    await store.put("audio", rec("d.m4a"), new Uint8Array(Buffer.from("....ftypiso5....moov....Opus....", "latin1")), { contentType: "audio/mp4" });
    expect((await compatCopy(store, rec("d.m4a"), { apply: false, deadline: far() })).outcome).toBe("need");
  });

  it("открытая запись — не наша работа (workflow audio-transcode); files_enc выключен — не пишем (копия легла бы открытой)", async () => {
    const { inner, keys, store } = setup();
    await inner.put("audio", rec("p.webm"), WEBM, { contentType: "audio/webm" });
    expect((await compatCopy(store, rec("p.webm"), { apply: true, deadline: far() })).outcome).toBe("plain");
    await store.put("audio", rec("e.webm"), WEBM, { contentType: "audio/webm" });
    const off = new EncryptedObjectStore(inner, { keys, mediaSecret: "m".repeat(48), active: false });
    expect((await compatCopy(off, rec("e.webm"), { apply: true, deadline: far(), transcode: fakeAac(new Uint8Array(10)) })).outcome).toBe("off");
    expect(await inner.head("audio", copyOf(rec("e.webm")))).toBeNull();
  });

  it("вход дошёл не целиком — копию не кладём; негодная копия — не кладём; мало времени — «позже», курсор на записи", async () => {
    const { inner, store } = setup();
    const good = realCopy ?? new Uint8Array(0);
    await store.put("audio", rec("a.webm"), WEBM, { contentType: "audio/webm" });
    await store.put("audio", rec("b.webm"), WEBM, { contentType: "audio/webm" });
    expect(await compatCopy(store, rec("a.webm"), { apply: true, deadline: far(), transcode: fakeAac(good, { short: true }) })).toEqual({ outcome: "failed", code: "input" });
    expect(await compatCopy(store, rec("a.webm"), { apply: true, deadline: far(), transcode: fakeAac(new Uint8Array(randomBytes(400))) })).toEqual({ outcome: "failed", code: "check" });
    expect(await inner.head("audio", copyOf(rec("a.webm")))).toBeNull();

    const r = await compatPaths(store, [rec("a.webm"), rec("b.webm")], { apply: true, deadline: Date.now() + 10_000, transcode: fakeAac(good) });
    expect(r).toMatchObject({ done: false, next: rec("a.webm"), made: 0 });
  });

  it("проход по семье: только записи рассказов (не копии, не части, не согласие); с курсора; повтор ничего не делает", async () => {
    if (!realCopy) return; // нужна настоящая копия для проверки mp4 (без ffmpeg — пропуск, причина — в тесте выше)
    const { store } = setup();
    for (const n of ["a.webm", "b.webm", "c.mp3"]) await store.put("audio", rec(n), WEBM, { contentType: "audio/webm" });
    await store.put("audio", `${FAM}/${ST}/consent-1.webm`, WEBM, { contentType: "audio/webm" });
    await store.put("audio", `${rec("z.webm")}.parts/0`, WEBM, { contentType: "application/octet-stream" });
    const t = fakeAac(realCopy);
    const first = await compatFamily(store, FAM, { apply: true, deadline: far(), transcode: t, from: rec("b.webm") });
    expect(first).toMatchObject({ files: 2, made: 1, notNeeded: 1, done: true }); // b.webm и c.mp3
    const all = await compatFamily(store, FAM, { apply: true, deadline: far(), transcode: t });
    expect(all).toMatchObject({ files: 3, made: 1, exists: 1, notNeeded: 1 });
    expect(await compatFamily(store, FAM, { apply: true, deadline: far(), transcode: t })).toMatchObject({ made: 0, exists: 2 });
    expect(await store.head("audio", `${FAM}/${ST}/consent-1.aac.m4a`)).toBeNull();
  });
});

describe("#1043 задание audio.compat", () => {
  it("payload: только пути записей рассказов этой семьи; key — по истории", () => {
    const p = { story: STORY, family: FAM, paths: [rec("a.webm"), rec("b.webm")] };
    expect(isCompatPayload(p)).toBe(true);
    expect(compatSpec(p)).toMatchObject({ kind: "audio.compat", key: `audio.compat:${STORY}`, payload: p, maxAttempts: 3 });
    expect(isCompatPayload({ ...p, paths: [`9a1b2c3d-4e5f-4061-8a7b-8c9d0e1f2a3b/${ST}/story-a.webm`] })).toBe(false); // чужая семья
    expect(isCompatPayload({ ...p, paths: [`${FAM}/${ST}/../x/story-a.webm`] })).toBe(false);
    expect(isCompatPayload({ ...p, paths: [copyOf(rec("a.webm"))] })).toBe(false);
    expect(isCompatPayload({ ...p, story: "x" })).toBe(false);
    expect(isStoryAudioPath(`${FAM}/${ST}/consent-1.webm`)).toBe(false);
  });
});

describe("#1043 курсор разового прохода audio-compat", () => {
  it("«семья» и «семья|запись»; чужая запись, мусор, выход из папки — null; туда и обратно — то же", () => {
    expect(parseCompatCursor(FAM)).toEqual({ family: FAM, from: null });
    expect(parseCompatCursor(`${FAM}|${rec("a.webm")}`)).toEqual({ family: FAM, from: rec("a.webm") });
    expect(parseCompatCursor(`${FAM}|9a1b2c3d-4e5f-4061-8a7b-8c9d0e1f2a3b/${ST}/story-a.webm`)).toBeNull();
    expect(parseCompatCursor(`${FAM}|${FAM}/../story-a.webm`)).toBeNull();
    expect(parseCompatCursor("x")).toBeNull();
    expect(parseCompatCursor(42)).toBeNull();
    const c = { family: FAM, from: rec("b.webm") };
    expect(parseCompatCursor(formatCompatCursor(c))).toEqual(c);
  });
});

/** Есть ли ffmpeg (синхронно, для skipIf): ffmpeg-static в node_modules или в PATH. В CI тест не пропускается — там он обязан быть. */
function hasFfmpegSync(): boolean {
  for (const b of [join(process.cwd(), "node_modules/ffmpeg-static/ffmpeg"), "ffmpeg"]) {
    if (spawnSync(b, ["-version"], { stdio: "ignore" }).status === 0) return true;
  }
  return false;
}
