// #2020: цитата в вопросе — из чистой расшифровки; сказанное не переспрашиваем; фамилия — не имя. #846: отсутствие близких.
import { describe, expect, it } from "vitest";
import { bankForPacks } from "./bank";
import { asksCook, cleanCue, refreshCues, saysCook, sameInClean, type CueStory } from "./cues";
import { realNameValue } from "./multi";
import { KIM_MONOLOGUES, nextOf, setupKim, walkKim } from "./multi-topic.fixture";
import { surnameOnly } from "./names";
import { saysAbsence } from "./policy";
import type { Story } from "@/lib/types";
import { applySlots, askable, questionText, type SpineCtx, type SpineState } from "./spine";

const DRAFT = "Мама пекла нрисовом котле лепёшки, запах на всю улицу";
const CLEAN = "Ну что рассказать. Мама пекла в рисовом котле лепёшки, запах на всю улицу. Соседи приходили.";
const audio = (o: Partial<CueStory> = {}): CueStory => ({ transcript: DRAFT, audio_url: "a.webm", transcript_live: null, status: "transcribing", ...o });
const bank = bankForPacks(["general", "koryo"], "ru", { bookAssembler: true });
const find = (id: string) => bank.get(id)!;
const ctx = (spine: SpineState): SpineCtx => ({ packs: ["general", "koryo"], spine });
const ask = (id: string, sp: SpineCtx) => askable(find(id), sp)!;

describe("#2020: цитата — только из чистой расшифровки", () => {
  it("запись ждёт книжной расшифровки — цитаты нет; готова — слова из неё; текст — как был", () => {
    expect(cleanCue(DRAFT, audio()).quote).toBe("wait");
    expect(cleanCue(DRAFT, audio({ transcript: CLEAN, transcript_live: DRAFT, status: "ready" }))).toEqual({ cue: "Мама пекла в рисовом котле лепёшки, запах на всю улицу", quote: "ok" });
    expect(cleanCue(DRAFT, { transcript: DRAFT, audio_url: null })).toEqual({ cue: DRAFT, quote: "ok" });
    expect(cleanCue(DRAFT, null).quote).toBe("ok");
  });
  it("в чистом тексте таких слов нет или место сомнительное — цитаты нет", () => {
    expect(cleanCue("Отец работал на заводе в городе", audio({ transcript: CLEAN, transcript_live: DRAFT, status: "ready" })).quote).toBe("none");
    expect(cleanCue(DRAFT, audio({ transcript: CLEAN, transcript_live: DRAFT, status: "ready", asr_unsure: [{ heard: "в рисовом котле", guess: "в чугунном котле" }] as never })).quote).toBe("none");
    expect(sameInClean("Отец работал", CLEAN)).toBeNull();
  });
  it("вопрос без цитаты называет тему и не показывает черновик модели; цитату модели не берём", async () => {
    const s: SpineState = { gender: "f", deepen: { "roots-02": { cue: DRAFT, missing: ["чем занималась"], storyId: "1" } } };
    const sp = ctx(s);
    await refreshCues(sp, async () => audio(), find);
    const a = ask("roots-02", sp);
    expect(a.note).not.toContain("нрисовом");
    for (const model of [null, `Вы рассказывали: «${DRAFT}». А чем она занималась?`]) {
      const text = questionText(a, model)!;
      expect(text).toMatch(/^Вы уже вспоминали о маме\. /);
      expect(text).not.toContain("нрисовом");
    }
    // расшифровка готова к следующему вопросу — цитата вернулась, уже чистая
    await refreshCues(sp, async () => audio({ transcript: CLEAN, transcript_live: DRAFT, status: "ready" }), find);
    expect(questionText(ask("roots-02", sp), null)).toMatch(/^Вы рассказывали: «Мама пекла в рисовом котле/);
  });
  it("историческая тема: черновая цитата не звучит", async () => {
    const s: SpineState = { birth_year: 1935, heard: ["war"], heard_cue: { war: "В ойну голодали" }, heard_from: { war: { storyId: "1" } } };
    const sp = ctx(s);
    await refreshCues(sp, async () => audio({ transcript: "В ойну голодали" }), find);
    expect(questionText(ask("hardship-02", sp), "Вы говорили: «В ойну голодали». А что ели?")).toMatch(/^Вы уже вспоминали о войне\. /);
  });
  it("сбой чтения рассказа — без цитаты, вопрос звучит", async () => {
    const sp = ctx({ deepen: { "roots-02": { cue: DRAFT, missing: [], storyId: "1" } } });
    await refreshCues(sp, async () => { throw new Error("db"); }, find);
    expect(questionText(ask("roots-02", sp), null)).toMatch(/^Вы уже вспоминали о маме\./);
  });
});

