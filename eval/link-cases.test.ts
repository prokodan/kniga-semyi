// Чат Q3 (#1162, флаг assembler_q1): кейсы связки — плохие (повтор начала главы, голос ведущего, выдуманный факт;
// Q4, #1174 — несогласованные «я … растёт», «мы … растёт», род не по полу рассказчика)
// отклоняются с флагом; хорошие проходят и с флагом, и без; без флага проверка прежняя.
import { describe, expect, it } from "vitest";
import { LINK_CASES, caseChapter, runLinkCases } from "./link-cases";

describe("кейсы связки между главами (#1162, вымышленные «Тен» / «Огай»)", () => {
  it("кейс повтора: глава действительно начинается с фразы, которую повторяет связка", () => {
    const echo = LINK_CASES.find((c) => c.id === "1162-echo")!;
    expect(caseChapter(echo).startsWith("А восьмой класс я уже в Уштобе заканчивала")).toBe(true);
  });

  it("с флагом assembler_q1: каждая плохая связка отклонена по своей причине, хорошие проходят", () => {
    const r = runLinkCases({ q1: true });
    expect(r.filter((x) => !x.ok).map((x) => `${x.id}: ${x.detail}`)).toEqual([]);
    expect(r.map((x) => x.id)).toEqual(LINK_CASES.map((c) => c.id));
  });

  it("без флага — проверка прежняя: хорошие связки проходят", () => {
    const r = runLinkCases({ q1: false });
    for (const id of ["ok-ten", "ok-ogai", "ok-1174-ogai", "ok-1174-ten"]) expect(r.find((x) => x.id === id)).toMatchObject({ ok: true });
  });
});
