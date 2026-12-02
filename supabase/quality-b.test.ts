// #477: миграция контура качества B в PGlite — решения из fix.decision в колонку, status accepted, находки про банк
// из отметок «непонятен оригинал» (review_feedback.terms["$"]); повторный прогон ничего не дублирует.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

const dir = path.join(process.cwd(), "supabase", "migrations");
const MIGRATION = "_quality_b_decisions";
const L = "00000000-0000-0000-0000-0000000000a1";
const I_OPEN = "00000000-0000-0000-0000-0000000000b1"; // «непонятен оригинал», решения нет
const I_KEPT = "00000000-0000-0000-0000-0000000000b2"; // «оставить» уже нажато (kept)
const I_PLAIN = "00000000-0000-0000-0000-0000000000b3"; // обычный отзыв без отметки про оригинал
const F = (n: number) => `00000000-0000-0000-0000-0000000000c${n}`;
let db: PGlite;
let sql = "";

type Row = { fingerprint: string; component: string; status: string; decision: { verdict?: string; note?: string; at?: string } | null; fix: { decision?: unknown; kind?: string }; item_ids: string[]; link_ids: string[]; feedback_ids: string[]; summary: string; pair: string };
const findings = async () => (await db.query<Row>("select fingerprint, component, status, decision, fix, item_ids, link_ids, feedback_ids, summary, pair from quality_findings order by fingerprint")).rows;

beforeAll(async () => {
  db = new PGlite();
  await db.exec("create schema storage; create table storage.buckets(id text primary key, name text, public boolean);");
  await db.exec("create role service_role nologin;");
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  const at = files.findIndex((f) => f.includes(MIGRATION));
  expect(at).toBeGreaterThan(0);
  for (const f of files.slice(0, at)) await db.exec(readFileSync(path.join(dir, f), "utf8"));
  // Данные «до»: решения в fix.decision, отметки про оригинал в terms["$"]
  await db.exec(`
    insert into review_links (id, token_hash, pair, reviewer_label, items_set, expires_at) values ('${L}', 'h1', 'ru-kk', 'А. К.', 'bank', now() + interval '7 days');
    insert into review_items (id, link_id, position, kind, source_lang, target_lang, title, source_text, model_text, persona) values
      ('${I_OPEN}', '${L}', 0, 'chapter', 'ru', 'kk', 'Жайлау', 'Оригинал один', 'Аударма бір', 'quality:saule'),
      ('${I_KEPT}', '${L}', 1, 'chapter', 'ru', 'kk', '  ', 'Оригинал два', 'Аударма екі', 'quality:saule'),
      ('${I_PLAIN}', '${L}', 2, 'chapter', 'ru', 'kk', 'Той', 'Оригинал три', 'Аударма үш', 'quality:saule');
    insert into review_feedback (id, item_id, paragraph, terms, updated_at) values
      ('${F(1)}', '${I_OPEN}', 0, '{"$": {"orig": true}}', '2026-12-01T10:00:00Z'),
      ('${F(2)}', '${I_OPEN}', -1, '{"$": {"skip": "orig_unclear"}}', '2026-12-01T10:05:00Z'),
      ('${F(3)}', '${I_KEPT}', 1, '{"$": {"orig": true, "kept": true}}', '2026-12-01T11:00:00Z'),
      ('${F(4)}', '${I_PLAIN}', 0, '{"$": {"verdict": "ok"}, "0": {"ok": true}}', '2026-12-01T12:00:00Z'),
      ('${F(5)}', '${I_PLAIN}', -1, '{}', '2026-12-01T12:00:00Z');
    insert into quality_findings (pair, component, summary, fix, fingerprint, status) values
      ('ru-kk', 'glossary', 'принята', '{"kind": "glossary", "decision": {"verdict": "accepted", "at": "2026-12-01T09:00:00Z"}}', 'fp-accepted', 'new'),
      ('ru-kk', 'prompt', 'второй носитель', '{"kind": "prompt_rule", "decision": {"verdict": "second", "at": "2026-12-01T09:00:00Z", "note": "спросить"}}', 'fp-second', 'new'),
      ('ru-kk', 'prompt', 'отклонена', '{"kind": "none", "decision": {"verdict": "rejected", "at": "2026-12-01T09:00:00Z"}}', 'fp-rejected', 'dismissed'),
      ('ru-kk', 'names', 'без решения', '{"kind": "name"}', 'fp-plain', 'new'),
      ('ru-kk', 'prompt', 'мусор вместо решения', '{"kind": "none", "decision": "да"}', 'fp-junk', 'new');
  `);
  sql = readFileSync(path.join(dir, files[at]!), "utf8");
  await db.exec(sql);
}, 60_000);

