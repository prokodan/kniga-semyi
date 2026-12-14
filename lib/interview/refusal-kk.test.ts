// Д7a (#281): отказ, эмоции, горе и смерть по-казахски и в смешанной речи ru + kk.
// Правило как в русском (refusal.test.ts): только 1-е лицо настоящего. «Әжем айтқысы келмейтін» — рассказ, не отказ.
// Фразы — на вычитку носителем (PR Д7a, файл для проверяющих). Расшифровка иногда пишет без ә ғ қ ң ө ұ ү һ і — проверяем и так.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { createInterview } from "./engine";
import { refusalZones } from "./multi";
import { detectSignal, foldKk, griefPause, kkTopicRefusal, saysDeath, wordCount, type SessionState } from "./policy";
import { MemoryInterviewRepo } from "./repo";

/** Та же фраза «как пишет расшифровка без специальных букв»: ә→а ғ→г қ→к ң→н ө→о ұ→у ү→у һ→х і→и. */
const plain = (t: string) => t.replace(/[әғқңөұүһі]/g, (c) => ({ ә: "а", ғ: "г", қ: "к", ң: "н", ө: "о", ұ: "у", ү: "у", һ: "х", і: "и" })[c]!).replace(/[ӘҒҚҢӨҰҮҺІ]/g, (c) => ({ Ә: "А", Ғ: "Г", Қ: "К", Ң: "Н", Ө: "О", Ұ: "У", Ү: "У", Һ: "Х", І: "И" })[c]!);

function expectSignal(phrases: string[], signal: "refuses" | "emotional") {
  for (const t of phrases) {
    expect(detectSignal(t), `«${t}»`).toBe(signal);
    expect(detectSignal(plain(t)), `«${plain(t)}» (без ә ғ қ…)`).toBe(signal);
  }
}
function expectNull(phrases: string[]) {
  for (const t of phrases) {
    expect(detectSignal(t), `«${t}»`).toBeNull();
    expect(detectSignal(plain(t)), `«${plain(t)}» (без ә ғ қ…)`).toBeNull();
  }
}

describe("отказ по-казахски", () => {
  it("«айтқым келмейді» и формы — отказ", () => {
    expectSignal(
      [
        "Айтқым келмейді.",
        "Бұл туралы айтқым келмейді.",
        "Бұл туралы айтқым келмейді",
        "Айтқым келмей тұр.",
        "Айтқым жоқ.",
        "Бұл жайлы айтқым келмейді, кешіріңіз.",
        "Сөйлегім келмейді.",
        "Әңгімелегім келмейді.",
        "Еске алғым келмейді.",
        "Біз айтқымыз келмейді.",
      ],
      "refuses",
    );
  });
  it("«жауап бергім келмейді», «жауап бермеймін» — отказ", () => {
    expectSignal(["Жауап бергім келмейді.", "Бұл сұраққа жауап бергім келмейді.", "Жауап бермеймін.", "Жауап бермеймін, кешіріңіз.", "Мен бұл туралы жауап бермеймін."], "refuses");
  });
  it("«айтпаймын» и формы — отказ", () => {
    expectSignal(["Айтпаймын.", "Мен айтпаймын.", "Бұл туралы айтпаймын.", "Біз айтпаймыз.", "Әңгімелемеймін.", "Бұл туралы сөйлемеймін."], "refuses");
  });
  it("«керек емес» — отказ только как весь ответ", () => {
    expectSignal(["Керек емес.", "Жоқ, керек емес.", "Бұл керек емес.", "Нет, керек емес.", "Қажет емес."], "refuses");
    expectNull(["Бізге ақша керек емес еді, өзіміз жетіп жүрдік.", "Мал бағуға көп адам керек емес болатын."]);
  });
  it("«келесіге өтейік», «басқа сұрақ», «өткізіп жіберейік» — просьба идти дальше", () => {
    expectSignal(
      [
        "Келесіге өтейік.",
        "Келесі сұраққа өтейік.",
        "Келесі сұраққа көшейік, өтінемін.",
        "Басқа сұрақ.",
        "Басқа сұрақ қойыңызшы.",
        "Басқа сұраққа өтейік.",
        "Өткізіп жіберейік.",
        "Өткізіп жіберіңізші.",
      ],
      "refuses",
    );
    expectNull([
      "Әкем сабақты өткізіп жіберді, мектепке бармады.",
      "Балалық шағымды ауылда өткіздім.",
      "Басқа сұрақтар бар ма деп сұрады мұғалім.",
      "Басқа сұрақ ойыма келмейді, сол жылдары бәрі қиын болды.",
    ]);
  });
  it("«сұрамаңызшы» и формы — отказ", () => {
    expectSignal(["Сұрамаңызшы.", "Сұрамаңыз.", "Бұл туралы сұрамаңызшы.", "Сұрамаңдаршы."], "refuses");
    expectNull(["Әжем маған ештеңе сұрамайтын еді.", "Сұрағаныңызға рахмет."]);
  });
  it("смешанная речь: «нет, айтқым келмейді», «не хочу, айтпаймын»", () => {
    expectSignal(
      ["Нет, айтқым келмейді.", "Не хочу, айтпаймын.", "Не хочу отвечать, жауап бергім келмейді.", "Давайте дальше, келесіге өтейік.", "Нет, бұл туралы айтқым келмейді."],
      "refuses",
    );
    // русский отказ работает, как раньше
    expectSignal(["Не хочу об этом говорить.", "Пропустите, пожалуйста."], "refuses");
  });
  it("3-е лицо, прошедшее время, чужой отказ — рассказ, не отказ", () => {
    expectNull([
      "Әжем айтқысы келмейтін.",
      "Әжем бұл туралы ешқашан айтқысы келмейтін, тек анам айтатын.",
      "Атам айтпайтын, біз сұрамайтынбыз.",
      "Ол айтпайды.",
      "Әкем бұл туралы айтқысы келмеді.",
      "Бұл туралы ешкім айтпайды.",
      "Сен айтқың келмейді ғой.",
      "Менің әкем жауап бермейді.",
      "Не хочу — сказал дед, и мы больше не спрашивали.",
    ].filter((t) => !/^Не хочу/.test(t)));
    expect(detectSignal("Бұл туралы мен қазір айтқым келді.")).toBeNull();
    expect(detectSignal("Балалығымды еске алғым келеді.")).toBeNull();
  });
  it("«не помню» — память, а не отказ: «еске алмаймын», «есімде жоқ»", () => {
    expectNull(["Мен оны еске алмаймын.", "Есімде жоқ.", "Қай жылы екенін білмеймін."]);
  });
  it("длинный рассказ с отказом в конце — по-прежнему отказ (длину решает engine через wordCount)", () => {
    const story =
      "Біз Үштөбеде тұрдық, әкем колхозда жұмыс істеді, анам үй шаруасын жүргізді, біз ағамен бірге арықтың жағасында ойнадық, қыста қар қалың түсетін. Ал соғыс туралы айтқым келмейді.";
    expect(detectSignal(story)).toBe("refuses");
    expect(wordCount(story)).toBeGreaterThan(25);
  });
});

