// Д4d (флаг design_v3): основной текст PDF v3 — Cormorant 500, а не запасной 600.
import { describe, expect, it } from "vitest";
import { BODY_500, bodyFontFile } from "./fonts-v3";

describe("PDF v3: основной текст 500", () => {
  it("файл 500 лежит в public/fonts/v3 и берётся сам", () => {
    expect(bodyFontFile()).toContain(BODY_500);
  });
});
