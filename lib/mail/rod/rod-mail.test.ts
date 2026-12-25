// Р5д (docs/v3/ROD.md §4, §8.3): письма о Роде — на памяти и на Kysely (PGlite). Настоящая почта не нужна: получатель — MemoryMailer.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { emailAad, encryptField } from "@/lib/auth/crypto";
import { emailHmac } from "@/lib/auth/core";
import { authEnv } from "@/lib/auth/config";
import { MemoryNoticeStore, SqlNoticeStore, type NoticeStore } from "@/lib/db/rod/notices";
import { SqlRodStore } from "@/lib/db/rod/sql";
import type { MemoryRodStore } from "@/lib/db/rod";
import { setRegionSqlForTests } from "@/lib/db/sql";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { jobRegistry } from "@/lib/jobs/registry";
import { PREVIEW_SCHEDULE } from "@/lib/jobs/tick-run";
import type { RodService } from "@/lib/rod/service";
import { Clock, join, memoryBed, rodOf, sqlBed, type Bed, type TestBook } from "@/lib/rod/testing/bed";
import { memoryJobStore } from "@/lib/jobs/memory-store";
import { MailError, MemoryMailer, render } from "../port";
import { MAIL_LANGS, renderV3 } from "../v3/content";
import { runRodNotices, STALE_MS, type RodNoticeDeps } from "./run";
import { ROD_NOTICE, ROD_NOTICE_KINDS, ROD_REMINDER, ROD_WHERE } from "./texts";

vi.mock("server-only", () => ({}));
const box = vi.hoisted(() => ({ mailer: null as unknown }));
vi.mock("@/lib/mail", async (orig) => ({ ...(await orig<typeof import("@/lib/mail")>()), getMailer: () => box.mailer }));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});
afterEach(() => {
  vi.unstubAllEnvs();
  setRegionSqlForTests("eu", null);
});

const HOUR = 3600_000;
/** Полдень в Алматы: напоминания днём. События пишутся настоящим временем базы, поэтому отсчёт — от сегодня. */
const noon = () => Date.parse(`${new Date().toISOString().slice(0, 10)}T07:00:00Z`) + 24 * HOUR;

