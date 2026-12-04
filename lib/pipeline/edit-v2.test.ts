// #426 (флаг book_assembler): edit v2 — пары «уточнение → ответ», родство, время словами, «[неразборчиво]», эхо вопроса.
// Флаг выключен (весь прод RU+KR и RU+KZ до 6.12) — вход edit, prompts/edit.md и ключ ai_cache байт в байт как до #426.
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EDIT_V2_CASES, checkEditCase, echoFragments, inputOff, inputOn, renderEditCases, ruleMisses, runEditCases } from "@/eval/edit-v2-cases";
import { loadPrompt, promptPath, promptVariant } from "@/lib/ai/prompts";
import { inputSchemas, type AiInput, type AiOutput, type AiStep } from "@/lib/ai/types";
import { sha256, stableStringify } from "@/lib/ai/util";
import type { FollowUp, Story } from "@/lib/types";
import { dropQuestionEcho, editPairs, finishEditV2, keepKinship, splitNameLists, spokenTimes, timeInWords, yearsInText } from "./edit-v2";
import { MemoryPipelineRepo } from "./repo";
import { edit } from "./steps/edit";

function story(over: Partial<Story> = {}): Story {
  const now = new Date().toISOString();
  return {
    id: "story-1",
    family_id: "fam-1",
    storyteller_id: "st-1",
    session_id: null,
    parent_story_id: null,
    question_id: "roots-03",
    block: "roots",
    audio_url: "fam-1/story-1.webm",
    duration_sec: 300,
    transcript: null,
    text_ru: null,
    text_ko: null,
    title: null,
    title_ko: null,
    quote: null,
    quote_ko: null,
    facts: [],
    followups: [],
    status: "editing",
    error: null,
    sort_order: null,
    created_at: now,
    updated_at: now,
    ...over,
  };
}

/** Ключ ai_cache — ровно как в lib/ai/router.ts: sha256(шаг | версия промпта | вход после схемы). */
async function cacheKey(input: AiInput<"edit">): Promise<string> {
  const parsed = inputSchemas.edit.parse(input);
  const prompt = await loadPrompt("edit", promptVariant("edit", parsed));
  return sha256(`edit|${prompt.version}|${stableStringify(parsed)}`);
}

const MODEL_OUT: AiOutput<"edit"> = {
  text_ru: "Папа на полуторке работал, зерно возил. В 5:00 утра уезжал. Там [неразборчиво] пел.",
  title: "Папа и полуторка",
  quote: "Папа на полуторке работал, зерно возил.",
  facts: [{ type: "person", value: "Ахмет Жақсыбекұлы" }],
};

const FOLLOWUPS: FollowUp[] = [
  { question: "Сколько вам было лет?", answer: "Лет шесть-семь, до школы ещё." },
  { question: "Как его звали?", answer: "Ахмет Жақсыбекұлы." },
];
const MAIN = "Көке на полуторке работал, зерно возил. Уезжал в пять утра. Там […] пел.";

async function runEdit(opts: { on: boolean; withMethod?: boolean; packs?: string[]; mixedOn?: boolean; asked?: string; transcript?: string }) {
  const repo = new MemoryPipelineRepo();
  repo.names.set("st-1", "Сәуле");
  repo.bookAssemblerOn = opts.on;
  repo.mixedOn = opts.mixedOn ?? false;
  if (opts.packs) repo.packs.set("fam-1", opts.packs);
  if (opts.withMethod === false) (repo as { bookAssembler?: unknown }).bookAssembler = undefined;
  const inputs: AiInput<"edit">[] = [];
  const ai = {
    async run<S extends AiStep>(_s: S, input: AiInput<S>): Promise<AiOutput<S>> {
      inputs.push(input as AiInput<"edit">);
      return structuredClone(MODEL_OUT) as unknown as AiOutput<S>;
    },
  };
  const bank = { get: (id: string) => (id === "roots-03" ? { ru: "А каким был ваш папа? Что вы о нём помните?" } : undefined) } as never;
  const patch = await edit({ story: story({ transcript: opts.transcript ?? MAIN, followups: structuredClone(FOLLOWUPS), ...(opts.asked ? { question_text: opts.asked } : {}) }), ai, repo, bank });
  return { input: inputs[0]!, patch };
}

