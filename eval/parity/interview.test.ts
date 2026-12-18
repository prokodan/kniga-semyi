// [Л7-аудит] Матрица паритета, шаг «интервью»: язык рассказа × пакет традиций × interview_lang_full × lang_live.
// Настоящий движок интервью (lib/interview/engine.ts) на хранилище в памяти, ИИ — заглушка проекта (mock): её мостик и
// уточнение — по-русски, поэтому тест проверяет именно слой выдачи движка «на языке рассказа» (каталог фраз, тексты банка).
import { beforeEach, describe, expect, it, vi } from "vitest";
import { packQuestionText } from "@/content/packs";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { bankForPacks } from "@/lib/interview/bank";
import { readFileSync } from "node:fs";
import { TOUCH_GRACE_LONG_MS, TOUCH_LONG_WORDS, createInterview, touchGrace, type AnswerResult, type QuestionView, type StartResult } from "@/lib/interview/engine";
import { resolveName } from "@/lib/interview/names";
import { detectName, familyPlaces } from "@/lib/interview/spine";
import type { PhraseLang } from "@/lib/interview/phrases";
import { detectSignal, griefPause, saysDeath, wordCount } from "@/lib/interview/policy";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { ISSUES, PACKS, SAMPLES, STORY_LANGS, looksRussian, packsOf, scriptFits, type Pack, type StoryLang } from "./dims";

beforeEach(() => void vi.spyOn(console, "info").mockImplementation(() => {})); // служебный вывод движка — не в отчёт CI

/** Довесок к образцу: ответ длиннее 35 слов на любом языке — чтобы заглушка ИИ не считала его «коротким» (её порог — 25). */
const PAD: Record<StoryLang, string> = {
  ru: " Мы жили дружно, много работали и всегда помогали соседям, так было принято.",
  kk: " Біз тату тұрдық, көп жұмыс істедік, көршілерге әрдайым көмектестік, солай үйренгенбіз, бәрі есімде әлі күнге дейін.",
  ko: " 우리는 사이좋게 살았고 일을 많이 했고 이웃을 늘 도왔다. 그때는 다들 그렇게 살았다. 지금도 다 기억이 난다.",
  en: " We got along well.",
  uk: " Ми жили дружно, багато працювали і завжди допомагали сусідам, так було заведено.",
  tr: " Hep birlikte iyi geçinirdik, çok çalışırdık ve komşulara her zaman yardım ederdik, öyle görmüştük.",
};
const answerIn = (lang: StoryLang) => SAMPLES[lang].text + PAD[lang];

function world(o: { pack: Pack; lang: () => PhraseLang; live?: boolean }) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam-1", "tok-1", ["st-1"]);
  repo.packs.set("fam-1", packsOf(o.pack));
  return createInterview({ ai: router, repo, questionLang: async () => o.lang(), ...(o.live === undefined ? {} : { langLive: async () => o.live! }) });
}

/** Что рассказчик видит и слышит: вопрос (у kk — казахская строка вопроса), приветствие, мостик, уточнение, сообщения. */
function heard(r: StartResult | AnswerResult, lang: StoryLang): { what: string; text: string }[] {
  const out: { what: string; text: string }[] = [];
  const o = r as unknown as Record<string, unknown>;
  const q = (o.question ?? o.nextQuestion) as QuestionView | null | undefined;
  if (q) out.push({ what: `вопрос ${q.id}`, text: lang === "kk" ? (q.kk ?? q.ru) : q.ru });
  for (const k of ["greeting", "bridge", "text", "message"]) if (typeof o[k] === "string" && o[k]) out.push({ what: k, text: o[k] as string });
  for (const k of ["offer", "paywall"]) if (o[k] && typeof (o[k] as { message?: string }).message === "string") out.push({ what: k, text: (o[k] as { message: string }).message });
  return out;
}

