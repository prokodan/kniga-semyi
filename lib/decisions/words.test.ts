// Чат C (флаг asr_review): «Проверьте слово» — замена слова в тексте рассказа, отбор карточек, обучение словаря.
import { describe, expect, it } from "vitest";
import { learnedFromEdit } from "@/components/draft/learn";
import { learnWords } from "./learn";
import { cleanWord, parseUnsure, replaceWord, wordChecks, wordKey, wordKind, wordsCountText, type WordStory } from "./words";

const TEXT = "После войны отца послали в Софрос под Уштобе. Там он и встретил маму. В Софросе тогда сажали рис.";

describe("замена слова в тексте рассказа", () => {
  it("меняет слово в похожем предложении, другие места не трогает", () => {
    const r = replaceWord(TEXT, "Софрос", "совхоз", "после войны отца послали в софрос под уштобе");
    expect(r.count).toBe(1);
    expect(r.text).toBe("После войны отца послали в совхоз под Уштобе. Там он и встретил маму. В Софросе тогда сажали рис.");
  });

  it("слово целиком: не внутри другого слова, без учёта регистра и ё / е", () => {
    expect(replaceWord("Кимчи ели у Кима. Ким пришёл.", "ким", "Кем", "Ким пришел").text).toBe("Кимчи ели у Кима. Кем пришёл.");
    expect(replaceWord("Поехали в Семёновку.", "Семеновку", "Семиновку", "").text).toBe("Поехали в Семиновку.");
  });

  it("в начале предложения — с заглавной", () => {
    expect(replaceWord("Аппади был бригадиром. Омани держала дом.", "омани", "омони", "омани держала дом").text).toBe("Аппади был бригадиром. Омони держала дом.");
  });

  it("предложения расшифровки в тексте нет (после редактуры) — первое вхождение", () => {
    const r = replaceWord("Жили в Талды-Кургане. Потом в Талды-Кургане и остались.", "Талды-Кургане", "Талдыкоргане", "совсем другое предложение");
    expect(r.count).toBe(1);
    expect(r.text).toBe("Жили в Талдыкоргане. Потом в Талды-Кургане и остались.");
  });

  it("фраза из двух слов; слова нет — ничего не меняем", () => {
    expect(replaceWord("Пришла  Анна Петровна.", "Анна Петровна", "Анна Павловна", "").text).toBe("Пришла  Анна Павловна.");
    expect(replaceWord(TEXT, "Ташкент", "Шымкент", "")).toEqual({ text: TEXT, count: 0 });
  });

  it("свой вариант: пусто, мусор и слишком длинное — не годится", () => {
    expect(cleanWord("  «Уштобе» ")).toBe("Уштобе");
    expect(cleanWord("")).toBeNull();
    expect(cleanWord("123")).toBeNull();
    expect(cleanWord("<script>")).toBeNull();
    expect(cleanWord("а".repeat(61))).toBeNull();
  });
});

const u = (heard: string, suggestion: string, reason = "", sentence = "") => ({ heard, suggestion, reason, sentence });
const story = (id: string, unsure: unknown, o: Partial<WordStory> = {}): WordStory => ({ id, title: "Корни", text_ru: TEXT, asr_unsure: unsure, ...o });

