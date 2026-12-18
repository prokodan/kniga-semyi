// Л11c (#1459): текст ошибки загрузки — на языке, который передал экран (в киоске — ru), а не на языке браузера.
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeT } from "@/lib/i18n/translate";
import { UploadError, postJson } from "./upload";

afterEach(() => vi.unstubAllGlobals());

describe("postJson: сообщение об ошибке без текста от сервера", () => {
  for (const lang of ["ru", "en", "kk", "ko", "uk"] as const) {
    it(`${lang}: берётся из переданного t`, async () => {
      vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 500 })));
      const err = await postJson("/api/x", "tok", {}, makeT(lang)).catch((e) => e);
      expect(err).toBeInstanceOf(UploadError);
      expect((err as UploadError).message).toBe(makeT(lang)("up.fail"));
    });
  }
  it("текст сервера важнее словаря", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ message: "из ответа" }), { status: 400 })));
    await expect(postJson("/api/x", "tok", {}, makeT("en"))).rejects.toThrow("из ответа");
  });
});
