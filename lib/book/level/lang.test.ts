// Л2b-2 (#1305, флаг book_any_lang): особые разделы на языке рассказа — связка между главами и «Наказ внукам».
// Без языка — как раньше (русские правила). Тексты вымышлены.
import { describe, expect, it } from "vitest";
import { BEHEST_TITLES, legacyBehest } from "./behest";
import { checkLink, linkInput, type LinkContext } from "./link";

const ctx = (sources: string, chapterText: string, lang: LinkContext["lang"], titles = ["Roots", "Childhood"]): LinkContext => ({ sources, chapterText, titles, gender: "f", lang });

describe("Л2b-2: связка между главами на языке рассказа", () => {
  it("linkInput: язык попадает во вход шага; без языка вход прежний", () => {
    const base = { src: { block: "childhood" as const, storytellerName: "Рассказчик", gender: "f" as const }, chapterText: "We lived in Leeds.", previousBlock: "roots" as const, previousText: "I was born in 1941." };
    expect("lang" in linkInput(base)).toBe(false);
    expect(linkInput({ ...base, lang: "en" })).toMatchObject({ lang: "en", link: { previousEnd: "I was born in 1941." } });
  });

  const EN = "I was born in Leeds in 1941. Mum kept the house. We lived on Cardigan Road until the war ended. My school was at the end of our street.";

  it("en: связка из слов рассказчика от первого лица проходит (латиница — не ошибка)", () => {
    const r = checkLink("So we lived on Cardigan Road, and then my school began.", ctx(EN, "My school was at the end of our street.", "en"));
    expect(r.reasons).toEqual([]);
    expect(r.ok).toBe(true);
  });

  it("en: новый год, новое место, голос ведущего, голос составителя, не от первого лица", () => {
    const run = (link: string) => checkLink(link, ctx(EN, "My school was at the end of our street.", "en")).reasons.join("\n");
    expect(run("In 1950 we still lived on Cardigan Road.")).toMatch(/год или число, которых рассказчик не называл: 1950/);
    expect(run("After Leeds we moved to Bradford with my Mum.")).toMatch(/имя или место, которых нет в историях: Bradford/);
    expect(run("Now about my school.")).toMatch(/голосом ведущего/);
    expect(run("In this chapter I remember my school.")).toMatch(/о книге или главе/);
    expect(run("The house stood on Cardigan Road until the war ended.")).toMatch(/не от первого лица/);
  });

  it("uk и kk: первое лицо и служебные слова — своего языка", () => {
    const UK = "Народилася я на Полтавщині у 1938 році. Хата наша стояла край села. До школи я пішла у сорок п'ятому.";
    expect(checkLink("Так ми й жили край села, а потім почалася моя школа.", ctx(UK, "До школи я пішла у сорок п'ятому.", "uk", ["Коріння", "Дитинство"])).reasons).toEqual([]);
    expect(checkLink("Тепер про школу на Полтавщині розповім я.", ctx(UK, "До школи я пішла у сорок п'ятому.", "uk")).reasons.join("\n")).toMatch(/голосом ведущего/);
    const KK = "Мен 1931 жылы Жуалы ауданында тудым. Үйіміз саман үй еді. Мектепке отыз тоғызыншы жылы бардым.";
    expect(checkLink("Сол саман үйден мен мектепке бардым.", ctx(KK, "Мектепке отыз тоғызыншы жылы бардым.", "kk")).reasons).toEqual([]);
  });

  it("ko: хангыль, первое лицо «나 / 우리», латиница и кириллица не из историй — ошибка", () => {
    const KO = "저는 1941년에 연해주에서 태어났어요. 우리 집은 마을 끝에 있었어요. 학교는 강 건너에 있었어요.";
    expect(checkLink("우리는 마을 끝에 있는 집에서 살았고, 그 뒤에 나는 학교에 갔다.", ctx(KO, "학교는 강 건너에 있었어요.", "ko")).reasons).toEqual([]);
    expect(checkLink("우리는 마을 끝에 살았고 나는 school 에 갔다.", ctx(KO, "학교는 강 건너에 있었어요.", "ko")).reasons.join("\n")).toMatch(/латинские буквы — пиши хангылем/);
    expect(checkLink("집은 마을 끝에 있었다.", ctx(KO, "학교는 강 건너에 있었어요.", "ko")).reasons.join("\n")).toMatch(/не от первого лица/);
  });

  it("без языка — русские правила: английская связка по-прежнему «латинские буквы»", () => {
    expect(checkLink("So we lived on Cardigan Road, and then my school began.", ctx(EN, "My school was at the end of our street.", undefined)).reasons.join("\n")).toMatch(/латинские буквы — пиши кириллицей/);
  });
});

describe("Л2b-2: «Наказ внукам» на языке рассказа", () => {
  const s = (id: string, text: string) => ({ id, text, quote: null });

  it("обращение узнаётся по правилам языка: en, uk, ko, kk", () => {
    expect(legacyBehest([s("1", "We never had much. Look after each other, my dears. The garden is still there.")], 5, "en").map((p) => p.text)).toEqual(["Look after each other, my dears."]);
    expect(legacyBehest([s("2", "Жили ми бідно. Бережіть одне одного, діточки мої. Хата ще стоїть.")], 5, "uk").map((p) => p.text)).toEqual(["Бережіть одне одного, діточки мої."]);
    expect(legacyBehest([s("3", "우리는 가난하게 살았다. 얘들아, 서로 아끼며 살아라. 그 집은 아직 있다.")], 5, "ko").map((p) => p.text)).toEqual(["얘들아, 서로 아끼며 살아라."]);
    expect(legacyBehest([s("4", "Біз кедей тұрдық. Балаларым, тіліңді ұмытпаңдар. Үй әлі тұр.")], 5, "kk").map((p) => p.text)).toEqual(["Балаларым, тіліңді ұмытпаңдар."]);
  });

  it("без языка — как раньше: английская фраза обращением не считается, русская и казахская — считаются", () => {
    expect(legacyBehest([s("1", "Look after each other, my dears.")])).toEqual([]);
    expect(legacyBehest([s("2", "Берегите друг друга, дети мои.")]).map((p) => p.text)).toEqual(["Берегите друг друга, дети мои."]);
    expect(legacyBehest([s("4", "Балаларым, тіліңді ұмытпаңдар.")]).map((p) => p.text)).toEqual(["Балаларым, тіліңді ұмытпаңдар."]);
  });

  it("заголовок вставки есть на каждом языке", () => {
    expect(Object.keys(BEHEST_TITLES).sort()).toEqual(["en", "kk", "ko", "ru", "tr", "uk"]);
    expect(BEHEST_TITLES.ru).toBe("Наказ внукам");
  });
});
