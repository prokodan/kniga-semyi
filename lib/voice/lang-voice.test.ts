// Л4c (#1352): голос вопросов на языке рассказа — какой язык у экрана записи, есть ли у него голос, ▶ образцы, живой
// синтез ko / en / uk без русских правил произношения и корейский «Рецепт семьи». ТР4: tr — так же, голосом. Тексты — вымышленные.
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

import { RECIPE_QUESTIONS } from "@/content/questions/recipe";
import { askVoiced, isNativeAskLang, isTextOnlyAskLang, langVoiceSamples, recipeVoiceIn, recordAskLang, TEXT_ONLY_ASK_LANGS } from "./lang-voice";
import { bankQuestionsIn } from "./library-texts";
import { MemoryVoiceStore } from "./store";
import { currentSpec, generateLibraryBatch, planSpeech, resetVoiceCaches } from "./synth";
import { clipHash, LANG_CODES, specForLang } from "./settings";
import { ruRule } from "./pronounce";
import { textKey } from "./text";

const all = () => true;
const only =
  (...on: string[]) =>
  (f: string) =>
    on.includes(f);

describe("Л4c: язык вопросов экрана записи", () => {
  it("как у движка: без interview_lang_full — ru; en / uk — только с флагом языка; корё мар целиком → ko", () => {
    expect(recordAskLang(["en"], only("spoken_en"))).toBe("ru");
    expect(recordAskLang(["en"], all)).toBe("en");
    expect(recordAskLang(["uk"], all)).toBe("uk");
    expect(recordAskLang(["uk"], only("interview_lang_full", "spoken_en"))).toBe("ru");
    expect(recordAskLang(["koryo"], only("interview_lang_full"))).toBe("ko");
    expect(recordAskLang(["ru", "kk"], all)).toBe("ru");
    expect(recordAskLang(["kk"], only("interview_lang_full"))).toBe("ru");
  });

  it("Л9b (#1423): «По-корейски» (ko) — только с spoken_ko; корё мар целиком → ko без флага, как раньше", () => {
    expect(recordAskLang(["ko"], only("interview_lang_full"))).toBe("ru");
    expect(recordAskLang(["ko"], only("interview_lang_full", "spoken_ko"))).toBe("ko");
    expect(recordAskLang(["ko"], only("spoken_ko"))).toBe("ru");
    expect(recordAskLang(["koryo"], only("interview_lang_full"))).toBe("ko");
    expect(recordAskLang(["ru", "koryo"], all)).toBe("ru");
  });

  it("голос есть у языков реестра с голосом; ko / en / uk — языки, которые движок переводит сам", () => {
    expect(askVoiced("ru", [])).toBe(true);
    expect(askVoiced("en", ["kk", "en"])).toBe(true);
    expect(askVoiced("uk", ["kk", "en"])).toBe(false);
    for (const l of ["en", "uk", "ko", "tr"]) expect(askVoiced(l as "en"), l).toBe(true); // реестр: голос у всех шести (ТР4 — tr)
    expect(isNativeAskLang("en")).toBe(true);
    expect(isNativeAskLang("kk")).toBe(false);
    expect(isNativeAskLang(null)).toBe(false);
  });

  it("ТР4: tr — при spoken_tr вопросы по-турецки и голосом (не «только текстом», как было в ТР2)", () => {
    expect(recordAskLang(["tr"], only("interview_lang_full", "spoken_tr"))).toBe("tr");
    expect(recordAskLang(["tr"], only("interview_lang_full"))).toBe("ru");
    expect(isNativeAskLang("tr")).toBe(true);
    expect(askVoiced("tr")).toBe(true);
    expect(isTextOnlyAskLang("tr")).toBe(false);
    expect(TEXT_ONLY_ASK_LANGS).toEqual([]); // языков «вопросы есть, голоса нет» сейчас нет
  });
});

describe("Л4c: клипы и живой синтез ko / en / uk", () => {
  let store: MemoryVoiceStore;
  beforeEach(() => {
    store = new MemoryVoiceStore();
    resetVoiceCaches();
  });

  it("▶ образец — первый вопрос банка языка с готовым клипом; клипа нет — образца нет", async () => {
    expect(await langVoiceSamples(["en", "uk"], store)).toEqual({});
    const first = bankQuestionsIn("en")[0]!;
    await generateLibraryBatch({ only: textKey(first.text) }, store);
    const s = await langVoiceSamples(["en", "uk"], store);
    expect(s.en).toBeTruthy();
    expect(s.uk).toBeUndefined();
  });

  it("вопрос по-английски из библиотеки — клип; живой кусок по-украински — текст как есть, без замены «і»", async () => {
    const first = bankQuestionsIn("en")[0]!;
    await generateLibraryBatch({ only: textKey(first.text) }, store);
    const lib = await planSpeech(first.text, { waitMs: 0, lang: "en" }, store);
    expect(lib.parts.map((p) => p.kind)).toEqual(["library"]);

    const said = "Дякую, і розкажіть далі про село.";
    expect(ruRule(said)).not.toBe(said); // русское правило испортило бы украинское «і»
    const spec = await currentSpec(store);
    const live = await planSpeech(said, { waitMs: 5_000, lang: "uk" }, store);
    expect(live.parts.map((p) => p.kind)).toEqual(["live"]);
    // Г1: стиль — на языке фразы (uk)
    expect(store.clips.has(clipHash(said, specForLang(spec, "uk"), 0, LANG_CODES.uk))).toBe(true); // Г3: код языка в хэше
    expect(store.clips.has(clipHash(ruRule(said), specForLang(spec, "uk"), 0, LANG_CODES.uk))).toBe(false);
  });

  it("ТР4: вопрос по-турецки из библиотеки — клип; живой кусок по-турецки — текст как есть, без русского правила", async () => {
    const first = bankQuestionsIn("tr")[0]!;
    await generateLibraryBatch({ only: textKey(first.text) }, store);
    const lib = await planSpeech(first.text, { waitMs: 0, lang: "tr" }, store);
    expect(lib.parts.map((p) => p.kind)).toEqual(["library"]);
    expect((await langVoiceSamples(["tr"], store)).tr).toBeTruthy(); // ▶ образец в листе «Вопросы»

    const said = "Teşekkürler, Күләш teyze hakkında anlattıklarınız çok güzeldi.";
    expect(ruRule(said)).not.toBe(said); // русское правило заменило бы казахские буквы в имени
    const spec = await currentSpec(store);
    const live = await planSpeech(said, { waitMs: 5_000, lang: "tr" }, store);
    expect(live.parts.map((p) => p.kind)).toEqual(["live"]);
    // Г1: стиль — на языке фразы (tr)
    expect(store.clips.has(clipHash(said, specForLang(spec, "tr"), 0, LANG_CODES.tr))).toBe(true); // Г3: код языка в хэше
    expect(store.clips.has(clipHash(ruRule(said), specForLang(spec, "tr"), 0, LANG_CODES.tr))).toBe(false);
  });

  it("«Рецепт семьи» по-корейски: русская фраза → корейская, только с готовым клипом", async () => {
    const q = Object.values(RECIPE_QUESTIONS)[0]!;
    expect(await recipeVoiceIn("ko", store)).toEqual({});
    await generateLibraryBatch({ only: textKey(q.text.ko) }, store);
    const voice = await recipeVoiceIn("ko", store);
    expect(voice[q.text.ru]).toBe(q.text.ko);
    expect(Object.keys(voice)).toHaveLength(1);
  });
});
