// S4 (#1167): письма «по пути семьи» целиком — на PGlite со всеми миграциями: что находит выборка, что уходит, что не уходит,
// идемпотентность (аккаунт, книга, тип), отписка, повтор после временного отказа, приватность писем и логов.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SqlLifecycleStore } from "@/lib/db/sql/lifecycle";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { MailError, MemoryMailer, type MailParams, type MailTemplate } from "../port";
import { runLifecycle, type LifecycleDeps } from "./run";
import { TEMPLATE_OF, type LifecycleType } from "./rules";
import { unsubToken, verifyUnsubToken } from "./unsub";

vi.mock("server-only", () => ({}));

const H = 3600_000;
const D = 24 * H;
/** 13:00 по Алматы */
const NOW = new Date("2026-12-14T08:00:00Z");
const ago = (ms: number) => new Date(NOW.getTime() - ms).toISOString();
const PEPPER = "p".repeat(40);

const ACC = "00000000-0000-4000-8000-0000000000a1";
const ACC2 = "00000000-0000-4000-8000-0000000000a2";
const FAM = "00000000-0000-4000-8000-0000000000f1";
const FAM2 = "00000000-0000-4000-8000-0000000000f2";
const ST = "00000000-0000-4000-8000-0000000000b1";
const ST2 = "00000000-0000-4000-8000-0000000000b2";
const EMAIL = "owner@example.test";
const EMAIL2 = "second@example.test";
const SECRET_TOKEN = "TOKEN-СЕМЬИ-НЕ-ДЛЯ-ПИСЬМА";
const SECRET_STORY = "ТАЙНЫЙ-ТЕКСТ-РАССКАЗА";

let pg: PGlite;
let store: SqlLifecycleStore;

beforeAll(async () => {
  pg = await migratedPglite();
  store = new SqlLifecycleStore(pgliteDb(pg).db);
}, 60_000);
afterAll(async () => {
  await pg.close();
});
beforeEach(async () => {
  await pg.exec("truncate families, accounts cascade");
});

async function account(id: string, hmac: string, o: { deleted?: boolean; bounced?: boolean; off?: boolean } = {}) {
  await pg.query("insert into accounts (id, email_hmac, email_enc, deleted_at, email_bounced_at, mail_reminders_off_at) values ($1, $2, 'v1.x', $3, $4, $5)", [
    id,
    hmac,
    o.deleted ? ago(D) : null,
    o.bounced ? ago(D) : null,
    o.off ? ago(D) : null,
  ]);
}
async function family(id: string, st: string, o: { demo?: boolean; deleting?: boolean } = {}) {
  await pg.query("insert into families (id, name, access_token, is_demo, deletion_scheduled_at) values ($1, 'Т', $2, $3, $4)", [id, `${SECRET_TOKEN}-${id.slice(-2)}`, o.demo ?? false, o.deleting ? ago(H) : null]);
  await pg.query("insert into storytellers (id, family_id, name) values ($1, $2, 'Р')", [st, id]);
}
const member = (fam: string, acc: string, role: string, at: string) => pg.query("insert into family_members (family_id, account_id, role, created_at) values ($1, $2, $3, $4)", [fam, acc, role, at]);
const chapter = (fam: string, st: string, block: string, at: string) =>
  pg.query("insert into book_chapters (family_id, storyteller_id, block, lang, title, text, source_hash, status, created_at, updated_at) values ($1, $2, $3, 'ru', 'Т', $4, 'h', 'ready', $5, $5)", [fam, st, block, SECRET_STORY, at]);
const story = (fam: string, st: string, at: string) => pg.query("insert into stories (family_id, storyteller_id, transcript, created_at, updated_at) values ($1, $2, $3, $4, $4)", [fam, st, SECRET_STORY, at]);
const event = (fam: string, kind: string, at: string) => pg.query("insert into product_events (family_id, kind, created_at) values ($1, $2, $3)", [fam, kind, at]);
const rows = async () => (await pg.query<{ type: string; times: number }>("select type, times from mail_lifecycle order by type")).rows;

