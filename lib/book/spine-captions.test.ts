// Л3a (#1334): подписи пунктов костяка на пяти языках.
import { describe, expect, it } from "vitest";
import { SPINE } from "@/content/questions/spine";
import { captionIn, SPINE_CAPTIONS } from "./spine-captions";

const LANGS = ["en", "uk"] as const;

describe("подписи пунктов костяка на языках книги (Л3a)", () => {
  it("у каждого пункта — подпись на kk / ko / en / uk (kk / ko — таблица #550)", () => {
    for (const item of SPINE) for (const l of LANGS) expect(SPINE_CAPTIONS[item.id]?.[l], `${item.id} ${l}`).toBeTruthy();
    for (const item of SPINE) for (const l of ["kk", "ko"] as const) expect(captionIn(item, l, "f"), `${item.id} ${l}`).toBeTruthy();
  });

  it("ru — как в костяке; по полу — свой род; пол неизвестен и подписи разные — подписи нет", () => {
    const r1 = SPINE.find((i) => i.id === "R1")!;
    expect(captionIn(r1, "ru", "f")).toBe("Где я родилась");
    expect(captionIn(r1, "uk", "m")).toBe("Де я народився");
    expect(captionIn(r1, "uk", null)).toBeNull();
    expect(captionIn(r1, "en", null)).toBe("Where I was born");
    const mom = SPINE.find((i) => i.id === "R3")!;
    expect(captionIn(mom, "kk", "f", { home_name: "апа" })).toBe("Апа"); // слово рассказчика — как есть
    expect(captionIn(mom, "ko", "f")).toBe("어머니");
  });

  it("в английских подписях — только латиница", () => {
    for (const [id, caps] of Object.entries(SPINE_CAPTIONS)) {
      const en = typeof caps.en === "string" ? [caps.en] : [caps.en.f, caps.en.m];
      for (const t of en) expect(t, id).toMatch(/^[A-Za-z' ]+$/);
    }
  });
});
