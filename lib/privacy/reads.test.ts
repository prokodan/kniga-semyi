// А5-2 (#1120): `read` в журнале на показ страницы админки с данными открытой семьи — по странице, без содержимого.
import { describe, expect, it } from "vitest";
import { LOG_ACTION_RU, resourceRu } from "@/app/account/_lib/labels";
import type { AccessLogRow } from "@/lib/db/access-log";
import { logPageReads, READ_PAGES, READ_PAGE_RU, readResource, type ReadDeps } from "./reads";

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
    expect(r).toEqual({ ok: true, logged: 2 });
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
    expect(await logPageReads(d, "tales", [])).toEqual({ ok: true, logged: 0 });
    expect(rows).toHaveLength(0);
  });

  it("не записалось хотя бы по одной семье — ok: false (страница скроет данные)", async () => {
    const { d, rows } = deps({ failFor: B });
    expect(await logPageReads(d, "voice", [A, B])).toEqual({ ok: false, logged: 1 });
    expect(rows).toHaveLength(1);
  });

  it("каждый раздел подписан по-русски, а семья читает запись понятным языком, без внутренних путей", () => {
    for (const p of READ_PAGES) {
      expect(READ_PAGE_RU[p], p).toBeTruthy();
      expect(resourceRu(readResource(p)), p).toBe(`раздел «${READ_PAGE_RU[p]}»`);
    }
    expect(LOG_ACTION_RU.read).toContain("просмотрел");
    expect(resourceRu("page:secret")).toBeNull();
  });
});