/** Обычный путь: семья с аккаунтом-владельцем. */
async function ownedBook(o: { ownedAgo?: number } = {}) {
  await account(ACC, "a".repeat(64));
  await family(FAM, ST);
  await member(FAM, ACC, "owner", ago(o.ownedAgo ?? 30 * D));
}

interface Rig {
  mailer: MemoryMailer;
  deps: LifecycleDeps;
  tracked: [string, LifecycleType][];
  logs: string[];
  now: { t: Date };
  failWith: { err: Error | null };
}
function rig(o: { emails?: Record<string, string | null> } = {}): Rig {
  const mailer = new MemoryMailer();
  const tracked: [string, LifecycleType][] = [];
  const logs: string[] = [];
  const now = { t: NOW };
  const failWith: { err: Error | null } = { err: null };
  const emails = o.emails ?? { [ACC]: EMAIL, [ACC2]: EMAIL2 };
  const deps: LifecycleDeps = {
    store,
    recipient: async (accountId) => emails[accountId] ?? null,
    send: async <T extends MailTemplate>(template: T, to: string, params: MailParams[T]) => {
      if (failWith.err) throw failWith.err;
      return mailer.send(template, to, params);
    },
    bookUrl: (familyId, type) => `https://kniga.test/login?next=${encodeURIComponent(`/account/books/${familyId}?m=${TEMPLATE_OF[type]}`)}`,
    unsubscribeUrl: (accountId) => `https://kniga.test/api/mail/unsubscribe?t=${unsubToken(PEPPER, accountId)}`,
    track: async (familyId, type) => void tracked.push([familyId, type]),
    now: () => now.t,
    log: (l) => void logs.push(l),
  };
  return { mailer, deps, tracked, logs, now, failWith };
}
const run = (r: Rig, o: { maxSend?: number; familyId?: string } = {}) => runLifecycle(r.deps, { maxSend: o.maxSend ?? 30, readLimit: 1000, deadline: Date.now() + 60_000, ...(o.familyId ? { familyId: o.familyId } : {}) });

describe("«Книга создана» и идемпотентность", () => {
  it("свежая книга аккаунта → одно письмо владельцу; второй запуск и «немедленный» запуск того же — ничего", async () => {
    await ownedBook({ ownedAgo: 5 * 60_000 });
    const r = rig();
    const a = await run(r);
    expect(a.sent).toEqual({ book_created: 1 });
    expect(r.mailer.sent).toHaveLength(1);
    expect(r.mailer.sent[0]).toMatchObject({ template: "lc_welcome", to: EMAIL });
    expect(await rows()).toEqual([{ type: "book_created", times: 1 }]);
    const b = await run(r);
    const c = await run(r, { familyId: FAM });
    expect(b.sent).toEqual({});
    expect(c.sent).toEqual({});
    expect(r.mailer.sent).toHaveLength(1); // (аккаунт, книга, тип) — ровно одно письмо
    expect(r.tracked).toEqual([[FAM, "book_created"]]);
  });

  it("параллельный захват: второй экземпляр не получает отметку", async () => {
    await ownedBook({ ownedAgo: 60_000 });
    const [x, y] = await Promise.all([store.claim(ACC, FAM, "book_created", NOW), store.claim(ACC, FAM, "book_created", NOW)]);
    expect([x, y].filter(Boolean)).toHaveLength(1);
  });

  it("старые книги при включении флага не получают «Книга создана»", async () => {
    await ownedBook({ ownedAgo: 30 * D });
    const r = rig();
    expect((await run(r)).sent).toEqual({});
    expect(r.mailer.sent).toHaveLength(0);
  });
});