async function talk(o: { pack: Pack; lang: StoryLang; full: boolean }) {
  // без interview_lang_full движку язык не передают — продукт всегда отвечает "ru" (lib/voice/lang-voice.ts → recordAskLang)
  const interview = world({ pack: o.pack, lang: () => (o.full ? o.lang : "ru") });
  const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
  const all = [heard(s, o.lang)];
  for (let i = 0; i < 6; i++) all.push(heard(await interview.submitAnswer(s.sessionId, { text: answerIn(o.lang) }), o.lang));
  return all.flat();
}

describe("матрица · интервью: interview_lang_full включён — всё, что слышит рассказчик, на языке рассказа", () => {
  for (const lang of STORY_LANGS) {
    for (const pack of PACKS) {
      const name = `рассказ ${lang}, пакет ${pack}: вопрос, приветствие, мостик, уточнение — без русского`;
      const body = async () => {
        const lines = await talk({ pack, lang, full: true });
        expect(lines.length).toBeGreaterThan(8);
        const leaks = lines.filter((l) => looksRussian(l.text, lang)).map((l) => `${l.what}: ${l.text}`);
        expect(leaks).toEqual([]);
        if (lang !== "ru") expect(lines.filter((l) => !scriptFits(l.text, lang)).map((l) => `${l.what}: ${l.text}`)).toEqual([]);
        expect(lines.filter((l) => !l.text.trim())).toEqual([]);
      };
      // Л8d: слои ua × kk / ko (A-19, #1409) и kz × ko (#1365) переведены — без исключений
      it(name, body);
    }
  }
});

describe("матрица · интервью: interview_lang_full выключен — фразы движка как раньше (по-русски)", () => {
  for (const lang of STORY_LANGS) {
    for (const pack of PACKS) {
      it(`рассказ ${lang}, пакет ${pack}: приветствие и мостики — те же, что у русского рассказчика`, async () => {
        const [mine, ru] = await Promise.all([talk({ pack, lang, full: false }), talk({ pack, lang: "ru", full: false })]);
        const phrases = (xs: typeof mine) => xs.filter((l) => l.what === "greeting" || l.what === "bridge").map((l) => l.text);
        expect(phrases(mine).slice(0, 2)).toEqual(phrases(ru).slice(0, 2));
      });
    }
  }
});

describe("матрица · интервью: lang_live — смена языка на лету", () => {
  const targets = STORY_LANGS.filter((l) => l !== "ru");
  for (const to of targets) {
    it(`ru → ${to}: lang_live включён — следующий вопрос уже на новом языке`, async () => {
      let lang: PhraseLang = "ru";
      const interview = world({ pack: "general", lang: () => lang, live: true });
      const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
      expect(looksRussian(s.question.ru, to) || to === "kk").toBe(true); // начали по-русски
      lang = to;
      const next = heard(await interview.submitAnswer(s.sessionId, { text: answerIn("ru") }), to);
      expect(next.length).toBeGreaterThan(0);
      expect(next.filter((l) => looksRussian(l.text, to)).map((l) => `${l.what}: ${l.text}`)).toEqual([]);
    });

    it(`ru → ${to}: lang_live выключен — язык сессии прежний до конца сессии`, async () => {
      let lang: PhraseLang = "ru";
      const interview = world({ pack: "general", lang: () => lang, live: false });
      const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
      lang = to;
      const r = await interview.submitAnswer(s.sessionId, { text: answerIn("ru") });
      const bridge = (r as { bridge?: string }).bridge ?? "";
      expect(bridge).toMatch(/[а-яё]/i);
      expect(looksRussian(bridge, "en")).toBe(true);
    });
  }

  it("обратно на русский: фразы снова русские", async () => {
    let lang: PhraseLang = "en";
    const interview = world({ pack: "general", lang: () => lang, live: true });
    const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
    expect(scriptFits(s.greeting, "en")).toBe(true);
    lang = "ru";
    const r = await interview.submitAnswer(s.sessionId, { text: answerIn("en") });
    expect((r as { bridge?: string }).bridge ?? "").toMatch(/[а-яё]/i);
  });
});