describe("миграция контура качества B (#477)", () => {
  it("решения: fix.decision → decision; принятая новая → status accepted; fix не тронут", async () => {
    const by = new Map((await findings()).map((f) => [f.fingerprint, f]));
    expect(by.get("fp-accepted")).toMatchObject({ status: "accepted", decision: { verdict: "accepted", at: "2026-12-01T09:00:00Z" } });
    expect(by.get("fp-accepted")!.fix.decision).toBeTruthy(); // старый код на превью других веток ещё читает его
    expect(by.get("fp-second")).toMatchObject({ status: "new", decision: { verdict: "second", note: "спросить" } });
    expect(by.get("fp-rejected")).toMatchObject({ status: "dismissed", decision: { verdict: "rejected" } });
    expect(by.get("fp-plain")).toMatchObject({ status: "new", decision: null });
    expect(by.get("fp-junk")).toMatchObject({ status: "new", decision: null });
  });

  it("банк: одна находка на текст с «непонятен оригинал»; kept — закрыта с решением", async () => {
    const bank = (await findings()).filter((f) => f.component === "bank");
    expect(bank.map((f) => f.fingerprint)).toEqual([`bank:${I_OPEN}`, `bank:${I_KEPT}`]);
    const [open, kept] = bank;
    expect(open).toMatchObject({ status: "new", decision: null, pair: "ru-kk", item_ids: [I_OPEN], link_ids: [L], summary: "Непонятен оригинал: Жайлау" });
    expect(open!.feedback_ids).toEqual([F(2), F(1)]); // по номеру абзаца: -1, 0
    expect(kept).toMatchObject({ status: "dismissed", item_ids: [I_KEPT], summary: "Непонятен оригинал: текст без названия" });
    expect(kept!.decision).toMatchObject({ verdict: "rejected", at: "2026-12-01T11:00:00Z" });
  });

  it("отзывы не тронуты: updated_at прежний — разбор не разбирает тексты заново", async () => {
    const { rows } = await db.query<{ id: string; at: string }>(`select id, to_char(updated_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as at from review_feedback order by id`);
    expect(rows.map((r) => r.at)).toEqual(["2026-12-01T10:00:00Z", "2026-12-01T10:05:00Z", "2026-12-01T11:00:00Z", "2026-12-01T12:00:00Z", "2026-12-01T12:00:00Z"]);
  });

  it("новые значения проходят проверки схемы, чужие — нет", async () => {
    await db.exec(`insert into quality_findings (pair, component, summary, fingerprint, status, decision) values ('ru-ko', 'bank', 'x', 'bank:t', 'accepted', '{"verdict": "accepted"}')`);
    await expect(db.exec(`insert into quality_findings (pair, component, summary, fingerprint) values ('ru-ko', 'книга', 'x', 'y')`)).rejects.toThrow(/component_check/);
    await expect(db.exec(`insert into quality_findings (pair, component, summary, fingerprint, status) values ('ru-ko', 'prompt', 'x', 'y', 'готово')`)).rejects.toThrow(/status_check/);
    await expect(db.exec(`insert into quality_findings (pair, component, summary, fingerprint, decision) values ('ru-ko', 'prompt', 'x', 'y', '"да"')`)).rejects.toThrow(/decision_check/);
    await db.exec(`delete from quality_findings where fingerprint = 'bank:t'`);
  });

  it("повторный прогон — без дублей и без потери решений, принятых после переноса", async () => {
    await db.exec(`update quality_findings set status = 'dismissed', decision = '{"verdict": "accepted", "at": "2026-12-02T00:00:00Z"}' where fingerprint = 'bank:${I_OPEN}'`);
    const before = await findings();
    await db.exec(sql);
    expect(await findings()).toEqual(before);
  });
});
