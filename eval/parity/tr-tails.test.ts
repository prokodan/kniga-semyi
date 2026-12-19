// [Х2] Турецкий: хвосты перед включением lang_tr всем — #1571 (суффикс в словаре интерфейса), #1572 (регистр с локалью tr),
// #1573 (короткий ответ, kk-латиница с q, одна реализация суффиксов, отказ «Anlatmak istemem»), подпись /start и маршрут
// assemble:tr → Flash. Сторожа: каждый пункт закрыт тестом, а не словами.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { detectOrigin } from "@/lib/book/assemble/origin";
import { cleanSpeech } from "@/lib/book/assemble/speech";
import { replaceName } from "@/lib/book/names";
import { ANY_INSERT_TITLE } from "@/lib/book/pdf/any";
import { sameAny, upperIn } from "@/lib/i18n/case";
import { tr } from "@/lib/i18n/dict/tr";
import type { Key } from "@/lib/i18n/dict/ru";
import { caseOfSuffix, fillTr, trCase, trSuffix } from "@/lib/i18n/tr-suffix";
import { translate } from "@/lib/i18n/translate";
import { textLang } from "@/lib/interview/lang-words";
import { resolveName } from "@/lib/interview/names";
import { detectSignal } from "@/lib/interview/policy";
import { startVoiceNote, textOnlyQuestions } from "@/lib/interview/start-choices";

const ROOT = process.cwd();
const NAMES = ["Ayşe", "Murat", "Ülkü", "Ahmet", "Kemal", "Celal", "Oğuz"];

