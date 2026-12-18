// А3 (#1552): подписанная ссылка аудиокниги для родных — своя подпись (не совпадает с подписью голоса или главы), регистр id не важен.
import { describe, expect, it } from "vitest";
import { audiobookListenPath, audiobookListenUrl, listenPath, verifyAudiobookListen, verifyListen } from "./qr";

const KEY = "test-secret";
const FAMILY = "5F2194DB-A5F5-4D2E-B3FA-09D14F903B71";

describe("QR аудиокниги", () => {
  it("путь /listen/audiobook/<семья>?s= проверяется той же семьёй и не подходит другой", () => {
    const p = audiobookListenPath(FAMILY, KEY);
    expect(p).toMatch(/^\/listen\/audiobook\/5f2194db-a5f5-4d2e-b3fa-09d14f903b71\?s=/);
    const sig = new URL(`https://x${p}`).searchParams.get("s")!;
    expect(verifyAudiobookListen(FAMILY.toLowerCase(), sig, KEY)).toBe(true);
    expect(verifyAudiobookListen("00000000-a5f5-4d2e-b3fa-09d14f903b71", sig, KEY)).toBe(false);
    expect(verifyAudiobookListen(FAMILY, undefined, KEY)).toBe(false);
    // подпись голоса истории с тем же id не открывает аудиокнигу и наоборот
    const voiceSig = new URL(`https://x${listenPath(FAMILY.toLowerCase(), KEY)}`).searchParams.get("s")!;
    expect(verifyAudiobookListen(FAMILY, voiceSig, KEY)).toBe(false);
    expect(verifyListen(FAMILY.toLowerCase(), sig, KEY)).toBe(false);
  });
  it("абсолютная ссылка — от origin без лишнего слэша", () => {
    expect(audiobookListenUrl("https://kniga.example/", FAMILY, KEY)).toMatch(/^https:\/\/kniga\.example\/listen\/audiobook\//);
  });
});
