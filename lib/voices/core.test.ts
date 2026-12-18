// В2b (#1485): «Голоса семьи» — согласие обязательно, лимит, удаление своей записи по ключу, подпись и глава.
import { describe, expect, it } from "vitest";
import {
  VOICES_MAX,
  audioMime,
  durationOk,
  familyVoicesChapter,
  isVoiceId,
  newOwnerKey,
  ownerKeyMatches,
  parseConsent,
  voiceListenKey,
  voicePaths,
  voiceSignature,
  voicesLeft,
  type VoiceContent,
} from "./core";

const rel = (r: string) => ({ son: "сын", granddaughter: "внучка" })[r] ?? r;

describe("согласие записывающего", () => {
  it("без галочки записи нет", () => {
    expect(parseConsent({ name: "Анна", relation: "granddaughter" })).toEqual({ ok: false, error: "consent_required" });
    expect(parseConsent({ agree: false, name: "Анна", relation: "granddaughter" })).toEqual({ ok: false, error: "consent_required" });
    expect(parseConsent({ agree: "off", name: "Анна", relation: "granddaughter" })).toEqual({ ok: false, error: "consent_required" });
  });
  it("без имени и без «кто он рассказчику» — ошибка", () => {
    expect(parseConsent({ agree: "on", name: "  ", relation: "son" })).toEqual({ ok: false, error: "name_required" });
    expect(parseConsent({ agree: "on", name: "Пётр", relation: "boss" })).toEqual({ ok: false, error: "relation_required" });
    expect(parseConsent({ agree: "on", name: "Пётр", relation: "other" })).toEqual({ ok: false, error: "relation_required" });
  });
  it("имя чистится от разметки и управляющих знаков", () => {
    const r = parseConsent({ agree: true, name: "  <b>Анна</b>\n ", relation: "granddaughter" });
    expect(r).toEqual({ ok: true, consent: { name: "b Анна /b", relation: "granddaughter" } });
  });
  it("«другое» — своими словами", () => {
    expect(parseConsent({ agree: "true", name: "Ли", relation: "other", relationText: "крёстная" })).toEqual({
      ok: true,
      consent: { name: "Ли", relation: "other", relationText: "крёстная" },
    });
  });
});

describe("лимит голосов на книгу", () => {
  it("упавшие не считаются", () => {
    expect(voicesLeft([], 3)).toBe(3);
    expect(voicesLeft([{ status: "ready" }, { status: "failed" }], 3)).toBe(2);
    expect(voicesLeft([{ status: "ready" }, { status: "uploaded" }, { status: "processing" }], 3)).toBe(0);
    expect(voicesLeft([{ status: "ready" }], 0)).toBe(0);
  });
  it("по умолчанию 1–3 голоса", () => {
    expect(VOICES_MAX).toBeGreaterThanOrEqual(1);
    expect(VOICES_MAX).toBeLessThanOrEqual(3);
  });
});

describe("запись", () => {
  it("длина 5 с – 2 мин", () => {
    expect(durationOk(4)).toBe(false);
    expect(durationOk(60)).toBe(true);
    expect(durationOk(121)).toBe(true);
    expect(durationOk(200)).toBe(false);
    expect(durationOk(Number.NaN)).toBe(false);
  });
  it("только аудио", () => {
    expect(audioMime("audio/webm;codecs=opus")).toBe("audio/webm");
    expect(audioMime("audio/mp4")).toBe("audio/mp4");
    expect(audioMime("video/mp4")).toBeNull();
    expect(audioMime("text/html")).toBeNull();
  });
  it("файлы — в папке семьи", () => {
    expect(voicePaths("FAM", "v1", "audio/mp4")).toEqual({ audio: "fam/voices/v1.m4a", content: "fam/voices/v1.json" });
  });
});

describe("удаление своей записи", () => {
  it("ключ записавшего подходит только своей записи", () => {
    const a = newOwnerKey();
    const b = newOwnerKey();
    expect(ownerKeyMatches(a.key, a.hash)).toBe(true);
    expect(ownerKeyMatches(b.key, a.hash)).toBe(false);
    expect(ownerKeyMatches(null, a.hash)).toBe(false);
    expect(ownerKeyMatches("не ключ", a.hash)).toBe(false);
  });
});

describe("глава «Голоса семьи»", () => {
  const content = (name: string, relation: VoiceContent["relation"], text?: string): VoiceContent => ({ v: 1, name, relation, ...(text ? { text } : {}) });
  const row = (id: string, status: "ready" | "failed" | "processing", at: string) => ({ id, status, lang: "ru", created_at: at });
  const voiceUrl = (id: string) => `/listen/voice/f/${id}`;

  it("подпись «Имя, кто он»", () => {
    expect(voiceSignature(content("Анна", "granddaughter"), rel)).toBe("Анна, внучка");
    expect(voiceSignature({ name: "Ли", relation: "other", relationText: "крёстная" }, rel)).toBe("Ли, крёстная");
  });
  it("только готовые с текстом, по времени записи, не больше лимита", () => {
    const ch = familyVoicesChapter(
      [
        { row: row("c", "ready", "2026-12-03"), content: content("В", "son", "третий") },
        { row: row("a", "ready", "2026-12-01"), content: content("А", "son", "первый") },
        { row: row("x", "failed", "2026-12-01"), content: content("Х", "son", "упал") },
        { row: row("p", "processing", "2026-12-01"), content: content("П", "son") },
        { row: row("e", "ready", "2026-12-02"), content: content("Е", "son") },
        { row: row("b", "ready", "2026-12-02"), content: content("Б", "granddaughter", "второй") },
      ],
      { relationLabel: rel, voiceUrl, max: 2 },
    );
    expect(ch.map((v) => v.id)).toEqual(["a", "b"]);
    expect(ch[1]).toEqual({ id: "b", text: "второй", signature: "Б, внучка", lang: "ru", voiceUrl: "/listen/voice/f/b" });
  });
  it("нет готовых — главы нет", () => {
    expect(familyVoicesChapter([], { relationLabel: rel, voiceUrl })).toEqual([]);
  });
  it("QR голоса подписан своим ключом", () => {
    expect(voiceListenKey("f", "v")).toBe("voice:f:v");
    expect(isVoiceId("00000000-0000-4000-8000-000000000000")).toBe(true);
    expect(isVoiceId("../x")).toBe(false);
  });
});
