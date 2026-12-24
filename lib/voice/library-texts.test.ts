import { describe, expect, it } from "vitest";
import { BLOCKS } from "@/content/questions/blocks";
import { bankFor } from "@/content/questions/spine";
import { createQuestionBank } from "@/lib/interview/bank";
import { PHRASES } from "@/lib/interview/engine";
import { GAP_PHRASES, YEAR_ASK } from "@/lib/interview/gaps";
import { blockResume } from "@/lib/interview/policy";
import { GENDER_TEXTS, nameAskText } from "@/lib/interview/spine";
import { LIFE_BLOCKS } from "@/lib/types";
import { fixedTexts, phrase } from "@/lib/interview/phrases";
import { RECIPE_CLARIFY, RECIPE_PHRASES, RECIPE_QUESTIONS } from "@/content/questions/recipe";
import { ACKS, bankQuestionsIn, ENGINE_PHRASES, FILLERS, isKkLibraryText, isNativeLibraryText, isSyncFiller, libraryCounts, librarySynthText, libraryTexts, NEUTRAL_BRIDGES, SYNC_FILLERS, splitSyncFillers, textsByRef, voicedLangs } from "./library-texts";
import { segmentText, textKey } from "./text";

describe("#572 студийная библиотека: что в неё входит", () => {
  it("фразы движка — те же, что говорит lib/interview/engine.ts (Л1a: обе стороны берут их из каталога фраз)", () => {
    for (const [name, text] of Object.entries(ENGINE_PHRASES)) expect(PHRASES[name as keyof typeof PHRASES], name).toBe(text);
    expect(Object.keys(ENGINE_PHRASES)).toHaveLength(8);
  });

  it("все вопросы банка v2 (по-русски, все пакеты) — в библиотеке; без повторов", () => {
    const keys = new Set(libraryTexts().map((t) => t.key));
    for (const packs of [["general"], ["general", "koryo"], ["general", "kz"], ["general", "ua"]]) {
      for (const q of bankFor(packs, "ru", { bookAssembler: true })) expect(keys.has(textKey(q.ru)), `${packs.join("+")}: ${q.id}`).toBe(true);
    }
    expect(keys.size).toBe(libraryTexts().length);
  });

  it("мостики, переходы разделов, бережные приписки и переспросы — тоже; фраз с подстановкой («${…}») нет", () => {
    const t = libraryTexts();
    expect(t.some((x) => x.text === "Спасибо! Теперь давайте поговорим о вашем детстве.")).toBe(true);
    expect(t.some((x) => x.kind === "gentle" && x.text === "Если не хочется — можно пропустить.")).toBe(true);
    expect(t.some((x) => x.kind === "reask" && x.text === "Если не так — поправьте меня.")).toBe(true);
    expect(t.every((x) => !/\$\{|«\s*»/.test(x.text))).toBe(true);
  });

  const keys = () => new Set(libraryTexts().map((t) => t.key));
  /** Весь текст закрыт библиотекой — живого синтеза нет */
  const allLibrary = (text: string) => segmentText(text, (k) => keys().has(k)).every((p) => p.kind === "library");

  it("#621: вопросы банка по полу рассказчика — все варианты GENDER_TEXTS; переспросы имени мамы, папы и супруга", () => {
    const t = libraryTexts();
    for (const [id, v] of Object.entries(GENDER_TEXTS)) {
      for (const text of [v.m, v.f, v.n]) expect(t.some((x) => x.kind === "question" && x.text === text), `${id}: ${text}`).toBe(true);
    }
    expect(Object.keys(GENDER_TEXTS).length).toBeGreaterThanOrEqual(2);
    for (const text of ["А как звали вашу маму?", "А как звали вашего папу?", "А как звали вашего мужа?", "А как звали вашу жену?", "А как звали вашу вторую половину?"]) {
      expect(t.some((x) => x.kind === "reask" && x.text === text), text).toBe(true);
    }
    // тексты берутся из движка, а не копируются: поменяют там — библиотека попросит новый текст сама
    for (const item of ["R3", "R4", "L1"]) for (const gender of ["m", "f", null] as const) expect(keys().has(textKey(nameAskText(item, { gender })!))).toBe(true);
    // с бережной припиской вопрос по полу тоже целиком из библиотеки
    expect(allLibrary(`${GENDER_TEXTS["love-01"]!.n} Если не хочется — можно пропустить.`)).toBe(true);
  });

  it("#657: вопросы о годе, возврат к главе и возврат в раздел — в библиотеке; заголовки глав — как у банка интервью", () => {
    const t = libraryTexts();
    for (const [item, y] of Object.entries(YEAR_ASK)) expect(t.some((x) => x.kind === "reask" && x.text === y.text), item).toBe(true);
    expect(Object.keys(YEAR_ASK).length).toBeGreaterThanOrEqual(6);
    expect(t.some((x) => x.kind === "bridge" && x.text === GAP_PHRASES.more)).toBe(true);
    const bank = createQuestionBank();
    for (const b of LIFE_BLOCKS) {
      const title = bank.blockTitle(b).ru; // тот же заголовок, что движок подставляет в GAP_PHRASES (engine.ts → gapTitle)
      expect(BLOCKS.find((x) => x.id === b)?.ru).toBe(title);
      expect(keys().has(textKey(GAP_PHRASES.back(title))), `back: ${title}`).toBe(true);
      expect(keys().has(textKey(GAP_PHRASES.detail(title))), `detail: ${title}`).toBe(true);
      expect(keys().has(textKey(blockResume(b))), `resume: ${b}`).toBe(true);
    }
  });

  it("#657: то, что звучит целиком, — из библиотеки: возврат к главе + вопрос о годе; возврат в раздел + вопрос банка", () => {
    const title = BLOCKS.find((b) => b.id === "childhood")!.ru;
    expect(allLibrary(`${GAP_PHRASES.detail(title)} ${YEAR_ASK.C1!.text}`)).toBe(true);
    expect(allLibrary(`${GAP_PHRASES.more} ${YEAR_ASK.R1!.text}`)).toBe(true);
    const q = bankFor(["general"], "ru", { bookAssembler: true }).find((x) => x.block === "work")!;
    expect(allLibrary(`${blockResume("work")} ${q.ru}`)).toBe(true);
    // живой мостик модели перед возвратом — живым и остаётся, остальное — из библиотеки
    const parts = segmentText(`Спасибо, что рассказали о Күләш-апа. ${GAP_PHRASES.back(title)} ${q.ru}`, (k) => keys().has(k));
    expect(parts.map((p) => p.kind)).toEqual(["live", "library", "library"]);
  });
});

describe("U2 (флаг voice_sync): фразы-ожидания одной очереди звука", () => {
  it("15–18 фраз, все разные, короткие (≤ 1,5 с: до трёх слов), без «спасибо»; в библиотеке — kind filler", () => {
    expect(SYNC_FILLERS.length).toBeGreaterThanOrEqual(15);
    expect(SYNC_FILLERS.length).toBeLessThanOrEqual(18);
    expect(new Set(SYNC_FILLERS.map(textKey)).size).toBe(SYNC_FILLERS.length);
    const t = libraryTexts();
    for (const f of SYNC_FILLERS) {
      expect(f.split(/\s+/).length, f).toBeLessThanOrEqual(3);
      expect(f.length, f).toBeLessThanOrEqual(20);
      expect(f.toLowerCase(), f).not.toContain("спасибо");
      expect(t.find((x) => x.text === f)?.kind, f).toBe("filler");
      // одна фраза — один кусок библиотеки (клиент играет её отдельным файлом)
      expect(segmentText(f, (k) => k === textKey(f)).length, f).toBe(1);
    }
  });

  it("не совпадают с прежними фразами-ожиданиями, откликами и нейтральными мостиками (без флага всё как было)", () => {
    const old = new Set([...FILLERS, ...ACKS, ...NEUTRAL_BRIDGES].map(textKey));
    for (const f of SYNC_FILLERS) expect(old.has(textKey(f)), f).toBe(false);
    expect(libraryTexts().filter((x) => x.ref.startsWith("filler:")).map((x) => x.text)).toEqual([...FILLERS]);
  });
});

describe("#776 новые фразы-ожидания — отдельной группой в /admin/voice", () => {
  it("wait:N — в своей группе, всё прочее (и прежние filler:N) — в основной; порядок сохраняется", () => {
    const all = libraryTexts();
    const { main, sync } = splitSyncFillers(all);
    expect(sync.filter((x) => !x.lang).map((x) => x.text)).toEqual([...SYNC_FILLERS]);
    expect(main.length + sync.length).toBe(all.length);
    expect(main.some((x) => x.ref.startsWith("wait:"))).toBe(false);
    expect(main.filter((x) => x.kind === "filler" && !x.lang).map((x) => x.text)).toEqual([...FILLERS]);
    expect(isSyncFiller({ kind: "ack", ref: "wait:1" })).toBe(false);
  });
});

describe("Л1a (флаг interview_lang_full): фразы движка из каталога на языках с голосом", () => {
  it("голос есть у kk (lib/voice/kk.ts) и, с Л3c, у ko, en, uk, с ТР4 — у tr (реестр языков: слой вопросов ссылается на lib/voice/*)", () => {
    expect(voicedLangs()).toEqual(["kk", "ko", "en", "uk", "tr"]);
  });

  it("каждая фраза каталога без подстановок — клипом kk (ref kk:<id>); с подстановкой — живой синтез без замены казахских букв", () => {
    const t = libraryTexts();
    const kk = new Set(t.filter((x) => x.lang === "kk").map((x) => x.key));
    for (const { def, text } of fixedTexts("kk")) expect(kk.has(textKey(text)), def.id).toBe(true);
    expect(t.find((x) => x.ref === "kk:engine:greeting")?.text).toBe(phrase("engine:greeting", "kk"));
    expect(t.some((x) => x.ref.startsWith("kk:paywall:"))).toBe(false); // текст экрана — не голос
    const ask = phrase("name:R3:home", "kk", { home: "апа" });
    expect(isKkLibraryText(ask)).toBe(true);
    expect(librarySynthText(ask)).toBe(ask);
    expect(isKkLibraryText("Сіз оны")).toBe(false);
  });

  it("Л3c: ko, en, uk (ТР4 — tr) — вопросы банка, фразы каталога без подстановок и отклики (#1319) клипами своего языка", () => {
    const t = libraryTexts();
    const byLang = (lang: string) => t.filter((x) => x.lang === lang);
    for (const lang of ["ko", "en", "uk", "tr"] as const) {
      const keys = new Set(t.map((x) => x.key));
      // каждая фраза каталога без подстановок есть в библиотеке (своим клипом или общим — одинаковый текст в ru и uk)
      for (const { def, text } of fixedTexts(lang)) expect(keys.has(textKey(text)), `${lang}:${def.id}`).toBe(true);
      // пулы откликов, ожиданий и мостиков — на языке
      for (const group of ["ack", "filler", "wait", "neutral"]) expect(byLang(lang).some((x) => x.ref.startsWith(`${lang}:${group}:`)), `${lang}:${group}`).toBe(true);
      // вопросы банка: костяк v2 целиком
      const bank = bankQuestionsIn(lang);
      expect(bank.length, lang).toBeGreaterThanOrEqual(45);
      for (const q of bank) expect(keys.has(textKey(q.text)), `${lang}:${q.id}`).toBe(true);
      expect(byLang(lang).some((x) => x.ref.startsWith(`${lang}:paywall:`))).toBe(false); // текст экрана — не голос
      expect(libraryCounts()[lang]).toBeGreaterThan(150);
    }
    // слои культуры: ko — корё-сарам, uk и en — украинский слой
    expect(byLang("ko").some((x) => x.text.includes("1937년"))).toBe(true);
    expect(byLang("uk").some((x) => x.text.includes("Голодомор"))).toBe(true);
    expect(byLang("en").some((x) => x.text.includes("Holodomor"))).toBe(true);
    expect(byLang("ko").some((x) => x.ref === "ko:recipe-dish")).toBe(true);
    // Л5a (#1362): «Рецепт семьи» en / uk — вопросы, уточнения, фразы блока
    for (const l of ["en", "uk"] as const)
      for (const ref of [`${l}:recipe-dish`, `${l}:recipe-when`, `${l}:recipe:invite`, `${l}:recipe:skip`, `${l}:recipe:cook`])
        expect(byLang(l).some((x) => x.ref === ref), ref).toBe(true);
    // текст на языке рассказа идёт в синтез как есть — без замены букв (украинская «і» не становится «и»)
    const uk = phrase("engine:greeting", "uk");
    expect(isNativeLibraryText(uk)).toBe(true);
    expect(librarySynthText(uk)).toBe(uk);
    expect(librarySynthText(phrase("name:R3:home", "uk", { home: "неня" }))).toContain("її");
    expect(isKkLibraryText(phrase("engine:greeting", "ko"))).toBe(true); // прежнее имя — то же правило
  });

  it("Л3c: прежняя казахская часть библиотеки на месте — вопросы банка, приписка, рецепт, фразы каталога", () => {
    const kk = libraryTexts().filter((x) => x.lang === "kk");
    expect(kk.some((x) => x.ref === "kk:roots-01")).toBe(true);
    expect(kk.some((x) => x.ref === "kk:skip")).toBe(true);
    expect(kk.some((x) => x.ref === "kk:recipe-dish")).toBe(true);
    expect(bankQuestionsIn("kk").length).toBeGreaterThanOrEqual(45);
    const counts = libraryCounts();
    expect(counts.ru + counts.kk + counts.ko + counts.en + counts.uk + counts.tr).toBe(libraryTexts().length);
  });

  it("русская часть библиотеки — как до Л1a: без казахских фраз каталога, ru-фраз не прибавилось", () => {
    const ru = libraryTexts().filter((x) => !x.lang);
    expect(ru.some((x) => /^[a-z]{2}:(engine|filler|wait|ack|neutral|transition|gap|year|name|followup|gentle):/.test(x.ref))).toBe(false);
    expect(ru.some((x) => x.text === phrase("followup:short", "ru"))).toBe(false); // новая фраза каталога — только для языков ≠ ru
  });
});

describe("ТР4: турецкий (tr) — голос, как у en / uk", () => {
  const t = libraryTexts();
  const tr = t.filter((x) => x.lang === "tr");

  it("вопросы банка (костяк и слои koryo / kz / ua), «Рецепт семьи» и фразы каталога — клипами tr", () => {
    const bank = bankQuestionsIn("tr");
    expect(bank.length).toBeGreaterThanOrEqual(45);
    const keys = new Set(t.map((x) => x.key));
    for (const q of bank) expect(keys.has(textKey(q.text)), `tr:${q.id}`).toBe(true);
    expect(tr.find((x) => x.ref === "tr:roots-01")?.kind).toBe("question");
    for (const q of Object.values(RECIPE_QUESTIONS)) expect(tr.find((x) => x.ref === `tr:recipe-${q.item}`)?.text, q.item).toBe(q.text.tr);
    for (const [name, line] of Object.entries(RECIPE_PHRASES)) expect(tr.find((x) => x.ref === `tr:recipe:${name}`)?.text, name).toBe(line.tr);
    for (const [name, line] of Object.entries(RECIPE_CLARIFY)) expect(tr.find((x) => x.ref === `tr:recipe:${name}`)?.text, name).toBe(line.tr);
    expect(tr.find((x) => x.ref === "tr:engine:greeting")?.text).toBe(phrase("engine:greeting", "tr"));
    expect(tr.some((x) => x.ref.startsWith("tr:paywall:"))).toBe(false); // текст экрана — не голос
  });

  it("заставки глав аудиокниги по-турецки — «Bölüm N.» и названия глав", () => {
    expect(tr.find((x) => x.ref === "tr:audiobook:ch:1")?.text).toBe("Bölüm 1.");
    expect(tr.find((x) => x.ref === "tr:audiobook:ch:8")?.text).toBe("Bölüm 8.");
    expect(tr.some((x) => x.ref.startsWith("tr:audiobook:title:"))).toBe(true);
  });

  it("клипы tr — в самом конце библиотеки: порядок прежних клипов (ru, kk, ko, en, uk, заставки) не меняется", () => {
    const first = t.findIndex((x) => x.lang === "tr");
    expect(first).toBeGreaterThan(0);
    // А5: за турецкой частью — только слой tr (вопросы турецких традиций на всех языках)
    const own = t.findIndex((x) => x.ref.endsWith("-tr"));
    expect(own).toBeGreaterThan(first);
    expect(t.slice(first, own).every((x) => x.lang === "tr")).toBe(true);
    expect(t.slice(own).every((x) => x.ref.endsWith("-tr"))).toBe(true);
    // заставки прежних языков — до турецкой части
    expect(t.findIndex((x) => x.ref === "uk:audiobook:ch:1")).toBeLessThan(first);
    expect(t.findIndex((x) => x.ref === "audiobook:ch:1")).toBeLessThan(first);
    expect(libraryCounts().tr).toBe(tr.length);
  });

  it("текст tr идёт в синтез как есть — и клип библиотеки, и фраза каталога с подстановкой", () => {
    const hi = phrase("engine:greeting", "tr");
    expect(isNativeLibraryText(hi)).toBe(true);
    expect(librarySynthText(hi)).toBe(hi);
    expect(librarySynthText("Bölüm 3.")).toBe("Bölüm 3.");
    const ask = phrase("name:R3:home", "tr", { home: "Anneanne" });
    expect(isNativeLibraryText(ask)).toBe(true);
    expect(librarySynthText(ask)).toBe(ask);
  });
});

describe("А5: турецкий слой в библиотеке", () => {
  it("его фразы — в самом конце списка и на всех шести языках; порядок прежних клипов не сдвинулся", () => {
    const refs = libraryTexts().map((t) => t.ref);
    const late = refs.filter((r) => r.endsWith("-tr"));
    expect(late).toHaveLength(42);
    expect(refs.slice(-late.length)).toEqual(late);
    for (const lang of [undefined, "kk", "ko", "en", "uk", "tr"]) expect(libraryTexts().filter((t) => t.ref.endsWith("-tr") && t.lang === lang), String(lang)).toHaveLength(7);
  });

  it("textsByRef: ref целиком или хвост слоя — и ничего лишнего", () => {
    const got = textsByRef(["-tr", "en:hardship-06", "tr:hardship-06"]);
    expect(got).toHaveLength(44);
    expect(got.every((t) => t.ref.endsWith("-tr") || t.ref.endsWith(":hardship-06"))).toBe(true);
    expect(textsByRef(["tr"])).toEqual([]); // «tr» — не хвост: по ошибке всю турецкую озвучку не захватит
    expect(textsByRef([])).toEqual([]);
  });
});
