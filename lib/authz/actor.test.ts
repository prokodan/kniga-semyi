// S1в: сборка Actor из cookie по PIN — роли не смешиваются (А1е), гранты break-glass — только подписанные и живые.
import { describe, expect, it } from "vitest";
import { makeSessionToken } from "@/app/admin/ai/_lib/pin";
import { makeCenterToken } from "@/app/api/center/_lib/pin";
import { makeKioskToken } from "@/app/api/kiosk/_lib/pin";
import { addGrant } from "@/lib/privacy/reveal";
import { centerActorFrom, kioskActorFrom, orgOfSource, pinStaffId, staffActorFrom } from "./actor";
import { CENTER_ORG } from "./types";

const ADMIN = "admin-pin-1";
const CENTER = "center-pin-2";
const KIOSK = "kiosk-pin-3";
const FAM = "11111111-1111-4111-8111-111111111111";
const now = new Date("2026-12-10T08:00:00Z");

describe("staffActorFrom: ADMIN_PIN → суперадмин", () => {
  const session = makeSessionToken(ADMIN, now);

  it("верная cookie — суперадмин с id входа как в журнале", () => {
    expect(staffActorFrom({ adminPin: ADMIN, session, reveal: undefined, now })).toEqual({
      kind: "superadmin",
      staffId: pinStaffId(session),
      via: "pin",
      grants: [],
    });
    expect(pinStaffId(session)).toMatch(/^admin:[0-9a-f]{12}$/);
  });

  it("нет PIN, нет cookie, чужая подпись, срок вышел — никого", () => {
    expect(staffActorFrom({ adminPin: undefined, session, reveal: undefined, now })).toBeNull();
    expect(staffActorFrom({ adminPin: ADMIN, session: undefined, reveal: undefined, now })).toBeNull();
    expect(staffActorFrom({ adminPin: "другой", session, reveal: undefined, now })).toBeNull();
    expect(staffActorFrom({ adminPin: ADMIN, session, reveal: undefined, now: new Date(now.getTime() + 13 * 3600_000) })).toBeNull();
  });

  it("гранты — из подписанной cookie ks_reveal; поддельная подпись не даёт гранта", () => {
    const { value } = addGrant(ADMIN, undefined, FAM.toUpperCase(), now);
    expect(staffActorFrom({ adminPin: ADMIN, session, reveal: value, now })).toMatchObject({ grants: [FAM] });
    const forged = addGrant("чужой-ключ", undefined, FAM, now).value;
    expect(staffActorFrom({ adminPin: ADMIN, session, reveal: forged, now })).toMatchObject({ grants: [] });
  });
});

describe("роли по PIN не смешиваются (А1е)", () => {
  const admin = makeSessionToken(ADMIN, now);
  const center = makeCenterToken(CENTER, now);
  const kiosk = makeKioskToken(KIOSK, now);

  it("центр: только своя cookie", () => {
    expect(centerActorFrom({ centerPin: CENTER, session: center, now })).toEqual({ kind: "center", orgId: CENTER_ORG, role: "org_admin", via: "pin" });
    expect(centerActorFrom({ centerPin: CENTER, session: admin, now })).toBeNull();
    expect(centerActorFrom({ centerPin: CENTER, session: kiosk, now })).toBeNull();
  });

  it("киоск: волонтёр, только своя cookie", () => {
    expect(kioskActorFrom({ kioskPin: KIOSK, session: kiosk, volunteerId: "v-1", now })).toEqual({
      kind: "center",
      orgId: CENTER_ORG,
      role: "volunteer",
      via: "pin",
      volunteerId: "v-1",
    });
    expect(kioskActorFrom({ kioskPin: KIOSK, session: center, now })).toBeNull();
  });

  it("одинаковые PIN всё равно не открывают чужой раздел (разные строки подписи)", () => {
    const same = "один-и-тот-же";
    expect(staffActorFrom({ adminPin: same, session: makeCenterToken(same, now), reveal: undefined, now })).toBeNull();
    expect(centerActorFrom({ centerPin: same, session: makeSessionToken(same, now), now })).toBeNull();
  });
});

describe("orgOfSource: до families.org_id (А5) семья центра — по источнику", () => {
  it("киоск и центр — АКНЦ, остальные — ничьи", () => {
    expect(orgOfSource("kiosk")).toBe(CENTER_ORG);
    expect(orgOfSource("center")).toBe(CENTER_ORG);
    expect(orgOfSource("family")).toBeNull();
    expect(orgOfSource(null)).toBeNull();
  });
});

describe("А5-1 (staff_v1): запасной PIN после первого суперадмина в staff", () => {
  it("суперадмин по PIN — без раскрытий ks_reveal (содержимое — только break-glass сотрудника); остальные роли — как есть", async () => {
    const { pinActorUnderStaff } = await import("./actor");
    const pin = { kind: "superadmin", staffId: "admin:abc", via: "pin", grants: ["11111111-1111-4111-8111-111111111111"] } as const;
    expect(pinActorUnderStaff(pin)).toEqual({ ...pin, grants: [] });
    expect(pinActorUnderStaff(null)).toBeNull();
    const center = { kind: "center", orgId: "aknc", role: "org_admin", via: "pin" } as const;
    expect(pinActorUnderStaff(center)).toBe(center);
  });
});