describe("матрица · интервью: у каждого вопроса банка есть текст на языке рассказа", () => {
  const textOf = (packs: string[], q: { id: string; kk?: string; ko?: string }, lang: StoryLang) =>
    lang === "kk" ? q.kk : lang === "ko" ? (packQuestionText(packs, q.id, "ko") ?? q.ko) : packQuestionText(packs, q.id, lang as "en" | "uk" | "tr");
  for (const lang of STORY_LANGS.filter((l) => l !== "ru")) {
    for (const pack of PACKS) {
      const packs = packsOf(pack);
      const missing = () => bankForPacks(packs, "ru", { bookAssembler: true }).all().filter((q) => !textOf(packs, q, lang)?.trim()).map((q) => q.id);
      // Л8d: kz × ko (#1365), koryo × kk / uk, ua × kk / ko (A-19, #1409) — тексты есть; вычитка — носителям
      it(`рассказ ${lang}, пакет ${pack}: вопросов без текста нет`, () => expect(missing()).toEqual([]));
    }
  }
});

// ── Сигналы ответа: отказ, эмоция, смерть близкого, «да / нет» — параллельные фразы на шести языках ──

const REFUSE: Record<StoryLang, string[]> = {
  ru: ["Не хочу об этом говорить.", "Давайте пропустим этот вопрос."],
  kk: ["Бұл туралы айтқым келмейді.", "Бұл сұрақты өткізіп жіберейік."],
  ko: ["그 얘기는 하고 싶지 않아요.", "이 질문은 넘어가요."],
  en: ["I don't want to talk about that.", "Let's skip this question."],
  uk: ["Не хочу про це говорити.", "Давайте пропустимо це питання."],
  tr: ["Bunu anlatmak istemiyorum.", "Bu soruyu geçelim."],
};
const WONT_TELL: Record<StoryLang, string> = { ru: "Об этом не буду рассказывать.", kk: "Ол жайында айтпаймын.", ko: "그건 말하지 않을게요.", en: "I'd rather not say.", uk: "Про це не розповідатиму.", tr: "Bunu anlatmayacağım." };
const NEXT_PLEASE: Record<StoryLang, string> = { ru: "Следующий вопрос, пожалуйста.", kk: "Келесі сұрақ, өтінемін.", ko: "다음 질문으로 가요.", en: "Next question, please.", uk: "Наступне питання, будь ласка.", tr: "Sonraki soru, lütfen." };
const EMOTION: Record<StoryLang, string[]> = {
  ru: ["Тяжело вспоминать.", "(плачет)", "Простите, я сейчас.", "Слёзы наворачиваются."],
  kk: ["Еске алу қиын.", "(жылайды)", "Кешіріңіз, сәл тоқтайық.", "Көзіме жас келді."],
  ko: ["기억하기 너무 힘들어요.", "(울음)", "죄송해요, 잠깐만요.", "눈물이 나요."],
  en: ["It's hard to remember.", "(crying)", "Sorry, I need a moment.", "Tears are coming."],
  uk: ["Важко згадувати.", "(плаче)", "Вибачте, я зараз.", "Сльози навертаються."],
  tr: ["Hatırlamak çok zor.", "(ağlıyor)", "Özür dilerim, bir dakika.", "Gözlerim doldu."],
};
const DEATH: Record<StoryLang, string> = { ru: "Мама умерла в сорок третьем.", kk: "Анам қырық үшінші жылы қайтыс болды.", ko: "어머니는 43년에 돌아가셨어요.", en: "My mother died in forty-three.", uk: "Мама померла в сорок третьому.", tr: "Annem kırk üçte vefat etti." };
const YES: Record<StoryLang, string> = { ru: "Да, верно.", kk: "Иә, дұрыс.", ko: "네, 맞아요.", en: "Yes, that's right.", uk: "Так, правильно.", tr: "Evet, doğru." };
const NO: Record<StoryLang, string> = { ru: "Нет, Бастобе.", kk: "Жоқ, Бастөбе.", ko: "아니요, 바스토베예요.", en: "No, Bastobe.", uk: "Ні, Бастобе.", tr: "Hayır, Bastobe." };
const GUESS: Record<StoryLang, [string, string]> = { ru: ["Уштобе", "Бастобе"], kk: ["Үштөбе", "Бастөбе"], ko: ["우슈토베", "바스토베"], en: ["Ushtobe", "Bastobe"], uk: ["Уштобе", "Бастобе"], tr: ["Uştobe", "Bastobe"] };
const guess = (lang: StoryLang) => ({ heard: GUESS[lang][0], guess: GUESS[lang][0], kind: "place" }) as never;