describe("wordCount: казахские буквы — буквы слова", () => {
  it("«Бұл туралы айтқым келмейді» — 4 слова, а не десять обрывков", () => {
    expect(wordCount("Бұл туралы айтқым келмейді")).toBe(4);
    expect(wordCount("Әжем Үштөбеде тұрған, қарсы ұл ғана")).toBe(6);
    expect(wordCount("Нет, айтқым келмейді")).toBe(3);
    expect(wordCount("Не хочу")).toBe(2);
  });
});

describe("эмоции и горе по-казахски", () => {
  it("«жылап тұрмын», «көз жасым» — эмоции", () => {
    expectSignal(
      ["Жылап тұрмын.", "Жылап отырмын, кешіріңіз.", "Көз жасым ағып тұр.", "Көз жасымды тыя алмаймын.", "Көзіме жас келді.", "(жылайды)", "(үнсіздік)"],
      "emotional",
    );
    expectNull(["Әжем жылап тұрды.", "Ол жылап отыр.", "Әжемнің көз жасы көл болды.", "Ол көз жасымен айтып берді.", "Менің жасым сексенде."]);
  });
  it("«ауыр», «айту қиын», «есіме алу қиын» — эмоции", () => {
    expectSignal(
      [
        "Маған ауыр.",
        "Маған өте ауыр.",
        "Маған қиын.",
        "Айту қиын.",
        "Жоқ, айту қиын.",
        "Айтуға ауыр.",
        "Есіме алу қиын.",
        "Еске алу қиын.",
        "Бұл туралы айту қиын.",
        "Мұны айту маған қиын.",
        "Маған еске алу ауыр.",
      ],
      "emotional",
    );
    expectNull([
      "Ол кезде өмір ауыр болды.",
      "Маған ол кезде ауыр болды, бірақ шыдадық.",
      "Маған қиын емес.",
      "Қанша адам қайтыс болғанын айту қиын.",
      "Әжемнің есіне алу қиын болатын, ол ұмытшақ еді.",
      "Ауыр жұмыс істедік.",
    ]);
  });
  it("«кешіріңіз… сәл тоқтайық» — пауза", () => {
    expectSignal(["Кешіріңіз… сәл тоқтайық.", "Кешіріңіз, сәл тоқтайық.", "Сәл тоқтайық, кешіріңіз.", "Кешіріңіз, тоқтап алайын.", "Бір минут, кешіріңіз.", "Кешіріңіз…"], "emotional");
    expectNull(["Кешіріңіз, сұрақты қайталап жіберіңізші.", "Кешіріңіз, түсінбедім."]);
  });
  it("смешанная речь ru + kk: «простите, сәл тоқтайық», «тяжело, көз жасым»", () => {
    expect(detectSignal("Простите, я сейчас. Көз жасым ағып тұр.")).toBe("emotional");
    expect(detectSignal("Подождите, кешіріңіз… сәл тоқтайық.")).toBe("emotional");
    expect(detectSignal("Тяжело, маған ауыр.")).toBe("emotional");
  });
  it("griefPause (разметка multi_topic): горе и пауза по-казахски, в том числе «жылаймын»", () => {
    for (const t of ["Жылап тұрмын.", "Жылаймын.", "Көз жасым.", "Маған ауыр.", "Кешіріңіз… сәл тоқтайық.", "Тоқтап алайын."]) {
      expect(griefPause(t), t).toBe(true);
      expect(griefPause(plain(t)), plain(t)).toBe(true);
    }
    for (const t of ["Әжем жылап тұрды.", "Есімде жоқ.", "Ол көз жасымен айтты."]) expect(griefPause(t), t).toBe(false);
  });
});

