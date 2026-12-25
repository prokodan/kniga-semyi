// Л2a (#1278): отказ, эмоции, горе, смерть и «да / нет» переспроса по-корейски, по-английски, по-украински (+ kk «иә / жоқ»).
// Правило как в русском и казахском: только 1-е лицо настоящего; чужой отказ в рассказе — не отказ. Порог «длинного рассказа» —
// тот же (REFUSE_STORY_WORDS = 25, решает engine через wordCount). Фразы — вымышленные, на вычитку носителем (PR Л2a).
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { createInterview } from "./engine";
import { resolveName } from "./names";
import { refusalZones } from "./multi";
import { detectSignal, griefPause, isRepeatFollowup, kkTopicRefusal, REFUSE_STORY_WORDS, saysDeath, wordCount, type SessionState } from "./policy";
import { MemoryInterviewRepo } from "./repo";

const expectAll = (phrases: string[], signal: "refuses" | "emotional" | null) => {
  for (const t of phrases) expect(detectSignal(t), `«${t}»`).toBe(signal);
};

describe("2В (#2016): украинский порядок слов", () => {
  it("«Не хочу я про це говорити», «Не хочеться про це згадувати» — отказ; «мамі не хотілося» — рассказ", () => {
    for (const t of ["Не хочу я про це говорити.", "Не хочеться про це згадувати.", "Давайте краще про інше."]) expect(detectSignal(t), t).toBe("refuses");
    expect(detectSignal("Мамі не хотілося про це говорити.")).toBeNull();
  });
});

describe("отказ: ko, en, uk", () => {
  it("en: «I don't want to talk about it» и формы — отказ", () => {
    expectAll(
      [
        "I don't want to talk about it.",
        "I don’t want to talk about that.",
        "I do not want to remember this.",
        "I'd rather not.",
        "I would rather not talk about it.",
        "No, I don't want to.",
        "Don't want to.",
        "I won't answer that.",
        "Please don't ask me about that.",
        "No comment.",
        "Let's move on.",
        "Can we skip this?",
        "Skip this question.",
        "Next question, please.",
      ],
      "refuses",
    );
  });
  it("en: 3-е лицо и прошедшее — рассказ, не отказ", () => {
    expectAll(
      [
        "My mother didn't want to talk about the war.",
        "She doesn't want to remember those years, she says.",
        "We moved on to Almaty in 1962.",
        "He would skip school to go fishing with his brothers.",
        "I didn't want to talk about it back then, but now I can.",
        "I don't remember the exact year, maybe 1955.",
      ],
      null,
    );
  });
  it("ko: 말하고 싶지 않아요, 얘기하기 싫어요, 넘어가요, 묻지 마세요 — отказ", () => {
    expectAll(
      [
        "그 얘기는 하고 싶지 않아요.",
        "말하고 싶지 않아요.",
        "그건 이야기하고 싶지 않습니다.",
        "기억하고 싶지 않아요.",
        "말하기 싫어요.",
        "얘기 안 할래요.",
        "대답하지 않을게요.",
        "묻지 마세요.",
        "다음으로 넘어가요.",
        "넘어갈게요.",
        "건너뛰어 주세요.",
        "다른 얘기 해요.",
        "다음 질문요.",
        "아니요, 패스.",
      ],
      "refuses",
    );
  });
  it("ko: 3-е лицо и прошедшее — рассказ, не отказ", () => {
    expectAll(
      [
        "어머니는 전쟁 이야기를 하고 싶어하지 않으셨어요.",
        "아버지는 그 얘기를 하기 싫어하셨어요.",
        "그해 겨울에 우리는 강을 건너 넘어갔어요.",
        "기억이 잘 안 나요, 아마 오십오 년쯤이었어요.",
        "그때는 그 얘기를 하고 싶지 않았어요.",
      ],
      null,
    );
  });
  it("uk: «не хочу про це говорити», «давайте далі», «не питайте» — отказ", () => {
    expectAll(
      [
        "Не хочу про це говорити.",
        "Не буду відповідати.",
        "Не хочу згадувати.",
        "Про це я не хочу.",
        "Не хочу про це.",
        "Давайте далі.",
        "Давайте про інше.",
        "Пропустимо.",
        "Не питайте.",
        "Без коментарів.",
      ],
      "refuses",
    );
  });
  it("uk: 3-е лицо и прошедшее — рассказ, не отказ", () => {
    expectAll(["Мама не хотіла про це говорити, вона мовчала.", "Він не любив згадувати війну.", "Ми переїхали далі на схід у п'ятдесят третьому."], null);
  });
  it("длинный рассказ с отказом в конце — сигнал «отказ», длину решает engine (порог тот же — 25 слов)", () => {
    const en = "We lived near the river, my father worked at the collective farm, my mother kept the house, and every winter the snow was deep. I don't want to talk about the war.";
    const ko = "우리는 강가에 살았어요 아버지는 농장에서 일하셨고 어머니는 집안일을 하셨어요 겨울마다 눈이 많이 왔고 우리는 썰매를 탔어요 형하고 매일 놀았어요 학교는 멀었어요 그래도 열심히 다녔어요 그런데 전쟁 얘기는 하고 싶지 않아요.";
    const uk = "Ми жили біля річки, батько працював у колгоспі, мати тримала господарство, щозими був глибокий сніг, а ми з братом каталися на санчатах. Про війну не хочу говорити.";
    expect(REFUSE_STORY_WORDS).toBe(25);
    for (const t of [en, ko, uk]) {
      expect(detectSignal(t), t).toBe("refuses");
      expect(wordCount(t), t).toBeGreaterThan(REFUSE_STORY_WORDS);
    }
  });
});

