import { describe, expect, it } from "vitest";
import type { BookChapter, LifeBlock, StoryFact } from "@/lib/types";
import { readyChapters } from "../chapters";
import { isVerbatim, legacyBehest } from "./behest";
import { conflictText, factConflicts } from "./conflicts";
import { bookLevel, chaptersSignature, chaptersUpdated } from "./index";
import { checkLink, linkDisagreement, linkHash, linkInput, linkText, NO_LINK, nextChapter, previousChapter } from "./link";
import { makeLink } from "./link-run";
import { activeReview, canShowAnyway, canShowAsStories, isShownChapter, planReview } from "./review";
import { familyWords, findWord, readerMeaning } from "./words";

const ORDER: LifeBlock[] = ["roots", "childhood", "youth", "work", "love", "hardship", "traditions", "legacy"];
const ST = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";

function row(patch: Partial<BookChapter>): BookChapter {
  return {
    id: `id-${patch.block ?? "roots"}-${patch.lang ?? "ru"}`,
    family_id: "fam",
    storyteller_id: ST,
    block: "roots",
    lang: "ru",
    title: "Тополь",
    text: "Родилась я в Үштөбе, весной.\n\nЖили мы в саман үй.",
    story_order: ["s1"],
    captions: [],
    epigraph: null,
    source_hash: "h-roots",
    scores: {},
    checks: [],
    gaps: [],
    status: "ready",
    error: null,
    attempts: 1,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
    ...patch,
  };
}

describe("проверка главы человеком (review)", () => {
  const coherence = { check: "coherence", severity: "fail", detail: "связность 2.40 ниже порога 2.8" };
  const voice = { check: "voice", severity: "fail", detail: "голос 50 %" };
  const facts = { check: "facts", severity: "fail", detail: "потеряно при сборке: 1943" };

  it("по умолчанию ничего не меняется: готовая — главой, отклонённая — рассказами", () => {
    expect(isShownChapter(row({}))).toBe(true);
    expect(isShownChapter(row({ status: "rejected", checks: [coherence] }))).toBe(false);
    expect(isShownChapter(row({ status: "assembling" }))).toBe(false);
  });

  it("«Всё равно показать главой» — только при отказе по связности или голосу", () => {
    expect(canShowAnyway(row({ status: "rejected", checks: [coherence] }))).toBe(true);
    expect(canShowAnyway(row({ status: "rejected", checks: [voice, coherence, { check: "fixed", severity: "fixed", detail: "…" }] }))).toBe(true);
    // факты, годы, «потеряно при сборке», слова семьи, перечень имён, длина, структура — кнопки нет
    for (const check of ["facts", "words", "names", "length", "structure", "clean"])
      expect(canShowAnyway(row({ status: "rejected", checks: [coherence, { check, severity: "fail", detail: "…" }] }))).toBe(false);
    expect(canShowAnyway(row({ status: "rejected", checks: [facts] }))).toBe(false);
    expect(canShowAnyway(row({ status: "rejected", checks: [] }))).toBe(false); // отказ без причины
    expect(canShowAnyway(row({ status: "rejected", checks: [coherence], text: null }))).toBe(false);
    expect(canShowAnyway(row({ status: "ready" }))).toBe(false);
    expect(canShowAnyway(row({ status: "rejected", checks: [coherence], lang: "kk" }))).toBe(false);
  });

  it("решение хранит кто / когда / что и действует только для этой сборки", () => {
    const now = new Date("2026-12-02T08:00:00Z");
    const ready = row({});
    const stories = planReview(ready, "stories", "  Данил  ", now);
    expect(stories).toMatchObject({ ok: true, review: { show: "stories", by: "Данил", at: now.toISOString(), hash: "h-roots", was: "ready" } });
    expect(isShownChapter({ ...ready, review: stories.review })).toBe(false);
    // глава пересобрана — решение больше не действует
    expect(isShownChapter({ ...ready, source_hash: "h-new", review: stories.review })).toBe(true);
    expect(activeReview({ source_hash: "h-new", review: stories.review })).toBeNull();

    const rejected = row({ status: "rejected", checks: [voice] });
    const chapter = planReview(rejected, "chapter", "Влад", now);
    expect(chapter.ok).toBe(true);
    expect(isShownChapter({ ...rejected, review: chapter.review })).toBe(true);
    // отказ по фактам — действие не проходит, даже если форму подделали
    const bad = row({ status: "rejected", checks: [voice, facts] });
    expect(planReview(bad, "chapter", "Влад", now)).toMatchObject({ ok: false, review: null });
    expect(isShownChapter({ ...bad, review: { show: "chapter", by: "x", at: now.toISOString(), hash: "h-roots" } })).toBe(false);
    // без имени не сохраняем; «вернуть как было» имени не требует
    expect(planReview(ready, "stories", " ", now).ok).toBe(false);
    expect(planReview(ready, "reset", "", now)).toMatchObject({ ok: true, review: null });
    expect(canShowAsStories(rejected)).toBe(false);
    expect(planReview(rejected, "stories", "Данил", now).ok).toBe(false);
  });

  it("показ: готовая глава, возвращённая к рассказам, из readyChapters уходит; выпущенная — появляется", () => {
    const ready = row({});
    expect(readyChapters([ready], ST).has("roots")).toBe(true);
    expect(readyChapters([{ ...ready, review: { show: "stories", by: "Данил", at: "2026-12-02T08:00:00Z", hash: "h-roots" } }], ST).has("roots")).toBe(false);
    const rejected = row({ status: "rejected", checks: [coherence] });
    expect(readyChapters([rejected], ST).has("roots")).toBe(false);
    expect(readyChapters([{ ...rejected, review: { show: "chapter", by: "Данил", at: "2026-12-02T08:00:00Z", hash: "h-roots" } }], ST).has("roots")).toBe(true);
  });
});