describe("Х2 · #1571 суффикс после подстановки в словаре интерфейса tr — по гармонии", () => {
  it("рецепты: «{name}'in» → Ayşe'nin, Murat'ın, Ülkü'nün, Ahmet'in, Kemal'in", () => {
    const expected: Record<string, string> = { Ayşe: "Ayşe'nin", Murat: "Murat'ın", Ülkü: "Ülkü'nün", Ahmet: "Ahmet'in", Kemal: "Kemal'in" };
    for (const k of ["rcp.page.leadF", "rcp.page.leadM", "rcp.page.leadN"] as const)
      for (const [name, want] of Object.entries(expected)) expect(translate("tr", k, { name }).startsWith(`${want} `)).toBe(true);
  });

  it("каждое значение tr-словаря с «{x}'суффикс» — суффикс по слову (а не как в шаблоне)", () => {
    const keys = (Object.keys(tr) as Key[]).filter((k) => /\{\w+\}['’]\p{L}/u.test(tr[k] ?? ""));
    expect(keys.length).toBeGreaterThan(0);
    for (const k of keys) {
      const tpl = tr[k]!;
      const m = tpl.match(/\{(\w+)\}(['’])(\p{L}+)/u)!;
      const kase = caseOfSuffix(m[3]!);
      if (!kase) continue;
      for (const name of NAMES) {
        const vars = Object.fromEntries([...tpl.matchAll(/\{(\w+)\}/g)].map((x) => [x[1]!, name]));
        expect(translate("tr", k, vars)).toContain(`${name}${m[2]}${trSuffix(name, kase)}`);
      }
    }
  });

  it("другие языки — подстановка как раньше (ru «{name}» без изменений)", () => {
    expect(translate("ru", "rcp.page.leadF", { name: "Ayşe" })).toContain("Ayşe");
  });
});

describe("Х2 · #1573 одна реализация суффиксов: мягкое l и аббревиатуры", () => {
  it("мягкое l: Kemal'in, Celal'e, Bilal'den", () => {
    expect(trCase("Kemal", "gen")).toBe("Kemal'in");
    expect(trCase("Celal", "dat")).toBe("Celal'e");
    expect(trCase("Bilal", "abl")).toBe("Bilal'den");
    expect(trCase("Kemal", "loc")).toBe("Kemal'de");
  });

  it("аббревиатура по буквам: ABD'nin, ABD'de, THY'nin, AKP'ye; NATO — словом", () => {
    expect(trCase("ABD", "gen")).toBe("ABD'nin");
    expect(trCase("ABD", "loc")).toBe("ABD'de");
    expect(trCase("THY", "gen")).toBe("THY'nin");
    expect(trCase("AKP", "dat")).toBe("AKP'ye");
    expect(trCase("NATO", "gen")).toBe("NATO'nun");
  });

  it("прежние формы не сдвинулись: Ahmet'in, Ayşe'ye, Taşkent'te, 1960'ta, Kızılorda'da", () => {
    expect(trCase("Ahmet", "gen")).toBe("Ahmet'in");
    expect(trCase("Ayşe", "dat")).toBe("Ayşe'ye");
    expect(trCase("Taşkent", "loc")).toBe("Taşkent'te");
    expect(trCase("1960", "loc")).toBe("1960'ta");
    expect(trCase("Kızılorda", "loc")).toBe("Kızılorda'da");
  });

  it("словарь имён (replaceName) и шаблоны (fillTr) дают одну форму на одном списке имён", () => {
    const pool = [...NAMES, "Bilal", "Hilal", "Zeynep", "Hüseyin", "ABD"];
    for (const from of pool)
      for (const to of pool) {
        if (from === to) continue;
        for (const kase of ["gen", "acc", "dat", "loc", "abl", "ins"] as const) {
          const text = `Dün ${trCase(from, kase)} geldi.`;
          const got = replaceName(text, from, to, "tr").text;
          expect(got).toBe(`Dün ${fillTr(`{x}'${trSuffix(to, kase)}`, { x: to })} geldi.`);
          expect(got).toBe(`Dün ${trCase(to, kase)} geldi.`);
        }
      }
  });
});

describe("Х2 · #1573 язык короткого ответа и kk-латиница", () => {
  const opts = { spokenLangs: ["tr"], known: ["tr", "ru"] as const };
  it("в сессии tr короткий ответ латиницей без турецких букв — tr", () => {
    for (const a of ["Bilmiyorum.", "Ahmet.", "İstanbul.", "Evet."]) expect(detectOrigin([{ answers: [a] }], { ...opts, known: [...opts.known] })).toBe("tr");
  });
  it("кириллица в сессии tr — не tr; английские служебные слова — не tr", () => {
    expect(detectOrigin([{ answers: ["Не знаю."] }], { ...opts, known: [...opts.known] })).toBe("ru");
    expect(detectOrigin([{ answers: ["The house."] }], { ...opts, known: [...opts.known] })).not.toBe("tr");
  });
  it("сессия en — «Ahmet.» как раньше не tr", () => {
    expect(detectOrigin([{ answers: ["Ahmet."] }], { spokenLangs: ["en"], known: ["en", "tr", "ru"] })).not.toBe("tr");
  });
  it("kk-латиница с q — не турецкий", () => {
    expect(textLang("Biz ülken üyde turdıq.")).not.toBe("tr");
    expect(textLang("Annem bize her akşam masal anlatırdı.")).toBe("tr");
  });
  it("отказ «Anlatmak istemem.» распознан; рассказ «babam anlatmak istemezdi» — нет", () => {
    expect(detectSignal("Anlatmak istemem.")).toBe("refuses");
    expect(detectSignal("Bunu konuşmak istemem.")).toBe("refuses");
    expect(detectSignal("Babam savaşı hiç anlatmak istemezdi, ama bir gün annemle oturup uzun uzun konuştular, çok ağladılar.")).not.toBe("refuses");
  });
});

describe("Х2 · #1572 регистр с локалью tr", () => {
  it("PDF tr: заголовок рецепта «AİLEMİZİN TARİFİ», не «AILEMIZIN»", () => {
    const head = upperIn(ANY_INSERT_TITLE.recipe.tr, "tr");
    expect(head).toBe("AİLEMİZİN TARİFİ");
    expect(head).not.toContain("AILEMIZIN");
  });
  it("сторож исходника: в document-any.tsx нет .toUpperCase() / .toLowerCase() без локали", () => {
    const src = readFileSync(path.join(ROOT, "lib/book/pdf/document-any.tsx"), "utf8");
    expect(src).not.toMatch(/\.to(?:Upper|Lower)Case\(\)/);
  });
  it("чистка речи: «Şey, ilk okula…» → «İlk okula…»", () => {
    expect(cleanSpeech("Şey, ilk okula Bursa'da gittim.", "tr")).toBe("İlk okula Bursa'da gittim.");
    expect(cleanSpeech("ıı ilk okula gittim. eee iki yıl sonra taşındık.", "tr")).toBe("İlk okula gittim. İki yıl sonra taşındık.");
  });
  it("переспрос имени в сессии tr: «Hayır, izmir.» → «İzmir»", () => {
    expect(resolveName("Hayır, izmir.", { heard: "Ankara", guess: "Ankara" } as never, { anyLetters: true, lang: "tr" })).toBe("İzmir");
  });
  it("сравнение слов семьи без языка: «İsmail» = «ismail» = «ISMAIL»", () => {
    expect(sameAny("İsmail", "ismail")).toBe(true);
    expect(sameAny("ISMAIL", "ismail")).toBe(true);
    expect(sameAny("Ахмет", "АХМЕТ")).toBe(true);
  });
});

describe("Х2 · /start: подпись «вопросы будут текстом» — только у языка без голоса", () => {
  it("en, uk, ko, tr с голосом вопросов — подписи нет", () => {
    for (const l of ["en", "uk", "ko", "tr"]) {
      expect(textOnlyQuestions(l)).toBe(false);
      expect(startVoiceNote(l)).toBeNull();
    }
    // ru / kk — как раньше: образца нет — «голос скоро»
    expect(startVoiceNote("kk")).toBe("start.v3.voiceSoon");
    expect(startVoiceNote("ru")).toBe("start.v3.voiceSoon");
  });
});

describe("Х2 · маршрут сборки главы tr — Flash первым (как ko)", () => {
  it("миграция добавляет строку assemble:tr с Flash не-Lite первым и только добавляет", () => {
    const sql = readFileSync(path.join(ROOT, "supabase/migrations/20261219120000_ai_route_assemble_tr.sql"), "utf8");
    expect(sql).toContain("'assemble:tr'");
    expect(sql).toMatch(/on conflict \(step\) do nothing/);
    expect(sql).not.toMatch(/\b(?:drop|delete|update|alter)\b/i);
    const inserted = sql.match(/'assemble:tr', '(\[.*?\])'/)![1]!;
    const first = (JSON.parse(inserted) as { provider: string; model: string }[])[0]!;
    expect(first.provider).toBe("gemini");
    expect(first.model).not.toMatch(/lite/);
  });
});
