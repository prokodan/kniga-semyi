// Г1 (баг Данила 19.12): стиль синтеза — на языке фразы, а не русский DEFAULT_STYLE для всех языков. Сторож CI:
//  • у каждого языка с голосом (voicedLangs) есть свой стиль, и он на своём языке (не русский);
//  • у диктора аудиокниги — то же для каждого языка дорожки;
//  • русский путь не меняется: стиль ru, хэши клипов ru и абзацев ru-дорожки — прежние.
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { vertexTtsBody } from "@/lib/ai/providers/vertex";
import { paraHash } from "@/lib/audiobook/build-a";
import { NARRATOR_NOTE_LANGS, NARRATOR_STYLE, narratorStyle } from "@/lib/audiobook/narrator";
import { librarySynthText, libraryTexts, nativeLangOf, voicedLangs } from "./library-texts";
import { clipHash, DEFAULT_CHOICE, DEFAULT_STYLE, isStyleLang, LANG_CODES, LANG_STYLES, specForLang, specKey, styleFor } from "./settings";
import { MemoryVoiceStore } from "./store";
import { currentSpec, ensureClip, freshLibraryRow, generateLibraryBatch, libraryTakeHashes, libraryView, planSpeech, requestHash, resetVoiceCaches } from "./synth";
import { voiceUnity } from "./unity";

/**
 * «Стиль на своём языке»: проверка по письменности и названию языка в первой фразе. Новый язык с голосом без строки здесь —
 * тест красный (сначала стиль на языке и его проверка, потом голос).
 */
const ON_ITS_LANG: Record<string, (s: string) => boolean> = {
  en: (s) => !/\p{Script=Cyrillic}/u.test(s) && /English/.test(s),
  tr: (s) => !/\p{Script=Cyrillic}/u.test(s) && /[çğışöü]/.test(s) && /Türkçe/.test(s),
  ko: (s) => !/\p{Script=Cyrillic}/u.test(s) && (s.match(/\p{Script=Hangul}/gu)?.length ?? 0) > 20 && /한국어/.test(s),
  kk: (s) => /[әғқңөұүһі]/.test(s) && /[Ққ]азақ/.test(s),
  uk: (s) => /[іїєґ]/.test(s) && /україн/.test(s) && !/[ыэъё]/.test(s),
};

const first = (s: string) => s.split(/(?<=[.!?])\s/)[0]!;

beforeEach(() => resetVoiceCaches());

describe("Г1 сторож: у каждого языка с голосом — свой стиль на своём языке", () => {
  it("voicedLangs(): стиль есть, не русский DEFAULT_STYLE, на своём языке; язык и произношение — первой фразой", () => {
    expect(voicedLangs().length).toBeGreaterThan(0);
    for (const lang of voicedLangs()) {
      expect(isStyleLang(lang), `нет стиля для ${lang} (lib/voice/settings.ts → LANG_STYLES)`).toBe(true);
      const style = LANG_STYLES[lang as keyof typeof LANG_STYLES];
      expect(style).not.toBe(DEFAULT_STYLE);
      const check = ON_ITS_LANG[lang];
      expect(check, `нет проверки языка стиля для ${lang} (lang-style.test.ts → ON_ITS_LANG)`).toBeTypeOf("function");
      expect(check!(style), `стиль ${lang} не на своём языке`).toBe(true);
      expect(check!(first(style)), `первая фраза стиля ${lang} — не про язык и произношение`).toBe(true);
      expect(style.length).toBeLessThanOrEqual(600); // tts.style — max 600 (lib/ai/types.ts)
      expect(LANG_CODES[lang as keyof typeof LANG_CODES]).toMatch(/^[a-z]{2}-[A-Z]{2}$/);
    }
  });

  it("диктор аудиокниги: у каждого языка дорожки (и с голосом) — свой стиль на своём языке; ru — прежний", () => {
    expect(narratorStyle("ru")).toBe(NARRATOR_STYLE);
    for (const lang of new Set([...NARRATOR_NOTE_LANGS, ...voicedLangs()])) {
      if (lang === "ru") continue;
      const style = narratorStyle(lang);
      expect(style, `нет стиля диктора для ${lang} (lib/audiobook/narrator.ts → NARRATOR_STYLES)`).not.toBe(NARRATOR_STYLE);
      expect(ON_ITS_LANG[lang]?.(style), `стиль диктора ${lang} не на своём языке`).toBe(true);
      expect(ON_ITS_LANG[lang]?.(first(style))).toBe(true);
    }
  });
});

