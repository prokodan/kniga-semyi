// #1717: письмо о переезде и переезд пачкой из /admin/regions — только книги из списка, не больше дневного числа, каждая — со строкой в
// журнале, который видит семья.
import { beforeEach, describe, expect, it, vi } from "vitest";

const box = vi.hoisted(() => ({
  left: 3,
  mailOk: true,
  mails: [] as unknown[][],
  moves: [] as Record<string, unknown>[],
  log: [] as Record<string, unknown>[],
}));
const id = (n: number) => `f1000000-0000-4000-8000-00000000000${n}`;
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("../_lib/super", () => ({
  superAction: async () => ({ actor: { kind: "superadmin", staffId: "st-1", via: "staff", grants: [] }, staff: null, ipHash: "h" }),
  actorRef: () => "st-1",
  backWith: (_p: string, kind: string, m: string) => {
    throw new Error(`${kind}:${m}`);
  },
}));
vi.mock("@/lib/regions", async (orig) => ({ ...(await orig<typeof import("@/lib/regions")>()), activeRegions: () => [{ id: "eu" }, { id: "kz1" }] }));
vi.mock("@/lib/regions/move/server", () => ({
  moveQueue: async () => ({ left: box.left, total: 5, rows: [1, 2, 3, 4, 5].map((n) => ({ id: id(n), heldByCenter: n === 5 })) }),
}));
vi.mock("@/lib/regions/move-bridge", () => ({
  moveFamilyService: () => ({
    request: async (i: { familyId: string }) => {
      if (i.familyId === id(3)) return { ok: false, message: "ещё рано" };
      box.moves.push(i);
      return { ok: true, move: { from: "eu", to: "kz1" } };
    },
  }),
}));
vi.mock("@/lib/mail/recipient", () => ({ cabinetLoginUrl: (f: string) => `/login?${f}`, mailOwner: async (...a: unknown[]) => (box.mailOk ? box.mails.push(a) > 0 : false) }));
vi.mock("@/lib/db/access-log", () => ({ appendAccessLog: async (r: Record<string, unknown>) => void box.log.push(r) }));
vi.mock("@/lib/privacy/server", () => ({ envLabel: () => "test", sendAccessAlert: async () => undefined }));
import { moveAt } from "./_lib/move-at";
import { moveQueueAction } from "./move-actions";

const soon = () => new Date(Date.now() + (48 + 5) * 3_600_000).toISOString().slice(0, 16);
async function press(what: "notice" | "move", ids: string[], extra: Record<string, string> = {}) {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ do: what, to: "kz1", at: soon(), ...extra })) fd.set(k, v);
  for (const x of ids) fd.append("family", x);
  return moveQueueAction(fd).then(
    () => "",
    (e: Error) => e.message,
  );
}

describe("список переезда (#1717)", () => {
  beforeEach(() => Object.assign(box, { left: 3, mailOk: true, mails: [], moves: [], log: [] }));

  it("письмо: владельцу каждой выбранной книги, со строкой в журнале", async () => {
    expect(await press("notice", [id(1), id(2)])).toMatch(/^ok:Писем отправлено: 2\./);
    expect(box.mails.map((m) => [m[0], m[1]])).toEqual([[id(1), "family_move"], [id(2), "family_move"]]);
    expect(box.log).toMatchObject([{ family_id: id(1), action: "move_notice" }, { family_id: id(2), action: "move_notice" }]);
    expect(box.moves).toEqual([]);
  });

  it("письмо не ушло — в журнале его нет и об этом сказано", async () => {
    box.mailOk = false;
    expect(await press("notice", [id(1)])).toMatch(/^err:Писем отправлено: 0\. Не отправлено: 1/);
    expect(box.log).toEqual([]);
  });

  it("письмо без времени не уходит", async () => {
    expect(await press("notice", [id(1)], { at: "" })).toMatch(/^err:Укажите день и час/);
    expect(box.mails).toEqual([]);
  });

  it("переезд: каждая книга — своя строка в журнале; отказ виден, остальные едут", async () => {
    expect(await press("move", [id(1), id(3)])).toMatch(/^ok:Переездов начато: 1\. Отказ — .*ещё рано/);
    expect(box.moves).toMatchObject([{ familyId: id(1), to: "kz1", reasonCode: "legal", actorId: "st-1" }]);
    expect(box.log).toMatchObject([{ family_id: id(1), action: "move_request", resource: "region:eu->kz1" }]);
  });

  it("больше дневного числа, книга центра, книга не из списка, чужой регион — ничего не едет", async () => {
    box.left = 1;
    expect(await press("move", [id(1), id(2)])).toMatch(/^err:Сегодня можно начать ещё 1/);
    expect(await press("move", [id(5), id(9)])).toMatch(/^err:Выберите/);
    expect(await press("move", [id(1)], { to: "ru1" })).toMatch(/^err:Переезд — только/);
    expect(box.moves).toEqual([]);
  });

  it("время в форме — Алматы; раньше суток и позже месяца не принимаем", () => {
    const now = Date.parse("2027-02-01T00:00:00Z");
    expect(moveAt("2027-02-10T21:00", now)).toBe("2027-02-10T16:00:00.000Z");
    for (const bad of ["", "2027-02-01T10:00", "2027-04-01T10:00", "2027-02-10", "2027-13-40T99:99"]) expect(moveAt(bad, now), bad).toBeNull();
  });
});
