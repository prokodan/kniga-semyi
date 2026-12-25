// [Ф2], флаг careful_talk: разговор целиком (mock) — «хватит», «не помню», «не знаю, стоит ли», «нет», горе на шести языках.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { createInterview, PHRASES } from "./engine";
import type { SessionState } from "./policy";
import { MemoryInterviewRepo } from "./repo";

async function setup(on = true) {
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
  const interview = createInterview({ ai, repo, careful: async () => on });
  const s = await interview.startSession({ familyId: "fam-x", storytellerId: "st-1", token: "tok-x" });
  const say = async (transcript: string) => {
    const st = await repo.createStory({ family_id: "fam-x", storyteller_id: "st-1", session_id: s.sessionId, question_id: null, block: null, transcript });
    calls.length = 0;
    const r = await interview.submitAnswer(s.sessionId, { storyId: st.id });
    return { r, story: repo.stories.get(st.id)!, state: repo.sessions.get(s.sessionId)!.state as SessionState, calls: [...calls] };
  };
  return { say, first: s.question.id, interview, sessionId: s.sessionId };
}

const SAY = {
  ru: { stop: "Хватит на сегодня.", forgot: "Не помню.", unsure: "Не знаю, стоит ли.", no: "Нет.", yes: "Да.", grief: "Мама умерла весной.", plain: "Жили у реки.", doubt: "Устала я уже. Ну, жили мы у реки, рыбу ловили." },
  kk: { stop: "Бүгінге жетер.", forgot: "Есімде жоқ.", unsure: "Айтсам ба, айтпасам ба, білмеймін.", no: "Жоқ.", yes: "Иә.", grief: "Анам көктемде қайтыс болды.", plain: "Өзен жағасында тұрдық.", doubt: "Шаршадым. Өзен жағасында тұрдық, балық аулайтынбыз." },
  ko: { stop: "오늘은 그만할게요.", forgot: "기억이 안 나요.", unsure: "글쎄요, 잘 모르겠어요.", no: "아니요.", yes: "네.", grief: "어머니가 봄에 돌아가셨어요.", plain: "강가에서 살았어요.", doubt: "이제 피곤해요. 강가에 살면서 물고기를 잡았어요." },
  en: { stop: "That's enough for today.", forgot: "I don't remember.", unsure: "I'm not sure I should.", no: "No.", yes: "Yes.", grief: "My mother died in the spring.", plain: "We lived by the river.", doubt: "I'm tired now. We lived by the river and caught fish." },
  uk: { stop: "Досить на сьогодні.", forgot: "Не пам'ятаю.", unsure: "Не знаю, чи варто.", no: "Ні.", yes: "Так.", grief: "Мама померла навесні.", plain: "Жили біля річки.", doubt: "Втомилася я вже. Ну, жили ми біля річки, рибу ловили." },
  tr: { stop: "Bugünlük yeter.", forgot: "Hatırlamıyorum.", unsure: "Bilmem ki, anlatsam mı.", no: "Hayır.", yes: "Evet.", grief: "Annem baharda vefat etti.", plain: "Nehrin kıyısında yaşardık.", doubt: "Yoruldum artık. Nehrin kıyısında yaşardık, balık tutardık." },
};

describe.each(Object.entries(SAY))("careful_talk · %s", (_lang, t) => {
  it("«хватит» — без уточнения, пауза, к вопросу можно вернуться", async () => {
    const { say, first } = await setup();
    const { r, story, state, calls } = await say(t.stop);
    expect(r).toMatchObject({ type: "nextQuestion", bridge: PHRASES.later, pause: true });
    expect(calls).not.toContain("completeness");
    expect(story.status).toBe("skipped");
    expect(state.later_question_ids).toContain(first);
  });
  it("«не помню» и «нет» — без уточнения, вопрос закрыт", async () => {
    for (const phrase of [t.forgot, t.no]) {
      const { say, first } = await setup();
      const { r, story, state } = await say(phrase);
      expect(r, phrase).toMatchObject({ type: "nextQuestion", bridge: PHRASES.skip });
      expect(story.status, phrase).toBe("skipped");
      expect(state.skipped_question_ids, phrase).toContain(first);
    }
  });
  it("«не знаю, стоит ли» — другая тема, без давления", async () => {
    const { say } = await setup();
    const { r, story } = await say(t.unsure);
    expect(r.type).toBe("nextQuestion");
    expect(story.status).toBe("skipped");
  });
  it("горе — остаётся в рассказе, пауза вместо уточнения", async () => {
    const { say } = await setup();
    const { r, story } = await say(t.grief);
    expect(r).toMatchObject({ type: "nextQuestion", bridge: PHRASES.pause, pause: true });
    expect(story.status).not.toBe("skipped");
  });
  it("сомнение — рассказ сохранён, без уточнения, другая тема", async () => {
    const { say, first } = await setup();
    const { r, story, state } = await say(t.doubt);
    expect(r.type).toBe("nextQuestion");
    expect(story.status).not.toBe("skipped");
    expect(story.transcript).toBe(t.doubt);
    expect(state.answered_question_ids).toContain(first);
    expect(state.later_question_ids ?? []).not.toContain(first);
    // флаг выключен — уточняем, как раньше
    expect((await (await setup(false)).say(t.doubt)).r.type).toBe("followup");
  });
  it("обычный короткий ответ и «да» — уточняем; «да» и «хватит» на уточнение — больше не спрашиваем", async () => {
    for (const phrase of [t.yes, t.stop]) {
      const { say, first } = await setup();
      expect((await say(t.plain)).r.type).toBe("followup");
      const { r, state } = await say(phrase);
      expect(r.type, phrase).toBe("nextQuestion");
      expect(state.answered_question_ids, phrase).toContain(first);
      expect(state.later_question_ids ?? [], phrase).not.toContain(first);
    }
    expect((await (await setup()).say(t.yes)).r.type).toBe("followup");
  });
});

it("флаг выключен — уточняем, как раньше", async () => {
  const { say } = await setup(false);
  expect((await say("Не помню.")).r.type).toBe("followup");
});
