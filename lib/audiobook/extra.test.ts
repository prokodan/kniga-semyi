import { describe, expect, it } from "vitest";
import { appendExtraA, appendExtraB, extraChapters, kinReadable, kinSay, type ExtraSource } from "./extra";
import type { TrackBPlan } from "./plan";
import type { TrackAPlan } from "./text";

const U = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
const src: ExtraSource = {
  kin: [
    { id: "q1", question: "Где вы встретили бабушку", asker: "Аня, 9 лет", storyId: U(1), files: [{ path: "f/a1.webm", durationSec: 40 }, { path: "f/a2.webm", durationSec: 20 }] },
    { id: "q2", question: "Без ответа?", asker: "Петя", storyId: U(2), files: [] },
  ],
  voices: [{ id: U(3), signature: "Аня, внучка", file: { path: "f/voices/v.webm", durationSec: 30 } }],
  titles: { grandkids_ask: "Внуки спрашивают", family_voices: "Голоса семьи" },
};
const planA: TrackAPlan = { lang: "ru", chars: 10, chapters: [{ n: 1, id: "childhood", blocks: ["childhood"], label: "Глава 1", paras: ["Глава первая.", "Текст."], intro: 1 }] as never };
const planB: TrackBPlan = { lang: "ru", answers: 1, chapters: [{ n: 1, id: "childhood", blocks: ["childhood"], label: "Глава 1", intro: [], items: [] }] as never };

describe("Х1 #1574: новые главы Полной в аудиокниге", () => {
  it("главы — как в книге версии: только у Полной и только если есть что звучать", () => {
    expect(extraChapters("full", src)).toEqual(["grandkids_ask", "family_voices"]);
    expect(extraChapters("standard", src)).toEqual([]);
    expect(extraChapters("short", src)).toEqual([]);
    expect(extraChapters(null, src)).toEqual([]);
    expect(extraChapters("full", { ...src, kin: [src.kin[1]!] })).toEqual(["family_voices"]);
    expect(extraChapters("full", { ...src, voices: [] })).toEqual(["grandkids_ask"]);
    expect(extraChapters("full", null)).toEqual([]);
  });

  it("A: диктор читает вопрос с тем, кто спросил, живой ответ — сразу после вопроса; подпись — перед голосом", () => {
    const out = appendExtraA(planA, "full", src, "ru");
    expect(out.chapters.map((c) => c.n)).toEqual([1, 2, 3]);
    const kin = out.chapters[1]!;
    const q = kin.paras.indexOf(kinSay("ru", "Аня, 9 лет", "Где вы встретили бабушку"));
    expect(kinSay("ru", "Аня, 9 лет", "Где вы встретили бабушку")).toBe("Спрашивает Аня, 9 лет. Где вы встретили бабушку.");
    expect(q).toBeGreaterThan(0);
    expect(kin.live!.map((l) => [l.part, l.at])).toEqual([[0, q + 1], [1, q + 1]]);
    expect(kin.paras.join(" ")).not.toContain("Петя");
    const fv = out.chapters[2]!;
    expect(fv.paras.at(-1)).toBe("Аня, внучка.");
    expect(fv.live).toEqual([{ key: U(3), part: 0, path: "f/voices/v.webm", durationSec: 30, at: fv.paras.length }]);
    expect(out.chars).toBeGreaterThan(planA.chars);
  });

  it("B: вопрос / подпись — фраза диктора, ответы — живые записи; Стандарт — без новых глав", () => {
    const out = appendExtraB(planB, "full", src, "ru");
    expect(out.chapters.map((c) => c.id)).toEqual(["childhood", "grandkids_ask", "family_voices"]);
    expect(out.chapters[1]!.sayIntro).toBe("Внуки спрашивают.");
    expect(out.chapters[1]!.items).toHaveLength(1);
    expect(out.chapters[1]!.items[0]!.say).toBe("Спрашивает Аня, 9 лет. Где вы встретили бабушку.");
    expect(out.chapters[1]!.items[0]!.answers.map((a) => a.path)).toEqual(["f/a1.webm", "f/a2.webm"]);
    expect(out.chapters[2]!.items[0]!.say).toBe("Аня, внучка.");
    expect(out.answers).toBe(1 + 2 + 1);
    expect(appendExtraB(planB, "standard", src, "ru")).toEqual(planB);
  });
});

describe("#1592: диктор читает вопрос родного только на языке дорожки", () => {
  it("другое письмо или явно другой язык — пары нет", () => {
    for (const [q, lang] of [
      ["Где вы встретили бабушку?", "ko"],
      ["Где вы встретили бабушку?", "en"],
      ["Где вы встретили бабушку?", "uk"],
      ["Где вы встретили бабушку?", "kk"],
      ["Әжеңізді қайда кездестірдіңіз?", "ru"],
      ["Де ви зустріли бабусю?", "ko"],
      ["Скільки вам було років?", "ru"],
      ["할머니를 어디서 만나셨어요?", "ru"],
      ["Where did you meet grandma?", "ru"],
      ["Where did you meet grandma?", "tr"],
      ["Büyükannemle nasıl tanıştınız?", "en"],
    ] as const)
      expect(`${lang}: ${kinReadable(q, lang)}`).toBe(`${lang}: false`);
  });
  it("тот же язык или по буквам не решить — вопрос остаётся", () => {
    for (const [q, lang] of [
      ["Где вы встретили бабушку?", "ru"],
      ["Скільки вам було років?", "uk"],
      ["Де ви зустрілись?", "uk"],
      ["Хто вас навчав?", "uk"],
      ["Әжеңізді қайда кездестірдіңіз?", "kk"],
      ["Кім сізді мектепке апарды?", "kk"],
      ["할머니를 어디서 만나셨어요?", "ko"],
      ["Where did you meet grandma?", "en"],
      ["Dede, nerede oturuyordunuz?", "tr"],
      ["1957?", "ko"],
    ] as const)
      expect(`${lang}: ${kinReadable(q, lang)}`).toBe(`${lang}: true`);
  });
});