describe("wordCount: хангыль и украинские буквы", () => {
  it("корейское слово (어절) — одно слово; украинские є ї ґ и апостроф — внутри слова", () => {
    expect(wordCount("그 얘기는 하고 싶지 않아요.")).toBe(5);
    expect(wordCount("Я пам'ятаю їхнє подвір'я.")).toBe(4);
    expect(wordCount("I don't want to talk about it.")).toBe(7);
    // русский и казахский — как раньше
    expect(wordCount("Бұл туралы айтқым келмейді.")).toBe(4);
    expect(wordCount("Не хочу об этом говорить.")).toBe(5);
  });
});

describe("эмоции и горе: ko, en, uk", () => {
  it("эмоции сейчас — emotional", () => {
    expectAll(
      [
        "(crying) It's hard to talk about.",
        "I can't talk about it.",
        "It's still painful for me to remember.",
        "Sorry, I need a minute.",
        "(울음) 말하기 힘들어요.",
        "눈물이 나요.",
        "죄송해요, 잠깐만요.",
        "(плаче) Важко згадувати.",
        "Не можу про це говорити.",
        "Вибачте, я зараз.",
      ],
      "emotional",
    );
  });
  it("не эмоции: память и прошлое", () => {
    expectAll(["It was hard work, but we managed.", "그때는 힘들었어요, 그래도 잘 살았어요.", "Було важко, але ми впоралися."], null);
  });
  it("griefPause (разметка): горе и просьба прерваться", () => {
    for (const t of ["Let me pause for a moment.", "I'm crying, sorry.", "잠깐 쉴게요.", "울어요.", "Я помовчу.", "(схлипує)"]) expect(griefPause(t), t).toBe(true);
    for (const t of ["We paused the harvest because of rain.", "We stopped at the station.", "Ми зупинилися на станції."]) expect(griefPause(t), t).toBe(false);
  });
});

describe("смерть: ko, en, uk", () => {
  it("формы", () => {
    for (const t of [
      "My father died in 1975.",
      "Grandma passed away in the spring.",
      "We lost our son when he was little.",
      "아버지가 그해에 돌아가셨어요.",
      "할머니는 세상을 떠나셨어요.",
      "Батько загинув на фронті.",
      "Ми поховали бабусю влітку.",
    ])
      expect(saysDeath(t), t).toBe(true);
  });
  it("не смерть: вернулись домой, дедлайн, «прошли» экзамен", () => {
    for (const t of ["아버지는 고향으로 돌아가셨어요.", "She passed the exam.", "The deadline passed.", "Ми повернулися додому."]) expect(saysDeath(t), t).toBe(false);
  });
});

describe("русский и казахский не задеты", () => {
  it("русские и казахские фразы — те же сигналы, что раньше", () => {
    expectAll(["Не хочу об этом говорить.", "Бұл туралы айтқым келмейді."], "refuses");
    expectAll(["Мы жили в Уштобе, папа работал в колхозе.", "Біз Үштөбеде тұрдық."], null);
  });
});

describe("зона отказа (multi.ts) знает ko, en, uk", () => {
  // зона с предыдущим предложением — только для короткой фразы отказа (до 6 слов, правило multi.ts)
  it("прямой отказ — зона включает и предыдущее предложение", () => {
    for (const [t, prev] of [
      ["My brother died that winter. I won't talk about it.", /brother died/i],
      ["Батько загинув тієї зими. Не хочу про це говорити.", /батько загинув/i],
      ["그해 겨울에 형이 아팠어요. 말하고 싶지 않아요.", /형이 아팠어요/],
    ] as const) {
      expect(refusalZones(t).join(" "), t).toMatch(prev);
    }
    // Л3b (#1318): английский отказ длиннее 6 слов — тоже захватывает предыдущее предложение
    expect(refusalZones("My brother died that winter. I don't want to talk about it.").join(" ")).toMatch(/brother died/i);
    expect(refusalZones("We lived near the river. I'd rather not talk about that.").join(" ")).toMatch(/lived near the river/i);
    expect(kkTopicRefusal("Let's move on.")).toBe(false);
    expect(kkTopicRefusal("I don't want to talk about it.")).toBe(true);
  });
});

