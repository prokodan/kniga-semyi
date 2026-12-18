// [К] Контроль волн «Аудиокнига» и «Турецкий» (docs/audit/2026-12-19-audiobook-tr.md). Только сторожа того, что уже верно:
// найденные ошибки — issues с меткой audit-k (новых it.fails и todo не добавляем, решение Данила). Код продукта не менялся.
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EDITIONS, EDITION_PROFILES } from "@/content/editions";
import { audiobookChapters, chapterLabel, chapterNumberText } from "@/lib/audiobook/intro";
import { FEMALE_VOICE, MALE_CANDIDATES, NARRATOR_NOTE_LANGS, narratorNote, narratorVoiceFor, parseAudiobookSetting } from "@/lib/audiobook/narrator";
import { byAlphabet } from "@/lib/book/level/alphabet";
import { genderFromAnswers } from "@/lib/book/narrator";
import { audiobookListenPath, listenPath, verifyAudiobookListen, verifyListen } from "@/lib/book/qr";
import { inputSchemas } from "@/lib/ai/types";
import { capitalIn, compareIn, lowerIn, upperIn } from "@/lib/i18n/case";
import { voiceLangs } from "@/lib/i18n/languages";
import { resolveName } from "@/lib/interview/names";

const ROOT = process.cwd();
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
function files(dir: string): string[] {
  const out: string[] = [];
  for (const n of readdirSync(path.join(ROOT, dir))) {
    const rel = path.join(dir, n);
    if (statSync(path.join(ROOT, rel)).isDirectory()) out.push(...files(rel));
    else if (/\.tsx?$/.test(n) && !/\.test\.tsx?$/.test(n)) out.push(rel);
  }
  return out;
}