describe("связка между главами (§3.7)", () => {
  const sources = [
    "Родилась я в Үштөбе, весной, в сорок девятом году. Жили мы в саман үй, на краю города. Әже Бибігүл с нами жила.",
    "В школу я пошла в пятьдесят шестом. Школа была казахская, имени Абая. Учительница Анна Петровна меня любила.",
  ].join("\n\n");
  const ctx = { sources, chapterText: "В школу я пошла в пятьдесят шестом. Школа была казахская.", titles: ["Детство", "Корни"], gender: "f" as const };

  it("проходит: от первого лица, только слова рассказчика и служебные", () => {
    const ok = checkLink("Так мы и жили на краю города, а потом началась моя школа.", ctx);
    expect(ok).toMatchObject({ ok: true, link: "Так мы и жили на краю города, а потом началась моя школа.", reasons: [] });
    expect(checkLink("А детство моё прошло там же, в Үштөбе.", ctx).ok).toBe(true);
  });

  it("не проходит: новое имя, место, год, число", () => {
    expect(checkLink("Потом мы с Маратом переехали, и началась моя школа.", ctx).reasons.join(" ")).toMatch(/имя или место/);
    expect(checkLink("Потом мы уехали в Алма-Ату, и началась моя школа.", ctx).ok).toBe(false);
    expect(checkLink("В 1960 году началась моя школа.", ctx).reasons.join(" ")).toMatch(/год или число/);
    expect(checkLink("В шестидесятом началась моя школа.", ctx).reasons.join(" ")).toMatch(/год или число/);
    expect(checkLink("Через десять лет началась моя школа.", ctx).ok).toBe(false);
  });

  it("не проходит: новое содержание, голос ведущего, не первое лицо, не тот род, повтор главы", () => {
    expect(checkLink("Это было самое счастливое время моей жизни.", ctx).reasons.join(" ")).toMatch(/слова не из историй/);
    expect(checkLink("Теперь про мою школу.", ctx).reasons.join(" ")).toMatch(/голосом ведущего/);
    expect(checkLink("В этой главе я расскажу про школу.", ctx).ok).toBe(false);
    expect(checkLink("Потом началась школа.", ctx).reasons.join(" ")).toMatch(/первого лица/);
    expect(checkLink("Так я жил на краю города, а потом началась моя школа.", ctx).reasons.join(" ")).toMatch(/мужском роде/);
    expect(checkLink("Так я жила на краю города.", { ...ctx, gender: null }).reasons.join(" ")).toMatch(/пол рассказчика неизвестен/);
    expect(checkLink("В школу я пошла в пятьдесят шестом.", ctx).reasons.join(" ")).toMatch(/повторяет фразу/);
    expect(checkLink("Так мы жили. Потом была моя школа. И ещё мы жили на краю города.", ctx).reasons.join(" ")).toMatch(/длиннее двух фраз/);
    expect(checkLink("", ctx).ok).toBe(false);
    expect(checkLink("А помните мою школу?", ctx).ok).toBe(false);
    // eval 3a: латинская «e» в русском слове
    expect(checkLink("Так мы и жили на краe города, а потом началась моя школа.", ctx).reasons.join(" ")).toMatch(/латинские буквы/);
  });

  it("Q3 (#1162, флаг assembler_q1): строже — повтор начала главы, голос ведущего, выдуманное сочетание; хорошее проходит", () => {
    const q = { ...ctx, q1: true };
    expect(checkLink("Так мы и жили на краю города, а потом началась моя школа.", q)).toMatchObject({ ok: true });
    expect(checkLink("А детство моё прошло там же, в Үштөбе.", q).ok).toBe(true);
    // повтор начала главы пересказом (дословный ловился и раньше)
    expect(checkLink("Пошла я в школу в пятьдесят шестом.", q).reasons.join(" ")).toMatch(/повторяет начало главы/);
    expect(checkLink("Пошла я в школу в пятьдесят шестом.", ctx).reasons.join(" ")).not.toMatch(/повторяет начало главы/);
    // голос ведущего: «дальше … про»
    expect(checkLink("А дальше у меня про мою школу.", q).reasons.join(" ")).toMatch(/голосом ведущего/);
    expect(checkLink("А дальше у меня про мою школу.", ctx).ok).toBe(true);
    // имя рядом с тем, чего рассказчик с ним не говорил
    expect(checkLink("С әже Бибігүл мы жили на краю города.", { ...q, sources: ctx.sources.replace("Әже Бибігүл с нами жила.", "Әже Бибігүл к нам приезжала.") }).reasons.join(" ")).toMatch(/сочетание/);
    expect(checkLink("Әже Бибігүл с нами жила, а потом началась моя школа.", q).ok).toBe(true);
    // ни одна новая проверка не дублирует прежнюю причину
    expect(checkLink("Теперь про мою школу.", q).reasons.filter((r) => /голосом ведущего/.test(r))).toHaveLength(1);
    expect(checkLink("В школу я пошла в пятьдесят шестом.", q).reasons.filter((r) => /повторяет/.test(r))).toHaveLength(1);
  });

  it("Q4 (#1174, флаг assembler_q1): сказуемое при «я» / «мы» согласовано — лицо, число, род по полу рассказчика", () => {
    // ошибки: глагол из чужой фразы при «я», число при «мы», род не по полу — и через частицы и предлоги
    expect(linkDisagreement("Так я во дворе и растёт.", "m")).toEqual({ pair: "я … растёт", kind: "лицо" });
    expect(linkDisagreement("Я с мамой растёт.", "f")).toMatchObject({ kind: "лицо" });
    expect(linkDisagreement("Мы растут вместе.", "m")).toMatchObject({ kind: "лицо" });
    expect(linkDisagreement("Так мы с Рустамом и строил.", "m")).toMatchObject({ kind: "число" });
    expect(linkDisagreement("Так я в колхозе и вырос.", "f")).toEqual({ pair: "я … вырос", kind: "род" });
    expect(linkDisagreement("Я тогда жила в Ташкенте.", "m")).toMatchObject({ kind: "род" });
    expect(linkDisagreement("Я сама всё сделал.", "f")).toMatchObject({ kind: "род" });
    // верно — не трогаем: предложные обороты, существительные с «глагольным» окончанием, «я с братом», «я и Рустам», другое подлежащее
    for (const [s, g] of [
      ["Я тоже футбол любила.", "f"],
      ["Я лет пять там жила.", "f"],
      ["Я в наш институт поступила.", "f"],
      ["Я в институт поступил.", "m"],
      ["Я помню как отец работает.", "m"],
      ["Я с братом росли в колхозе.", "m"],
      ["Я и Рустам строили шалаши.", "m"],
      ["Так мы и жили, а рис растёт.", "m"],
      ["Мы всей семьёй переехали.", "f"],
      ["Я сама всё сделала.", "f"],
      ["Так я на стройке и остался.", "m"],
      ["Я из Уштобе.", "f"],
    ] as const) expect(linkDisagreement(s, g), s).toBeNull();
    // род не знаем — род не проверяем (прежнее правило про пол — своё)
    expect(linkDisagreement("Так я в колхозе и вырос.", null)).toBeNull();
    // в checkLink — только с флагом; род, уже названный прежней проверкой, не дублируем
    const q = { ...ctx, q1: true };
    expect(checkLink("Так я на краю города и растёт.", q).reasons.join(" ")).toMatch(/не согласована \(лицо\): «я … растёт»/);
    expect(checkLink("Так я на краю города и растёт.", ctx).reasons.join(" ")).not.toMatch(/не согласована/);
    expect(checkLink("Так я и вырос на краю города.", q).reasons.filter((r) => / роде|\(род\)/.test(r))).toHaveLength(1);
  });

  it("ключ связки: меняется с любой из двух сборок; порядок глав", () => {
    expect(linkHash("a", "b", "roots")).not.toBe(linkHash("a2", "b", "roots"));
    expect(linkHash("a", "b", "roots")).not.toBe(linkHash("a", "b2", "roots"));
    const rows = [{ block: "roots" as LifeBlock }, { block: "youth" as LifeBlock }, { block: "legacy" as LifeBlock }];
    expect(previousChapter("youth", rows, ORDER)?.block).toBe("roots");
    expect(previousChapter("roots", rows, ORDER)).toBeNull();
    expect(nextChapter("roots", rows, ORDER)?.block).toBe("youth");
    expect(nextChapter("legacy", rows, ORDER)).toBeNull();
  });

  it("вход модели: начало этой главы и конец предыдущей; ответ — первая часть без кавычек", () => {
    const input = linkInput({ src: { block: "childhood", storytellerName: "Сәуле", gender: "f" }, chapterText: "Первый абзац.\n\nВторой абзац.", previousBlock: "roots", previousText: "Начало.\n\nКонец главы." }, "• связка пустая");
    expect(input.link).toEqual({ previousTitle: "Корни", previousEnd: "Начало.\n\nКонец главы." });
    expect(input.stories).toHaveLength(1);
    expect(input.chapterTitle).toBe("Детство");
    expect(input.retry_note).toBe("• связка пустая");
    expect(linkText([{ text: " «Так мы и жили,\nа потом началась моя школа.» " }])).toBe("Так мы и жили, а потом началась моя школа.");
  });

  it("один повтор с замечанием; не прошла дважды — связки нет (это не отказ главы)", async () => {
    const calls: unknown[] = [];
    const answers = ["Потом мы уехали в Алма-Ату.", "Так мы и жили на краю города, а потом началась моя школа."];
    const ai = { run: async (_s: string, input: unknown) => (calls.push(input), { parts: [{ stories: ["s1"], text: answers[calls.length - 1]!, ladder: false }], epigraph: "", subtitle: "" }) };
    const src = { src: { block: "childhood" as LifeBlock, storytellerName: "Сәуле", gender: "f" as const }, chapterText: ctx.chapterText, previousBlock: "roots" as LifeBlock, previousText: "Жили мы в саман үй." };
    const made = await makeLink(ai as never, src, ctx);
    expect(made).toMatchObject({ link: "Так мы и жили на краю города, а потом началась моя школа.", attempts: 2 });
    expect((calls[1] as { retry_note?: string }).retry_note).toMatch(/имя или место/);
    const bad = { run: async () => ({ parts: [{ stories: ["s1"], text: "Теперь про школу.", ladder: false }], epigraph: "", subtitle: "" }) };
    expect(await makeLink(bad as never, src, ctx)).toMatchObject({ link: null, attempts: 2 });
  });

  it("показ: связка — первым абзацем главы и только пока обе главы той же сборки", () => {
    const roots = row({});
    const child = row({ block: "childhood", source_hash: "h-child", text: "В школу я пошла в пятьдесят шестом.", link: "Так мы и жили, а потом началась моя школа.", link_hash: linkHash("h-roots", "h-child", "roots") });
    const kk = row({ block: "childhood", lang: "kk", source_hash: "h-child", text: "Мектепке бардым.", link: "Солай тұрдық.", link_hash: child.link_hash });
    const ready = readyChapters([roots, child, kk], ST).get("childhood")!;
    expect(ready.texts.ru.pieces[0]).toEqual({ kind: "para", text: "Так мы и жили, а потом началась моя школа." });
    expect(ready.texts.ru.link).toBe("Так мы и жили, а потом началась моя школа.");
    expect(ready.texts.kk?.pieces[0]).toEqual({ kind: "para", text: "Солай тұрдық." });
    // предыдущая глава пересобрана — старая связка не показывается
    const stale = readyChapters([{ ...roots, source_hash: "h-roots-2" }, child, kk], ST).get("childhood")!;
    expect(stale.texts.ru.pieces[0]).toEqual({ kind: "para", text: "В школу я пошла в пятьдесят шестом." });
    expect(stale.texts.kk?.link ?? null).toBeNull();
    // предыдущая глава отклонена (раздел идёт рассказами) — связки нет
    expect(readyChapters([{ ...roots, status: "rejected" }, child], ST).get("childhood")!.texts.ru.link ?? null).toBeNull();
    // перевод связки сделан с другой русской связки — перевод главы без связки
    expect(readyChapters([roots, child, { ...kk, link_hash: "v1|roots|x|y" }], ST).get("childhood")!.texts.kk?.link ?? null).toBeNull();
    expect(NO_LINK).toBe("none");
  });
});

