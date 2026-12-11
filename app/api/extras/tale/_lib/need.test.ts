import { describe, expect, it } from "vitest";
import { familyVerdict } from "@/lib/authz/can";
import { taleNeed } from "./need";

describe("S3d (#1016 п. 3): /api/extras/tale — покупка проверяется правом pay, остальное — edit", () => {
  it("buy → pay; write / translate / illustrate / мусор → edit", () => {
    expect(taleNeed("buy")).toBe("pay");
    for (const a of ["write", "translate", "illustrate", undefined, 42]) expect(taleNeed(a)).toBe("edit");
  });
  it("Т9: покупает владелец и ссылка книги без владельца; читатель, соавтор и рассказчик (ссылка книги с владельцем) — нет", () => {
    expect(familyVerdict({ via: "account", role: "viewer", fresh: true }, taleNeed("buy"))).not.toBe("ok");
    expect(familyVerdict({ via: "account", role: "editor", fresh: true }, taleNeed("buy"))).toBe("need_owner");
    expect(familyVerdict({ via: "account", role: "owner", fresh: false }, taleNeed("buy"))).toBe("ok");
    expect(familyVerdict({ via: "link" }, taleNeed("buy"))).toBe("ok");
    expect(familyVerdict({ via: "link", narrator: true }, taleNeed("buy"))).toBe("need_owner");
    expect(familyVerdict({ via: "link", narrator: true }, taleNeed("write"))).toBe("ok");
  });
});
