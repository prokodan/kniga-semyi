import { describe, expect, it } from "vitest";
import { parseKinPhrase, type KinPhraseCtx } from "./kin-phrase";
import { parseKin } from "./kinship";

/** «путь пол» — «BC f»; одно слово — роль прежнего разбора. */
const read = (text: string, ctx?: KinPhraseCtx) => {
  const k = parseKinPhrase(text, ctx);
  if (!k || k === "unclear") return k;
  return `${k.kin.steps ? k.kin.path : k.kin.role} ${k.kin.gender ?? "x"}${k.of ? ` ← ${k.of}` : ""}`;
};
const table = (rows: Record<string, string>) => Object.entries(rows);

describe("составное родство (#1688)", () => {
  it.each(
    table({
      "дочь брата": "BC f",
      "сын сестры": "BC m",
      "внук брата": "BCC m",
      "внучка сестры": "BCC f",
      "брат жены": "SB m",
      "сестра мужа": "SB f",
      "жена брата": "BS f",
      "муж сестры": "BS m",
      "брата жена": "BS f",
      "жены брат": "SB m",
      "у брата дочь": "BC f",
      "отец мужа": "SP m",
      "мать жены": "SP f",
      "мать матери": "PP f",
      "отец отца": "PP m",
      "мать отца матери": "PPP f",
      "брат отца": "PB m",
      "младшая сестра моей мамы": "PB f",
      "сын покойного старшего брата": "BC m",
      "внук брата жены": "SBCC m",
      "жена сына": "CS f",
      "муж дочери": "CS m",
      "сын дочери": "CC m",
      "сын дяди": "PBC m",
      "дядя мужа": "SPB m",
      "двоюродный брат мужа": "SPBC m",
      "двоюродный дед": "PPB m",
      "двоюродный племянник": "PBCC m",
      "троюродная сестра": "PPBCC f",
      "внучатый племянник": "BCC m",
      "внучатая племянница": "BCC f",
      "мамин брат": "PB m",
      "бабушкина сестра": "PPB f",
      "сестрина дочь": "BC f",
      "сын маминой сестры": "PBC m",
      "женин отец": "SP m",
      шурин: "SB m",
      деверь: "SB m",
      золовка: "SB f",
      свояченица: "SB f",
      свояк: "SBS m",
      сватья: "CSP f",
      "мать зятя": "CSP f",
      "брат со стороны мужа": "SB m",
      "бабушка по мужу": "SPP f",
      "племянник жены": "SBC m",
      "супруга брата": "BS f",
      "брат супруга": "SB m",
      "брат деда по маме": "PPB m",
      "дядя (брат мамы)": "PB m",
      "Дочь брата, врач": "BC f",
      // корё мар: слова не склоняются
      "брат омани": "PB m",
      "омани брат": "PB m",
      "сестра аппади": "PB f",
      "мать омани": "PP f",
      свёкр: "SP m",
      "родители мужа": "SP x",
      "мамины родители": "PP x",
      братья: "sibling m",
      "жена и мать детей": "spouse f",
      "муж и отец": "spouse m",
      "сестра хальмони": "PPB f",
    }),
  )("ru: «%s» → %s", (text, want) => expect(read(text)).toBe(want));

  it.each(
    table({
      "донька брата": "BC f",
      "онук сестри": "BCC m",
      "онука брата": "BCC f",
      "брат дружини": "SB m",
      "дружина брата": "BS f",
      "брата дружина": "BS f",
      "мати чоловіка": "SP f",
      "батько мами": "PP m",
      "двоюрідна сестра": "PBC f",
      "мамина сестра": "PB f",
      "син дядька": "PBC m",
      чоловік: "spouse m",
      "друга дружина": "spouse f",
      донька: "child f",
      онук: "CC m",
    }),
  )("uk: «%s» → %s", (text, want) => {
    expect(read(text)).toBe(want);
  });

  it.each(
    table({
      "әкемнің інісі": "PB m",
      "әкесінің ағасы": "PB m",
      "анамның сіңлісі": "PB f",
      "ағамның қызы": "BC f",
      "інімнің ұлы": "BC m",
      "қарындасымның баласы": "BC x",
      "ағамның немересі": "BCC x",
      "әкемнің ағасының қызы": "PBC f",
      "әйелімнің ағасы": "SB m",
      "күйеуімнің анасы": "SP f",
      "күйеуімнің қарындасы": "SB f",
      "ағамның әйелі": "BS f",
      "ұлымның әйелі": "CS f",
      "қызымның күйеуі": "CS m",
      "қызымның ұлы": "CC m",
      "анамның әкесі": "PP m",
      "апамның ағасы": "PB m",
      "әкемнің туған ағасы": "PB m",
      "балаларымның әкесі": "spouse m",
      "нағашы ағам": "PB m",
      "нағашы ата": "grandparent m",
      "қайын ата": "SP m",
      "қайын енем": "SP f",
      "қайын іні": "SB m",
      балдыз: "SB x",
      жеңгем: "BS f",
      жездем: "BS m",
      келін: "CS f",
      "күйеу бала": "CS m",
      "немере аға": "PBC m",
      шөбере: "CCC x",
      қызы: "child f",
      ағасы: "sibling m",
      немере: "grandchild x",
    }),
  )("kk: «%s» → %s", (text, want) => expect(read(text)).toBe(want));

  it.each(
    table({
      "my brother's daughter": "BC f",
      "daughter of my brother": "BC f",
      "brother's grandson": "BCC m",
      "wife's brother": "SB m",
      "brother of my wife": "SB m",
      "brother's wife": "BS f",
      "father's older brother": "PB m",
      "my father's brother's wife": "PBS f",
      "son of my father's brother": "PBC m",
      "mother-in-law": "SP f",
      "father in law": "SP m",
      "son-in-law": "CS m",
      "great-grandmother": "PPP f",
      "great grandmother": "PPP f",
      "great-uncle": "PPB m",
      "grandnephew": "BCC m",
      "maternal grandfather": "grandparent m",
      "grandmother on my father's side": "grandparent f",
      "uncle on my husband's side": "SPB m",
      "father of my children": "spouse m",
      husband: "spouse m",
      wife: "spouse f",
      sister: "sibling f",
      granddaughter: "CC f",
      nephew: "BC m",
      aunt: "PB f",
      cousin: "PBC x",
      "first cousin": "PBC x",
      "second cousin": "PPBCC x",
      "mother of the narrator": "parent f",
    }),
  )("en: «%s» → %s", (text, want) => {
    expect(read(text)).toBe(want);
  });

  it.each(
    table({
      "아버지의 형": "PB m",
      "오빠의 딸": "BC f",
      "오빠 딸": "BC f",
      "남편의 어머니": "SP f",
      "아내의 오빠": "SB m",
      "형의 손자": "BCC m",
      "작은아버지": "PB m",
      "작은 아버지": "PB m",
      "큰어머니": "PBS f",
      "외할머니": "PP f",
      시어머니: "SP f",
      장인: "SP m",
      며느리: "CS f",
      사위: "CS m",
      형수: "BS f",
      처남: "SB m",
      시누이: "SB f",
      조카: "BC x",
      사촌: "PBC x",
      고모: "PB f",
      이모부: "PBS m",
      증손자: "CCC m",
      남편: "spouse m",
      막내딸: "child f",
      "제 여동생": "sibling f",
      "아이들의 아빠": "spouse m",
      어머니는: "parent f",
    }),
  )("ko: «%s» → %s", (text, want) => expect(read(text)).toBe(want));

  it.each(
    table({
      "kardeşimin kızı": "BC f",
      "abimin oğlu": "BC m",
      "kız kardeşimin torunu": "BCC x",
      "annemin babası": "PP m",
      "annemin annesi": "PP f",
      "babamın kardeşi": "PB x",
      "babamın erkek kardeşi": "PB m",
      "eşimin annesi": "SP f",
      "eşimin erkek kardeşi": "SB m",
      "abimin karısı": "BS f",
      "oğlumun eşi": "CS x",
      "kızımın kocası": "CS m",
      "amcamın oğlu": "PBC m",
      "çocuklarımın babası": "spouse m",
      amcam: "PB m",
      teyzem: "PB f",
      kayınvalidem: "SP f",
      kayınbiraderim: "SB m",
      görümcem: "SB f",
      gelinim: "CS f",
      damadım: "CS m",
      yeğenim: "BC x",
      eşim: "spouse x",
      kocam: "spouse m",
      ablam: "sibling f",
      oğlum: "child m",
      torunum: "CC x",
      annem: "parent f",
      babaannem: "grandparent f",
    }),
  )("tr: «%s» → %s", (text, want) => expect(read(text)).toBe(want));

  it.each([
    // ru / uk
    "мать внуков", "сын мужа", "дочь жены", "отец моего сына", "брат брата", "мать брата", "брат зятя", "бабушка внуков",
    "крестный отец", "крестная", "названый брат", "сводная сестра", "отчим", "мачеха", "пасынок", "кум", "дальний родственник", "родственник мужа",
    "друг брата", "учительница дочери", "коллега мужа", "подруга мамы", "невеста брата", "друг из семьи мужа",
    "муж учительницы", "сын соседки", "жена директора", "брат друга", "отец троих детей", "брат и сестра отца", "мама и папа", "дочь брата сестры мужа и мамы",
    "жена Виктора", "дочь Анны Петровны", "брат со стороны сестры", "дочь от первого брака мужа", "хрещений батько", "друг чоловіка",
    // kk
    "жиен", "әкемнің досы", "апасы", "Серіктің әйелі", "ұлымның ұстазы", "бөлем", "інісі брата",
    // en
    "brother-in-law", "sister in law", "stepfather", "godmother", "half-brother", "my husband's colleague", "friend of my brother", "mother of three", "Viktor's wife", "daughter of Viktor", "ex-husband", "cousin once removed", "brother and sister of my father",
    "father-in-law's cousin's friend",
    // ko
    "남편의 친구", "새어머니", "대부", "친척", "어머니 아버지",
    // tr
    "yengem", "eniştem", "babamın arkadaşı", "üvey annem", "Ahmet'in karısı",
  ])("не угадываем: «%s»", (text) => expect(read(text)).toBe("unclear"));

  it.each(["соседка", "учительница", "друг", "теща́ри", "neighbour", "teacher", "선생님", "öğretmen", "ұстаз", "врач", "", "  "])("не родство: «%s»", (text) => expect(read(text)).toBeNull());

  it("первая понятная часть — главная: «жена, бабушка внуков»", () => {
    expect(read("жена, бабушка внуков")).toBe("spouse f");
    expect(read("мать детей")).toBe("spouse f");
    expect(read("отец моих детей")).toBe("spouse m");
    expect(read("муж, шахтёр")).toBe("spouse m");
    expect(read("друг мужа, брат жены")).toBe("SB m");
  });

  it("занятие и имя самого человека родству не мешают", () => {
    expect(read("мама учительница")).toBe("parent f");
    expect(read("отец, участник войны")).toBe("parent m");
    expect(read("брат 1950 года рождения")).toBe("sibling m");
    expect(read("мама рассказчицы")).toBe("parent f");
    expect(read("сестра рассказчика")).toBe("sibling f");
    expect(read("жена Виктория", { self: "Огай Виктория" })).toBe("spouse f");
    expect(read("брат Коля", { self: "Коля" })).toBe("sibling m");
    expect(read("знакомство с мужем")).toBe("spouse m");
    expect(read("сын от первой жены")).toBe("child m");
  });

  it("чей родственник — назван по имени", () => {
    const people = [{ id: "v", name: "Тян Виктор" }, { id: "a", name: "Анна Петровна" }, { id: "s", name: "Серік" }];
    expect(read("жена Виктора", { self: "Огай Нелли", people: () => people })).toBe("spouse f ← v");
    expect(read("сын Анны Петровны", { people: () => people })).toBe("child m ← a");
    expect(read("Серіктің әйелі", { people: () => people })).toBe("spouse f ← s");
    expect(read("Viktor's wife", { people: () => [{ id: "v", name: "Viktor" }] })).toBe("spouse f ← v");
    expect(read("wife of Viktor", { people: () => [{ id: "v", name: "Viktor" }] })).toBe("spouse f ← v");
    expect(read("жена Виктора", { people: () => [...people, { id: "v2", name: "Виктор Ли" }] })).toBe("unclear");
    expect(read("брат Анны", { narrator: "Анна Ким" })).toBe("sibling m");
    const kin = parseKinPhrase("жена брата Коли");
    expect(kin && kin !== "unclear" ? kin.kin.steps?.[0] : null).toEqual({ k: "B", g: "m", name: "Коли" });
  });

  it("имя человека — не родство, если прежний разбор его роднёй не считал", () => {
    for (const name of ["Серік Жақып ұлы", "Hala Demir", "Ким Свояк", "Пак Ён Сук", "Anne Lee"]) expect(read(name, { value: true })).toBeNull();
    expect(read("Бабушка Аня", { value: true, self: "Бабушка Аня" })).toBe("grandparent f");
    expect(read("Мама Оля", { value: true })).toBe("parent f");
    expect(read("Дочь брата", { value: true })).toBe("BC f");
  });

  it("одно слово — как прежний разбор", () => {
    for (const w of [
      "мать", "отец", "мама", "папа", "бабушка", "дед по маме", "бабушка по отцу", "дедушка по материнской линии", "муж", "жена", "сын", "дочь", "внук", "внучка", "брат", "сестра", "прадед",
      "дядя", "тётя", "племянник", "двоюродный брат", "двоюродная сестра", "свекровь", "тесть", "зять", "невестка", "омани", "аппади", "хальмони", "харабоджи", "апа", "әкем", "нағашы ата", "нағашы апа",
      "немере", "ұлым", "дети", "ребёнок", "тато", "бабуся", "mother", "grandpa", "엄마", "할머니가", "annem", "babaanne", "мой старший брат", "Мама (апа)", "матери", "мужа",
    ]) {
      const k = parseKinPhrase(w);
      const old = parseKin(w)!;
      expect(k && k !== "unclear" ? { role: k.kin.role, gender: k.kin.gender, gen: k.kin.gen, side: k.kin.side } : k, w).toEqual({ role: old.role, gender: old.gender, gen: old.gen, side: old.side });
    }
  });
});
