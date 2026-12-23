// Ц1, РД-02: «Да» на показ говорит только рассказчик на планшете или владелец; центр может только выключить.
import { describe, expect, it } from "vitest";
import { CONSENT_BY, CUSTODIES } from "@/lib/types";
import { archiveOf, nextShow } from "./consent";

const row = (custody: (typeof CUSTODIES)[number], staff = false, screen = false) => ({ custody, show_staff: staff, show_screen: screen });

describe("согласие на показ", () => {
  it("включить может рассказчик, пока книга у центра, и владелец, когда книга у семьи, — больше никто", () => {
    const may = CONSENT_BY.flatMap((by) => CUSTODIES.filter((c) => nextShow(row(c), { staff: true, screen: true, by })).map((c) => `${by}/${c}`));
    expect(may.sort()).toEqual(["narrator/center", "owner/family"]);
  });
  it("центр гасит показ, но не зажигает; второй ответ не трогает", () => {
    expect(nextShow(row("family", true, true), { staff: null, screen: false, by: "center_off" })).toEqual({ staff: true, screen: false });
    expect(nextShow(row("family", true, false), { staff: null, screen: true, by: "center_off" })).toBeNull();
  });
  it("закрытая и отвязанная книга не показывается ни по чьему слову", () => {
    for (const by of CONSENT_BY) for (const c of ["closed", "detached"] as const) expect(nextShow(row(c, true, true), { staff: false, screen: false, by })).toBeNull();
  });
  it("старая галочка «в архив» — только при двух «да»", () => {
    expect([archiveOf({ staff: true, screen: true }), archiveOf({ staff: true, screen: false }), archiveOf({ staff: false, screen: true })]).toEqual([true, false, false]);
  });
});
