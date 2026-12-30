// Ц4: рабочий день планшета — 03:00 по часам центра, идущая запись, чужой и выключенный волонтёр.
import { describe, expect, it } from "vitest";
import type { TabletSession } from "@/lib/db/centers/desk/types";
import { dayOpen, dayStart, nextDayEnd, RECORDING_SILENT_MS } from "./day";

describe("ближайшие 03:00 по часам центра", () => {
  it.each([
    ["Asia/Almaty", "2026-12-24T10:00:00Z", "2026-12-24T22:00:00.000Z"], // 15:00 → завтра 03:00 (UTC+5)
    ["Asia/Almaty", "2026-12-23T21:30:00Z", "2026-12-23T22:00:00.000Z"], // 02:30 → сегодня
    ["Asia/Almaty", "2026-12-23T22:00:00Z", "2026-12-24T22:00:00.000Z"], // ровно 03:00 → следующие
    ["Asia/Seoul", "2026-12-24T10:00:00Z", "2026-12-24T18:00:00.000Z"],
    ["America/New_York", "2026-12-24T20:00:00Z", "2026-12-25T08:00:00.000Z"],
    ["Europe/Kyiv", "2027-03-27T18:00:00Z", "2027-03-28T01:00:00.000Z"], // ночь перевода часов на летнее время
    ["America/New_York", "2026-10-31T20:00:00Z", "2026-11-01T08:00:00.000Z"], // и обратно на зимнее
    ["Нет/Такого", "2026-12-24T10:00:00Z", "2026-12-25T03:00:00.000Z"],
  ])("%s, сейчас %s", (tz, now, end) => expect(nextDayEnd(new Date(now), tz).toISOString()).toBe(end));
});

describe("полночь по часам центра (#1993)", () => {
  it.each([
    ["Asia/Almaty", "2026-11-23T20:30:00Z", "2026-11-23T19:00:00.000Z"], // уже 24.11 в Алматы
    ["Asia/Almaty", "2026-11-23T18:30:00Z", "2026-11-22T19:00:00.000Z"],
    ["America/New_York", "2026-12-24T20:00:00Z", "2026-12-24T05:00:00.000Z"], // 15:00 там; по Алматы день начался бы в 19:00 UTC
    ["America/New_York", "2026-12-25T04:30:00Z", "2026-12-24T05:00:00.000Z"],
    ["America/New_York", "2026-11-01T18:00:00Z", "2026-11-01T04:00:00.000Z"], // день перевода часов: полночь ещё по летнему
    ["Europe/Kyiv", "2027-03-28T12:00:00Z", "2027-03-27T22:00:00.000Z"],
    ["Нет/Такого", "2026-12-24T10:00:00Z", "2026-12-24T00:00:00.000Z"],
  ])("%s, сейчас %s", (tz, at, start) => expect(dayStart(new Date(at), tz).toISOString()).toBe(start));
});

const now = new Date("2026-12-24T10:00:00Z");
const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
const session = (tablet: Partial<TabletSession["tablet"]> = {}, day: Partial<NonNullable<TabletSession["day"]>> | null = {}) =>
  ({
    org: { id: "ctesta0000001" },
    tablet: { mode: "work", family_id: null, last_seen_at: ago(0), ...tablet },
    day: day && { id: "d", volunteerId: "v", closesAt: ago(-60_000), closedAt: null, volunteer: { orgId: "ctesta0000001", active: true }, ...day },
  }) as unknown as TabletSession;

describe("день открыт", () => {
  it("только в режиме записи, с открытым днём и своим включённым волонтёром", () => {
    expect(dayOpen(session(), now)).toBe(true);
    expect(dayOpen(session({}, null), now)).toBe(false);
    expect(dayOpen(session({ mode: "show" }), now)).toBe(false);
    expect(dayOpen(session({ mode: "read" }), now)).toBe(false);
    expect(dayOpen(session({}, { closedAt: ago(1) }), now)).toBe(false);
    expect(dayOpen(session({}, { volunteer: { orgId: "ctesta0000001", active: false } }), now)).toBe(false);
    expect(dayOpen(session({}, { volunteer: { orgId: "ctestb0000001", active: true } }), now)).toBe(false);
  });

  it("после 03:00 — только пока идёт запись (РД-13)", () => {
    const over = { closesAt: ago(1) };
    expect(dayOpen(session({}, over), now)).toBe(false);
    expect(dayOpen(session({ family_id: "f" }, over), now)).toBe(true);
    expect(dayOpen(session({ family_id: "f", last_seen_at: ago(RECORDING_SILENT_MS) }, over), now)).toBe(false);
    expect(dayOpen(session({ family_id: "f", last_seen_at: null }, over), now)).toBe(false);
  });
});
