// #467: «эхо вопроса» не ловит паузу рассказчика — «…» перед строчной буквой не конец предложения.
import { describe, expect, it } from "vitest";
import { EDIT_V2_CASES, echoFragments, echoSentences } from "./edit-v2-cases";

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