describe("сверка противоречий между главами (по facts, без ИИ)", () => {
  const story = (id: string, block: LifeBlock, title: string, facts: StoryFact[]) => ({ id, block, title, facts });

  it("одно событие — разные годы: «Корни» 1949, «Юность» 1948", () => {
    const found = factConflicts([
      story("a", "roots", "Родилась весной", [{ type: "date", value: "родилась весной 1949 года", year: 1949 }, { type: "place", value: "Үштөбе" }]),
      story("b", "youth", "Школа", [{ type: "date", value: "родилась", year: 1948 }]),
    ]);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ kind: "year", a: { storyId: "a", chapter: "Корни", value: "1949" }, b: { storyId: "b", chapter: "Юность и учёба", value: "1948" } });
    expect(conflictText(found[0]!)).toBe("«родилась»: в главе «Корни» — 1949 год, а в главе «Юность и учёба» — 1948.");
  });

  it("одно событие — разные места", () => {
    const found = factConflicts([
      story("a", "roots", "Откуда мы", [{ type: "event", value: "свадьба в Үштөбе" }, { type: "place", value: "Үштөбе" }]),
      story("b", "love", "Свадьба", [{ type: "event", value: "свадьба в Талдықорғане" }, { type: "place", value: "Талдықорған" }]),
    ]);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ kind: "place", a: { value: "Үштөбе" }, b: { value: "Талдықорғане" } });
  });

  it("человек с годом: то же имя, годы расходятся на 1–2", () => {
    const found = factConflicts([
      story("a", "roots", "Брат", [{ type: "person", value: "Ербол", relation: "брат", year: 1953 }]),
      story("b", "childhood", "Мы с Ерболом", [{ type: "person", value: "Ербола", relation: "брат", year: 1954 }]),
      story("c", "hardship", "Армия", [{ type: "person", value: "Ербол", year: 1972 }]),
    ]);
    expect(found.map((c) => [c.a.value, c.b.value])).toEqual([["1953", "1954"]]);
  });

  it("не тревожим зря: разные люди, разные события, та же глава, то же значение", () => {
    expect(
      factConflicts([
        story("a", "roots", "Я", [{ type: "date", value: "родилась", year: 1949 }]),
        story("b", "childhood", "Брат", [{ type: "date", value: "родился Ербол", year: 1953 }]),
        story("c", "love", "Знакомство", [{ type: "event", value: "знакомство на танцах", year: 1963 }]),
        story("d", "work", "Больница", [{ type: "event", value: "знакомство в больнице", year: 1966 }]),
        story("e", "youth", "Тоже я", [{ type: "date", value: "родилась", year: 1949 }]),
      ]),
    ).toEqual([]);
    // одна глава — сверяет оценщик связности, не эта проверка
    expect(factConflicts([story("a", "roots", "1", [{ type: "date", value: "родилась", year: 1949 }]), story("b", "roots", "2", [{ type: "date", value: "родилась", year: 1948 }])])).toEqual([]);
  });
});

