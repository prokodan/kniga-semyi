// А5-2 (#1120): `read` в журнале на показ страницы админки с данными открытой семьи — по странице, без содержимого.
import { describe, expect, it } from "vitest";
import { logActionText, resourceText } from "@/app/account/_lib/labels";
import { makeT } from "@/lib/i18n/translate";
import type { AccessLogRow } from "@/lib/db/access-log";
import { logPageReads, READ_DEDUP_MIN, READ_PAGES, READ_PAGE_RU, readResource, type ReadDeps } from "./reads";

const A = "aaaaaaaa-1111-4111-8111-111111111111";
const B = "bbbbbbbb-2222-4222-8222-222222222222";

function deps(o: { failFor?: string } = {}) {
  const rows: AccessLogRow[] = [];
  const d: ReadDeps = {
    actorKind: "superadmin",
    actorId: "staff-1",
    ipHash: "iphash",
    append: async (row) => {
      if (o.failFor && row.family_id === o.failFor) throw new Error("db down");
      rows.push(row);
    },
  };
  return { d, rows };
}

describe("read: журнал чтений данных открытой семьи", () => {
  it("одна строка на открытую семью за показ страницы; повтор id и регистр — одна строка", async () => {
    const { d, rows } = deps();
    const r = await logPageReads(d, "chapters", [A, B, A.toUpperCase()]);
    expect(r).toEqual({ ok: true, logged: 2, skipped: 0 });
    expect(rows.map((x) => x.family_id).sort()).toEqual([A, B]);
    expect(rows.every((x) => x.action === "read" && x.resource === "page:chapters" && x.actor_kind === "superadmin" && x.actor_id === "staff-1")).toBe(true);
  });

  it("в строке нет содержимого: ни причин, ни номеров обращений; только id, раздел, кто и хэш IP", async () => {
    const { d, rows } = deps();
    await logPageReads(d, "families", [A]);
    expect(rows[0]).toEqual({ actor_kind: "superadmin", actor_id: "staff-1", family_id: A, action: "read", resource: "page:families", reason_code: null, ticket: null, ip_hash: "iphash" });
  });

  it("нет открытых семей — ничего не пишем", async () => {
    const { d, rows } = deps();
    expect(await logPageReads(d, "tales", [])).toEqual({ ok: true, logged: 0, skipped: 0 });
    expect(rows).toHaveLength(0);
  });

  it("не записалось хотя бы по одной семье — ok: false (страница скроет данные)", async () => {
    const { d, rows } = deps({ failFor: B });
    expect(await logPageReads(d, "voice", [A, B])).toEqual({ ok: false, logged: 1, skipped: 0 });
    expect(rows).toHaveLength(1);
  });

  it("каждый раздел подписан по-русски, а семья читает запись понятным языком, без внутренних путей", () => {
    for (const p of READ_PAGES) {
      expect(READ_PAGE_RU[p], p).toBeTruthy();
      expect(resourceText(makeT("ru"), readResource(p)), p).toBe(`раздел «${READ_PAGE_RU[p]}»`);
    }
    expect(logActionText(makeT("ru"), "read")).toContain("просмотрел");
    expect(resourceText(makeT("ru"), "page:secret")).toBeNull();
  });
});

