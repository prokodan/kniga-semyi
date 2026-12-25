// #1592: «Внуки спрашивают» в аудиокниге — вопрос на другом языке в дорожку не попадает, и ответ вместе с ним; остальные — на месте.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/kin", () => ({
  kinOn: async () => true,
  kinQuestions: async () => [
    { id: "q-ru", answerStoryId: "s1" },
    { id: "q-ko", answerStoryId: "s2" },
  ],
}));
vi.mock("@/lib/book/level/kin", async (orig) => ({
  ...(await orig<typeof import("@/lib/book/level/kin")>()),
  kinPages: () => [
    { id: "q-ru", question: "Где вы учились?", by: "Аня", age: 9 },
    { id: "q-ko", question: "어디서 공부하셨어요?", by: "Аня", age: 9 },
  ],
}));

import { loadExtraSource } from "./extra-source";

const story = (id: string) => ({ id, audio_url: `f/${id}.webm`, duration_sec: 10 });
const src = { family: { id: "f1" }, storyteller: { id: "st" }, stories: [story("s1"), story("s2")] } as never;

describe("вопросы родных по языку дорожки", () => {
  it("русская дорожка — русский вопрос, корейская — корейский, английская — ни одного", async () => {
    const kin = async (lang: "ru" | "ko" | "en") => (await loadExtraSource(src, lang, "full"))?.kin.map((k) => k.id);
    expect(await kin("ru")).toEqual(["q-ru"]);
    expect(await kin("ko")).toEqual(["q-ko"]);
    expect(await kin("en")).toEqual([]);
  });
});