describe("«Слова нашей семьи»", () => {
  it("значение для читателя — без пометок переводчику", () => {
    expect(readerMeaning("отец (о своём — әкем)")).toBe("отец");
    expect(readerMeaning("бабушка (о своей — әжем); только если в оригинале бабушка — не вместо «апа / апам»")).toBe("бабушка");
    expect(readerMeaning("старшая сестра, тётя; в части семей — мама (апа / апам из оригинала — апа / апам, не әже)")).toBe("старшая сестра, тётя; в части семей — мама");
    expect(readerMeaning("отец (о своём — 아버지; 아버님 только о чужом отце, свёкре, тесте); не: 아버님")).toBe("отец");
    expect(readerMeaning("день поминовения весной (寒食), едут на кладбище")).toBe("день поминовения весной, едут на кладбище");
    expect(readerMeaning("дядя, старший брат отца (в части семей так зовут и отца)")).toBe("дядя, старший брат отца (в части семей так зовут и отца)");
    expect(readerMeaning(undefined)).toBe("");
  });

  it("слово находится в своих формах, а не в похожих русских", () => {
    const text = "апам пекла бауырсақ а мы с атой в атаку играли мама звала".split(" ");
    expect(findWord(text, "апа")).toBe(0);
    expect(findWord(text, "бауырсақ")).toBe(2);
    expect(findWord(text, "ата")).toBe(6); // «атой», но не «атаку»
    expect(findWord(text, "мамо")).toBe(-1); // «мама» — не украинское «мамо»
    expect(findWord("жили у нағашы ата летом".split(" "), "нағашы ата")).toBe(2);
  });

  it("kz: слова из глав со значением из глоссария; русские слова и топонимы не идут; без значения — отдельно", () => {
    const res = familyWords({
      texts: ["Әже Бибігүл с нами жила. Көке мой на полуторке работал. В школу я пошла в Үштөбе.", "Апам бесбармак делала, а бабуся пела. Жили у нағашы ата в колхозе, там была той комнате печь."],
      packs: ["kz"],
      entities: [{ kind: "word", name_ru: "полуторка", description: "грузовик ГАЗ-АА, так его звали в ауле" }, { kind: "word", name_ru: "бабуся", description: null }, { kind: "person", name_ru: "Бибігүл", description: "бабушка" }],
    });
    expect(res.words.map((w) => w.word)).toEqual(["әже", "көке", "полуторка", "апа", "бесбармак", "нағашы ата"]);
    expect(res.words.find((w) => w.word === "әже")).toMatchObject({ meaning: "бабушка", source: "kz" });
    expect(res.words.find((w) => w.word === "полуторка")).toMatchObject({ meaning: "грузовик ГАЗ-АА, так его звали в ауле", source: "family" });
    expect(res.words.find((w) => w.word === "бесбармак")?.meaning).toBe("мясо с тестом, главное блюдо гостей");
    // «ата» стоит только внутри «нағашы ата»; «той» — русское слово; «колхоз», «школа», «Үштөбе» — не слова семьи
    expect(res.words.map((w) => w.word)).not.toContain("ата");
    expect(res.words.map((w) => w.word)).not.toContain("той");
    expect(res.missing).toEqual(["бабуся"]);
  });

  it("koryo: значение и корейский эквивалент — из глоссария корё мар; слов нет в тексте — вставки нет", () => {
    const res = familyWords({ texts: ["Аппади работал в колхозе, а омани варила кукси. На хансик ездили всей семьёй."], packs: ["koryo"], entities: [] });
    expect(res.words.map((w) => [w.word, w.meaning, w.equivalents.ko])).toEqual([
      ["аппади", "отец", "아버지"],
      ["омани", "мать", "어머니"],
      ["кукси", "холодная лапша по-корёсарамски, главное блюдо застолья", "국수"],
      ["хансик", "день поминовения весной, едут на кладбище", "한식"],
    ]);
    expect(familyWords({ texts: ["Жили мы хорошо."], packs: ["koryo"], entities: [] })).toEqual({ words: [], missing: [] });
    expect(familyWords({ texts: [], packs: ["kz"], entities: [] })).toEqual({ words: [], missing: [] });
  });
});

