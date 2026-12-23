// Ц1: чья это книга (centerOf) — строка главнее, старая книга киоска без строки читается как книга АКНЦ, чужой центр её не видит.
import { describe, expect, it } from "vitest";
import { centerOf, inCenter, type CenterRow } from "./books";
import { AKNC } from "./ids";

const row = (o: Partial<CenterRow> = {}): CenterRow => ({ org_id: "cb", family_id: "f", custody: "center", link_open: false, show_staff: false, show_screen: false, paid: "held", ...o });

describe("centerOf", () => {
  it("старая книга киоска — АКНЦ: ссылка открыта, оба показа = archive_consent", () => {
    for (const shown of [true, false])
      expect(centerOf({ source: "kiosk", archive_consent: shown }, null)).toEqual({ orgId: AKNC, custody: "center", linkOpen: true, showStaff: shown, showScreen: shown, paid: "legacy" });
  });
  it("обычная книга семьи без строки — ничья, даже с archive_consent", () => {
    expect(centerOf({ source: "family", archive_consent: true }, null)).toBeNull();
    expect(centerOf({}, undefined)).toBeNull();
  });
  it("строка главнее source и archive_consent", () => {
    expect(centerOf({ source: "kiosk", archive_consent: true }, row())).toMatchObject({ orgId: "cb", showStaff: false, showScreen: false, linkOpen: false });
    expect(centerOf({ source: "family" }, row({ show_staff: true }))).toMatchObject({ orgId: "cb", showStaff: true, showScreen: false });
  });
  it("строка отвязанной книги не возвращает её АКНЦ через source = kiosk", () => {
    expect(centerOf({ source: "kiosk", archive_consent: true }, row({ org_id: AKNC, family_id: null, custody: "detached" }))).toBeNull();
    expect(inCenter(AKNC, centerOf({ source: "kiosk", archive_consent: true }, row({ org_id: AKNC, custody: "detached" })))).toBe(false);
  });
});

describe("inCenter", () => {
  const legacy = centerOf({ source: "kiosk", archive_consent: true }, null);
  it("второй центр никогда не видит книги АКНЦ", () => {
    expect(inCenter(AKNC, legacy)).toBe(true);
    for (const other of ["cb", "", null, undefined, "akcc"]) expect(inCenter(other, legacy)).toBe(false);
  });
  it("у центра — пока книга у него или у семьи; отвязанная и закрытая — нет", () => {
    const at = (custody: CenterRow["custody"]) => inCenter("cb", centerOf({}, row({ custody })));
    expect([at("center"), at("family"), at("detached"), at("closed")]).toEqual([true, true, false, false]);
  });
});
