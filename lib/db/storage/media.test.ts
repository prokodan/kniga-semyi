// А4-1: подписанные ссылки /api/media — подпись, срок, вид, Range.
import { describe, expect, it } from "vitest";
import { parseMediaSecret, parseRange, signMedia, verifyMedia } from "./media";

const SECRET = "s".repeat(40);
const now = 1_800_000_000;

describe("ссылки /api/media", () => {
  it("подпись: свой токен проходит, чужой секрет / правка / срок / вид — нет", () => {
    const t = signMedia(SECRET, { op: "get", b: "audio", p: "fam/st/story.m4a", e: now + 60, d: "Голос.m4a" });
    expect(verifyMedia(SECRET, t, "get", now)).toMatchObject({ b: "audio", p: "fam/st/story.m4a", d: "Голос.m4a" });
    expect(verifyMedia("x".repeat(40), t, "get", now)).toBeNull();
    expect(verifyMedia(SECRET, t, "put", now)).toBeNull();
    expect(verifyMedia(SECRET, t, "get", now + 61)).toBeNull();
    const [body, sig] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ op: "get", b: "audio", p: "other/x.m4a", e: now + 60 })).toString("base64url");
    expect(verifyMedia(SECRET, `${forged}.${sig}`, "get", now)).toBeNull();
    expect(verifyMedia(SECRET, `${body}.${sig}x`, "get", now)).toBeNull();
    expect(verifyMedia(SECRET, "мусор", "get", now)).toBeNull();
  });

  it("в токене нет ни токена семьи, ни ключей — только бакет, путь, срок", () => {
    const t = signMedia(SECRET, { op: "put", b: "audio", p: "f/s/story-1.webm", e: now, f: "f", k: 1, n: "AAAAAAAAAAAAAAAA", m: "audio/webm" });
    expect(Object.keys(JSON.parse(Buffer.from(t.split(".")[0]!, "base64url").toString()))).toEqual(["op", "b", "p", "e", "f", "k", "n", "m"]);
  });

  it("секрет: не короче 32 знаков", () => {
    expect(parseMediaSecret("short")).toBeNull();
    expect(parseMediaSecret(` ${SECRET} `)).toBe(SECRET);
    expect(parseMediaSecret(undefined)).toBeNull();
  });

  it("Range: обычный, открытый, хвост, за пределами, несколько кусков", () => {
    expect(parseRange(null, 100)).toBeNull();
    expect(parseRange("bytes=0-1", 100)).toEqual([0, 1]);
    expect(parseRange("bytes=10-", 100)).toEqual([10, 99]);
    expect(parseRange("bytes=-10", 100)).toEqual([90, 99]);
    expect(parseRange("bytes=-500", 100)).toEqual([0, 99]);
    expect(parseRange("bytes=50-1000", 100)).toEqual([50, 99]);
    expect(parseRange("bytes=100-", 100)).toBe("bad");
    expect(parseRange("bytes=5-2", 100)).toBe("bad");
    expect(parseRange("bytes=0-1", 0)).toBe("bad");
    expect(parseRange("bytes=0-1,5-6", 100)).toBeNull();
  });
});
