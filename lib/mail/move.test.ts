// #1717: письмо о переезде — время по Алматы и свой текст на каждом из шести языков.
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { render } from "./port";
import { MAIL_LANGS, renderV3 } from "./v3/content";

const p = { at: "2027-02-10T16:00:00.000Z", url: "https://kniga.example/login" };

describe("письмо о переезде книги", () => {
  it("ru: день и час по Алматы, что нельзя 15 минут и что войти заново", () => {
    const t = render("family_move", p).text;
    expect(t).toContain("10 февраля, 21:00 по времени Алматы");
    expect(t).toContain("читать — можно");
    expect(t).toContain("войдите ещё раз по почте");
  });

  it("на каждом языке: своё время, без незаполненных мест, тексты разные", () => {
    const seen = MAIL_LANGS.map((lang) => renderV3("family_move", p, { origin: "https://kniga.example", lang }));
    for (const m of seen) {
      expect(m.text).toContain("21:00");
      expect(`${m.subject}${m.text}`).not.toContain("{");
    }
    expect(new Set(seen.map((m) => m.subject)).size).toBe(MAIL_LANGS.length);
  });
});