describe("#2020: интервью голосом целиком", () => {
  const voice = (o: (s: Story) => Partial<Story>) => {
    const t = setupKim();
    const get = t.repo.getStory.bind(t.repo);
    t.repo.getStory = async (id) => {
      const s = await get(id);
      return s ? ({ ...s, audio_url: "x.webm", ...o(s) } as Story) : s;
    };
    return t;
  };
  it("книжной расшифровки нет — ни одной цитаты за интервью, но углубления есть", async () => {
    const { turns } = await walkKim(voice(() => ({ transcript_live: null, status: "transcribing" })));
    expect(turns.filter((x) => x.text.includes("Вы рассказывали")).map((x) => x.text)).toEqual([]);
    expect(turns.filter((x) => /Вы уже (?:вспоминали|немного рассказывали)/.test(x.text)).length).toBeGreaterThanOrEqual(2);
  });
  it("расшифровка готова — цитаты дословно из неё", async () => {
    const t = voice((s) => ({ transcript: (s.transcript ?? "").replace("машинка", "швейная машинка"), transcript_live: s.transcript, status: "ready" }));
    const { turns } = await walkKim(t);
    const quotes = turns.flatMap((x) => [...x.text.matchAll(/Вы рассказывали: «([^»]+)»/g)].map((m) => m[1]!));
    expect(quotes.length).toBeGreaterThanOrEqual(3);
    for (const q of quotes) expect(q).not.toMatch(/, машинка/);
  });
});

describe("#2020: уже сказанное не спрашиваем", () => {
  it("имя мужа в самой цитате — «как звали?» не звучит", async () => {
    const s: SpineState = { gender: "f", own_kin: 1, deepen: { "love-01": { cue: "С мужем, Николаем Цоем, познакомились на танцах", missing: ["имя", "год"], storyId: "" } } };
    const sp = ctx(s);
    await refreshCues(sp, async () => null, find);
    const text = questionText(ask("love-01", sp), null)!;
    expect(text).not.toMatch(/звали|зовут/);
    expect(text).toContain("Николаем Цоем");
  });
  it("кто готовил — сказано", () => {
    for (const t of ["Аммай делала её летом, на улице", "готовила бабушка", "мама по праздникам варила"]) expect(saysCook(t), t).toBe(true);
    for (const t of ["суп делали с лапшой", "мама любила кукси"]) expect(saysCook(t), t).toBe(false);
    expect(asksCook("А кто именно из близких готовил это любимое кукси?")).toBe(true);
    expect(asksCook("А кто был рядом с вами тогда?")).toBe(false);
  });
  it("одна фамилия — не имя: «ваша мама, Пак» не прозвучит", () => {
    expect(surnameOnly("Пак")).toBe(true);
    expect(surnameOnly("Пак Анна")).toBe(false);
    expect(realNameValue("Пак")).toBe(false);
    const s: SpineState = {};
    applySlots(s, [{ item: "R3", slot: "name", value: "Пак", sure: true }] as never, ["general", "koryo"], "Мама, Пак, шила");
    expect(s.slots?.["R3.name"]?.value).toBeUndefined();
  });
  it("годы из цитаты раньше рождения рассказчика — не «ваше детство в те годы»", () => {
    const base = { deepen: { "hardship-02": { cue: "родители познакомились в сорок третьем", missing: ["как выживали"], storyId: "" } } };
    expect(questionText(ask("hardship-02", ctx({ ...base, birth_year: 1946 })), null)).toMatch(/Что ещё об этом рассказывали в семье\?/);
    expect(questionText(ask("hardship-02", ctx({ ...base, birth_year: 1940 })), null)).not.toMatch(/в те годы/);
  });
});

describe("#846: отсутствие близких, развод и болезнь в «Вы рассказывали: «…»» не звучат", () => {
  it("слова", () => {
    for (const t of ["Внуков у нас нет", "детей не было", "Братьев и сестёр у меня нет", "нет у меня внуков", "мы развелись в восьмидесятом", "после развода жила одна", "муж тяжело болел", "отца парализовало", "We never had children"]) expect(saysAbsence(t), t).toBe(true);
    for (const t of ["папы дома не было, он в поле", "развела огород", "мамы рядом не было слышно", "в детстве болел ангиной", "детей не обижали", "хлеба не было", "внуки у нас хорошие", "школы в селе не было", "мужа не было видно", "работал в колхозе", "рак свистнет на горе"]) expect(saysAbsence(t), t).toBe(false);
  });
  it("углубления с такой цитатой нет — вопрос банка", () => {
    const sp = ctx({ deepen: { "legacy-06": { cue: "Внуков у нас нет", missing: ["как зовут"], storyId: "" } } });
    expect(questionText(ask("legacy-06", sp), null) ?? "").not.toContain("Вы рассказывали");
  });
  it("в интервью: сказал «внуков нет» в другом ответе — вопрос о внуках не звучит", async () => {
    const m = KIM_MONOLOGUES.find((x) => x.trigger === "childhood-01")!;
    const said = `${m.text} Внуков у нас нет.`;
    const t = setupKim({
      override: {
        completeness: async (i, b) => ({ ...(await b()), ...(i.answer.includes("Внуков у нас нет") ? { touched: [{ item: "G1", level: "partial", missing: ["как зовут"], cue: "Внуков у нас нет", quote: { start: "Внуков у нас", end: "у нас нет" } }] } : {}) }) as never,
      },
    });
    const { sessionId, question } = await t.start();
    let q = question.id;
    for (let n = 0; q !== "childhood-01" && n < 60; n++) {
      const r = await t.answer(sessionId, "Рассказал всё как было, жили мы дружно, работали много, помогали друг другу каждый день и ничего не забыли.");
      q = nextOf(r)?.id ?? q;
    }
    expect(q).toBe("childhood-01");
    await t.answer(sessionId, said);
    const st = await t.state(sessionId);
    expect(st.spine?.deepen?.["legacy-06"]).toBeUndefined();
    expect(st.covered_question_ids ?? []).toContain("legacy-06");
  });
});