describe("«Наказ внукам»", () => {
  const stories = [
    { id: "l1", text: "Я вам вот что скажу. Родной язык не забывайте.\n\nБерегите друг друга, это главное. В защите я не работала.", quote: "Родной язык не забывайте." },
    { id: "l2", text: "Родители мои так говорили. Живите дружно, не ссорьтесь из-за земли. А помните, как мы ездили?", quote: "Пересказ, которого нет в тексте" },
    { id: "l3", text: "[неразборчиво] берегите. Всё.", quote: null },
  ];

  it("фразы — дословно из своих историй: только обращения (яркая фраза — если она обращение), не больше двух из истории", () => {
    const phrases = legacyBehest(stories);
    expect(phrases).toEqual([
      { text: "Родной язык не забывайте.", storyId: "l1" },
      { text: "Берегите друг друга, это главное.", storyId: "l1" },
      { text: "Живите дружно, не ссорьтесь из-за земли.", storyId: "l2" },
    ]);
    for (const p of phrases) expect(isVerbatim(p.text, stories.find((s) => s.id === p.storyId)!.text)).toBe(true);
  });

  it("нет раздела или годных фраз — вставки нет; не больше пяти", () => {
    expect(legacyBehest([])).toEqual([]);
    expect(legacyBehest([{ id: "x", text: "Родители у нас были строгие. В защите работал.", quote: "" }])).toEqual([]);
    // яркая фраза истории — не обращение (ответ о внуках, а не наказ): в наказ не идёт (eval 3a)
    expect(legacyBehest([{ id: "x", text: "Максим весной на рыбалку со мной ездил. Соня мне лампу починила.", quote: "Максим весной на рыбалку со мной ездил." }])).toEqual([]);
    expect(legacyBehest([{ id: "x", text: "Работы не бойтесь. И никогда не врите — враньё как газ в шахте.", quote: "Соня в семь лет мне лампу починила." }]).map((p) => p.text)).toEqual(["Работы не бойтесь.", "И никогда не врите — враньё как газ в шахте."]);
    const many = Array.from({ length: 8 }, (_, i) => ({ id: `s${i}`, text: `Берегите дом номер ${i} всегда.`, quote: null }));
    expect(legacyBehest(many)).toHaveLength(5);
    expect(isVerbatim("Берегите  друг друга", "…\nБерегите друг\nдруга, дети.")).toBe(true);
    expect(isVerbatim("Берегите друг друга!", "Берегите друг друга.")).toBe(false);
  });
});