describe("нет письма без аккаунта", () => {
  it("книга без владельца, только соавтор / читатель, без членов вовсе — ничего", async () => {
    await account(ACC, "a".repeat(64));
    await account(ACC2, "b".repeat(64));
    await family(FAM, ST);
    await member(FAM, ACC, "editor", ago(60_000));
    await member(FAM, ACC2, "viewer", ago(60_000));
    await family(FAM2, ST2); // книга по ссылке, без аккаунтов
    const r = rig();
    const s = await run(r);
    expect(s.books).toBe(0);
    expect(r.mailer.sent).toHaveLength(0);
    expect(await rows()).toEqual([]);
  });

  it("удалённый аккаунт, «почта не принимает письма», демо-семья, книга в удалении — ничего", async () => {
    await account(ACC, "a".repeat(64), { deleted: true });
    await account(ACC2, "b".repeat(64), { bounced: true });
    await family(FAM, ST);
    await member(FAM, ACC, "owner", ago(60_000));
    await family(FAM2, ST2);
    await member(FAM2, ACC2, "owner", ago(60_000));
    const r = rig();
    expect((await run(r)).books).toBe(0);
    await pg.exec("truncate families, accounts cascade");
    await ownedBook({ ownedAgo: 60_000 });
    await pg.query("update families set is_demo = true where id = $1", [FAM]);
    expect((await run(r)).books).toBe(0);
    await pg.query("update families set is_demo = false, deletion_scheduled_at = now() where id = $1", [FAM]);
    expect((await run(r)).books).toBe(0);
    expect(r.mailer.sent).toHaveLength(0);
  });

  it("у аккаунта нет расшифрованной почты (нет ключей / адреса) — письмо не уходит и отметка не занимается", async () => {
    await ownedBook({ ownedAgo: 60_000 });
    const r = rig({ emails: { [ACC]: null } });
    const s = await run(r);
    expect(s.skipped).toBe(1);
    expect(r.mailer.sent).toHaveLength(0);
    expect(await rows()).toEqual([]); // как появится ключ — письмо уйдёт
  });
});

describe("расписание на живых данных", () => {
  it("«Первая глава готова»: глава готова 2 часа назад → письмо один раз", async () => {
    await ownedBook({ ownedAgo: 5 * H });
    await story(FAM, ST, ago(4 * H));
    await chapter(FAM, ST, "childhood", ago(2 * H));
    const r = rig();
    expect((await run(r)).sent).toEqual({ first_chapter: 1 });
    expect((await run(r)).sent).toEqual({});
    expect(r.mailer.sent.map((m) => m.template)).toEqual(["lc_first_chapter"]);
  });

  it("«Давно не записывали»: 8 дней без рассказов → письмо с отпиской; через 14 дней — второе; дальше — потолок трёх", async () => {
    await ownedBook();
    await story(FAM, ST, ago(8 * D));
    await chapter(FAM, ST, "childhood", ago(20 * D));
    const r = rig();
    expect((await run(r)).sent).toEqual({ inactive: 1 });
    expect(r.mailer.sent[0]!.rendered.text).toContain("/api/mail/unsubscribe?t=");
    r.now.t = new Date(NOW.getTime() + 10 * D);
    expect((await run(r)).sent).toEqual({}); // 10 дней — рано
    r.now.t = new Date(NOW.getTime() + 15 * D);
    expect((await run(r)).sent).toEqual({ inactive: 1 });
    expect(await rows()).toEqual([{ type: "inactive", times: 2 }]);
    r.now.t = new Date(NOW.getTime() + 30 * D);
    expect((await run(r)).sent).toEqual({ inactive: 1 });
    r.now.t = new Date(NOW.getTime() + 60 * D);
    expect((await run(r)).sent).toEqual({});
    expect(await rows()).toEqual([{ type: "inactive", times: 3 }]);
  });

  it("«Давно не записывали»: не после завершения книги (PDF собран)", async () => {
    await ownedBook();
    await story(FAM, ST, ago(9 * D));
    await pg.query("insert into books (family_id, status, built_at) values ($1, 'ready', $2)", [FAM, ago(20 * D)]);
    const r = rig();
    expect((await run(r)).sent).toEqual({});
  });

  it("«Корни готовы»: стена достигнута 2 часа назад, не оплачено → письмо; оплата (демо) → нет", async () => {
    await ownedBook();
    await story(FAM, ST, ago(3 * D));
    await chapter(FAM, ST, "roots", ago(3 * D));
    await event(FAM, "paywall_shown", ago(2 * H));
    const r = rig();
    expect((await run(r)).sent).toEqual({ roots_ready: 1 });
    expect(r.mailer.sent[0]).toMatchObject({ template: "lc_roots_ready" });
    expect(r.mailer.sent[0]!.rendered.text).toContain("/api/mail/unsubscribe?t=");
    expect((await run(r)).sent).toEqual({}); // один раз

    await pg.exec("truncate mail_lifecycle");
    await pg.query("insert into demo_orders (family_id, product, amount_kzt, status, created_at, paid_at) values ($1, 'book', 1, 'paid_demo', $2, $2)", [FAM, ago(H)]);
    expect((await run(r)).sent).toEqual({}); // оплатили — тариф уже выбран
  });

  it("«Корни готовы»: час после стены не прошёл — рано", async () => {
    await ownedBook();
    await chapter(FAM, ST, "roots", ago(3 * D));
    await event(FAM, "paywall_shown", ago(20 * 60_000));
    expect((await run(rig())).sent).toEqual({});
  });

  it("«Книга собрана — PDF готов»: письмо сразу, один раз; важнее остальных", async () => {
    await ownedBook();
    await story(FAM, ST, ago(8 * D));
    await pg.query("insert into books (family_id, status, built_at) values ($1, 'ready', $2)", [FAM, ago(H)]);
    const r = rig();
    expect((await run(r)).sent).toEqual({ book_ready: 1 });
    expect((await run(r)).sent).toEqual({});
    expect(r.mailer.sent.map((m) => m.template)).toEqual(["lc_book_ready"]);
  });
});

