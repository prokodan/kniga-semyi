import { describe, expect, it } from "vitest";
import { makePrintViewPass, PRINT_VIEW_MS, readPrintViewPass } from "./view-pass";

const KEY = "print-view-test-key-0123456789abcdef";
const PARTNER = "11111111-1111-4111-8111-111111111111";
const at = new Date("2027-01-10T10:00:00Z");

describe("ks_print_view", () => {
  it("читается своим ключом час и не дольше", () => {
    const raw = makePrintViewPass(KEY, PARTNER, "staff-1", at);
    expect(readPrintViewPass(KEY, raw, at)).toMatchObject({ partnerId: PARTNER, staffId: "staff-1" });
    expect(readPrintViewPass(KEY, raw, new Date(at.getTime() + PRINT_VIEW_MS))).toBeNull();
  });
  it("чужой ключ, правка тела, лишний кусок и мусор — null", () => {
    const raw = makePrintViewPass(KEY, PARTNER, "staff-1", at);
    const [body, sig] = raw.split(".");
    const other = Buffer.from(JSON.stringify(["22222222-2222-4222-8222-222222222222", "staff-1", at.getTime() + 1e9])).toString("base64url");
    for (const bad of [`${other}.${sig}`, `${body}.x`, `${raw}.1`, "", "мусор", null]) expect(readPrintViewPass(KEY, bad, at)).toBeNull();
    expect(readPrintViewPass("другой ключ", raw, at)).toBeNull();
    expect(readPrintViewPass(null, raw, at)).toBeNull();
  });
});
