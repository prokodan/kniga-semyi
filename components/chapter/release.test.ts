// #1967: «Собрать без ответа» — отказ сервера не выдаём за успех.
import { describe, expect, it, vi } from "vitest";
import { releaseFollowup } from "./release";

const answer = (status: number) => vi.fn(async () => new Response("{}", { status })) as unknown as typeof fetch;

describe("ремонт 1Б: «Собрать без ответа»", () => {
  it("200 — сделано; запрос — с ссылкой семьи", async () => {
    const send = answer(200);
    expect(await releaseFollowup("s1", "tok", send)).toBe(true);
    expect(send).toHaveBeenCalledWith("/api/stories/s1/followup", expect.objectContaining({ method: "POST", headers: expect.objectContaining({ "x-family-token": "tok" }) }));
  });

  it("отказ (403, 429, 500) и «нет сети» — не сделано: экран скажет об этом", async () => {
    for (const status of [403, 404, 429, 500]) expect(await releaseFollowup("s1", "tok", answer(status))).toBe(false);
    expect(await releaseFollowup("s1", "tok", (async () => Promise.reject(new TypeError("Failed to fetch"))) as unknown as typeof fetch)).toBe(false);
  });
});