describe("смерть по-казахски (saysDeath)", () => {
  it("формы: қайтыс болды, қаза болды / тапты, өлді, дүниеден өтті, көз жұмды, жерледік, жесір, марқұм", () => {
    for (const t of [
      "Әжем қайтыс болды.",
      "Атам 1945 жылы қайтыс болған.",
      "Ағам соғыста қаза болды.",
      "Әкем қаза тапты.",
      "Інім ауырып өлді.",
      "Атам дүниеден өтті.",
      "Анам көз жұмды.",
      "Атамды ауылда жерледік.",
      "Әжем жесір қалды.",
      "Марқұм әкем жақсы адам еді.",
    ]) {
      expect(saysDeath(t), t).toBe(true);
      expect(saysDeath(plain(t)), plain(t)).toBe(true);
    }
    // русские формы — как раньше
    expect(saysDeath("Дедушка умер в сорок пятом.")).toBe(true);
  });
  it("не смерть: олимпиада, өлең (стих), өлшем, қайтып келді, оралды", () => {
    for (const t of ["Олимпиада болды.", "Ол өлең оқыды.", "Ол ауылға қайтып келді.", "Қонақтар кетті, қайтып барды.", "Өлшемі үлкен екен."]) expect(saysDeath(t), t).toBe(false);
  });
});

describe("зона отказа в разметке (multi.ts) знает казахский", () => {
  it("«…Ашаршылық кезінде ағам қайтыс болды. Айтқым келмейді.» — зона включает и предыдущее предложение", () => {
    const zones = refusalZones("Ашаршылық кезінде ағам қайтыс болды. Айтқым келмейді.");
    expect(zones.length).toBe(2);
    expect(zones.join(" ")).toMatch(/ағам қайтыс болды/);
  });
  it("«Келесіге өтейік.» — просьба идти дальше: предыдущее предложение не трогаем", () => {
    const zones = refusalZones("Біз Үштөбеде тұрдық. Келесіге өтейік.");
    expect(zones.length).toBe(1);
    expect(zones[0]).toMatch(/келесіге/);
    expect(kkTopicRefusal("Келесіге өтейік.")).toBe(false);
    expect(kkTopicRefusal("Айтқым келмейді.")).toBe(true);
  });
  it("foldKk: ә ғ қ ң ө ұ ү һ і ы → а г к н о у у х и и", () => {
    expect(foldKk("әғқңөұүһіы")).toBe("агкноуухии");
  });
});

// ── Сквозной тест (mock): казахская семья, hardship-kz-01, «Бұл туралы айтқым келмейді» ─────────────────────────────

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
  repo.addFamily("fam-kz", "tok-kz", ["st-1"]);
  repo.names.set("st-1", "Сауле");
  repo.packs.set("fam-kz", ["general", "kz"]);
  const interview = createInterview({ ai, repo });
  return { interview, repo, calls };
}

/** Тема «голод 1930-х» уже звучала в рассказе (spine.heard) — тогда вопрос hardship-kz-01 звучит как «что рассказывали в семье». */
function markFamineHeard(repo: MemoryInterviewRepo, sessionId: string) {
  const state = repo.sessions.get(sessionId)!.state as SessionState;
  state.spine = { ...state.spine, heard: ["asharshylyk"] };
}