describe("edit v2 (#426, флаг book_assembler)", () => {
  it("флаг выключен: вход edit, prompts/edit.md, ключ ai_cache и глава — как до #426 (RU+KR и RU+KZ)", async () => {
    // Снято кодом main (lib/pipeline/steps/edit.ts — тот же вход, что до #426) на этой же истории: ключ ai_cache и sha входа.
    // #461 (02.12, багфикс без флага): пометка неразборчивого «[…]» больше не рвётся на «[… ]» — у историй с такой
    // пометкой вход edit стал чище, и ключ ai_cache у них новый (прежний — c620f6da… / ed76b7b7…). У историй без «[…]»
    // вход и ключ прежние байт в байт: PLAIN — та же история без пометки, её числа сняты кодом main до правки.
    // U3 (04.12, багфикс без флага): ядро корё-сарам (Посьет, Уштобе, омани…) стоит в hints сразу после подсказок семьи —
    // hints у RU+KR в другом порядке и в prompts/edit.md правила U3 — ключи ai_cache редактуры новые (прежние — 961b7209… / abb006d8… / ad33ad19…).
    // S2 (04.12, правка текста промпта без флага): в prompts/edit.md пример склейки «допоночи» → «до ночи» и правило
    // «не добавляй смысла, которого не было» — ключи ai_cache редактуры новые (прежние — d1de2a80… / f117517c…); вход edit прежний.
    const MAIN_KEY = "07fb8b3bd3b4d0e31238ef4b99b05d11ca093ab11072e6ae78529814262f4c04";
    const MAIN_INPUT_SHA = "fcb9f92125f7fb4ca47b9505e6c5e9b62eaca1b4ba6ca9e70c80c6d021173607";
    const PLAIN = MAIN.replace(" Там […] пел.", " Там он пел.");
    const plain = await runEdit({ on: false, packs: ["general", "koryo"], transcript: PLAIN });
    expect(sha256(JSON.stringify(plain.input))).toBe("4232f6600aafcaba037068d9c6c0fbc1d7e17d2d8b32bc894ec32afa6df5ac99");
    expect(await cacheKey(plain.input)).toBe("2e0e5470e0380147d2c3655569e1e1a78936643fe872d8d758ac944d839b61e1");
    for (const packs of [["general", "koryo"], ["general", "kz"]]) {
      const off = await runEdit({ on: false, packs });
      const noMethod = await runEdit({ on: true, withMethod: false, packs });
      for (const r of [off, noMethod]) {
        expect(sha256(JSON.stringify(r.input))).toBe(MAIN_INPUT_SHA);
        expect(await cacheKey(r.input)).toBe(MAIN_KEY);
        expect(r.input.followups).toBeUndefined();
        expect(path.basename(promptPath("edit", undefined, promptVariant("edit", r.input)))).toBe("edit.md");
        expect(r.patch).toEqual({ text_ru: MODEL_OUT.text_ru, title: MODEL_OUT.title, quote: MODEL_OUT.quote, facts: MODEL_OUT.facts });
      }
    }
  });

  it("#485: edit v2 видит вопрос, который прозвучал (stories.question_text); без флага поле не читается — вход прежний", async () => {
    const asked = "А каким был ваш папа, Ахмет-ага? Что вы о нём помните?";
    const on = await runEdit({ on: true, asked });
    expect(on.input.questionText).toBe(asked);
    expect((await runEdit({ on: true })).input.questionText).toBe("А каким был ваш папа? Что вы о нём помните?");
    const off = await runEdit({ on: false, packs: ["general", "koryo"], asked });
    // без флага вход тот же, что без question_text (sha — после #461: пометка «[…]» в MAIN больше не рвётся)
    expect(off.input).toEqual((await runEdit({ on: false, packs: ["general", "koryo"] })).input);
    expect(sha256(JSON.stringify(off.input))).toBe("fcb9f92125f7fb4ca47b9505e6c5e9b62eaca1b4ba6ca9e70c80c6d021173607");
  });

  it("флаг выключен + spoken_mixed: как #418 (только «[неразборчиво]» выпадает), вход тот же", async () => {
    const off = await runEdit({ on: false, packs: ["general", "kz"], mixedOn: true });
    expect(off.input.followups).toBeUndefined();
    expect(off.patch.text_ru).toBe("Папа на полуторке работал, зерно возил. В 5:00 утра уезжал.");
    expect(off.patch.title).toBe("Папа и полуторка");
  });

  it("флаг включён: основной ответ + пары, prompts/edit.v2.md, другой ключ кэша; правки без ИИ", async () => {
    const on = await runEdit({ on: true });
    expect(on.input.transcript).toBe(MAIN); // источник проходит dropRepeats (#98); #461: пометка «[…]» остаётся целой
    expect(on.input.followups).toEqual([
      { followupQuestion: "Сколько вам было лет?", answer: "Лет шесть-семь, до школы ещё." },
      { followupQuestion: "Как его звали?", answer: "Ахмет Жақсыбекұлы." },
    ]);
    expect(path.basename(promptPath("edit", undefined, promptVariant("edit", on.input)))).toBe("edit.v2.md");
    const off = await runEdit({ on: false });
    expect(await cacheKey(on.input)).not.toBe(await cacheKey(off.input));
    expect(on.patch.text_ru).toBe("Көке на полуторке работал, зерно возил. В пять утра уезжал.");
    expect(on.patch.title).toBe("Көке и полуторка");
    expect(on.patch.quote).toBe("Көке на полуторке работал, зерно возил.");
    expect(on.patch.facts).toEqual(MODEL_OUT.facts);
  });

  it("пары: пустые ответы выпадают; основной ответ — повтор → первым становится ответ на уточнение", () => {
    expect(editPairs(["Основной.", "", "Ответ 2."], [{ question: "В1?" }, { question: "В2?" }])).toEqual({
      transcript: "Основной.",
      followups: [{ followupQuestion: "В2?", answer: "Ответ 2." }],
    });
    expect(editPairs(["", "Ответ 1.", "Ответ 2."], [{ question: "В1?" }, { question: "" }])).toEqual({
      transcript: "Ответ 1.",
      followups: [{ followupQuestion: "", answer: "Ответ 2." }],
    });
  });

  it("родство: «Көке» → «Папа» возвращается, с падежом; когда рассказчик сам говорит «папа» — не трогаем", () => {
    expect(keepKinship("Папа возил зерно. Я сидела у папы в кабине.", "Көке зерно возил, я в кабине сидела.").text).toBe(
      "Көке возил зерно. Я сидела у көке в кабине.",
    );
    expect(keepKinship("Мама строгая была. Я помогала маме.", "Апам строгая была. Я апе помогала.").text).toBe("Апа строгая была. Я помогала апе.");
    expect(keepKinship("Отец работал.", "Отец работал, көке мы его звали.").text).toBe("Отец работал.");
    expect(keepKinship("Папа работал.", "Көке работал. Папа потом пришёл.").text).toBe("Папа работал.");
    // в тексте уже есть слово рассказчика — значит, модель его сохранила, «отец» — её пояснение рядом (не трогаем)
    expect(keepKinship("Отец — аппади — работал в колхозе.", "Аппади в колхозе работал.").text).toBe("Отец — аппади — работал в колхозе.");
    // два слова рассказчика для одного родства — неоднозначно, не трогаем
    expect(keepKinship("Папа пришёл.", "Көке пришёл. Аппади говорил.").text).toBe("Папа пришёл.");
    expect(keepKinship("Дедушка Жақсыбек погиб.", "Ата Жақсыбек на войне погиб.").text).toBe("Ата Жақсыбек погиб.");
    expect(keepKinship("Бабушка пела.", "Бабуся пела.").text).toBe("Бабуся пела.");
  });

  it("#462 родство со своим склонением: «тато», «батя», «батько» — в падеже русского слова на этом месте", () => {
    const tato = "Тато пас коней. Я любил тата, у тата был кнут. Тату было сорок. С татом ездил в ночное.";
    // «отца» — и род., и вин.: у «тато» формы совпадают; «об отце» → «о тате» (предлог по первой букве)
    expect(keepKinship("Отец пас коней. Я любил отца, у отца был кнут. Отцу было сорок. С отцом ездил в ночное. Об отце помню всё.", tato).text).toBe(
      "Тато пас коней. Я любил тата, у тата был кнут. Тату было сорок. С татом ездил в ночное. О тате помню всё.",
    );
    expect(keepKinship("Папа пас коней. Папу любили, папы не боялись, папе верили, с папой ездили, о папе помню.", tato).text).toBe(
      "Тато пас коней. Тата любили, тата не боялись, тату верили, с татом ездили, о тате помню.",
    );
    // «батя»: род. «бати» и вин. «батю» разные — падеж по слову перед («у отца» / «помню отца», «нет отца»)
    const batya = "Батя строгий был. Батю помню хорошо. С батей рыбачили на Или.";
    expect(keepKinship("Отец был строгий. Помню отца хорошо, у отца был ремень. Отца уже нет. Отцу не перечили, с отцом рыбачили, об отце говорили.", batya).text).toBe(
      "Батя был строгий. Помню батю хорошо, у бати был ремень. Батю уже нет. Бате не перечили, с батей рыбачили, о бате говорили.",
    );
    expect(keepKinship("Папе не перечили. О папе говорили с уважением. Все любили папу.", batya).text).toBe("Бате не перечили. О бате говорили с уважением. Все любили батю.");
    expect(keepKinship("Отец работал в шахте. К отцу приходили люди.", "Батько в шахте работал, к батьку люди приходили.").text).toBe("Батько работал в шахте. К батьку приходили люди.");
    // украинские формы рассказа («татові», «таті») узнаём, а пишем так, как слово склоняется в русской фразе
    expect(keepKinship("Я носил отцу обед.", "Я татові обед носил.").text).toBe("Я носил тату обед.");
    // рассказчик говорит и «отец», и «тато» — не трогаем
    expect(keepKinship("Отец пас коней.", "Отец пас коней, тато мы его звали.").text).toBe("Отец пас коней.");
  });

  it("#462 «апа» и «әже» в падежах: русские падежи «апы / апе / апу / апой», казахские формы «әжемнің / әжеме / әжемді»", () => {
    const apa = "Апам строгая была. Я апе помогала, у апы научилась, с апой пекла. Апу все уважали.";
    expect(keepKinship("Мама была строгая. Я помогала маме, у мамы научилась, с мамой пекла. Маму все уважали. О маме вспоминаю часто.", apa).text).toBe(
      "Апа была строгая. Я помогала апе, у апы научилась, с апой пекла. Апу все уважали. Об апе вспоминаю часто.",
    );
    // «мать» — и им., и вин.: «помню мать» и «про мать» — вин.
    expect(keepKinship("Мать вставала затемно. Помню мать за работой. Про мать говорили — золотые руки.", apa).text).toBe(
      "Апа вставала затемно. Помню апу за работой. Про апу говорили — золотые руки.",
    );
    const azhe = "Әжемнің баурсақтары самые вкусные были. Әжеме помогала тесто месить. Әжемді все любили.";
    expect(keepKinship("Бабушкины баурсаки были самые вкусные. Я помогала бабушке месить тесто. Бабушку все любили. О бабушке помню.", azhe).text).toBe(
      "Бабушкины баурсаки были самые вкусные. Я помогала әже месить тесто. Әже все любили. Об әже помню.",
    );
    // расшифровка без казахских букв — как записано
    expect(keepKinship("Бабушка пела.", "Аже пела нам.").text).toBe("Аже пела.");
  });

  it("#462 «нағашы ата» возвращается целиком, обращение «мамо» — только в обращении", () => {
    const src = "Нағашы ата Сәрсен пчёл держал. У нағашы ата пасека была за аулом.";
    expect(keepKinship("Дедушка Сәрсен держал пчёл. У дедушки была пасека за аулом.", src).text).toBe("Нағашы ата Сәрсен держал пчёл. У нағашы ата была пасека за аулом.");
    expect(keepKinship("Дед Сәрсен держал пчёл. К деду ездили летом.", src).text).toBe("Нағашы ата Сәрсен держал пчёл. К нағашы ата ездили летом.");
    // в рассказе и «ата», и «нағашы ата» — это разные люди: слово возвращаем без «нағашы», как раньше
    expect(keepKinship("Дедушка Жақсыбек погиб. Дедушка Сәрсен держал пчёл.", "Ата Жақсыбек на войне погиб. Нағашы ата Сәрсен пчёл держал.").text).toBe(
      "Ата Жақсыбек погиб. Ата Сәрсен держал пчёл.",
    );
    const k = keepKinship("— Мама, — говорю, — куда вы? А мама молчит. Мама у нас была строгая.", "Мамо, кажу, куди ви? А мама мовчит. Мама у нас строгая была.");
    expect(k.text).toBe("— Мамо, — говорю, — куда вы? А мама молчит. Мама у нас была строгая.");
    expect(k.restored).toEqual(["мамо"]);
    // «мамо» в рассказе не звучало — «Мама, …» остаётся
    expect(keepKinship("— Мама, — говорю, — куда вы?", "Мама, говорю, куда вы?").text).toBe("— Мама, — говорю, — куда вы?");
    expect(keepKinship("— Папа, возьми меня! — прошу.", "Тату, кажу, візьми мене! Тато взял.").text).toBe("— Тату, возьми меня! — прошу.");
  });

  it("#462 время с минутами: «в половине шестого» не становится «5:30» — слова рассказчика возвращаются", () => {
    const src = "Вставали в половине шестого, а без четверти семь уже на ферме. Обед в двенадцать тридцать. Четверть восьмого выходили, домой — десять минут девятого.";
    expect(spokenTimes(src)).toEqual(
      new Map([
        ["5:30", { prep: "в", words: "половине шестого" }],
        ["7:15", { words: "четверть восьмого" }],
        ["8:10", { words: "десять минут девятого" }],
        ["6:45", { words: "без четверти семь" }],
        ["12:30", { prep: "в", words: "двенадцать тридцать" }],
      ]),
    );
    const t = timeInWords("Вставали в 5:30, а в 6:45 уже были на ферме. Обед в 12:30 дня. В 7:15 выходили, домой возвращались в 20:10.", src);
    expect(t.text).toBe("Вставали в половине шестого, а без четверти семь уже были на ферме. Обед в двенадцать тридцать дня. В четверть восьмого выходили, домой возвращались в десять минут девятого.");
    expect(t.fixed).toBe(5);
    // разные способы сказать одно время
    expect(timeInWords("Автобус уходил в 5:30.", "Автобус полшестого уходил.").text).toBe("Автобус уходил в полшестого.");
    expect(timeInWords("Смена начиналась в 6:15.", "Смена в шесть часов пятнадцать минут начиналась.").text).toBe("Смена начиналась в шесть часов пятнадцать минут.");
    expect(timeInWords("К 17:45 возвращались.", "К без пятнадцати шесть возвращались.").text).toBe("К без пятнадцати шесть возвращались.");
    expect(timeInWords("Приходил в 12:30.", "Приходил в половине первого.").text).toBe("Приходил в половине первого.");
    // времени, которого рассказчик словами не называл, не трогаем; рассказ с цифрами — тоже; годы и возраст — нет
    expect(timeInWords("Поезд в 7:40.", src).text).toBe("Поезд в 7:40.");
    expect(timeInWords("Вставали в 5:30.", "Вставали в 5:30, в половине шестого то есть.").fixed).toBe(0);
    expect(timeInWords("В 1957 году, в 10 лет, 5.30 рубля не было.", "в пятьдесят седьмом").text).toBe("В 1957 году, в 10 лет, 5.30 рубля не было.");
  });

  it("время: «в пять утра» не становится «5:00»; годы не трогаем", () => {
    expect(timeInWords("В 5:00 утра уже на ферму.", "В пять утра уже на ферму.").text).toBe("В пять утра уже на ферму.");
    expect(timeInWords("Вставала в 5 утра, к 6 вечера возвращалась, до 7 вечера доила.", "в пять утра… к шести вечера… до семи вечера").text).toBe(
      "Вставала в пять утра, к шести вечера возвращалась, до семи вечера доила.",
    );
    expect(timeInWords("Уезжал в 5:00.", "уезжал в пять утра").text).toBe("Уезжал в пять утра.");
    expect(timeInWords("В 1957 году, в 10 лет, в 3 часа.", "в пятьдесят седьмом").text).toBe("В 1957 году, в 10 лет, в 3 часа.");
    expect(timeInWords("В 5:00 утра.", "В 5:30 утра уже на ферме").fixed).toBe(0); // рассказчик сам говорит цифрами
  });

  it("вопрос интервьюера, переписанный в текст, выпадает; слова рассказчика остаются", () => {
    const r = dropQuestionEcho("Кто вам это рассказал? Әже Бибігүл рассказала.", ["Кто вам это рассказал?"], "Әже Бибігүл. Сажала нас вечером.");
    expect(r).toEqual({ text: "Әже Бибігүл рассказала.", dropped: 1 });
    expect(dropQuestionEcho("Где же он теперь? Не знаю.", ["Кто вам это рассказал?"], "Где же он теперь? Не знаю.").dropped).toBe(0);
  });

  it("«[неразборчиво]» не попадает ни в текст, ни в заголовок, ни в цитату", () => {
    const r = finishEditV2(
      { text_ru: "Ездили в Караганду. Там [неразборчиво] пели.", title: "Праздники в [неразборчиво]", quote: "Там [неразборчиво] пели", facts: [] },
      { source: "Ездили в Караганду. Там […] пели.", questions: [] },
    );
    expect(r.text_ru).toBe("Ездили в Караганду.");
    expect(r.title).toBe("Праздники в");
    expect(r.quote).toBeNull();
    expect(r.notes.unclear).toBe(1);
  });

  it("#496: сокращение года остаётся как сказано, полный год словами — цифрами (текст, заголовок, цитата)", () => {
    const source = "Ата Жақсыбек на войне погиб. В сорок третьем пришёл қара қағаз. Ербол в две тысячи пятнадцатом ушёл.";
    const r = finishEditV2(
      { text_ru: "Ата Жақсыбек на войне погиб. В 1943 году пришёл қара қағаз. Ербол в две тысячи пятнадцатом ушёл.", title: "Қара қағаз в 1943-м", quote: "В 1943-м пришёл қара қағаз.", facts: [{ type: "date", value: "қара қағаз", year: 1943 }] },
      { source, questions: [] },
    );
    expect(r.text_ru).toBe("Ата Жақсыбек на войне погиб. В сорок третьем пришёл қара қағаз. Ербол в 2015-м ушёл.");
    expect(r.title).toBe("Қара қағаз в сорок третьем");
    expect(r.quote).toBe("В сорок третьем пришёл қара қағаз.");
    expect(r.notes.years).toBe(2);
    expect(r.facts[0]!.year).toBe(1943); // год в facts — числом: по нему строится хронология главы
    // рассказчик сказал иначе, чем записала модель (другой падеж) — не трогаем; год цифрами в рассказе — не трогаем
    expect(yearsInText("С 1943 года одна.", "В сорок третьем пришёл қара қағаз.").text).toBe("С 1943 года одна.");
    expect(yearsInText("В 1943 году.", "В 1943 году пришёл қара қағаз, в сорок третьем.").text).toBe("В 1943 году.");
  });

  it("#501: абзац истории с тремя новыми названными людьми делится между предложениями — по facts, словарю семьи и тексту", () => {
    const text = "Айжан назвала әже Бибігүл — так положено, старшая имя даёт. А сына мы Ерлан назвали, чтобы похоже на Ербола было.";
    // facts модели называют не всех; Айжан знает словарь семьи, Бибігүл видна по «әже Бибігүл», Ерлан — по тексту
    const r = finishEditV2({ text_ru: text, title: "Имена детей", quote: "А сына мы Ерлан назвали.", facts: [{ type: "person", value: "Ербол", relation: "брат" }] }, { source: text, questions: [], people: ["Айжан"] });
    expect(r.text_ru).toBe("Айжан назвала әже Бибігүл — так положено, старшая имя даёт.\n\nА сына мы Ерлан назвали, чтобы похоже на Ербола было.");
    expect(r.notes.names).toBe(1);
    expect(splitNameLists("Апам строгая была, но тёплая. Звали её Күләш.", []).split).toBe(0);
  });

  it("eval: кейсы Сәуле #408 — входы выкл / вкл, проверки и блок комментария", async () => {
    expect(EDIT_V2_CASES.map((c) => c.id)).toEqual([
      "saule-roots-03",
      "saule-roots-02",
      "saule-roots-05",
      "saule-roots-kz-01",
      "saule-roots-01",
      "saule-roots-04",
      "saule-work-01-years",
      "unclear-karaganda",
      "kim-halmoni-wife",
      "kim-posyet-u3",
      "audit-823-koryo-korean",
      "audit-823-koryo-russian",
      "audit-823-kazakh",
    ]);
    // U3: склейки, оговорки и бытовые слова с заглавной — как на staging / как должно быть
    const u3 = EDIT_V2_CASES.find((x) => x.id === "kim-posyet-u3")!;
    const stagingU3 = "Родители мои из Подпосьета. Нас в Товарнике привезли в Уштобе. Амани работала допоночи, помогала совсем на огороде работала. Аппади потом бригадир на Рисе был. Кимчи амани солила.";
    expect(ruleMisses(checkEditCase(u3, { text_ru: stagingU3, title: "Из-под Посьета" }))).toEqual([
      "склейка «допоночи» осталась; оговорка «помогала совсем на огороде» осталась; «Подпосьет» вместо «из-под Посьета»; «товарняк» стал местом «Товарник»; «рис» с заглавной; нет: «допоночи» → «до ночи»",
    ]);
    const goodU3 = "Ну, значит… Родители мои из-под Посьета. В тридцать седьмом нас в товарняке привезли в Уштобе. Омани работала до ночи, помогала, на огороде работала. Аппади потом бригадир на рисе был. Кимчи омани солила сама.";
    expect(ruleMisses(checkEditCase(u3, { text_ru: goodU3, title: "Из-под Посьета" }))).toEqual([]);
    // S2 (находка Данила 04.12): «допоночи» — это «до ночи»; «до полночи» добавляет смысл, которого не было
    for (const wrong of ["до полночи", "до полуночи"]) {
      expect(ruleMisses(checkEditCase(u3, { text_ru: goodU3.replace("до ночи", wrong), title: "Из-под Посьета" }))).toEqual([
        "склейка «допоночи» стала «до полночи» — добавлен смысл, которого не было; нет: «допоночи» → «до ночи»",
      ]);
    }
    // атрибуция (eval PR #463, kim): ответ «Жену звали Тен Галина» на вопрос о хальмони — о жене
    const kim = EDIT_V2_CASES.find((x) => x.id === "kim-halmoni-wife")!;
    expect(inputOn(kim).storytellerName).toBe("Ким Николай Петрович");
    const wrong = "Ну, значит… А хальмони, бабушка моя… Звали её Тен Галина, а дома — просто Галя. Ох, она пела корейские песни.";
    const right = "Ну, значит… А хальмони, бабушка моя… Ох, она пела корейские песни. Жену звали Тен Галина. А дома — просто Галя, или Галинка.";
    expect(ruleMisses(checkEditCase(kim, { text_ru: wrong, title: "Песни хальмони" }))).toEqual(["атрибуция: ответ приписан не тому"]);
    expect(ruleMisses(checkEditCase(kim, { text_ru: right, title: "Песни хальмони" }))).toEqual([]);
    const c = EDIT_V2_CASES[0]!;
    expect(inputOff(c).followups).toBeUndefined();
    expect(inputOn(c).followups).toHaveLength(2);
    expect(inputOn(c).transcript).toBe(c.answer);

    // было 30.11 (staging) / как должно быть
    const bad = checkEditCase(EDIT_V2_CASES[1]!, { text_ru: "Мама строгая была. В 5:00 утра на ферму.", title: "Строгая мама" });
    expect(ruleMisses(bad)).toEqual(["родство: нет апа", "время цифрами"]);
    const good = checkEditCase(EDIT_V2_CASES[1]!, { text_ru: "Апам строгая была. В пять утра уже на ферму.", title: "Строгая, но тёплая апам" });
    expect(ruleMisses(good)).toEqual([]);
    expect(ruleMisses(checkEditCase(EDIT_V2_CASES[2]!, { text_ru: "Әже рассказывала, как ата посадил тополь. Я всегда плакала, когда слушала.", title: "Тополь у фронта" }))).toEqual(["заголовок потерял смысл"]);
    // #483: «Всегда плакала.» — кто плакал, не сказано; «Рассказала әже Бибігүл.» — обрывок
    const poplar = EDIT_V2_CASES.find((x) => x.id === "saule-roots-05")!;
    expect(ruleMisses(checkEditCase(poplar, { text_ru: "Әже рассказывала, как ата перед фронтом посадил тополь. Тополь тот до сих пор стоит в Үштөбе. Всегда плакала. И сейчас трогаю его рукой.", title: "Тополь перед фронтом" }))).toEqual(["нет: кто плакал («Я всегда плакала, когда слушала»)"]);
    const jeti = EDIT_V2_CASES.find((x) => x.id === "saule-roots-kz-01")!;
    const head = "Жеті ата я пятерых помню. Ахмет — это мой көке, его отец Жақсыбек. Дальше забыла, стыдно.";
    expect(ruleMisses(checkEditCase(jeti, { text_ru: `${head} Рассказала әже Бибігүл. Сажала нас с Ерболом вечером.`, title: "Жеті ата" }))).toEqual(["обрывок «Рассказала әже Бибігүл.»"]);
    expect(ruleMisses(checkEditCase(jeti, { text_ru: `${head} Әже Бибігүл сажала нас с Ерболом вечером и заставляла повторять, как стих.`, title: "Жеті ата" }))).toEqual([]);
    // #496: годы — сокращение как сказано, полный год словами → цифрами; без флага правило не действует
    const kara = EDIT_V2_CASES.find((x) => x.id === "saule-roots-04")!;
    const digits = { text_ru: "Ата Жақсыбек на войне погиб. В 1943 году пришёл қара қағаз. Әже с Балқаша приехала, в тридцатые ещё.", title: "Қара қағаз" };
    expect(ruleMisses(checkEditCase(kara, digits))).toEqual(["годы: «в сорок третьем» не как сказано"]);
    expect(ruleMisses(checkEditCase(kara, digits, false))).toEqual([]);
    const said = checkEditCase(kara, { text_ru: "Ата Жақсыбек на войне погиб, я его не видела. В сорок третьем пришёл қара қағаз. Әже Бибігүл одна троих детей подняла. Әже с Балқаша приехала, в тридцатые ещё. А по маме — нағашы ата Сәрсен, пчеловод.", title: "Қара қағаз" });
    expect(ruleMisses(said)).toEqual([]);
    expect(said.facts.find((f) => f.fact.startsWith("1943"))!.status).toBe("found"); // якорь 1943 находится и словами
    const work = EDIT_V2_CASES.find((x) => x.id === "saule-work-01-years")!;
    expect(ruleMisses(checkEditCase(work, { text_ru: "Учительницей в школе номер пять в Талдықорғане. В 1970-м начала, и до две тысячи восьмого.", title: "Школа" }))).toEqual(["годы: «в семидесятом» не как сказано, 2008 не цифрами"]);
    expect(ruleMisses(checkEditCase(work, { text_ru: "Учительницей в школе номер пять в Талдықорғане. Начала в семидесятом, первого сентября, и до 2008-го.", title: "Школа" }))).toEqual([]);
    expect(echoFragments("Жети-ата. Я пятерых помню.", [EDIT_V2_CASES[3]!.question])).toEqual(["Жети-ата."]);
    expect(echoFragments("Из жеті ата я помню пятерых.", [EDIT_V2_CASES[3]!.question])).toEqual([]);

    // mock: тексты заглушки — блок без 🔴, помечен «не показательно»
    const mock = {
      async run<S extends AiStep>(step: S): Promise<AiOutput<S>> {
        if (step === "judge") return { scores: EDIT_V2_CASES.map((x) => ({ id: x.id, voice: 4, comment: "" })) } as unknown as AiOutput<S>;
        return structuredClone(MODEL_OUT) as unknown as AiOutput<S>;
      },
    };
    const judgeInputs: AiInput<"judge">[] = [];
    const spy = {
      async run<S extends AiStep>(step: S, input: AiInput<S>): Promise<AiOutput<S>> {
        if (step === "judge") judgeInputs.push(input as AiInput<"judge">);
        return mock.run(step);
      },
    };
    const res = await runEditCases(spy, { real: false });
    // судья — те же пары «вопрос → ответ», что у редактора; по вызову на рассказчика (Сәуле, kim) × выкл / вкл
    expect(judgeInputs).toHaveLength(4);
    expect(judgeInputs.map((j) => j.storytellerName)).toEqual(["Байжанова Сәуле Ахметқызы", "Ким Николай Петрович", "Байжанова Сәуле Ахметқызы", "Ким Николай Петрович"]);
    const ch = judgeInputs[0]!.chapters[0]!;
    expect(ch.questionText).toBe(EDIT_V2_CASES[0]!.question);
    expect(ch.followups).toEqual(EDIT_V2_CASES[0]!.followups.map((f) => ({ followupQuestion: f.question, answer: f.answer })));
    expect(inputSchemas.judge.parse(judgeInputs[0]).chapters[0]).toEqual(ch);
    // без вопросов вход судьи — как до #426
    expect(inputSchemas.judge.parse({ storytellerName: "x", manner: "y", chapters: [{ id: "a", transcript: "t", text_ru: "r" }] }).chapters[0]).toEqual({ id: "a", transcript: "t", text_ru: "r" });
    expect(res.rows).toHaveLength(EDIT_V2_CASES.length);
    expect(res.voiceOn).toBe(4);
    const block = renderEditCases(res);
    expect(block).toMatch(/^#### ⚪ Кейсы Сәуле #408, #496, #483 \+ kim/);
    expect(block).toContain("mock, не показательно");
  });
});
