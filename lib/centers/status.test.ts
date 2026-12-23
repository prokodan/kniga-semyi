// Ц1: единый словарь статусов (docs/v3/CENTERS.md §11): порядок «первое подошедшее», слово — в словаре, цвет никогда не один.
import { describe, expect, it } from "vitest";
import { ru } from "@/lib/i18n/dict/ru";
import type { Custody } from "@/lib/types";
import { bookStatus, paidStatus, showStatus, STATUS, tabletStatus } from "./status";
import { CENTER } from "./settings";

const row = (custody: Custody = "center", plan: "now" | "later" | "center" = "center", family_id: string | null = "f") => ({ custody, plan, family_id });
const none = { stories: 0, ready: 0, total: 8 };
const some = { stories: 3, ready: 2, total: 8 };
const all = { stories: 8, ready: 8, total: 8 };

describe("статус книги", () => {
  it("ход записи", () => {
    expect(bookStatus(row(), none)).toBe("wait");
    expect(bookStatus(row(), some)).toBe("recording");
    expect(bookStatus(row(), all)).toBe("ready");
    expect(bookStatus(row("center", "later"), all)).toBe("to_family");
    expect(bookStatus(row("center", "now"), all)).toBe("to_family");
  });
  it("семья ждёт подтверждения — важнее хода; владелец — важнее подтверждения; закрыта и отвязана — важнее всего", () => {
    expect(bookStatus(row(), all, { handoverWaiting: true })).toBe("confirm");
    expect(bookStatus(row(), all, { handoverWaiting: true, hasOwner: true })).toBe("family");
    expect(bookStatus(row("family"), some)).toBe("family");
    expect(bookStatus(row("detached"), all, { hasOwner: true })).toBe("detached");
    expect(bookStatus(row("center", "center", null), all)).toBe("detached");
    expect(bookStatus(row("closed", "center", null), all)).toBe("closed");
  });
});

describe("показ, оплата, планшет", () => {
  it("экран включает сотрудников; просьба видна, только пока согласия нет", () => {
    expect(showStatus({ show_staff: true, show_screen: true }, true)).toBe("screen");
    expect(showStatus({ show_staff: true, show_screen: false }, true)).toBe("staff");
    expect(showStatus({ show_staff: false, show_screen: false }, true)).toBe("asked");
    expect(showStatus({ show_staff: false, show_screen: false })).toBe("none");
  });
  it("книга по ссылке общины — платит семья", () => {
    expect(paidStatus({ origin: "community", paid: "none" })).toBe("community");
    expect(paidStatus({ origin: "kiosk", paid: "held" })).toBe("held");
  });
  it("планшет: отключён, молчит, день открыт, на связи", () => {
    const now = new Date("2026-12-24T12:00:00Z");
    const t = (o: object) => tabletStatus({ revoked_at: null, day_id: null, last_seen_at: "2026-12-24T11:00:00Z", ...o }, now, CENTER.tabletSilentMs);
    expect([t({ revoked_at: "x" }), t({ last_seen_at: null }), t({ last_seen_at: "2026-12-23T11:59:00Z" }), t({ day_id: "d" }), t({})]).toEqual(["revoked", "silent", "silent", "day", "on"]);
  });
});

it("у каждого статуса есть слово и значок", () => {
  for (const [kind, group] of Object.entries(STATUS))
    for (const [k, v] of Object.entries(group)) {
      expect((ru as Record<string, string>)[v.key], `${kind}.${k}`).toBeTruthy();
      expect(v.icon, `${kind}.${k}`).toBeTruthy();
    }
});