describe.each([
  ["память", () => {
    const bed = memoryBed();
    return { bed: bed as Bed, store: new MemoryNoticeStore(bed.store) as NoticeStore, add: async (h: { rod: string; from: TestBook; to: TestBook }) => {
      const m = bed.store as MemoryRodStore;
      await m.change(async () => ({ ops: [{ op: "event", type: "hint", rod: h.rod, family: h.to.familyId, about: h.from.familyId, people: null }] }));
      m.hints.push({ id: randomUUID(), rod_id: h.rod, from_family: h.from.familyId, to_family: h.to.familyId, person_id: h.to.people[0]! });
    } };
  }],
  ["Kysely (PGlite)", () => ({ bed: sqlBed(db, new SqlRodStore(db)), store: new SqlNoticeStore(db) as NoticeStore, add: async (h: { rod: string; from: TestBook; to: TestBook }) => {
    await db.insertInto("rod_hints").values({ rod_id: h.rod, from_family: h.from.familyId, to_family: h.to.familyId, person_id: h.to.people[0]!, text_enc: "e1:1:AAAA" }).execute();
    await db.insertInto("rod_events").values({ type: "hint", rod_id: h.rod, family_id: h.to.familyId, about_family: h.from.familyId }).execute();
  } })],
])("письма о Роде: %s", (name, make) => {
  let t: ReturnType<typeof make>;
  let s: RodService;
  let clock: Clock;
  let mailer: MemoryMailer;
  let off: Set<string>;
  let fail: MailError | null;
  let a: TestBook;
  let b: TestBook;

  const deps = (): RodNoticeDeps => ({
    store: t.store,
    expire: () => s.expire(),
    recipient: async (f) => `${f}@example.com`,
    remindersOff: async (acc) => off.has(acc),
    send: async (template, to, params) => {
      if (fail) throw fail;
      return mailer.send(template, to, params);
    },
    url: () => "https://example.kz/login?next=%2Faccount%2Frod",
    unsubscribeUrl: () => "https://example.kz/api/mail/unsubscribe?t=x",
    now: clock.now,
    log: () => undefined,
  });
  const run = (d = deps()) => runRodNotices(d, { maxSend: 30, readLimit: 500, deadline: Date.now() + 60_000 });
  /** Что ушло книге с прошлого вопроса */
  const got = (book: TestBook) => {
    const mine = mailer.sent.filter((m) => m.to.startsWith(book.familyId));
    mailer.sent = mailer.sent.filter((m) => !mine.includes(m));
    return mine.map((m) => (m.template === "rod_reminder" ? (m.params as { hours: number }).hours : (m.params as { kind: string }).kind));
  };

  beforeEach(async () => {
    if (name !== "память") {
      await db.deleteFrom("rods").execute();
      await db.deleteFrom("rod_events").execute();
    }
    t = make();
    clock = new Clock(noon());
    s = rodOf(t.bed, { clock });
    mailer = new MemoryMailer();
    off = new Set();
    fail = null;
    [a, b] = [await t.bed.book(), await t.bed.book()];
  });

  const ask = async (host: TestBook, guest: TestBook) => {
    await s.acceptWarning(host);
    await s.acceptWarning(guest);
    await s.request(guest, (await s.invite(host, { anchor: host.people[0]! })).token);
  };

  it("запрос → письмо пригласившему, «да» → письмо гостю; повтор задания второго письма не шлёт", async () => {
    await ask(a, b);
    expect(await run()).toMatchObject({ sent: 1, failed: 0 });
    expect(await run()).toMatchObject({ sent: 0 });
    expect([got(a), got(b)]).toEqual([["requested"], []]);
    await s.confirm(a, b.familyId);
    await run();
    await run();
    expect([got(a), got(b)]).toEqual([[], ["confirmed"]]);
  });

  it("Р6б: «вас приняли» — с новостью о скидке или зачёте; узнать не вышло — обычное; пригласившему и о других событиях про деньги не пишем", async () => {
    const asked: string[] = [];
    const cases: [NonNullable<RodNoticeDeps["perk"]>, string][] = [[async () => "discount", "confirmed_discount"], [async () => "credit", "confirmed_credit"], [async () => null, "confirmed"], [async () => Promise.reject(new Error("база")), "confirmed"]];
    for (const [perk, kind] of cases) {
      const [host, guest] = [await t.bed.book(), await t.bed.book()];
      const d: RodNoticeDeps = { ...deps(), perk: (f) => (asked.push(f), perk(f)) };
      await ask(host, guest);
      await run(d);
      expect(asked).toEqual([]); // запрос пришёл пригласившему: о покупках гостя ему ни слова
      await s.confirm(host, guest.familyId);
      await run(d);
      await run(d);
      expect([got(host), got(guest)]).toEqual([["requested"], [kind]]);
      expect(asked.splice(0)).toEqual([guest.familyId]);
    }
  });

  it("Ф3: письмо — только когда Род открыт обеим семьям; вторую вернули в список — событие дождалось", async () => {
    const listed = new Set<string>();
    const d: RodNoticeDeps = { ...deps(), open: async () => ({ all: false, to: (id) => Boolean(id) && listed.has(id!) }) };
    await ask(a, b);
    for (const who of [[], [a], [b]]) {
      listed.clear();
      for (const x of who) listed.add(x.accountId);
      expect(await run(d)).toMatchObject({ sent: 0, skipped: 1, failed: 0 });
    }
    listed.add(a.accountId).add(b.accountId);
    expect(await run(d)).toMatchObject({ sent: 1 });
    expect([got(a), got(b)]).toEqual([["requested"], []]);
  });

  it("два запуска одновременно — одно письмо", async () => {
    await ask(a, b);
    await Promise.all([run(), run(), run()]);
    expect(got(a)).toEqual(["requested"]);
  });

  it("временный отказ почты — в следующий запуск; отказ насовсем — не повторяем", async () => {
    await ask(a, b);
    fail = new MailError("temporary");
    expect(await run()).toMatchObject({ sent: 0, retryLater: 1 });
    fail = null;
    expect(await run()).toMatchObject({ sent: 1 });
    await s.confirm(a, b.familyId);
    fail = new MailError("rejected");
    expect(await run()).toMatchObject({ sent: 0, failed: 1 });
    fail = null;
    expect(await run()).toMatchObject({ sent: 0 });
  });

  it("напоминания через 24 и 72 часа — по одному, пригласившему; ответил — больше не пишем", async () => {
    await ask(a, b);
    await run();
    expect(got(a)).toEqual(["requested"]);
    clock.at += 23 * HOUR;
    await run();
    expect(got(a)).toEqual([]);
    clock.at += 2 * HOUR;
    await run();
    await run();
    expect(got(a)).toEqual([24]);
    clock.at += 47 * HOUR;
    await run();
    clock.at += HOUR;
    await run();
    clock.at += 48 * HOUR;
    await run();
    expect(got(a)).toEqual([72]);
    expect(got(b)).toEqual([]);

    const c = await t.bed.book();
    await ask(a, c);
    await s.decline(a, c.familyId);
    clock.at += 25 * HOUR;
    await run();
    expect(got(a)).toEqual([]);
  });

  it("ночью не напоминаем, утром — да; отписался — не напоминаем, но запрос приходит", async () => {
    await ask(a, b);
    await run();
    got(a);
    clock.at += 24 * HOUR + 14 * HOUR; // 02:00 в Алматы
    await run();
    expect(got(a)).toEqual([]);
    clock.at += 8 * HOUR;
    await run();
    expect(got(a)).toEqual([24]);
    off.add(a.accountId);
    clock.at += 26 * HOUR;
    await run();
    expect(got(a)).toEqual([]);
    off.clear();
    await run();
    expect(got(a)).toEqual([]); // закрыто, а не отложено
  });

  it("14 дней без ответа — запрос погас, письма обеим сторонам", async () => {
    await ask(a, b);
    await run();
    got(a);
    clock.days(14);
    clock.at += 1000;
    // события о том, что погас, база пишет своим временем: читаем их сразу
    await s.expire();
    const now = Date.now();
    const d = { ...deps(), expire: async () => 0, now: () => new Date(now + 1000) };
    await run(d);
    expect([got(a), got(b)]).toEqual([["expired"], ["expired"]]);
  });

  it("пока письмо ждало, всё решилось — не шлём: ответили на запрос, семьи разошлись, новости больше трёх дней", async () => {
    await ask(a, b);
    await s.confirm(a, b.familyId);
    await run();
    expect(got(a)).toEqual([]); // «просится» уже не важно
    expect(got(b)).toEqual(["confirmed"]);
    const rod = (await s.forBook(a.familyId))[0]!.rodId;
    await t.add({ rod, from: a, to: b });
    await s.leave(a, rod);
    await run();
    expect(got(b)).not.toContain("hint");

    const [c, d] = [await t.bed.book(), await t.bed.book()];
    await ask(c, d);
    const late = { ...deps(), expire: async () => 0, now: () => new Date(clock.at + STALE_MS + HOUR) };
    late.store = Object.assign(Object.create(t.store) as NoticeStore, { remind: async () => 0 });
    await run(late);
    expect(got(c)).toEqual([]);
    expect(await run()).toMatchObject({ sent: 0, closed: 0 });
  });

  it("подсказки: письмо не чаще раза в сутки, сколько бы их ни пришло", async () => {
    const rod = await join(s, a, b);
    await run();
    got(a);
    got(b);
    await t.add({ rod, from: a, to: b });
    await t.add({ rod, from: a, to: b });
    await run();
    expect(got(b)).toEqual(["hint"]);
    await t.add({ rod, from: a, to: b });
    await run();
    expect(got(b)).toEqual([]);
    clock.at += 25 * HOUR;
    await run();
    expect(got(b)).toEqual(["hint"]);
    expect(got(a)).toEqual([]);
  });

  it("несколько спокойных новостей — одно письмо; одна — своё", async () => {
    const rod = await join(s, a, b);
    const c = await t.bed.book();
    await run();
    got(a);
    got(b);
    await join(s, a, c, { rod });
    await run();
    expect(got(b)).toEqual(["joined"]);
    got(a);
    const d = await t.bed.book();
    await join(s, a, d, { rod });
    await s.leave(c, rod);
    await run();
    expect(got(b)).toEqual(["changes"]);
  });

  it("некому слать — событие ждёт почты; не хватило времени — остальное в следующий запуск", async () => {
    await ask(a, b);
    expect(await run({ ...deps(), recipient: async () => null })).toMatchObject({ sent: 0, skipped: 1 });
    expect(await runRodNotices(deps(), { maxSend: 0, readLimit: 10, deadline: Date.now() + 60_000 })).toMatchObject({ sent: 0, cutOff: true });
    expect(await run()).toMatchObject({ sent: 1 });
  });
});

