import "server-only";
// А3б: KioskStore на Kysely (docs/REPOSITORY.md §5). Тот же контракт, что MemoryKioskStore и SupabaseKioskStore; контрактный
// тест — lib/db/api/api.test.ts. Отличия от supabase-js (§3): нет строки → undefined (→ null), время — «…123Z», ошибки — «<что>: <текст>».
import type { Family, KioskVolunteer, Storyteller } from "@/lib/types";
import { familyViewForService } from "../../access";
import { FAMILY_COLS } from "../../family/sql";
import type { FamilyStore } from "../../family/types";
import type { DbOrTx } from "../../sql/core";
import { buildQueue, isUuid, toNewFamily, type ConsentRow, type KioskStore, type NewElder, type QueueStoryteller, type SessionRow, type StoryRow } from "./core";

const VOLUNTEER_COLS = ["id", "name", "active", "created_at"] as const;

function fail(what: string, e: unknown): never {
  throw new Error(`${what}: ${e instanceof Error ? e.message : "нет данных"}`);
}

async function step<T>(what: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    return fail(what, e);
  }
}

export class SqlKioskStore implements KioskStore {
  constructor(
    private db: DbOrTx,
    private families: FamilyStore,
  ) {}

  async listVolunteers() {
    return (await step("волонтёры", () => this.db.selectFrom("kiosk_volunteers").select(VOLUNTEER_COLS).where("active", "=", true).orderBy("name").execute())) as KioskVolunteer[];
  }

  async getVolunteer(id: string) {
    if (!isUuid(id)) return null;
    const row = await step("волонтёр", () =>
      this.db.selectFrom("kiosk_volunteers").select(VOLUNTEER_COLS).where("id", "=", id).where("active", "=", true).executeTakeFirst(),
    );
    return (row as KioskVolunteer | undefined) ?? null;
  }

  async addVolunteer(name: string) {
    const found = await this.db
      .selectFrom("kiosk_volunteers")
      .select(VOLUNTEER_COLS)
      .where("active", "=", true)
      .where("name", "ilike", name)
      .limit(1)
      .execute()
      .catch(() => []); // как у прежнего пути: сбой поиска не мешает завести волонтёра
    if (found[0]) return found[0] as KioskVolunteer;
    const row = await step("новый волонтёр", () => this.db.insertInto("kiosk_volunteers").values({ name }).returning(VOLUNTEER_COLS).executeTakeFirstOrThrow());
    return row as KioskVolunteer;
  }

  async createElder(input: NewElder) {
    const res = await this.families.createFamily(toNewFamily(input));
    let row;
    try {
      row = await this.db.updateTable("families").set({ source: "kiosk" }).where("id", "=", res.family.id).returning(FAMILY_COLS).executeTakeFirst();
    } catch (e) {
      await this.db.deleteFrom("families").where("id", "=", res.family.id).execute().catch(() => undefined); // не оставляем «семейную» карточку из киоска
      return fail("пометка семьи киоска", e);
    }
    if (!row) {
      await this.db.deleteFrom("families").where("id", "=", res.family.id).execute().catch(() => undefined);
      return fail("пометка семьи киоска", null);
    }
    // А1б: в базе токена нет (null) — отдаём выданный при создании
    return { family: { ...(row as unknown as Family), access_token: res.family.access_token }, storyteller: res.storyteller };
  }

  async getElder(familyId: string) {
    if (!isUuid(familyId)) return null;
    const row = await step("семья киоска", () => this.db.selectFrom("families").select("id").where("id", "=", familyId).where("source", "=", "kiosk").executeTakeFirst());
    // А1б: ссылка семьи на экране сессии (QR) — ссылка киоска, выводимая из строки family_tokens; открытого токена в базе нет
    return row ? familyViewForService(familyId) : null;
  }

  async setArchiveConsent(familyId: string, consent: boolean) {
    if (!isUuid(familyId)) return false;
    const rows = await step("согласие на архив", () =>
      this.db.updateTable("families").set({ archive_consent: consent }).where("id", "=", familyId).where("source", "=", "kiosk").returning("id").execute(),
    );
    return rows.length > 0;
  }

  async queue(since: Date) {
    const from = since.toISOString();
    const [created, todaySessions] = await Promise.all([
      step("очередь: семьи", () => this.db.selectFrom("families").select("id").where("source", "=", "kiosk").where("created_at", ">=", from).execute()),
      step("очередь: сессии", () => this.db.selectFrom("sessions").select("family_id").where("mode", "=", "kiosk").where("started_at", ">=", from).execute()),
    ]);
    const ids = [...new Set([...created.map((r) => r.id), ...todaySessions.map((r) => r.family_id)])];
    if (ids.length === 0) return [];

    const [fam, st, stories, sessions, volunteers] = await Promise.all([
      step("очередь: семьи", () =>
        this.db.selectFrom("families").select(["id", "archive_consent", "created_at"]).where("id", "in", ids).where("source", "=", "kiosk").execute(),
      ),
      step("очередь: рассказчики", () =>
        this.db
          .selectFrom("storytellers")
          .select(["id", "family_id", "name", "birth_year", "photo_url", "consent_at", "created_at"])
          .where("family_id", "in", ids)
          .execute(),
      ),
      step("очередь: истории", () => this.db.selectFrom("stories").select(["family_id", "status", "parent_story_id"]).where("family_id", "in", ids).execute()),
      step("очередь: сессии", () =>
        this.db.selectFrom("sessions").select(["family_id", "volunteer_id", "started_at"]).where("family_id", "in", ids).where("mode", "=", "kiosk").execute(),
      ),
      step("очередь: волонтёры", () => this.db.selectFrom("kiosk_volunteers").select(["id", "name"]).execute()),
    ]);
    const storytellers = st as QueueStoryteller[];
    // #587: галочки согласия (consent_v2). Таблицы может ещё не быть — тогда согласие только голосовое, как раньше
    const consents = await this.db
      .selectFrom("family_consents")
      .select(["family_id", "storyteller_id", "kind"])
      .where("family_id", "in", ids)
      .execute()
      .then((r) => r as ConsentRow[], () => [] as ConsentRow[]);
    const photoUrls = new Map<string, string | null>();
    await Promise.all(storytellers.filter((s) => s.photo_url).map(async (s) => photoUrls.set(s.id, await this.families.photoUrl(s.photo_url!))));
    return buildQueue({
      families: fam as Pick<Family, "id" | "archive_consent" | "created_at">[],
      storytellers: storytellers as Pick<Storyteller, "id" | "family_id" | "name" | "birth_year" | "photo_url" | "consent_at" | "created_at">[],
      stories: stories as StoryRow[],
      sessions: sessions as SessionRow[],
      volunteers,
      photoUrls,
      consents,
    });
  }
}