describe("карточки «Проверьте слово»", () => {
  it("пусто / null / мусор — карточек нет", () => {
    expect(wordChecks([story("s1", null), story("s2", []), story("s3", "x"), story("s4", [{ heard: "" }, 5])], [])).toEqual([]);
    expect(parseUnsure([{ heard: "Софрос", suggestion: "софрос", reason: 1 }])).toEqual([u("Софрос", "", "", "")]);
  });

  it("не больше 5 на рассказ, имена и места — первыми; решённые уходят, новых не появляется", () => {
    const list = [
      u("рис", "рис?", "слово неразборчиво"),
      u("бригада", "бригадой", "окончание"),
      u("Софрос", "совхоз", "название места", TEXT),
      u("омани", "омони", "слово семьи"),
      u("Чер Су", "Чер Сун", "имя"),
      u("тогда", "тогды", ""),
      u("сажали", "сожали", ""),
    ];
    const all = wordChecks([story("s1", list)], []);
    expect(all.map((w) => w.heard)).toEqual(["Софрос", "Чер Су", "рис", "бригада", "омани"]);
    expect(all.map((w) => w.kind)).toEqual(["place", "person", "word", "word", "word"]);
    const sofros = all[0]!;
    expect(sofros.sentence).toBe("После войны отца послали в Софрос под Уштобе.");
    expect(sofros.sentence.slice(sofros.mark!.start, sofros.mark!.end)).toBe("Софрос");
    const left = wordChecks([story("s1", list)], [{ kind: "asr", key: sofros.key }, { kind: "conflict", key: all[1]!.key }]);
    expect(left.map((w) => w.heard)).toEqual(["Чер Су", "рис", "бригада", "омани"]);
  });

  it("уточнения и рассказы без текста — без карточек; одинаковое слово — одна карточка", () => {
    expect(wordChecks([story("s1", [u("Софрос", "совхоз")], { parent_story_id: "p" }), story("s2", [u("Софрос", "совхоз")], { text_ru: null })], [])).toEqual([]);
    expect(wordChecks([story("s1", [u("Софрос", "совхоз"), u("софрос", "совхоз")])], [])).toHaveLength(1);
  });

  it("подпись вопроса — от рассказа, слова и предложения", () => {
    expect(wordKey("s1", u("Софрос", "", "", "А"))).toBe(wordKey("s1", u("софрос", "x", "", " а ")));
    expect(wordKey("s1", u("Софрос", "", "", "А"))).not.toBe(wordKey("s2", u("Софрос", "", "", "А")));
  });

  it("вид слова и подписи", () => {
    expect(wordKind(u("Ли", "Ли", "фамилия"))).toBe("person");
    expect(wordKind(u("Уштобе", "", "село"))).toBe("place");
    expect(wordKind(u("Касым", "", ""))).toBe("person");
    expect(wordKind(u("кукси", "", ""))).toBe("word");
    expect([1, 2, 5, 11, 21].map(wordsCountText)).toEqual(["1 слово", "2 слова", "5 слов", "11 слов", "21 слово"]);
  });
});

describe("словарь учится", () => {
  const memory = () => {
    const rows: { kind: string; name_ru: string; same_as?: string | null }[] = [
      { kind: "place", name_ru: "Уштобе" },
      { kind: "person", name_ru: "Ерлан" },
      { kind: "place", name_ru: "Талды-Курган", same_as: "x" },
    ];
    return {
      rows,
      deps: {
        all: async () => rows,
        add: async (_f: string, i: { kind: "person" | "place" | "word"; name_ru: string }) => {
          if (rows.some((r) => r.name_ru.toLowerCase() === i.name_ru.toLowerCase())) throw new Error("conflict");
          rows.push(i);
        },
      },
    };
  };

  it("выбор в «Проверьте слово» → в словарь; повтор и прежнее написание — без дубликатов", async () => {
    const m = memory();
    expect(await learnWords(m.deps, "f", [{ kind: "word", name_ru: "совхоз" }])).toEqual(["совхоз"]);
    expect(await learnWords(m.deps, "f", [{ kind: "word", name_ru: "Совхоз" }, { kind: "place", name_ru: "уштобе" }, { kind: "place", name_ru: "Талды-Курган" }])).toEqual([]);
    expect(m.rows.map((r) => r.name_ru)).toEqual(["Уштобе", "Ерлан", "Талды-Курган", "совхоз"]);
  });

  it("правка руками: заменили имя / место словаря или вписали новое имя — в словарь", () => {
    const entities = [
      { kind: "place" as const, name_ru: "Уштобе" },
      { kind: "person" as const, name_ru: "Ерлан" },
    ];
    const before = { title: "Корни", quote: "", text_ru: "Ерлану было пять. Мы жили в Уштобе. Сосед Вася помогал." };
    // «Ерлану» → «Ерлану» (без правки); «Уштобе» → «Уш-Тобе» — новое написание места; «Вася» → «Василий Ким» — новое имя
    const after = { title: "Корни", quote: "", text_ru: "Ерлану было пять. Мы жили в Уш-Тобе. Сосед Василий Ким помогал." };
    expect(learnedFromEdit(before, after, entities)).toEqual([
      { kind: "place", name_ru: "Уш-Тобе" },
      { kind: "person", name_ru: "Василий Ким" },
    ]);
  });

  it("правка руками: обычные слова, начало предложения, уже известное — не в словарь", () => {
    const entities = [{ kind: "place" as const, name_ru: "Уштобе" }];
    const before = { title: "Корни", quote: "", text_ru: "Жили мы бедно. Дом стоял у реки. Потом в уштобе." };
    const after = { title: "Корни", quote: "", text_ru: "Жили мы скромно. Хата стояла у реки. Потом в Уштобе." };
    expect(learnedFromEdit(before, after, entities)).toEqual([]);
    expect(learnedFromEdit(before, before, entities)).toEqual([]);
  });

  it("правка руками: новое имя после «в / из» — место", () => {
    const before = { title: "Корни", quote: "", text_ru: "Приехали из Ташкента весной." };
    const after = { title: "Корни", quote: "", text_ru: "Приехали из Чирчика весной." };
    expect(learnedFromEdit(before, after, [])).toEqual([{ kind: "place", name_ru: "Чирчика" }]);
  });
});