describe("сигналы ответа на шести языках", () => {
  it.each(STORY_LANGS)("%s: отказ — коротко, в конце длинного рассказа и в начале", (lang) => {
    for (const t of REFUSE[lang]) {
      expect(detectSignal(t), t).toBe("refuses");
      expect(detectSignal(`${SAMPLES[lang].text} ${t}`), `в конце рассказа: ${t}`).toBe("refuses");
      expect(detectSignal(`${t} ${SAMPLES[lang].text}`), `в начале рассказа: ${t}`).toBe("refuses");
    }
  });

  it.each(STORY_LANGS)("%s: эмоция и пауза, смерть близкого", (lang) => {
    for (const t of EMOTION[lang]) {
      expect(detectSignal(t), t).toBe("emotional");
      expect(griefPause(t), t).toBe(true);
    }
    expect(saysDeath(DEATH[lang])).toBe(true);
    expect(detectSignal(SAMPLES[lang].text)).toBeNull(); // обычный рассказ — не сигнал
  });

  it.each(STORY_LANGS)("%s: «да» оставляет догадку, «нет, <слово>» берёт названное", (lang) => {
    expect(resolveName(YES[lang], guess(lang), { anyLetters: true })).toBe(GUESS[lang][0]);
    expect(resolveName(NO[lang], guess(lang), { anyLetters: true })).toBe(GUESS[lang][1]);
  });

  it("смешанная речь ru + kk в одном ответе: отказ слышен", () => {
    expect(detectSignal("Ой, бұл туралы айтқым келмейді, давайте дальше.")).toBe("refuses");
    expect(detectSignal("Жоқ, не хочу об этом.")).toBe("refuses");
  });

  it("слово «нет / no» само по себе и «no» как определение — не отказ", () => {
    for (const t of ["Нет.", "Жоқ.", "아니요.", "No.", "Ні.", "Hayır.", "There was no school in our village and no one could read."]) expect(detectSignal(t), t).toBeNull();
  });

  // A-13 (#1405) исправлена в Л8c: uk «Про це не розповідатиму», «Следующий вопрос» — отказ на всех шести языках
  for (const lang of STORY_LANGS) {
    it(`${lang}: «${WONT_TELL[lang]}» — отказ · ${ISSUES.A13}`, () => expect(detectSignal(WONT_TELL[lang])).toBe("refuses"));
  }

  it(`«Следующий вопрос, пожалуйста» — одинаково на шести языках · ${ISSUES.A13}`, () => {
    const seen = STORY_LANGS.map((l) => detectSignal(NEXT_PLEASE[l]));
    expect(new Set(seen).size).toBe(1);
  });
});

describe("правило имён: имя, названное в ответе, не переспрашивается", () => {
  for (const lang of STORY_LANGS) {
    const name = `${lang}: «отца звали …» сказано — вопроса «как звали отца?» нет`;
    const body = async () => {
      const interview = world({ pack: "general", lang: () => lang });
      const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
      let at = s.question.id;
      const asked: string[] = [];
      for (let i = 0; i < 8; i++) {
        const r = await interview.submitAnswer(s.sessionId, { text: answerIn(lang) });
        if (r.type === "followup" && at === "roots-03") asked.push(r.text); // roots-03 — вопрос об отце
        const q = (r as { question?: QuestionView; nextQuestion?: QuestionView | null }).question ?? (r as { nextQuestion?: QuestionView | null }).nextQuestion;
        if (q) at = q.id;
      }
      expect(asked).toEqual([]);
    };
    // A-07 (#1400) исправлена в Л8c: родство и «имя названо» на kk / ko / en / uk (lib/interview/lang-kin.ts)
    it(lang === "ru" || lang === "uk" ? name : `${name} · ${ISSUES.A07}`, body);
  }
});

