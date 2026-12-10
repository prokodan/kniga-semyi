// S1в (#977): журнал писем на Kysely над PGlite — те же правила, что у памяти (lib/mail/log.ts), плюс проверки самой таблицы:
// адрес, текст и код в неё не помещаются (check-ограничения миграции 20261211140000).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { MemoryMailLog, type MailLogRow, type MailLogStore } from "@/lib/mail/log";
import { SqlMailLog } from "./mail-log";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const row = (o: Partial<MailLogRow> = {}): MailLogRow => ({ template: "owner_claimed", to_hmac: "ab".repeat(32), driver: "smtp", status: "sent", attempt: 1, error_code: null, message_id: "m1@kniga.example", ...o });

function contract(name: string, make: () => Promise<{ log: MailLogStore; count(): Promise<number> }>) {
  describe(name, () => {
    it("record + purge: старше границы уходит, свежее остаётся, limit соблюдается", async () => {
      const { log, count } = await make();
      await log.record(row(), "2026-01-01T00:00:00Z");
      await log.record(row({ status: "retry", error_code: "smtp-421" }), "2026-01-02T00:00:00Z");
      await log.record(row(), "2026-12-01T00:00:00Z");
      expect(await count()).toBe(3);
      expect(await log.purge("2026-06-01T00:00:00Z", 1)).toBe(1);
      expect(await log.purge("2026-06-01T00:00:00Z", 10)).toBe(1);
      expect(await log.purge("2026-06-01T00:00:00Z", 10)).toBe(0);
      expect(await count()).toBe(1);
    });
  });
}

contract("MemoryMailLog", async () => {
  const log = new MemoryMailLog();
  return { log, count: async () => log.rows.length };
});

contract("SqlMailLog (PGlite)", async () => {
  await db.deleteFrom("mail_log").execute();
  return { log: new SqlMailLog(db), count: async () => (await db.selectFrom("mail_log").select("id").execute()).length };
});

describe("таблица mail_log: чего в ней быть не может", () => {
  const log = () => new SqlMailLog(db);
  const at = "2026-12-10T10:00:00Z";

  it("нормальная запись принимается", async () => {
    await expect(log().record(row({ status: "failed", error_code: "smtp-554", attempt: 6 }), at)).resolves.toBeUndefined();
  });

  it("адрес вместо HMAC — отказ", async () => {
    await expect(log().record(row({ to_hmac: "anna.kim@mail.ru" }), at)).rejects.toThrow();
  });

  it("адрес или текст в коде ошибки — отказ", async () => {
    await expect(log().record(row({ error_code: "no such user anna@mail.ru" }), at)).rejects.toThrow();
    await expect(log().record(row({ error_code: "x".repeat(25) }), at)).rejects.toThrow();
  });

  it("неизвестные статус и драйвер, неверный номер попытки — отказ", async () => {
    await expect(log().record(row({ status: "delivered" as never }), at)).rejects.toThrow();
    await expect(log().record(row({ driver: "console" as never }), at)).rejects.toThrow();
    await expect(log().record(row({ attempt: 0 }), at)).rejects.toThrow();
    await expect(log().record(row({ attempt: 21 }), at)).rejects.toThrow();
  });

  it("в таблице нет колонок под адрес, тему или текст письма", async () => {
    const cols = await db.selectFrom("mail_log").selectAll().limit(1).execute();
    const names = Object.keys(cols[0] ?? row()).join(",");
    expect(names).not.toMatch(/(^|,)(to|email|address|subject|body|text|code)(,|$)/);
  });
});
