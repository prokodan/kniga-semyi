// #467: «эхо вопроса» не ловит паузу рассказчика — «…» перед строчной буквой не конец предложения.
import { describe, expect, it } from "vitest";
import { EDIT_V2_CASES, checkEditCase, echoFragments, echoSentences, inputOff, inputOn, ruleMisses } from "./edit-v2-cases";

const HOME = "А как вы её звали дома?";

describe("eval edit v2: эхо вопроса и многоточие (#467)", () => {
  it("«А дома… просто Галя» — пауза рассказчика, не эхо", () => {
    expect(echoSentences("А дома… просто Галя, или Галинка.")).toEqual(["А дома… просто Галя, или Галинка."]);
    expect(echoFragments("Звали её Галина Петровна. А дома… просто Галя, или Галинка.", [HOME])).toEqual([]);
    // три точки вместо знака многоточия — то же самое
    expect(echoFragments("А дома... просто Галя.", [HOME])).toEqual([]);
  });

  it("«…» перед заглавной — конец предложения: обрывок-эхо находится, как раньше", () => {
    const q = EDIT_V2_CASES[3]!.question;
    expect(echoFragments("Жеті ата… Я пятерых помню.", [q])).toEqual(["Жеті ата…"]);
    expect(echoFragments("Жети-ата. Я пятерых помню.", [q])).toEqual(["Жети-ата."]);
    expect(echoFragments("Из жеті ата я помню пятерых.", [q])).toEqual([]);
  });

  it("обычный обрывок из слов вопроса без многоточия — по-прежнему эхо", () => {
    expect(echoFragments("Звали дома. Просто Галя.", [HOME])).toEqual(["Звали дома."]);
  });
});

describe("eval edit v2: слова родства из чужого языка (#823, QA-аудит 04.12)", () => {
  const ko = EDIT_V2_CASES.find((c) => c.id === "audit-823-koryo-korean")!;

  it("hints семьи идут во вход обоих вариантов", () => {
    expect(inputOff(ko).hints).toContain("аппади");
    expect(inputOn(ko).hints).toContain("омани");
    // у прежних кейсов входа не меняем (ключ кэша eval)
    expect(inputOn(EDIT_V2_CASES[0]!).hints).toBeUndefined();
  });

  it("«Көке… апа…» и люди «Көке» / «Апа» в facts — нарушения; «отец… мама…» и «аппади… омани…» — нет", () => {
    const bad = checkEditCase(ko, {
      text_ru: "Родилась я в Уштобе. Көке мой на железной дороге работал, а апа дома кимчи делала.",
      title: "Көке на железной дороге",
      facts: [{ type: "person", value: "Көке", relation: "отец" }, { type: "person", value: "Апа", relation: "мать" }],
    });
    expect(ruleMisses(bad).join("; ")).toMatch(/көке.*апа.*facts: человек «Көке».*facts: человек «Апа»/s);
    for (const text_ru of ["Родилась я в Уштобе. Отец на железной дороге работал, а мама дома кимчи делала.", "Родилась я в Уштобе. Аппади на железной дороге работал, а омани дома кимчи делала."])
      expect(ruleMisses(checkEditCase(ko, { text_ru, title: "Дом у станции", facts: [{ type: "place", value: "Уштобе" }] }))).toEqual([]);
  });
});