describe("правило имён: имя отца из ответа о маме — не имя мамы (#1428)", () => {
  const MOTHER: Record<StoryLang, string> = { ru: "Анна", kk: "Күләш", ko: "순옥", en: "Anna", uk: "Ганна", tr: "Ayşe" };
  for (const lang of STORY_LANGS) {
    it(`${lang}: ответ о маме называет отца — в слоте мамы не его имя, маму спрашивают`, async () => {
      const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
      const repo = new MemoryInterviewRepo();
      repo.addFamily("fam-1", "tok-1", ["st-1"]);
      repo.packs.set("fam-1", packsOf("general"));
      const interview = createInterview({ ai: router, repo, questionLang: async () => lang });
      const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
      const slots = () => ([...repo.sessions.values()][0]!.state as { spine?: { slots?: Record<string, { value: string }> } }).spine?.slots ?? {};
      let at = s.question.id;
      let askedMother = false;
      for (let i = 0; i < 10 && at !== "roots-03"; i++) {
        const text = askedMother ? MOTHER[lang] : SAMPLES[lang].text;
        const r = await interview.submitAnswer(s.sessionId, { text });
        expect(slots()["R3.name"]?.value, `шаг ${i}, вопрос ${at}`).not.toBe(SAMPLES[lang].father);
        if (r.type === "followup" && at === "roots-02" && !askedMother) askedMother = true;
        const q = (r as { question?: QuestionView; nextQuestion?: QuestionView | null }).question ?? (r as { nextQuestion?: QuestionView | null }).nextQuestion;
        if (q) at = q.id;
      }
      expect(askedMother).toBe(true);
      expect(slots()["R3.name"]?.value).toBe(MOTHER[lang]);
      expect(slots()["R4.name"]?.value).toBe(SAMPLES[lang].father);
    });
  }
});

// [Л11a] #1444: на «А как звали вашу маму?» ответили без имени — место не ложится в слот имени (ru-путь: правка разрешена, баг данных)
describe("правило имён: место в ответе на вопрос об имени — не имя (#1444)", () => {
  /** Ответ без имени: место после предлога (шаблон) — словарь мест семьи не нужен. kk, ko и tr предлогов не имеют (место — с окончанием) — у них только словарь. */
  const AFTER_PREP: Partial<Record<StoryLang, string>> = { ru: "Я родилась в 1941 году в Уштобе.", en: "I was born in 1941 in Ushtobe.", uk: "Я народилася в 1941 році в Уштобе." };
  /** Ответ без имени: место отдельным словом — его знает словарь мест семьи (анкета: место рождения). */
  const BARE: Record<StoryLang, string> = { ru: "Уштобе, там мы и жили.", kk: "Үштөбе, сонда тұрдық.", ko: "우슈토베예요.", en: "Ushtobe, that's where we lived.", uk: "Уштобе, там ми й жили.", tr: "Uştobe, orada yaşadık." };
  const cases = STORY_LANGS.flatMap((lang) => [
    ...(AFTER_PREP[lang] ? [{ lang, text: AFTER_PREP[lang]!, card: false }] : []),
    { lang, text: BARE[lang], card: true },
  ]);
  it("имя рядом со словом-местом остаётся именем: «Алма» — не «Алматы», «Анна» после «звали»; место с окончанием — место", () => {
    const places = familyPlaces({ birth_place: "Алматы", slots: {} });
    expect(detectName("Алма.", true, places)).toBe("Алма");
    expect(detectName("Её звали Анна, она из Ташкента.", true, places)).toBe("Анна");
    expect(detectName("В Ташкенте. Анна.", true, places)).toBe("Анна");
    expect(detectName("Москве.", true, places)).toBeNull(); // Москва — место глоссария, падежная форма
    expect(detectName("Алматы.", true, places)).toBeNull();
  });
  for (const { lang, text, card } of cases) {
    it(`${lang}: «${text}»${card ? " (место из анкеты)" : ""} — в слоте имени мамы нет места`, async () => {
      const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
      const repo = new MemoryInterviewRepo();
      repo.addFamily("fam-1", "tok-1", ["st-1"]);
      repo.packs.set("fam-1", packsOf("general"));
      if (card) repo.cards.set("st-1", { birthPlace: SAMPLES[lang].place } as never);
      const interview = createInterview({ ai: router, repo, questionLang: async () => lang });
      const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
      const slots = () => ([...repo.sessions.values()][0]!.state as { spine?: { slots?: Record<string, { value: string }> } }).spine?.slots ?? {};
      let at = s.question.id;
      let answered = false;
      for (let i = 0; i < 10 && !answered; i++) {
        const r = await interview.submitAnswer(s.sessionId, { text: SAMPLES[lang].text });
        if (r.type === "followup" && at === "roots-02") {
          await interview.submitAnswer(s.sessionId, { text });
          answered = true;
        }
        const q = (r as { question?: QuestionView; nextQuestion?: QuestionView | null }).question ?? (r as { nextQuestion?: QuestionView | null }).nextQuestion;
        if (q) at = q.id;
      }
      expect(answered, "вопрос об имени мамы прозвучал").toBe(true);
      expect(slots()["R3.name"]?.value ?? null).toBeNull();
    });
  }
});

