// Л3 (12.12): org_families и feedback на Kysely (область community, docs/REPOSITORY.md). Только построитель, без сырого SQL.
import { PROCESSING } from "@/lib/bot/ops-data";
import { familyShort } from "@/lib/community/feedback";
import { FEEDBACK_PAGES, ORG_STUCK, type CommunityStore, type FeedbackPage, type FeedbackRow, type NewFeedback, type OrgFunnel } from "@/lib/community/store";
import type { DbOrTx } from "@/lib/db/sql/core";

const ms = (t: string | Date): number => new Date(t).getTime();
const distinct = (rows: { family_id: string }[]): Set<string> => new Set(rows.map((r) => r.family_id));

export class SqlCommunityStore implements CommunityStore {
  readonly kind = "sql" as const;
  constructor(private db: DbOrTx) {}

  async linkOrg(familyId: string, orgRef: string) {
    await this.db
      .insertInto("org_families")
      .values({ family_id: familyId, org_ref: orgRef })
      .onConflict((oc) => oc.column("family_id").doNothing())
      .execute();
  }

  async orgOf(familyId: string) {
    const row = await this.db.selectFrom("org_families").select("org_ref").where("family_id", "=", familyId).executeTakeFirst();
    return row?.org_ref ?? null;
  }

  async orgBooks(orgRef: string, since: Date) {
    const [all, recent] = await Promise.all([
      this.db.selectFrom("org_families").select((eb) => eb.fn.countAll<number>().as("n")).where("org_ref", "=", orgRef).executeTakeFirst(),
      this.db
        .selectFrom("org_families")
        .select((eb) => eb.fn.countAll<number>().as("n"))
        .where("org_ref", "=", orgRef)
        .where("created_at", ">=", since.toISOString())
        .executeTakeFirst(),
    ]);
    return { total: Number(all?.n ?? 0), today: Number(recent?.n ?? 0) };
  }

  /**
   * Т16: воронка теста центра. Книги центра — org_families без демо; дальше вехи считаются так же, как bot_family_milestones
   * (согласие, первая запись, «Корни»). Только построитель Kysely, без новых SQL-функций (ADR 0001). Список id книг центра идёт
   * в `in (…)` — на сотни книг теста это нормально (лимит драйвера — десятки тысяч параметров); не ответила база — бросает,
   * бот покажет «нет данных».
   */
  async orgFunnel(orgRef: string, now: Date): Promise<OrgFunnel> {
    const books = await this.db
      .selectFrom("org_families as o")
      .innerJoin("families as f", "f.id", "o.family_id")
      .select(["o.family_id", "o.created_at"])
      .where("o.org_ref", "=", orgRef)
      .where("f.is_demo", "=", false)
      .execute();
    const dayAgo = now.getTime() - 86_400_000;
    const feedbackDay = Object.fromEntries(FEEDBACK_PAGES.map((p) => [p, 0])) as Record<FeedbackPage, number>;
    const empty: OrgFunnel = {
      books: { total: books.length, today: books.filter((b) => ms(b.created_at) >= dayAgo).length },
      consent: 0,
      firstRecord: 0,
      roots: 0,
      chapters: 0,
      voice: { answers: 0, minutes: 0 },
      feedbackDay,
      stuck: { noFirstRecord: 0, processing: 0 },
    };
    if (!books.length) return empty;

    const ids = books.map((b) => b.family_id);
    const shorts = ids.map((id) => familyShort(id)).filter((x): x is string => x !== null);
    const noRecordBefore = now.getTime() - ORG_STUCK.noRecordHours * 3_600_000;
    const processingBefore = new Date(now.getTime() - ORG_STUCK.processingMin * 60_000).toISOString();

    const [familyConsents, tellerConsents, firstStories, rootChapters, readyChapters, voice, processing, feedback] = await Promise.all([
      this.db.selectFrom("family_consents").select("family_id").distinct().where("family_id", "in", ids).execute(),
      this.db.selectFrom("storytellers").select("family_id").distinct().where("family_id", "in", ids).where("consent_at", "is not", null).execute(),
      this.db
        .selectFrom("stories")
        .select("family_id")
        .distinct()
        .where("family_id", "in", ids)
        .where("parent_story_id", "is", null)
        .where("status", "!=", "skipped")
        .execute(),
      this.db.selectFrom("book_chapters").select("family_id").distinct().where("family_id", "in", ids).where("block", "=", "roots").where("status", "=", "ready").execute(),
      this.db.selectFrom("book_chapters").select(["family_id", "storyteller_id", "block"]).where("family_id", "in", ids).where("status", "=", "ready").execute(),
      this.db
        .selectFrom("stories")
        .select((eb) => [eb.fn.countAll<number>().as("n"), eb.fn.sum<string | null>("duration_sec").as("sec")])
        .where("family_id", "in", ids)
        .where("audio_url", "is not", null)
        .where("status", "!=", "skipped")
        .executeTakeFirst(),
      this.db.selectFrom("stories").select("family_id").distinct().where("family_id", "in", ids).where("status", "in", PROCESSING).where("updated_at", "<", processingBefore).execute(),
      shorts.length
        ? this.db
            .selectFrom("feedback")
            .select(["page", (eb) => eb.fn.countAll<number>().as("n")])
            .where("family_short", "in", shorts)
            .where("created_at", ">=", new Date(dayAgo).toISOString())
            .groupBy("page")
            .execute()
        : Promise.resolve([]),
    ]);

    const recorded = distinct(firstStories);
    for (const r of feedback) if ((FEEDBACK_PAGES as readonly string[]).includes(r.page)) feedbackDay[r.page as FeedbackPage] = Number(r.n);
    return {
      ...empty,
      consent: new Set([...distinct(familyConsents), ...distinct(tellerConsents)]).size,
      firstRecord: recorded.size,
      roots: distinct(rootChapters).size,
      chapters: new Set(readyChapters.map((c) => `${c.family_id}|${c.storyteller_id}|${c.block}`)).size,
      voice: { answers: Number(voice?.n ?? 0), minutes: Math.round((Number(voice?.sec ?? 0) / 60) * 10) / 10 },
      feedbackDay,
      stuck: {
        noFirstRecord: books.filter((b) => ms(b.created_at) < noRecordBefore && !recorded.has(b.family_id)).length,
        processing: distinct(processing).size,
      },
    };
  }

  async addFeedback(f: NewFeedback): Promise<FeedbackRow> {
    return this.db
      .insertInto("feedback")
      .values({ family_short: f.familyShort, page: f.page, kind: f.kind, message: f.message, device: f.device })
      .returning(["id", "family_short", "page", "kind", "message", "device", "created_at"])
      .executeTakeFirstOrThrow();
  }

  async listFeedback(limit: number): Promise<FeedbackRow[]> {
    return this.db
      .selectFrom("feedback")
      .select(["id", "family_short", "page", "kind", "message", "device", "created_at"])
      .orderBy("created_at", "desc")
      .limit(limit)
      .execute();
  }
}
