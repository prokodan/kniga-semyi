// Т11 (#1087): голос браузера за сутки — строка в /status и тревога при доле выше 5 %.
import { describe, expect, it } from "vitest";
import { evaluateAlerts } from "./alerts";
import { createOps } from "./ops";
import { statusText } from "./v2";
import { voiceAlertText, voiceDayFrom, voiceIsAlarming, voiceLine, voiceShare, type VoiceDay } from "./voice";

const NOW = new Date("2026-12-11T10:00:00Z");
const status = (voice?: VoiceDay | null) =>
  statusText({ now: NOW, health: null, mainHead: null, queue: null, ai: null, limits: null, limitCfg: { dbBytes: 1, storageBytes: 1 }, alerts: [], lastDigestAt: null, voice });
const alerts = (voice?: VoiceDay | null) => evaluateAlerts({ now: NOW, limitCfg: { dbBytes: 1, storageBytes: 1 }, voice });

describe("voiceDayFrom: строки замера → итог за сутки", () => {
  it("складывает все виды озвучки; browser — отдельно", () => {
    const rows = [
      { outcome: "synth", kind: "library", n: 70 },
      { outcome: "synth", kind: "live", n: 20 },
      { outcome: "browser", kind: "live", n: 4 },
      { outcome: "browser", kind: "mixed", n: 1 },
    ];
    expect(voiceDayFrom(rows)).toEqual({ total: 95, browser: 5 });
    expect(voiceDayFrom([])).toEqual({ total: 0, browser: 0 });
    expect(voiceShare({ total: 0, browser: 0 })).toBe(0);
  });
});

describe("порог: строго выше 5 % и достаточно озвучек", () => {
  it("ровно 5 % — не тревога; 6 % — тревога", () => {
    expect(voiceIsAlarming({ total: 100, browser: 5 })).toBe(false);
    expect(voiceIsAlarming({ total: 100, browser: 6 })).toBe(true);
    expect(voiceIsAlarming({ total: 200, browser: 11 })).toBe(true);
  });

  it("мало озвучек за сутки — доля ничего не значит: «1 из 4» не тревога", () => {
    expect(voiceIsAlarming({ total: 4, browser: 1 })).toBe(false);
    expect(voiceIsAlarming({ total: 9, browser: 9 })).toBe(false);
    expect(voiceIsAlarming({ total: 10, browser: 1 })).toBe(true);
  });

  it("evaluateAlerts: тревога voice_browser — не критическая, только числа", () => {
    const a = alerts({ total: 40, browser: 6 });
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ key: "voice_browser", critical: false });
    expect(a[0]!.text).toContain("<b>6</b> из <b>40</b>");
    expect(a[0]!.text).toContain("15%");
    expect(a[0]!.text).toContain("#1087");
  });

  it("в норме, нет данных, не подключено — тревоги нет", () => {
    expect(alerts({ total: 100, browser: 3 })).toEqual([]);
    expect(alerts(null)).toEqual([]);
    expect(alerts(undefined)).toEqual([]);
  });
});

describe("строка /status: «голос браузера за сутки: N из M»", () => {
  it("в норме: числа и доля", () => {
    const line = voiceLine({ total: 120, browser: 3 });
    expect(line).toBe("🎙 Голос браузера за сутки: <b>3</b> из <b>120</b> (2,5%, цель ≤ 5%)");
  });

  it("выше порога — 🟠; ни одной озвучки — «0 из 0»", () => {
    expect(voiceLine({ total: 50, browser: 10 }).startsWith("🟠")).toBe(true);
    expect(voiceLine({ total: 0, browser: 0 })).toContain("<b>0</b> из <b>0</b> (0%");
    expect(voiceAlertText({ total: 50, browser: 10 })).toContain("20%");
  });

  it("статус: строка есть, когда замер подключён; нет — когда нет; база не ответила — так и пишем", () => {
    expect(status({ total: 120, browser: 3 })).toContain("Голос браузера за сутки: <b>3</b> из <b>120</b>");
    expect(status()).not.toContain("Голос браузера");
    expect(status(null)).toContain("Голос браузера за сутки: база не ответила");
  });
});

describe("ops.voiceDay", () => {
  it("берёт строки замера и считает итог; сбой замера — null, а не падение", async () => {
    const ok = createOps(null, null, { data: null, analytics: null, voice: async () => [{ outcome: "synth", n: 9 }, { outcome: "browser", n: 1 }] });
    expect(await ok.voiceDay!()).toEqual({ total: 10, browser: 1 });
    const bad = createOps(null, null, { data: null, analytics: null, voice: async () => { throw new Error("db down"); } });
    expect(await bad.voiceDay!()).toBeNull();
    const none = createOps(null, null, { data: null, analytics: null });
    expect(await none.voiceDay!()).toBeNull();
  });
});