describe("словарь учится: правка внутри известного имени", () => {
  it("«Зейнеп кызы» → «Зейнеп Касымкызы» (имя уже переименовано #412) — «Касымкызы» отдельно не добавляем", () => {
    const before = { title: "Детство", quote: "", text_ru: "Зейнеп кызы литература вела." };
    const after = { title: "Детство", quote: "", text_ru: "Зейнеп Касымкызы литература вела." };
    expect(learnedFromEdit(before, after, [{ kind: "person", name_ru: "Зейнеп Касымкызы" }])).toEqual([]);
  });
});

// Л5b (#1375, флаг book_any_lang): рассказ на языке рассказа — карточки и замена по строке-оригиналу, по правилам языка.
describe("«Проверьте слово» у рассказа на языке рассказа", () => {
  const kk: WordStory = {
    id: "s-kk",
    title: null,
    text_ru: null,
    parent_story_id: null,
    asr_unsure: [{ heard: "Асан", suggestion: "Хасан", reason: "имя", sentence: "Асанға хат жаздым" }],
    texts: [{ story_id: "s-kk", lang: "kk", title: "Бала кез", text: "Біз ауылда тұрдық. Асанға хат жаздым. Асанов басқа.", quote: null, is_original: true }],
  };

  it("карточка — из оригинала, слово с аффиксом отмечено", () => {
    const [c] = wordChecks([kk], []);
    expect(c?.sentence).toBe("Асанға хат жаздым.");
    expect(c?.mark).toEqual({ start: 0, end: 6 });
    expect(c?.storyTitle).toBe("Бала кез");
  });

  it("без строк story_texts рассказ без русского текста — карточек нет, как раньше", () => {
    expect(wordChecks([{ ...kk, texts: [] }], [])).toEqual([]);
  });

  it("замена по правилам языка: аффикс пересчитан, похожее слово цело", () => {
    const r = replaceWord("Біз ауылда тұрдық. Асанға хат жаздым. Асанов басқа.", "Асан", "Әлібек", "Асанға хат жаздым", "kk");
    expect(r).toEqual({ text: "Біз ауылда тұрдық. Әлібекке хат жаздым. Асанов басқа.", count: 1 });
    expect(replaceWord("영숙이 왔다. 영숙은 웃었다.", "영숙", "영수", "영숙이 왔다", "ko").text).toBe("영수가 왔다. 영숙은 웃었다.");
    expect(replaceWord("Harold's dog. Harold left.", "Harold", "Harald", "dog", "en").text).toBe("Harald's dog. Harold left.");
  });

  it("русский рассказ со строкой ru — по-прежнему по-русски", () => {
    const ru: WordStory = { id: "s-ru", title: "Т", text_ru: TEXT, parent_story_id: null, asr_unsure: [{ heard: "Софрос", suggestion: "совхоз", reason: "", sentence: "отца послали в софрос" }], texts: [{ story_id: "s-ru", lang: "ru", title: "Т", text: TEXT, quote: null }] };
    expect(wordChecks([ru], [])[0]?.sentence).toBe("После войны отца послали в Софрос под Уштобе.");
  });
});