// Т12 (шум журнала, пометка в PR #1130): не чаще одной строки на (сотрудник, семья, раздел) за READ_DEDUP_MIN минут.
describe("read: не чаще одной строки на (сотрудник, семья, раздел) за 10 минут", () => {
  const T0 = Date.parse("2026-12-11T10:00:00.000Z");

  /** Журнал в памяти с настоящей проверкой «уже есть строка с момента since» — как порт lib/db/access-log. */
  function logOf(o: { actorId?: string; recentFails?: boolean } = {}) {
    const rows: (AccessLogRow & { at: number })[] = [];
    let clock = T0;
    const mk = (actorId = o.actorId ?? "staff-1"): ReadDeps => ({
      actorKind: "superadmin",
      actorId,
      ipHash: "iphash",
      now: () => new Date(clock),
      append: async (row) => void rows.push({ ...row, at: clock }),
      recent: async (k, since) => {
        if (o.recentFails) throw new Error("db down");
        return rows.some((r) => r.action === "read" && r.actor_id === k.actor_id && r.family_id === k.family_id && r.resource === k.resource && r.at >= Date.parse(since));
      },
    });
    return { rows, mk, at: (min: number) => void (clock = T0 + min * 60_000) };
  }

  it("перезагрузки раздела в течение 10 минут — одна строка; окно — READ_DEDUP_MIN", async () => {
    expect(READ_DEDUP_MIN).toBe(10);
    const l = logOf();
    expect(await logPageReads(l.mk(), "chapters", [A])).toEqual({ ok: true, logged: 1, skipped: 0 });
    for (const min of [1, 3, 9]) {
      l.at(min);
      expect(await logPageReads(l.mk(), "chapters", [A])).toEqual({ ok: true, logged: 0, skipped: 1 });
    }
    expect(l.rows).toHaveLength(1);
    l.at(10); // ровно через 10 минут строка ещё в окне (≥ since); новая — когда окно прошло
    expect(await logPageReads(l.mk(), "chapters", [A])).toMatchObject({ logged: 0, skipped: 1 });
    l.at(10.5);
    expect(await logPageReads(l.mk(), "chapters", [A])).toMatchObject({ logged: 1, skipped: 0 });
    expect(l.rows).toHaveLength(2);
  });

  it("другой раздел, другая семья и другой сотрудник — свои строки", async () => {
    const l = logOf();
    await logPageReads(l.mk(), "chapters", [A]);
    expect(await logPageReads(l.mk(), "tales", [A])).toMatchObject({ logged: 1 }); // другой раздел
    expect(await logPageReads(l.mk(), "chapters", [A, B])).toMatchObject({ logged: 1, skipped: 1 }); // A уже есть, B — новая
    expect(await logPageReads(l.mk("staff-2"), "chapters", [A])).toMatchObject({ logged: 1, skipped: 0 }); // другой сотрудник
    expect(l.rows.map((r) => `${r.actor_id}:${r.family_id}:${r.resource}`).sort()).toEqual(
      [`staff-1:${A}:page:chapters`, `staff-1:${A}:page:tales`, `staff-1:${B}:page:chapters`, `staff-2:${A}:page:chapters`].sort(),
    );
  });

  it("строка по-прежнему без содержимого; страница считается записанной, если все семьи покрыты (ok: true)", async () => {
    const l = logOf();
    await logPageReads(l.mk(), "voice", [A]);
    const again = await logPageReads(l.mk(), "voice", [A]);
    expect(again.ok).toBe(true);
    expect(l.rows[0]).toMatchObject({ reason_code: null, ticket: null, action: "read", resource: "page:voice" });
  });

  it("проверка «уже есть строка» упала — пишем (приватность важнее шума); запись упала — ok: false", async () => {
    const l = logOf({ recentFails: true });
    expect(await logPageReads(l.mk(), "families", [A])).toEqual({ ok: true, logged: 1, skipped: 0 });
    expect(await logPageReads(l.mk(), "families", [A])).toEqual({ ok: true, logged: 1, skipped: 0 });
    const bad: ReadDeps = { ...l.mk(), recent: async () => false, append: async () => { throw new Error("down"); } };
    expect(await logPageReads(bad, "families", [A])).toEqual({ ok: false, logged: 0, skipped: 0 });
  });

  it("без проверки (старый вызов) — каждый показ пишет строку, как до Т12", async () => {
    const { d, rows } = deps();
    await logPageReads(d, "chapters", [A]);
    await logPageReads(d, "chapters", [A]);
    expect(rows).toHaveLength(2);
  });
});