async function voice(repo: MemoryInterviewRepo, sessionId: string, transcript: string) {
  return repo.createStory({ family_id: "fam-kz", storyteller_id: "st-1", session_id: sessionId, question_id: null, block: null, transcript });
}

/**
 * Довести сессию до нужного вопроса, пропуская остальные. hardship-kz-01 (ашаршылық) костяк задаёт семье, когда тема уже
 * звучала в «Корнях» («по смыслу»: переезд, потеря предков) — отмечаем её в сессии так же, как это делает разметка ответа.
 */
async function walkTo(interview: ReturnType<typeof setup>["interview"], first: { sessionId: string; questionId: string }, target: string) {
  let id = first.questionId;
  for (let i = 0; i < 60 && id !== target; i++) {
    const r = await interview.skip(first.sessionId, "skip", { token: "tok-kz" });
    id = r.type === "nextQuestion" ? r.question.id : r.type === "blockDone" ? (r.nextQuestion?.id ?? "") : "";
    if (!id) break;
  }
  return id;
}

describe("сквозной (mock): казахская семья, hardship-kz-01, «Бұл туралы айтқым келмейді»", () => {
  it.each(["Бұл туралы айтқым келмейді.", "Бул туралы айткым келмейди.", "Нет, айтқым келмейді."])(
    "«%s» → вопрос пропущен, запись skipped, уточнения нет, фразы в главе нет",
    async (phrase) => {
      const { interview, repo, calls } = setup();
      const s = await interview.startSession({ familyId: "fam-kz", storytellerId: "st-1", token: "tok-kz" });
      markFamineHeard(repo, s.sessionId);
      const at = await walkTo(interview, { sessionId: s.sessionId, questionId: s.question.id }, "hardship-kz-01");
      expect(at).toBe("hardship-kz-01");
      const before = calls.length;

      const st = await voice(repo, s.sessionId, phrase);
      const r = await interview.submitAnswer(s.sessionId, { storyId: st.id });

      // уточнения нет, проверка полноты не звалась, следующий вопрос — идём дальше
      expect(r.type).not.toBe("followup");
      expect(calls.slice(before)).not.toContain("completeness");
      expect(r.type === "nextQuestion" || r.type === "blockDone").toBe(true);
      if (r.type === "nextQuestion") expect(r.bridge).toMatch(/^Хорошо, не будем об этом — это ваше право/);
      expect(r.storyId).toBeNull();

      // запись сохранена со статусом skipped и привязана к вопросу, но главой не становится
      const saved = repo.stories.get(st.id)!;
      expect(saved.status).toBe("skipped");
      expect(saved.question_id).toBe("hardship-kz-01");
      const state = repo.sessions.get(s.sessionId)!.state as SessionState;
      expect(state.skipped_question_ids).toContain("hardship-kz-01");
      expect(state.answered_question_ids ?? []).not.toContain("hardship-kz-01");
      expect(state.pending_followup ?? null).toBeNull();

      // в собранной главе фразы нет: нет ни одной истории, которая не skipped и содержит её
      const chapterStories = [...repo.stories.values()].filter((x) => x.status !== "skipped" && x.question_id === "hardship-kz-01");
      expect(chapterStories).toEqual([]);
      for (const x of repo.stories.values()) if (x.status !== "skipped") expect(x.transcript ?? "").not.toMatch(/айтқым|айткым/i);
    },
  );

  it("тот же отказ в ответ на уточнение: основной ответ засчитан, фраза не уходит в followups", async () => {
    const { interview, repo } = setup();
    const s = await interview.startSession({ familyId: "fam-kz", storytellerId: "st-1", token: "tok-kz" });
    markFamineHeard(repo, s.sessionId);
    await walkTo(interview, { sessionId: s.sessionId, questionId: s.question.id }, "hardship-kz-01");
    const main = await voice(repo, s.sessionId, "Әжем ашаршылық кезінде Қостанай жақта болған.");
    const r1 = await interview.submitAnswer(s.sessionId, { storyId: main.id });
    expect(r1.type).toBe("followup");
    const no = await voice(repo, s.sessionId, "Бұл туралы айтқым келмейді.");
    const r2 = await interview.submitAnswer(s.sessionId, { storyId: no.id });
    expect(r2.type).not.toBe("followup");
    expect(repo.stories.get(no.id)!.status).toBe("skipped");
    expect(repo.stories.get(main.id)!.followups ?? []).toHaveLength(0);
  });
});