describe("отписка", () => {
  it("отписавшийся не получает напоминаний, но получает «PDF готов»", async () => {
    await ownedBook();
    await story(FAM, ST, ago(8 * D));
    await chapter(FAM, ST, "childhood", ago(20 * D));
    expect(await store.setRemindersOff(ACC, true, NOW)).toBe(true);
    expect(await store.remindersOff(ACC)).toBe(true);
    const r = rig();
    expect((await run(r)).sent).toEqual({});
    await pg.query("insert into books (family_id, status, built_at) values ($1, 'ready', $2)", [FAM, ago(H)]);
    expect((await run(r)).sent).toEqual({ book_ready: 1 });
  });

  it("вернуть напоминания можно; повторная отписка безвредна; чужой аккаунт не затронут", async () => {
    await account(ACC, "a".repeat(64));
    await account(ACC2, "b".repeat(64));
    await store.setRemindersOff(ACC, true, NOW);
    await store.setRemindersOff(ACC, true, new Date(NOW.getTime() + 1000));
    expect(await store.remindersOff(ACC)).toBe(true);
    expect(await store.remindersOff(ACC2)).toBe(false);
    await store.setRemindersOff(ACC, false, NOW);
    expect(await store.remindersOff(ACC)).toBe(false);
    expect(await store.setRemindersOff("не-uuid", true, NOW)).toBe(false);
  });

  it("ссылка из письма «Давно не записывали» подписана и ведёт к тому же аккаунту", async () => {
    await ownedBook();
    await story(FAM, ST, ago(8 * D));
    const r = rig();
    await run(r);
    const url = /https:\/\/kniga\.test\/api\/mail\/unsubscribe\?t=(\S+)/.exec(r.mailer.sent[0]!.rendered.text)![1]!;
    expect(verifyUnsubToken(PEPPER, url)).toBe(ACC);
  });
});

describe("отказы почты", () => {
  it("временный отказ — отметка снята, следующий запуск пробует снова; отказ насовсем — не повторяем", async () => {
    await ownedBook({ ownedAgo: 60_000 });
    const r = rig();
    r.failWith.err = new MailError("temporary");
    const a = await run(r);
    expect(a.retryLater).toBe(1);
    expect(await rows()).toEqual([]);
    r.failWith.err = null;
    expect((await run(r)).sent).toEqual({ book_created: 1 });

    await pg.exec("truncate mail_lifecycle");
    r.failWith.err = new MailError("rejected");
    const b = await run(r);
    expect(b.failed).toBe(1);
    expect(await rows()).toEqual([{ type: "book_created", times: 1 }]);
    r.failWith.err = null;
    expect((await run(r)).sent).toEqual({}); // адрес отклонён насовсем — повторов нет
  });

  it("временный отказ при повторном напоминании возвращает прежнюю отметку (14 дней считаются от прошлого письма)", async () => {
    await ownedBook();
    await story(FAM, ST, ago(8 * D));
    const r = rig();
    await run(r);
    r.now.t = new Date(NOW.getTime() + 15 * D);
    r.failWith.err = new MailError("temporary");
    await run(r);
    const row = (await pg.query<{ times: number; sent_at: Date }>("select times, sent_at from mail_lifecycle")).rows[0]!;
    expect(row.times).toBe(1);
    expect(row.sent_at.toISOString()).toBe(NOW.toISOString());
  });
});

