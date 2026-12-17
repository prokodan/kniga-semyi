import { describe, expect, it } from "vitest";
import { completionLeftText } from "../complete";
import { lifeYearsText, sectionStatusLabel, sectionStatusLabelIn, startedLabel, storyLabel } from "./build";

describe("Л4b #1304: подписи книги — ключами словаря на 5 языках", () => {
  it("по умолчанию — как было (ru)", () => {
    expect(startedLabel(5)).toBe("есть начало · 5 историй");
    expect(lifeYearsText({ birth_year: 1940, death_year: null })).toBe("1940 г. р.");
    expect(storyLabel({ status: "processing" }, "Корни")).toBe("глава собирается…");
    expect(sectionStatusLabel({ status: "none" })).toBe("пока нет");
    expect(completionLeftText({ left: 5, sections: [{ block: "roots", ru: "Корни", left: 5 }] })).toBe("осталось 5 тем в разделе «Корни»");
    expect(completionLeftText({ left: 21, sections: [{ block: "roots", ru: "Корни", left: 1 }, { block: "love", ru: "Любовь и семья", left: 20 }] })).toBe("осталась 21 тема в 2 разделах");
  });

  it("на других языках — формы числа и название раздела на языке", () => {
    expect(startedLabel(1, "en")).toBe("begun · 1 story");
    expect(startedLabel(3, "uk")).toBe("є початок · 3 історії");
    expect(lifeYearsText({ birth_year: 1940, death_year: 2019 }, "ko")).toBe("1940–2019년생");
    expect(sectionStatusLabelIn({ status: "assembling" }, "kk")).toBe("жиналып жатыр");
    expect(sectionStatusLabel({ status: "none", statusText: "not yet" })).toBe("not yet");
    expect(completionLeftText({ left: 2, sections: [{ block: "roots", ru: "Корни", left: 2 }] }, "en")).toBe("2 topics left in “Roots”");
    expect(completionLeftText({ left: 3, sections: [{ block: "childhood", ru: "Детство", left: 3 }] }, "kk")).toBe("«Балалық шақ» бөлімінде 3 тақырып қалды");
  });
});
