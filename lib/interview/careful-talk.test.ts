// [Ф2]: отказ, «хватит», «не помню», «не знаю, стоит ли», «нет», «да» и горе на шести языках. Фразы вымышленные.
// own — набор автора правил; second — 612 фраз другой модели, которая не видела ни правил, ни первого набора. Главное — ни один
// рассказ не принят за отказ. Известные промахи перечислены в MISSED: новый промах роняет тест, исправленный — тоже (уберите строку).
import { describe, expect, it } from "vitest";
import { carefulSignal, carefulTurn, endsCareful, griefWords, notName } from "./careful-talk";
import doubts from "./careful-doubt.phrases.json";
import phrases from "./careful-talk.phrases.json";
import { detectSignal, griefPause, saysDeath } from "./policy";

const MISSED = new Set([
  "бұл сұраққа жауап бермей-ақ қояйын",
  "жоқ қой",
  "그건 내 속에만 묻어둘랍니다",
  "i've had enough of talking for one day",
  "they never told us children anything, so i don't know",
]);

const caught = (kind: string, t: string): boolean => {
  const old = detectSignal(t);
  const s = carefulSignal(t);
  if (kind === "story") return old === null && s === null && endsCareful(t) === null;
  if (kind === "yes") return old === null && s?.kind === "yes";
  if (kind === "no") return s?.kind === "no";
  if (kind === "grief") return old !== null || griefPause(t) || saysDeath(t) || griefWords(t);
  return old !== null || (s !== null && s.kind !== "yes");
};

describe.each(Object.entries(phrases))("набор %s", (_set, langs) => {
  describe.each(Object.entries(langs))("%s", (_lang, kinds) => {
    it.each(Object.entries(kinds as Record<string, string[]>))("%s", (kind, list) => {
      const missed = list.filter((t) => !caught(kind, t));
      expect(missed).toEqual(list.filter((t) => MISSED.has(t.toLowerCase().replace(/[.!]$/u, ""))));
    });
  });
});

// Сомнение: рассказ есть, но рядом свои слова отказа, усталости, «не помню» или горя. 96 таких ответов и 60 обычных рассказов с
// похожими словами написала другая модель, не видевшая правил. Обычным рассказам (и всем рассказам выше) уточнение задаём.
const DOUBT_MISSED = new Set([
  "요즘 기억력이 너무 나빠져서 통 모르겠어요. 아버지가 목수였던 것만 머리에 남아 있어요.",
  "My son died last year, and I can't speak of him without crying, I just can't. He was an engineer.",
  "Evimiz kerpiçtendi, damı topraktı, o kadar, ötesi sis gibi, aklıma hiçbir şey gelmiyor.",
]);
const asks = (t: string): boolean =>
  detectSignal(t) === null && carefulTurn(t, { answeringFollowup: false, sad: griefPause(t) || saysDeath(t) }) === null;

describe.each(Object.entries(doubts))("сомнение %s", (_lang, { doubt, plain }) => {
  it("сомнительный ответ — сохранён, без уточнения", () => {
    expect(doubt.filter(asks)).toEqual(doubt.filter((t) => DOUBT_MISSED.has(t)));
    for (const t of doubt) if (detectSignal(t) === null) expect(carefulTurn(t, { answeringFollowup: false, sad: false })?.keep ?? true, t).toBe(true);
  });
  it("обычный рассказ с похожими словами — уточняем", () => {
    expect(plain.filter((t) => !asks(t))).toEqual([]);
  });
});
it("108 обычных рассказов — уточняем, как раньше", () => {
  const stories = Object.values(phrases).flatMap((langs) => Object.values(langs as Record<string, { story: string[] }>).flatMap((k) => k.story));
  expect(stories.length).toBeGreaterThan(107);
  expect(stories.filter((t) => !asks(t))).toEqual([]);
});

describe("что делает разговор", () => {
  const turn = (t: string, answeringFollowup = false) => carefulTurn(t, { answeringFollowup, sad: griefPause(t) || saysDeath(t) });
  it("«хватит» — не рассказ, пауза, вернуться можно", () => {
    expect(turn("Хватит на сегодня.")).toEqual({ keep: false, later: true, bridge: "later", pause: true });
  });
  it("«не помню» — не рассказ, больше не спрашиваем", () => {
    expect(turn("Не помню.")).toEqual({ keep: false, later: false, bridge: "skip", pause: false });
  });
  it("«нет» на уточнение — ответ, его храним", () => {
    expect(turn("Нет.", true)?.keep).toBe(true);
    expect(turn("Нет.")?.keep).toBe(false);
  });
  it("«да» на вопрос — уточняем как раньше, на уточнение — больше не спрашиваем", () => {
    expect(turn("Да.")).toBeNull();
    expect(turn("Да.", true)).not.toBeNull();
  });
  it("рассказ, который кончается «хватит», остаётся рассказом", () => {
    expect(turn("Мы жили у реки, папа ловил сазанов и солил их в бочке. Всё, хватит на сегодня.")).toEqual({ keep: true, later: false, bridge: "later", pause: true });
  });
  it("короткое горе остаётся в рассказе, подробностей не спрашиваем; длинный рассказ слушаем как обычно", () => {
    expect(turn("Мама умерла весной.")).toEqual({ keep: true, later: false, bridge: "pause", pause: true });
    expect(turn("Мама умерла весной, и мы с братом переехали к тёте в город, там я пошла в новую школу и подружилась с соседкой по парте.")).toBeNull();
  });
  it("в «не помню» и «хватит» нет имени", () => {
    for (const t of ["Нет, не помню.", "Хватит.", "I don't remember.", "모르겠어요."]) expect(notName(t), t).toBe(true);
    for (const t of ["Да, Уштобе.", "Нет, Күләш.", "Нет.", "Да."]) expect(notName(t), t).toBe(false);
  });
});