describe("тексты", () => {
  const url = "https://example.kz/login?next=%2Faccount%2Fbooks%2Fx";
  const every = [...Object.values(ROD_NOTICE), ...Object.values(ROD_REMINDER)];

  it("в письмо уходят только вид новости и ссылка — имени, числу, причине и тексту подсказки взяться неоткуда", () => {
    for (const kind of ROD_NOTICE_KINDS) {
      for (const lang of MAIL_LANGS) {
        const m = renderV3("rod_notice", { kind, url }, { origin: "https://example.kz", lang });
        expect(m.subject, `${kind} ${lang}`).toContain(ROD_NOTICE[kind].subject[lang]);
        for (const x of [ROD_NOTICE[kind].lead[lang], ROD_NOTICE[kind].next[lang], ROD_WHERE[lang]]) expect(m.text).toContain(x);
      }
      expect(render("rod_notice", { kind, url }).text).toContain(url);
    }
    for (const x of every) for (const lang of MAIL_LANGS) for (const part of [x.subject[lang], x.lead[lang], x.next[lang]]) expect(part, part).not.toMatch(/\{|\$|undefined|скрыт(ый|ые|ых|а|о|ы)?(?![а-яё])|hidden/i);
  });

  it("Р6б: письмо о скидке и зачёте не называет ни суммы, ни процента, ни срока — они на экране оплаты", () => {
    for (const kind of ["confirmed_discount", "confirmed_credit"] as const) for (const l of MAIL_LANGS) for (const x of [ROD_NOTICE[kind].subject[l], ROD_NOTICE[kind].lead[l], ROD_NOTICE[kind].next[l]]) expect(x).not.toMatch(/\d|%|₸/);
  });

  it("все строки переведены: ни один язык не повторяет другой", () => {
    for (const x of [...every, { subject: ROD_WHERE, lead: ROD_WHERE, next: ROD_WHERE }]) {
      for (const part of [x.subject, x.lead, x.next]) expect(new Set(MAIL_LANGS.map((l) => part[l])).size).toBe(MAIL_LANGS.length);
      for (const part of [x.subject, x.lead, x.next]) for (const l of ["en", "ko", "tr"] as const) expect(part[l]).not.toMatch(/[а-яё]/i);
    }
  });

  it("«линия предка»: письмо не говорит, почему стало меньше людей и что у книги есть другой Род", () => {
    for (const l of MAIL_LANGS) expect(render("rod_notice", { kind: "line_only", url }).text + ROD_NOTICE.line_only.lead[l]).not.toMatch(/втор(ой|ого) Род|второму Роду|another family circle|two family circles/i);
  });
});

describe("задание rod.notify", () => {
  const job = () => jobRegistry(() => memoryJobStore()).all().find((d) => d.name === "rod.notify")!;
  const ctx = () => ({ now: () => Date.now(), deadline: Date.now() + 45_000, origin: "https://example.kz", attempt: 1, enqueue: async () => undefined }) as never;
  const events = () => db.selectFrom("rod_events").select(["type", "notified_at"]).execute();

  /** Запрос в Род в базе и владельцы с почтой */
  async function stand() {
    vi.stubEnv("AUTH_PEPPER", "p".repeat(48));
    vi.stubEnv("ACCOUNT_KEY", "ab".repeat(32));
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("FLAGS_ON", "rod_v1,design_v3,i18n_v1");
    vi.stubEnv("MAIL_DRIVER", "console");
    vi.stubEnv("DATABASE_URL", "postgres://x:x@127.0.0.1:1/x"); // «база настроена»; запросы идут в PGlite ниже
    setRegionSqlForTests("eu", db);
    await db.deleteFrom("rods").execute();
    await db.deleteFrom("rod_events").execute();
    const mailer = new MemoryMailer();
    box.mailer = mailer;
    const bed = sqlBed(db, new SqlRodStore(db));
    const s = rodOf(bed, { clock: new Clock(Date.now() - 60_000) });
    const [a, b] = [await bed.book(), await bed.book()];
    const e = authEnv();
    if (!e.ok) throw new Error("ключи входа теста");
    const mail = `rod-${randomUUID()}@example.com`;
    const hmac = emailHmac(e.keys.pepper, mail);
    await db.updateTable("accounts").set({ email_hmac: hmac, email_enc: encryptField(e.keys.key, mail, emailAad(hmac)) }).where("id", "=", a.accountId).execute();
    await s.acceptWarning(a);
    await s.acceptWarning(b);
    await s.request(b, (await s.invite(a, { anchor: a.people[0]! })).token);
    return { a, b, mailer, mail };
  }

  it("целиком: письмо владельцу один раз, без имён книги и людей; второй запуск — ничего", async () => {
    const { mailer, mail } = await stand();
    expect((await job().run({}, ctx())) as object).toMatchObject({ note: { regions: 1, sent: 1, failed: 0 } });
    expect((await job().run({}, ctx())) as object).toMatchObject({ note: { sent: 0 } });
    expect(mailer.sent.map((m) => [m.template, m.to])).toEqual([["rod_notice", mail]]);
    expect(mailer.sent[0]!.params).toEqual({ kind: "requested", url: "https://example.kz/login?next=%2Faccount%2Frod" });
    expect(mailer.sent[0]!.rendered.text).not.toMatch(/Книга Т\.|Человек|Рассказчик/);
  });

  it("Р5е: просьба «уберите меня» — первой, письмо один раз, без имён; прошла неделя — оператору", async () => {
    const { a, mailer, mail } = await stand();
    await db.deleteFrom("rod_events").execute();
    await db.deleteFrom("person_requests").execute();
    const asked = Date.now() - 60_000;
    await db.insertInto("person_requests").values({ family_id: a.familyId, person_id: a.people[1]!, created_at: new Date(asked).toISOString(), owner_due_at: new Date(asked + 7 * 24 * 3600_000).toISOString() }).execute();
    expect((await job().run({}, ctx())) as object).toMatchObject({ note: { regions: 1, requests: 1, sent: 1, overdue: 0, failed: 0 } });
    expect((await job().run({}, ctx())) as object).toMatchObject({ note: { sent: 0 } });
    expect(mailer.sent.map((m) => [m.template, m.to, m.params])).toEqual([["rod_notice", mail, { kind: "person_request", url: "https://example.kz/login?next=%2Faccount%2Frod" }]]);
    expect(mailer.sent[0]!.rendered.text).not.toMatch(/Книга Т\.|Человек \d|Рассказчик/);
    await db.updateTable("person_requests").set({ owner_due_at: new Date(asked).toISOString() }).execute();
    expect((await job().run({}, ctx())) as object).toMatchObject({ note: { overdue: 1, sent: 0 } });
    expect(await db.selectFrom("person_requests").select("state").execute()).toEqual([{ state: "operator" }]);
  });

  it("флаг выключен — задания нет; Production, показ закрыт — письмо не уходит никому, и событие не тронуто", async () => {
    const { mailer } = await stand();
    expect(job().enabled!()).toBe(true);
    vi.stubEnv("FLAGS_ON", "none");
    expect(job().enabled!()).toBe(false);
    expect((await job().run({}, ctx())) as object).toMatchObject({ note: { regions: 0, sent: 0 } }); // и вручную
    vi.stubEnv("FLAGS_ON", "*");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("ROD_LEGAL_OK", "");
    vi.stubEnv("MAIL_DRIVER", "smtp");
    vi.stubEnv("SMTP_URL", "smtp://login:pass@smtp.example:587");
    vi.stubEnv("MAIL_FROM", "Книга семьи <no-reply@kniga.example>");
    expect(job().enabled!()).toBe(true); // Ф3: работает для списка (ROD.md §10.9)
    expect((await job().run({}, ctx())) as object).toMatchObject({ note: { sent: 0, skipped: 1 } });
    expect(await events()).toEqual([{ type: "requested", notified_at: null }]);
    // ответ есть, а почты в Production нет — письма не «сгорают» в лог
    vi.stubEnv("ROD_LEGAL_OK", "1");
    vi.stubEnv("MAIL_DRIVER", "console");
    expect(job().enabled!()).toBe(true);
    expect((await job().run({}, ctx())) as object).toEqual({ note: { skipped: "driver" } });
    expect(mailer.sent).toEqual([]);
    expect(await events()).toEqual([{ type: "requested", notified_at: null }]);
  });

  it("на Preview по расписанию не запускается", () => {
    expect(job().schedule).toBeTruthy();
    expect(PREVIEW_SCHEDULE).not.toContain("rod.notify");
  });
});
