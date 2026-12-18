// ТР3: язык оригинала tr — латиница с ç ğ ı İ ö ş ü; не путать с английским (турецкие имена в английском рассказе) и с
// казахской латиницей. Тексты — выдуманные.
import { describe, expect, it } from "vitest";
import { ALL_BOOK_LANGS } from "@/lib/pipeline/langs";
import { detectOrigin, englishShare, langShare, ORIGIN_SHARE, turkishShare } from "./origin";

const TR = "Ben bin dokuz yüz kırk birinde Kızılorda'da doğdum. Babam madende çalıştı, annem evde bizi büyüttü. Ağabeyim Ahmet okula giderdi, ben de onunla giderdim.";
const EN = "My father Ahmet Yılmaz was born in İstanbul, and we lived in Kızılorda when I was a child. Mother worked at the school.";
const KK_LAT = "Men 1931 jyly Jualy audanyndağy auylda düniege keldım. Äkem kolhozda malşy boldy, apam tekemet pen syrmaq toqityn. Nağaşy atam aqyn edı.";

describe("ТР3: турецкий оригинал", () => {
  it("турецкий рассказ узнаём; английский с турецкими именами — английский; казахская латиница — не турецкий", () => {
    expect(turkishShare(TR)).toBeGreaterThan(ORIGIN_SHARE);
    expect(turkishShare(EN)).toBe(0);
    expect(englishShare(EN)).toBeGreaterThan(ORIGIN_SHARE);
    expect(turkishShare(KK_LAT)).toBe(0);
    expect(langShare(TR, "tr")).toBe(turkishShare(TR));
  });

  it("detectOrigin: tr, en, ru — по большинству среди всех языков книги", () => {
    expect(detectOrigin([{ answers: [TR] }], { known: ALL_BOOK_LANGS })).toBe("tr");
    expect(detectOrigin([{ answers: [EN] }], { known: ALL_BOOK_LANGS })).toBe("en");
    expect(detectOrigin([{ answers: [KK_LAT] }], { known: ALL_BOOK_LANGS })).not.toBe("tr");
    expect(detectOrigin([{ answers: [TR] }], { spokenLangs: ["tr"], known: ALL_BOOK_LANGS })).toBe("tr");
  });

  it("короткий ответ: язык рассказа tr — по турецким буквам или частым словам; регистр İ / I — по правилам tr", () => {
    expect(detectOrigin([{ answers: ["Evet, babam orada çalıştı."] }], { spokenLangs: ["tr"], known: ALL_BOOK_LANGS })).toBe("tr");
    expect(detectOrigin([{ answers: ["Evet, annem ve babam."] }], { spokenLangs: ["tr"], known: ALL_BOOK_LANGS })).toBe("tr");
    expect(turkishShare("İSTANBUL'DA DOĞDUM, ISPARTA'DA BÜYÜDÜM.")).toBeGreaterThan(ORIGIN_SHARE);
    expect(detectOrigin([{ answers: ["Yes, my dear."] }], { spokenLangs: ["tr"], known: ALL_BOOK_LANGS })).toBe("ru");
  });
});