describe("за один запуск — не больше maxSend", () => {
  it("остальное — в следующий запуск", async () => {
    await account(ACC, "a".repeat(64));
    await account(ACC2, "b".repeat(64));
    await family(FAM, ST);
    await family(FAM2, ST2);
    await member(FAM, ACC, "owner", ago(60_000));
    await member(FAM2, ACC2, "owner", ago(120_000));
    const r = rig();
    const a = await run(r, { maxSend: 1 });
    expect(a.cutOff).toBe(true);
    expect(r.mailer.sent).toHaveLength(1);
    const b = await run(r, { maxSend: 1 });
    expect(b.sent).toEqual({ book_created: 1 });
    expect(r.mailer.sent.map((m) => m.to).sort()).toEqual([EMAIL, EMAIL2].sort());
  });
});

describe("приватность №1", () => {
  it("в письмах нет токена семьи, текстов рассказов и глав; ссылка — только вход в кабинет; в логе и событиях нет адреса", async () => {
    await ownedBook({ ownedAgo: 5 * D });
    await story(FAM, ST, ago(8 * D));
    await chapter(FAM, ST, "roots", ago(3 * D));
    await event(FAM, "paywall_shown", ago(3 * H));
    await pg.query("insert into books (family_id, status, built_at) values ($1, 'ready', $2)", [FAM, ago(H)]);
    const r = rig();
    // по очереди все пять типов: PDF, потом (после сброса) «Корни», «давно не записывали», «первая глава», «книга создана»
    const seen = new Set<string>();
    const grab = () => r.mailer.sent.forEach((m) => seen.add(m.template));
    await run(r);
    grab();
    await pg.query("delete from books");
    await pg.exec("truncate mail_lifecycle");
    await run(r); // roots_ready
    grab();
    await pg.query("delete from product_events");
    await pg.query("delete from book_chapters");
    await run(r); // inactive
    grab();
    await pg.query("update family_members set created_at = $1", [ago(60_000)]);
    await pg.query("delete from stories");
    await run(r); // book_created
    grab();
    await pg.query("insert into book_chapters (family_id, storyteller_id, block, lang, title, text, source_hash, status, created_at, updated_at) values ($1, $2, 'childhood', 'ru', 'Т', $3, 'h', 'ready', $4, $4)", [FAM, ST, SECRET_STORY, ago(H)]);
    await pg.exec("truncate mail_lifecycle");
    await run(r); // first_chapter
    grab();
    expect([...seen].sort()).toEqual(["lc_book_ready", "lc_first_chapter", "lc_inactive", "lc_roots_ready", "lc_welcome"]);

    for (const m of r.mailer.sent) {
      const all = `${m.rendered.subject}\n${m.rendered.text}`;
      expect(all, m.template).not.toContain(SECRET_TOKEN);
      expect(all, m.template).not.toContain(SECRET_STORY);
      expect(all, m.template).not.toMatch(/\/f\/|\/listen\/|\/book\/|access_token|token=/i);
      expect(all, m.template).toContain(`/account/books/${FAM}`.replace(/\//g, "%2F"));
      expect(all, m.template).toContain("Книга семьи");
      expect(all, m.template).toMatch(/Здравствуйте!/);
    }
    // напоминания (и только они) — с отпиской
    for (const m of r.mailer.sent) expect(m.rendered.text.includes("/api/mail/unsubscribe"), m.template).toBe(m.template === "lc_inactive" || m.template === "lc_roots_ready");
    expect(r.logs.join("\n") + JSON.stringify(r.tracked)).not.toContain("example.test");
  });
});