describe("пустой и очень короткий ответ", () => {
  it.each(STORY_LANGS)("%s: ответ из одного слова — движок отвечает на языке рассказа; пустой ответ не принимается", async (lang) => {
    const one: Record<StoryLang, string> = { ru: "Да.", kk: "Иә.", ko: "네.", en: "Yes.", uk: "Так.", tr: "Evet." };
    const interview = world({ pack: "general", lang: () => lang });
    const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
    // пустой ответ движок отклоняет одинаково на всех языках (текст ошибки — по-русски: это сообщение сервера, см. отчёт A-11)
    for (const empty of ["", "   "]) await expect(interview.submitAnswer(s.sessionId, { text: empty })).rejects.toThrow();
    const lines = heard(await interview.submitAnswer(s.sessionId, { text: one[lang] }), lang);
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.filter((l) => looksRussian(l.text, lang)).map((l) => l.text)).toEqual([]);
  });

  it("счёт слов видит буквы всех шести языков (казахские, украинские, хангыль, апостроф; ТР2 — турецкие и суффикс через апостроф)", () => {
    expect(wordCount("Bunu anlatmak istemiyorum")).toBe(3);
    expect(wordCount("Uştobe'de doğdum, babam ekip başıydı")).toBe(5);
    expect(wordCount("Бұл туралы айтқым келмейді")).toBe(4);
    expect(wordCount("Не пам'ятаю, що було")).toBe(4);
    expect(wordCount("기억이 안 나요")).toBe(3);
    expect(wordCount("I don't remember")).toBe(3);
  });
});

describe("пороги в словах движка — с коэффициентом языка (#1426)", () => {
  it("в engine.ts пороги не сравниваются с сырым числом слов: только answerWords (wordsFor)", () => {
    const src = readFileSync("lib/interview/engine.ts", "utf8");
    expect(src.match(/wordCount\(/g) ?? []).toEqual([]);
  });

  it("длинная реплика: одинаковый по смыслу рассказ — одна и та же пауза touch на ru и на ko", () => {
    const ru = Array.from({ length: TOUCH_LONG_WORDS }, () => "слово").join(" ");
    const ko = Array.from({ length: Math.ceil(TOUCH_LONG_WORDS / 1.5) }, () => "이야기").join(" ");
    expect(touchGrace(ru)).toBe(TOUCH_GRACE_LONG_MS);
    expect(touchGrace(ko)).toBe(TOUCH_GRACE_LONG_MS);
    expect(touchGrace(Array.from({ length: TOUCH_LONG_WORDS - 1 }, () => "слово").join(" "))).not.toBe(TOUCH_GRACE_LONG_MS); // ru — как было
  });
});