describe("аудиокнига · этика: голос рассказчика не синтезируется и не клонируется", () => {
  it("вход TTS — только текст, имя готового голоса, стиль и язык: поля для звука рассказчика нет", () => {
    expect(Object.keys(inputSchemas.tts.shape).sort()).toEqual(["lang", "style", "text", "voice"]);
  });

  it("в lib/audiobook вызов модели один — синтез диктора (synth.ts, шаг tts); клонирования голоса в коде нет", () => {
    const calls = files("lib/audiobook").filter((f) => /\bai\.run(WithMeta)?\(/.test(read(f)));
    expect(calls).toEqual([path.join("lib/audiobook", "synth.ts")]);
    expect(read("lib/audiobook/synth.ts")).toMatch(/ai\.runWithMeta\(\s*"tts"/);
    for (const dir of ["lib", "app", "components"]) {
      for (const f of files(dir)) expect(read(f), f).not.toMatch(/voice[_-]?clon|clone[_-]?voice|cloneVoice|voiceClone/i);
    }
  });

  it("голос диктора — только из библиотеки Gemini: рассказчица и пол не указан → Gacrux, рассказчик → мужской из списка", () => {
    expect(narratorVoiceFor("f")).toBe(FEMALE_VOICE);
    expect(narratorVoiceFor(null)).toBe(FEMALE_VOICE);
    expect(narratorVoiceFor(undefined)).toBe(FEMALE_VOICE);
    expect(MALE_CANDIDATES as readonly string[]).toContain(narratorVoiceFor("m"));
    expect(FEMALE_VOICE).toBe("Gacrux");
    // чужое имя голоса в настройке не проходит — остаётся мужской по умолчанию
    expect(MALE_CANDIDATES as readonly string[]).toContain(parseAudiobookSetting({ male_voice: "Recorded-elder" }).maleVoice);
  });

  it("«Текст читает диктор» — у каждого языка с голосом своя фраза, не английская заглушка", () => {
    for (const l of voiceLangs()) {
      expect(NARRATOR_NOTE_LANGS, l).toContain(l);
      if (l !== "en") expect(narratorNote(l), l).not.toBe(narratorNote("en"));
    }
    expect(voiceLangs()).toContain("tr");
  });
});

describe("аудиокнига · версии книги × языки с голосом", () => {
  it("главы аудиокниги — главы версии (Короткая 5, Стандарт и Полная 8; без версии — 8); заставка на языке дорожки", () => {
    for (const ed of [null, ...EDITIONS]) {
      const ch = audiobookChapters(ed);
      expect(ch, String(ed)).toBe(ed ? EDITION_PROFILES[ed].chapters : EDITION_PROFILES.standard.chapters);
      for (const l of voiceLangs()) {
        expect(chapterNumberText(l, 1), l).toBeTruthy();
        for (const [i, c] of ch.entries()) {
          const label = chapterLabel(c, l, i + 1);
          if (l === "en" || l === "tr" || l === "ko") expect(label, `${ed} ${l}`).not.toMatch(/[\u0400-\u04FF]/);
          if (l === "tr") expect(label, `${ed}`).toMatch(new RegExp(`^Bölüm ${i + 1}\\. \\S`));
        }
      }
    }
    // K-08 (#1574): «Внуки спрашивают» и «Голоса семьи» Полной в аудиокнигу пока не входят — ждёт решения Данила
  });
});

describe("аудиокнига · приватность ссылки «Поделиться с родными»", () => {
  const A = "6f1d3a52-1c2b-4d4e-9f00-0000000000a1";
  const B = "6f1d3a52-1c2b-4d4e-9f00-0000000000b2";
  const KEY = "audit-k-test-secret";
  const sigOf = (p: string) => new URL(p, "https://x.test").searchParams.get("s");

  it("подпись привязана к семье: чужой семье не подходит", () => {
    const s = sigOf(audiobookListenPath(A, KEY));
    expect(verifyAudiobookListen(A, s, KEY)).toBe(true);
    expect(verifyAudiobookListen(B, s, KEY)).toBe(false);
  });

  it("подпись аудиокниги не открывает голос истории с тем же id, и наоборот (разные ключи подписи)", () => {
    const ab = sigOf(audiobookListenPath(A, KEY));
    const story = sigOf(listenPath(A, KEY));
    expect(ab).not.toBe(story);
    expect(verifyListen(A, ab, KEY)).toBe(false);
    expect(verifyAudiobookListen(A, story, KEY)).toBe(false);
  });

  it("страница для родных не скачивает и не правит: нет zip, подтверждения и оплаты", () => {
    const dir = "app/listen/audiobook";
    const src = files(dir).map(read).join("\n");
    expect(src).not.toMatch(/\/zip\b|confirm|checkout|requireFamily\(/);
  });
});

describe("турецкий · сторожа для находок прошлых аудитов (A-14, A-15, A-16, C-09)", () => {
  const ask = (heard: string) => ({ heard, guess: heard, kind: "place" }) as never;

  it("A-14 tr: «да» в ответе на переспрос оставляет догадку", () => {
    expect(resolveName("Evet, başka kasaba yoktu.", ask("Uştobe"), { anyLetters: true })).toBe("Uştobe");
  });

  it("A-16 tr: пол рассказчика по словам о себе; о дочери — не о себе", () => {
    expect(genderFromAnswers(["Ben küçük bir kızken Uştobe'de yaşadık."])).toBe("f");
    expect(genderFromAnswers(["Ailenin tek oğluydum, babama tarlada yardım ederdim."])).toBe("m");
    expect(genderFromAnswers(["Uştobe'de doğdum."])).toBeNull();
  });

  it("A-15 tr: порядок слов семьи в книге tr — по турецкому алфавиту (c < ç, ı < i, o < ö, s < ş, u < ü)", () => {
    const words = ["şeker", "su", "çay", "cam", "inek", "ılık", "ördek", "ot", "üzüm", "uzun", "ğ", "g"];
    const tr = [...words].sort(byAlphabet("tr"));
    expect(tr).toEqual([...words].sort((a, b) => a.localeCompare(b, "tr")));
    expect(tr.indexOf("cam")).toBeLessThan(tr.indexOf("çay"));
    expect(tr.indexOf("ılık")).toBeLessThan(tr.indexOf("inek"));
    expect(tr.indexOf("uzun")).toBeLessThan(tr.indexOf("üzüm"));
    expect([...words].sort(compareIn("tr"))).toEqual(tr);
  });

  it("İ / ı: регистр через lib/i18n/case — «AİLEMİZİN TARİFİ», «ısparta», «İlk»", () => {
    expect(upperIn("Ailemizin tarifi", "tr")).toBe("AİLEMİZİN TARİFİ");
    expect(lowerIn("ISPARTA", "tr")).toBe("ısparta");
    expect(lowerIn("İstanbul", "tr")).toBe("istanbul");
    expect(capitalIn("ilk okula", "tr")).toBe("İlk okula");
  });

  it("C-09 tr: показ книги не прячет tr после отката lang_tr (флаг — только для нового)", () => {
    expect(read("lib/book/show-langs.ts")).toMatch(/any: true, tr: true/);
    for (const f of ["lib/book/chapters-db.ts", "app/listen/[storyId]/langs.ts", "app/book/[token]/page.tsx", "lib/book/show-langs.ts"]) {
      expect(read(f), f).not.toMatch(/flagFor\("lang_tr"/);
    }
  });
});
