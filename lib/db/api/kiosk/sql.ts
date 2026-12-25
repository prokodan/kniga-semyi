import "server-only";
// А3б: KioskStore на Kysely (docs/REPOSITORY.md §5). Тот же контракт, что MemoryKioskStore и SupabaseKioskStore; контрактный
// тест — lib/db/api/api.test.ts. Отличия от supabase-js (§3): нет строки → undefined (→ null), время — «…123Z», ошибки — «<что>: <текст>».
import type { Family, KioskVolunteer, Storyteller } from "@/lib/types";
import { centerRules } from "@/lib/centers/old-cabinet";
import { AKNC } from "@/lib/centers/ids";
import { createBookIn } from "@/lib/centers/create";
import { centersOn } from "@/lib/centers/on";
import { SHOW_TEXT_VERSION } from "@/lib/centers/settings";
import { familyViewForService } from "../../access";
import { recordedIn, volunteersOf } from "../../centers/query";
import { SqlCenterStore } from "../../centers/sql";
import type { CenterActor } from "../../centers/types";
import { FAMILY_COLS } from "../../family/sql";
import type { FamilyStore } from "../../family/types";
import { withTx, type DbOrTx } from "../../sql/core";
import { AKNC_PACKS, againAnswers, buildQueue, elderOnce, isUuid, KioskError, oldKioskOf, toCenterBook, toNewFamily, type ConsentRow, type KioskStore, type NewElder, type QueueStoryteller, type SessionRow, type StoryRow } from "./core";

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
    /** centers_v1: книги центра — по строкам org_books, иначе прежний отбор «киоск = АКНЦ». Ф3: и у АКНЦ, пока его не перевели (centerRules) */
    private on: boolean = centersOn(),
  ) {}

  async listVolunteers(orgId: string) {
    return (await step("волонтёры", () => this.db.selectFrom("kiosk_volunteers").select(VOLUNTEER_COLS).where("active", "=", true).where((eb) => volunteersOf(eb, orgId)).orderBy("name").execute())) as KioskVolunteer[];
  }

  async getVolunteer(orgId: string, id: string) {
    if (!isUuid(id)) return null;
    const row = await step("волонтёр", () =>
      this.db.selectFrom("kiosk_volunteers").select(VOLUNTEER_COLS).where("id", "=", id).where("active", "=", true).where((eb) => volunteersOf(eb, orgId)).executeTakeFirst(),
    );
    return (row as KioskVolunteer | undefined) ?? null;
  }

  async addVolunteer(orgId: string, name: string) {
    if (!orgId) throw new KioskError("not_found", "Центр не найден");
    const found = await this.db
      .selectFrom("kiosk_volunteers")
      .select(VOLUNTEER_COLS)
      .where("active", "=", true)
      .where("name", "ilike", name)
      .where((eb) => volunteersOf(eb, orgId))
      .limit(1)
      .execute()
      .catch(() => []); // как у прежнего пути: сбой поиска не мешает завести волонтёра
    if (found[0]) return found[0] as KioskVolunteer;
    const row = await step("новый волонтёр", () => this.db.insertInto("kiosk_volunteers").values({ name, org_id: orgId }).returning(VOLUNTEER_COLS).executeTakeFirstOrThrow());
    return row as KioskVolunteer;
  }

  async createElder(orgId: string, input: NewElder) {
    if ((await centerRules(this.on, orgId)) === true) return this.createCenterElder(orgId, input);
    // centers_v1: off или АКНЦ не переведён — прежний путь АКНЦ: ни строки книги, ни лимита, ни баланса
    if (!oldKioskOf(orgId)) throw new KioskError("not_found", "Центр не найден");
    return elderOnce(input, async (id) => ((await this.records(orgId, id)) ? this.families.getFamilyById(id) : null), () => this.createOldElder(input));
  }

  private async createOldElder(input: NewElder) {
    const res = await this.families.createFamily(toNewFamily(input, AKNC_PACKS));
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

  /** Ц1: книга центра — одной транзакцией со строкой org_books; правило ссылки — toCenterBook. Повтор ключа отдаёт ту же книгу. */
  private async createCenterElder(orgId: string, input: NewElder) {
    const centers = new SqlCenterStore(this.db);
    const made = await createBookIn(centers, orgId, toCenterBook(orgId, input));
    if (!made.repeated) return { family: made.family, storyteller: made.storyteller };
    const view = made.book.family_id ? await this.getElder(orgId, made.book.family_id) : null;
    if (!view?.storyteller) return fail("новая книга", null); // книгу успели удалить или отвязать
    await againAnswers(centers, orgId, made.book, input);
    return { family: view.family, storyteller: view.storyteller };
  }

  async records(orgId: string, familyId: string) {
    if (!isUuid(familyId)) return false;
    const on = await centerRules(this.on, orgId);
    const row = await step("семья киоска", () => this.db.selectFrom("families").select("families.id").where("families.id", "=", familyId).where((eb) => recordedIn(eb, orgId, on)).executeTakeFirst());
    return Boolean(row);
  }

  async getElder(orgId: string, familyId: string) {
    // А1б: ссылка семьи на экране сессии (QR) — ссылка киоска, выводимая из строки family_tokens; открытого токена в базе нет
    return (await this.records(orgId, familyId)) ? familyViewForService(familyId) : null;
  }

  async setArchiveConsent(orgId: string, familyId: string, consent: boolean, actor: CenterActor = { kind: "pin" }) {
    if (!isUuid(familyId)) return false;
    const on = await centerRules(this.on, orgId);
    if (on === true) {
      // одна галочка старого экрана — ответ на оба вопроса сразу; два отдельных вопроса задаёт планшет (Ц5)
      const row = await step("согласие на архив", () =>
        new SqlCenterStore(this.db).setShow(orgId, familyId, { staff: consent, screen: consent, by: "narrator", actor }),
      );
      return row !== null;
    }
    // centers_v1: off или АКНЦ не переведён — прежний путь АКНЦ
    if (!oldKioskOf(orgId) || (on === "old" && !(await this.records(orgId, familyId)))) return false;
    if (!consent) await this.dimCenterRow(familyId);
    const rows = await step("согласие на архив", () =>
      this.db.updateTable("families").set({ archive_consent: consent }).where("id", "=", familyId).where("source", "=", "kiosk").returning("id").execute(),
    );
    return rows.length > 0;
  }

  /**
   * Флаг включали и выключили: у книги может быть строка центра. «Нет», сказанное сейчас, гасит и её — иначе включённый снова флаг
   * вернул бы показ, который рассказчик отменил. «Да» строку не зажигает. Таблицы нет (42P01) — гасить нечего.
   */
  private async dimCenterRow(familyId: string) {
    await withTx(this.db, async (tx) => {
      const rows = await tx
        .updateTable("org_books")
        .set({ show_staff: false, show_screen: false })
        .where("family_id", "=", familyId)
        .where("org_id", "=", AKNC)
        .where((eb) => eb.or([eb("show_staff", "=", true), eb("show_screen", "=", true)]))
        .returning("id")
        .execute();
      if (rows.length)
        await tx
          .insertInto("org_show_consents")
          .values(rows.map((r) => ({ org_book_id: r.id, staff: false, screen: false, by: "narrator", text_version: SHOW_TEXT_VERSION })))
          .execute();
    }).catch((e: unknown) => {
      if ((e as { code?: string } | null)?.code !== "42P01") fail("согласие на архив", e);
    });
  }

  async queue(orgId: string, since: Date) {
    const from = since.toISOString();
    const on = await centerRules(this.on, orgId);
    const [created, todaySessions] = await Promise.all([
      step("очередь: семьи", () => this.db.selectFrom("families").select("families.id").where((eb) => recordedIn(eb, orgId, on)).where("families.created_at", ">=", from).execute()),
      step("очередь: сессии", () => this.db.selectFrom("sessions").select("family_id").where("mode", "=", "kiosk").where("started_at", ">=", from).execute()),
    ]);
    const seen = [...new Set([...created.map((r) => r.id), ...todaySessions.map((r) => r.family_id)])];
    if (seen.length === 0) return [];
    // сессия «на планшете» бывает и у книги другого центра — дальше идут только книги этого
    const fam = await step("очередь: семьи", () =>
      this.db
        .selectFrom("families")
        .select(["families.id", "families.archive_consent", "families.created_at"])
        .where("families.id", "in", seen)
        .where((eb) => recordedIn(eb, orgId, on))
        .execute(),
    );
    const ids = fam.map((f) => f.id);
    if (ids.length === 0) return [];

    const [st, stories, sessions, volunteers] = await Promise.all([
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
      step("очередь: волонтёры", () => this.db.selectFrom("kiosk_volunteers").select(["id", "name"]).where((eb) => volunteersOf(eb, orgId)).execute()),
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