describe("уровень книги целиком и #517", () => {
  it("bookLevel: слова — из глав и историй, наказ — из «Слов внукам», противоречия — между разделами", () => {
    const story = (id: string, block: LifeBlock, text: string, facts: StoryFact[] = [], quote: string | null = null) => ({
      id,
      block,
      title: `История ${id}`,
      quote,
      text_ru: text,
      facts,
      status: "ready" as const,
      parent_story_id: null,
      created_at: `2026-12-01T10:0${id.length}:00Z`,
    });
    const level = bookLevel({
      stories: [
        story("a", "roots", "Әже с нами жила.", [{ type: "date", value: "родилась", year: 1949 }]),
        story("b", "youth", "Учились мы хорошо.", [{ type: "date", value: "родилась", year: 1948 }]),
        story("c", "legacy", "Берегите друг друга, балаларым.", [], "Берегите друг друга, балаларым."),
        { ...story("d", "legacy", "Черновик.", []), status: "editing" as never },
      ],
      chapters: new Map(),
      packs: ["kz"],
      entities: [],
    });
    expect(level.conflicts).toHaveLength(1);
    expect(level.words.words.map((w) => w.word)).toEqual(["әже"]);
    expect(level.behest).toEqual([{ text: "Берегите друг друга, балаларым.", storyId: "c" }]);
  });

  it("#517: PDF знает, что глава собрана или пересобрана после него", () => {
    const roots = row({});
    const signature = chaptersSignature([roots], ST);
    expect(signature).toMatch(/^[0-9a-f]{16}$/);
    expect(chaptersSignature([], ST)).toBe("");
    const built = { builtAt: "2026-12-01T12:00:00Z", signature };
    expect(chaptersUpdated([roots], ST, built)).toBe(false);
    // пересобрана (другой текст), появилась новая глава, человек вернул её к рассказам, появилась связка — всё «обновились»
    expect(chaptersUpdated([{ ...roots, text: "Новый текст главы." }], ST, built)).toBe(true);
    expect(chaptersUpdated([roots, row({ block: "childhood", source_hash: "h2" })], ST, built)).toBe(true);
    expect(chaptersUpdated([{ ...roots, review: { show: "stories", by: "Данил", at: "2026-12-02T08:00:00Z", hash: "h-roots" } }], ST, built)).toBe(true);
    // находка Данила 04.12 (multi_topic): PDF сам не пересобирается — экран книги узнаёт по подписи, что он устарел.
    // Собрана новая глава из одних перенесённых кусков (#735: в story_order — рассказ другого раздела) или кусок унесён
    // из главы (её текст стал другим) — «Главы обновились — пересоберите книгу»
    const pieces = row({ block: "traditions", source_hash: "h-tr", story_order: roots.story_order, scores: { fragments: { in: [{ storyId: "a", block: "roots", items: ["T1"], sentences: [2] }] } } });
    expect(chaptersUpdated([roots, pieces], ST, built)).toBe(true);
    expect(chaptersUpdated([{ ...roots, text: "Текст главы без унесённого куска.", scores: { fragments: { out: [{ storyId: "a", block: "traditions", items: ["T1"], sentences: [2] }] } } }], ST, built)).toBe(true);
    // отклонённая глава в PDF не входит — её пересборки книгу не трогают
    expect(chaptersUpdated([roots, row({ block: "youth", status: "rejected", updated_at: "2026-12-02T09:00:00Z" })], ST, built)).toBe(false);
    // PDF собран до этой волны (подписи нет) — по времени готовых глав; нет PDF — нечего обновлять
    expect(chaptersUpdated([{ ...roots, updated_at: "2026-12-01T13:00:00Z" }], ST, { builtAt: "2026-12-01T12:00:00Z", signature: null })).toBe(true);
    expect(chaptersUpdated([roots], ST, { builtAt: "2026-12-01T12:00:00Z", signature: null })).toBe(false);
    expect(chaptersUpdated([roots], ST, { builtAt: null, signature: null })).toBe(false);
  });
});