describe("Г1: русский путь не меняется", () => {
  it("стиль ru — выбор как есть; хэш клипа ru — прежний (пин до Г1)", () => {
    expect(specForLang(DEFAULT_CHOICE, "ru")).toBe(DEFAULT_CHOICE);
    expect(specForLang(DEFAULT_CHOICE, null)).toBe(DEFAULT_CHOICE);
    expect(styleFor(undefined, "свой стиль Данила")).toBe("свой стиль Данила");
    // посчитано кодом до Г1: sha256(tts|v1|текст|голос|DEFAULT_STYLE|модель|дубль)
    expect(clipHash("Как интересно.", specForLang(DEFAULT_CHOICE, null), 0)).toBe("00d433bab8a0d765a109c57874ecc2b2291297637d39d39c386700a7ed056219");
    // абзац ru-дорожки аудиокниги — тот же отпечаток, что до Г1
    expect(paraHash("Я родилась в Уштобе.", { model: "gemini-3.8-flash-tts", voice: "Gacrux" }, "ru")).toBe("3494d81b0bd3e6f411fd55c20ae79ab0");
  });

  it("фразы библиотеки ru — язык не определяется, дубли со стилем выбора; не-ru — со стилем своего языка", () => {
    const texts = libraryTexts();
    for (const t of texts) {
      if (!t.lang) {
        expect(nativeLangOf(t.text), t.ref).toBeNull();
        expect(libraryTakeHashes(t.text, DEFAULT_CHOICE, 0)[0]).toBe(clipHash(librarySynthText(t.text), DEFAULT_CHOICE, 0));
      } else {
        expect(nativeLangOf(t.text), t.ref).toBe(t.lang);
        const s = { ...DEFAULT_CHOICE, style: LANG_STYLES[t.lang] };
        expect(libraryTakeHashes(t.text, DEFAULT_CHOICE, 0)).toEqual(libraryTakeHashes(t.text, s, 0, null));
      }
    }
  });
});

describe("Г1: синтез не-ru фразы — стиль на её языке", () => {
  it("живой синтез en (язык вопросов рассказчика): в модель и в строку клипа — английский стиль; хэш — свой", async () => {
    const store = new MemoryVoiceStore();
    const spec = await currentSpec(store);
    const text = "Where did you grow up, and who lived in your house?";
    const plan = await planSpeech(text, { lang: "en", waitMs: 5_000 }, store);
    expect(plan.urls?.length).toBe(1);
    const { hash } = requestHash({ kind: "live", text, synthText: text, spec, lang: "en" });
    const row = (await store.getClips([hash])).get(hash);
    expect(row?.status).toBe("ready");
    expect(row?.style).toBe(LANG_STYLES.en);
    expect(hash).not.toBe(requestHash({ kind: "live", text, synthText: text, spec }).hash);
  });

  it("живой синтез ru — стиль выбора, как раньше", async () => {
    const store = new MemoryVoiceStore();
    const spec = await currentSpec(store);
    const text = "А кто жил с вами рядом в том доме?";
    const r = await ensureClip({ kind: "live", text, synthText: text, spec }, 5_000, store);
    expect(r.clip?.style).toBe(spec.style);
    expect(r.clip?.style).toBe(DEFAULT_STYLE);
  });

  it("библиотека: строка фразы kk с дублями русского стиля — устарела (новый раунд со стилем kk); ru-строка — как есть", async () => {
    const store = new MemoryVoiceStore();
    const spec = await currentSpec(store);
    const kk = libraryTexts().find((t) => t.lang === "kk")!;
    const ru = libraryTexts().find((t) => !t.lang)!;
    const oldTakes = [0, 1, 2].map((i) => clipHash(kk.text, spec, i)); // как до Г1: русский стиль
    const stale = { takes: oldTakes, round: 0 };
    expect(freshLibraryRow(kk, stale, spec)).toBeNull();
    expect(freshLibraryRow(kk, { takes: libraryTakeHashes(kk.text, spec, 0, "kk"), round: 0 }, spec)).not.toBeNull();
    const ruRow = { takes: ["a", "b", "c"], round: 0 };
    expect(freshLibraryRow(ru, ruRow, spec)).toBe(ruRow);

    // генерация фразы kk: дубли синтезируются со стилем kk, строка — новые хэши
    await store.upsertLibrary([{ text_key: kk.key, spec_key: specKey(spec), text: kk.text, kind: kk.kind, ref: kk.ref, takes: oldTakes, round: 0, chosen: 1 }]);
    resetVoiceCaches();
    const r = await generateLibraryBatch({ only: kk.key, maxTexts: 1 }, store);
    expect(r.failed).toBe(0);
    const item = (await libraryView(store)).items.find((i) => i.key === kk.key)!;
    expect(item.row?.takes).toEqual(libraryTakeHashes(kk.text, spec, 0, "kk"));
    expect(item.row?.chosen).toBeNull();
    expect(item.takes.every((c) => c?.status === "ready" && c.style === LANG_STYLES.kk)).toBe(true);
    // «единый голос»: дубль kk со стилем kk — без замечаний
    expect(voiceUnity([item], spec, null).ok).toBe(true);
    expect(voiceUnity([{ ...item, takes: [{ ...item.takes[0]!, style: DEFAULT_STYLE }] }], spec, null).mismatched[0]?.reasons).toContain("другой стиль");
  });
});

describe("Г1: Vertex — languageCode только если задан", () => {
  it("без кода — тело байт в байт прежнее; с кодом — speechConfig.languageCode", () => {
    const input = { text: "Hello.", voice: "Gacrux", style: LANG_STYLES.en };
    const plain = vertexTtsBody("v38", input) as { generationConfig: { speechConfig: Record<string, unknown> } };
    expect(plain.generationConfig.speechConfig).toEqual({ voiceConfig: { voice: "Gacrux" } });
    const coded = vertexTtsBody("v38", { ...input, languageCode: "en-US" }) as typeof plain;
    expect(coded.generationConfig.speechConfig).toEqual({ voiceConfig: { voice: "Gacrux" }, languageCode: "en-US" });
    const named = vertexTtsBody("v38-named", { ...input, languageCode: "kk-KZ" }) as typeof plain;
    expect(named.generationConfig.speechConfig.languageCode).toBe("kk-KZ");
  });
});
