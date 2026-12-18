// ТР2 (#1540): правила интервью на турецком — без ИИ. Образцы вымышленные.
import { describe, expect, it } from "vitest";
import { trCase, fillTr } from "@/lib/i18n/tr-suffix";
import { noChildrenOther } from "./lang-children";
import { textLang, wordsFor } from "./lang-words";
import { parseYearOther } from "./lang-years";
import { kinNames, personNamed } from "./multi";
import { phrase, templatePatterns } from "./phrases";
import { answerWords, asksNextQuestion, detectSignal, griefPause, saysDeath, saysNoOther, saysYesOther, wordCount } from "./policy";

describe("tr · регистр с локалью tr (İ i / I ı)", () => {
  it("İstanbul / ISPARTA / ılık", () => {
    expect("İstanbul".toLocaleLowerCase("tr")).toBe("istanbul");
    expect("ISPARTA".toLocaleLowerCase("tr")).toBe("ısparta");
    expect("ılık".toLocaleUpperCase("tr")).toBe("ILIK");
    // отказ с заглавной «İ» узнаётся, как и строчной
    expect(detectSignal("İstemiyorum, bunu anlatmak istemiyorum.")).toBe("refuses");
    expect(detectSignal("BUNU ANLATMAK İSTEMİYORUM.")).toBe("refuses");
  });
  it("слово с «İ» — одно слово в счёте (не «i» + точка отдельно)", () => {
    expect(wordCount("İzmir'de doğdum.")).toBe(2);
  });
});

describe("tr · определение языка", () => {
  it("латиница с ç ğ ı ö ş ü — tr, не en и не kk-латиница", () => {
    expect(textLang("Annem okulda öğretmendi, babam kolhozda çalışırdı.")).toBe("tr");
    expect(textLang("My mother was a teacher and my father worked on the farm.")).toBe("en");
    expect(textLang("Men Almatyda tudym, anam mektepte istedi.")).not.toBe("tr");
  });
  it("коэффициент слов tr: 23 турецких слова ≈ 29 русских", () => {
    expect(wordsFor(23, "tr")).toBe(29);
    expect(answerWords("Babamın adı San İr'di, kolhozda ekip başıydı.")).toBe(Math.round(7 * 1.25));
  });
});

describe("tr · отказ, «следующий вопрос», эмоции, смерть", () => {
  it("отказ коротким ответом", () => {
    for (const t of ["Bunu anlatmak istemiyorum.", "Bunu anlatmayacağım.", "Sonraki soru.", "Geçelim.", "Bu konuya girmeyelim."])
      expect(detectSignal(t), t).toBe("refuses");
  });
  it("«sonraki soru» внутри длинного рассказа — не отказ", () => {
    const long =
      "Okulda öğretmenimiz bize her sabah bir şiir okurdu, sonraki soruyu da hep o sorardı, biz de sırayla cevap verirdik, köyde başka okul yoktu, kışın soba yakardık, yazın tarlada çalışırdık.";
    expect(detectSignal(long)).not.toBe("refuses");
  });
  it("просьба о следующем вопросе", () => {
    expect(asksNextQuestion("Sonraki soru, lütfen.")).toBe(true);
    expect(asksNextQuestion("Tamam. Bir sonraki soru.")).toBe(true);
  });
  it("эмоции и смерть близкого", () => {
    expect(detectSignal("Bunu hatırlayınca ağlıyorum.")).toBe("emotional");
    expect(detectSignal("Hatırlamak çok zor.")).toBe("emotional");
    expect(griefPause("Biraz durayım.")).toBe(true);
    expect(saysDeath("Annem kırk üçte vefat etti.")).toBe(true);
    expect(saysDeath("Annem öğretmendi.")).toBe(false);
  });
  it("evet / hayır", () => {
    expect(saysYesOther("Evet.")).toBe(true);
    expect(saysYesOther("Evet, doğru.")).toBe(true);
    expect(saysNoOther("Hayır.")).toBe(true);
    expect(saysNoOther("Hayır, Bastobe.")).toBe(true);
    expect(saysYesOther("Hayır.")).toBe(false);
  });
});

describe("tr · годы словами и «нет детей»", () => {
  it("годы словами", () => {
    expect(parseYearOther("Kırk birinde doğdum.")).toBe(1941);
    expect(parseYearOther("Altmış beş yılında evlendik.")).toBe(1965);
    expect(parseYearOther("Bin dokuz yüz elli üç yılında taşındık.")).toBe(1953);
    expect(parseYearOther("Elli kişi vardı.")).toBeNull();
    expect(parseYearOther("Kırk yıl çalıştım.")).toBeNull();
  });
  it("«çocuğumuz olmadı»", () => {
    expect(noChildrenOther("Bizim çocuğumuz olmadı.", true)).toBe(true);
    expect(noChildrenOther("Üç çocuğumuz var.", true)).toBe(false);
  });
});

describe("tr · имена родных уже названы, место с суффиксом — не имя", () => {
  it("«Annemin adı Ayşe'ydi, babam Mehmet.» → мать Ayşe, отец Mehmet", () => {
    expect(kinNames("Annemin adı Ayşe'ydi, babam Mehmet.")).toMatchObject({ R3: ["Ayşe"], R4: ["Mehmet"] });
  });
  it("«Uştobe'de doğdum.» — место, не человек", () => {
    expect(personNamed("Uştobe'de doğdum.")).toBe(false);
  });
});

describe("tr · суффиксы после имени в шаблонах", () => {
  it("гармония и озвончение", () => {
    expect(trCase("Ahmet", "gen")).toBe("Ahmet'in");
    expect(trCase("Ayşe", "dat")).toBe("Ayşe'ye");
    expect(trCase("Mehmet", "dat")).toBe("Mehmet'e");
    expect(trCase("Kızılorda", "loc")).toBe("Kızılorda'da");
    expect(fillTr("{home}'da mı?", { home: "Taşkent" })).toBe("Taşkent'te mi?");
  });
  it("фразы движка tr с подстановкой узнаются регулярками шаблонов", () => {
    const re = templatePatterns("tr");
    expect(re.length).toBeGreaterThan(0);
    const text = phrase("name:R3:home", "tr", { home: "Kızılorda" });
    expect(re.some((r) => r.test(text.normalize("NFC").replace(/\s+/g, " ").trim()))).toBe(true);
  });
});