describe("уточнения на языке рассказа: повтор — по смыслу, а не по пустой строке", () => {
  it("два разных корейских уточнения — не повтор; одинаковые — повтор", () => {
    expect(isRepeatFollowup("그때 몇 살이셨어요?", ["그분 성함이 어떻게 되셨어요?"])).toBe(false);
    expect(isRepeatFollowup("그때 몇 살이셨어요?", ["그때 몇 살이셨어요?"])).toBe(true);
    expect(isRepeatFollowup("Сонда Сіз неше жаста едіңіз?", ["Ол кісінің аты кім еді?"])).toBe(false);
    expect(isRepeatFollowup("How old were you then?", ["What was her name?"])).toBe(false);
  });
});

describe("«да / нет» на переспрос догадки (resolveName)", () => {
  const c = { heard: "Бастобу", guess: "Бастобе" };
  it.each(["Иә.", "Иә, дұрыс.", "Yes.", "Yes, that's right.", "네.", "네, 맞아요.", "Так.", "Авжеж."])("«%s» — догадка подтверждена", (a) => {
    expect(resolveName(a, c, { anyLetters: true })).toBe("Бастобе");
  });
  it.each([
    ["Жоқ, Талдықорған.", "Талдықорған"],
    ["No, Taldykorgan.", "Taldykorgan"],
    ["아니요, 탈디코르간이에요.", "탈디코르간"], // Л5a (#1361): связка не входит в имя
    ["Ні, Талдикорган.", "Талдикорган"],
  ])("«%s» — названное слово", (a, want) => {
    expect(resolveName(a, c, { anyLetters: true })).toBe(want);
  });
  it("русское «да / нет» — как раньше", () => {
    expect(resolveName("Да.", c, { anyLetters: true })).toBe("Бастобе");
    expect(resolveName("Нет, Талдыкорган.", c, { anyLetters: true })).toBe("Талдыкорган");
  });
});

// ── Сквозной (mock): отказ по-английски / по-корейски / по-украински — вопрос пропущен, запись skipped ──────────────

function setup() {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const calls: AiStep[] = [];
  const ai = {
    async run<S extends AiStep>(step: S, input: AiInput<S>, o?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
      calls.push(step);
      return router.run(step, input, o);
    },
  };
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam-x", "tok-x", ["st-1"]);
  repo.names.set("st-1", "Тест");
  const interview = createInterview({ ai, repo });
  return { interview, repo, calls };
}

describe("сквозной (mock): отказ на ko, en, uk", () => {
  it.each(["I don't want to talk about it.", "말하고 싶지 않아요.", "Не хочу про це говорити."])("«%s» → без уточнения, запись skipped", async (phrase) => {
    const { interview, repo, calls } = setup();
    const s = await interview.startSession({ familyId: "fam-x", storytellerId: "st-1", token: "tok-x" });
    const before = calls.length;
    const st = await repo.createStory({ family_id: "fam-x", storyteller_id: "st-1", session_id: s.sessionId, question_id: null, block: null, transcript: phrase });
    const r = await interview.submitAnswer(s.sessionId, { storyId: st.id });
    expect(r.type).not.toBe("followup");
    expect(calls.slice(before)).not.toContain("completeness");
    expect(repo.stories.get(st.id)!.status).toBe("skipped");
    const state = repo.sessions.get(s.sessionId)!.state as SessionState;
    expect(state.skipped_question_ids).toContain(s.question.id);
  });
});

describe("Л3c: дополнения после самовычитки шаблонов", () => {
  it("отказ: «I'd prefer not to», «그 얘기는 그만해요», «давайте не будемо»", () => {
    expectAll(["I'd prefer not to.", "I would prefer not to say.", "그 얘기는 그만해요.", "이 이야기는 그만합시다.", "Давайте не будемо про це.", "Пропускаємо."], "refuses");
  });
  it("рассказ в прошедшем времени и о других — не отказ", () => {
    expectAll(["그때 그 이야기는 그만했어요.", "Ми тоді вирішили: давайте не будемо сваритися, і поїхали до села разом з усіма дітьми.".replace("давайте не будемо", "не будемо")], null);
  });
  it("«да» переспроса: yup, that's correct, 그렇습니다, 그럼요, саме так", () => {
    const c = { guess: "Уштобе", context: "", kind: "place" } as unknown as Parameters<typeof resolveName>[1];
    for (const yes of ["Yup.", "That's correct.", "그렇습니다.", "그럼요.", "Саме так."]) expect(resolveName(yes, c), yes).toBe("Уштобе");
  });
});
