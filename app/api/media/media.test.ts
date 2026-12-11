// А4-1: ручки /api/media (чтение с Range) и /api/media/upload (запись голоса через приложение) над шифрующим хранилищем.
import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { EnvKms, FamilyKeys, MemoryKeyStore } from "@/lib/db/keys";
import { noise } from "@/lib/db/storage/contract";
import { isEncryptedHead } from "@/lib/db/storage/crypto";
import { EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { MEDIA_PREFIX, MEDIA_UPLOAD_PREFIX, UPLOAD_PART_BYTES } from "@/lib/db/storage/media";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { getBytes } from "@/lib/db/storage/types";

const FAM = "0b7c2a43-5f6e-4d1c-9a8b-7e6f5d4c3b2a";
const SECRET = "q".repeat(48);
const inner = new MemoryObjectStore();
const store = new EncryptedObjectStore(inner, {
  keys: new FamilyKeys(new MemoryKeyStore(), new EnvKms(new Uint8Array(randomBytes(32)))),
  mediaSecret: SECRET,
  active: true,
});

vi.mock("server-only", () => ({})); // маршруты теперь тянут lib/observability/server (Т12, #1132)
vi.mock("@/lib/db/storage/server", () => ({ objectStore: () => store, objectStoreFor: () => store }));

const { GET, HEAD } = await import("./[token]/route");
const { PUT } = await import("./upload/[token]/route");

const tokenOf = (url: string, prefix: string) => url.slice(url.indexOf(prefix) + prefix.length);
const params = (token: string) => ({ params: Promise.resolve({ token }) });

beforeAll(() => {
  process.env.MEDIA_URL_SECRET = SECRET;
});
afterAll(() => {
  delete process.env.MEDIA_URL_SECRET;
});

describe("/api/media/<токен>", () => {
  it("файл целиком и Range (206, Content-Range), HEAD, вне файла — 416; подделка — 403", async () => {
    const voice = noise(200_000, 4);
    await store.put("audio", `${FAM}/st/a.m4a`, voice, { contentType: "audio/mp4" });
    const token = tokenOf(await store.signGet("audio", `${FAM}/st/a.m4a`, 600), MEDIA_PREFIX);

    const all = await GET(new Request(`https://app.test${MEDIA_PREFIX}${token}`), params(token));
    expect(all.status).toBe(200);
    expect(all.headers.get("content-type")).toBe("audio/mp4");
    expect(all.headers.get("accept-ranges")).toBe("bytes");
    expect(all.headers.get("server-timing")).toMatch(/^open;dur=\d+$/); // Ф1: замер первого ответа
    expect(all.headers.get("cache-control")).toMatch(/^private, max-age=\d+$/);
    expect(Buffer.compare(Buffer.from(await all.arrayBuffer()), Buffer.from(voice))).toBe(0);

    const part = await GET(new Request(`https://app.test${MEDIA_PREFIX}${token}`, { headers: { range: "bytes=70000-70009" } }), params(token));
    expect(part.status).toBe(206);
    expect(part.headers.get("content-range")).toBe(`bytes 70000-70009/${voice.length}`);
    expect(part.headers.get("content-length")).toBe("10");
    expect(Buffer.compare(Buffer.from(await part.arrayBuffer()), Buffer.from(voice.subarray(70_000, 70_010)))).toBe(0);

    const first = await GET(new Request("https://app.test/x", { headers: { range: "bytes=0-1" } }), params(token)); // iPhone
    expect(first.headers.get("content-range")).toBe(`bytes 0-1/${voice.length}`);

    const head = await HEAD(new Request("https://app.test/x"), params(token));
    expect(head.status).toBe(200);
    expect(head.headers.get("content-length")).toBe(String(voice.length));

    expect((await GET(new Request("https://app.test/x", { headers: { range: `bytes=${voice.length}-` } }), params(token))).status).toBe(416);
    const bad = token.slice(0, -2) + (token.endsWith("AA") ? "BB" : "AA");
    expect((await GET(new Request("https://app.test/x"), params(bad))).status).toBe(403);
  });

  it("скачивание: Content-Disposition с именем; нет файла — 404 без пути в ответе", async () => {
    await store.put("books", `${FAM}/export/archive.zip`, noise(1000), { contentType: "application/zip" });
    const token = tokenOf(await store.signGet("books", `${FAM}/export/archive.zip`, 60, { downloadName: "книга-семьи.zip" }), MEDIA_PREFIX);
    const res = await GET(new Request("https://app.test/x"), params(token));
    expect(res.headers.get("content-disposition")).toContain("filename*=UTF-8''%D0%BA%D0%BD%D0%B8%D0%B3%D0%B0");
    await inner.delete("books", [`${FAM}/export/archive.zip`]);
    const gone = await GET(new Request("https://app.test/x"), params(token));
    expect(gone.status).toBe(404);
    expect(await gone.text()).not.toContain(FAM);
  });
});

describe("/api/media/upload/<токен>", () => {
  it("PUT записи → в хранилище шифртекст, чтение — исходные байты; повтор с x-upsert:false — 409", async () => {
    const { url } = await store.signPut("audio", `${FAM}/st/story-9.webm`);
    const token = tokenOf(url, MEDIA_UPLOAD_PREFIX);
    const voice = noise(300_000, 8);
    const req = () => new Request(`https://app.test${url}`, { method: "PUT", body: voice as BodyInit, headers: { "content-type": "audio/webm", "x-upsert": "false" }, duplex: "half" } as RequestInit);
    const res = await PUT(req(), params(token));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, bytes: voice.length });
    expect(isEncryptedHead((await getBytes(inner, "audio", `${FAM}/st/story-9.webm`))!.bytes)).toBe(true);
    expect(Buffer.compare(Buffer.from((await getBytes(store, "audio", `${FAM}/st/story-9.webm`))!.bytes), Buffer.from(voice))).toBe(0);
    expect((await PUT(req(), params(token))).status).toBe(409);
  });

  it("частями по 4 МБ: part / last в адресе; часть не 4 МБ — 413; токен чтения для записи не годится — 403", async () => {
    const { url } = await store.signPut("audio", `${FAM}/st/story-10.m4a`);
    const token = tokenOf(url, MEDIA_UPLOAD_PREFIX);
    const voice = noise(UPLOAD_PART_BYTES + 5000, 12);
    const put = (q: string, body: Uint8Array) =>
      PUT(new Request(`https://app.test${url}?${q}`, { method: "PUT", body: body as BodyInit, duplex: "half" } as RequestInit), params(token));
    expect((await put("part=0&last=0", voice.subarray(0, 1000))).status).toBe(413);
    expect((await put("part=0&last=0", voice.subarray(0, UPLOAD_PART_BYTES))).status).toBe(200);
    expect((await put("part=1&last=1", voice.subarray(UPLOAD_PART_BYTES))).status).toBe(200);
    expect((await getBytes(store, "audio", `${FAM}/st/story-10.m4a`))!.bytes.length).toBe(voice.length);
    const read = tokenOf(await store.signGet("audio", `${FAM}/st/story-10.m4a`, 60), MEDIA_PREFIX);
    expect((await PUT(new Request("https://app.test/x", { method: "PUT", body: "x" }), params(read))).status).toBe(403);
  });
});
