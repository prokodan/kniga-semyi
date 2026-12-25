import "server-only";
// А3б: источник кабинета центра на Kysely (docs/REPOSITORY.md §5). Тот же контракт, что SupabaseCenterSource и память.
// stories.duration_sec — numeric: приходит строкой, статистика считает минуты арифметикой → Number() (§3, §8).
import type { KioskVolunteer } from "@/lib/types";
import type { BookRow, CenterRows, ConsentRow, SessionRow } from "@/app/api/center/_lib/stats";
import { centerRules } from "@/lib/centers/old-cabinet";
import { centersOn } from "@/lib/centers/on";
import { centerRows, ofCenter, volunteersOf } from "../../centers/query";
import type { DbOrTx } from "../../sql/core";
import { isUuid } from "../kiosk/core";
import { CENTER_ROWS_MAX, CenterError, type CenterSource } from "./core";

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

export class SqlCenterSource implements CenterSource {
  readonly kind = "supabase" as const;
  constructor(
    private db: DbOrTx,
    private on: boolean = centersOn(),
  ) {}

  async rows(orgId: string): Promise<CenterRows> {
    const limit = CENTER_ROWS_MAX + 1;
    const on = await centerRules(this.on, orgId); // Ф3: АКНЦ не переведён — прежний отбор
    // Ц1: и рассказчики, и главы, и сессии — только семей этого центра, а не всей базы
    const own = () => this.db.selectFrom("families").select("families.id").where((eb) => ofCenter(eb, orgId, on));
    const [families, storytellers, stories, books, sessions, volunteers] = await Promise.all([
      // #201, Ц1: кабинет центра — только его книги (то же ещё раз проверяет applyFilter)
      step("семьи", () =>
        this.db.selectFrom("families").select(["id", "name", "source", "archive_consent", "is_demo", "created_at"]).where((eb) => ofCenter(eb, orgId, on)).limit(limit).execute(),
      ),
      step("рассказчики", () => this.db.selectFrom("storytellers").select(["id", "family_id", "name", "birth_year", "consent_at", "created_at"]).where("family_id", "in", own()).limit(limit).execute()),
      step("истории", () => this.db.selectFrom("stories").select(["family_id", "status", "parent_story_id", "duration_sec", "created_at"]).where("family_id", "in", own()).limit(limit).execute()),
      step("книги", () => this.db.selectFrom("books").select(["family_id", "status", "built_at", "created_at"]).where("family_id", "in", own()).limit(limit).execute()),
      step("сессии", () => this.db.selectFrom("sessions").select(["family_id", "volunteer_id", "mode", "started_at"]).where("family_id", "in", own()).limit(limit).execute()),
      step("волонтёры", () => this.db.selectFrom("kiosk_volunteers").select(VOLUNTEER_COLS).where((eb) => volunteersOf(eb, orgId)).orderBy("name").execute()),
    ]);
    // #587: галочки согласия (consent_v2). Таблицы может ещё не быть — тогда только голосовые, как раньше
    const consents = await this.db
      .selectFrom("family_consents")
      .select(["family_id", "storyteller_id", "kind"])
      .where("family_id", "in", own())
      .limit(limit)
      .execute()
      .then((r) => r as ConsentRow[], () => [] as ConsentRow[]);
    const marks = await step("книги центра", () => centerRows(this.db, families.map((f) => f.id), on));
    return {
      consents,
      families: families.map((f) => ({ ...f, ...(on === true ? { row: marks.get(f.id) ?? null } : {}) })) as CenterRows["families"],
      storytellers: storytellers as CenterRows["storytellers"],
      stories: stories.map((s) => ({ ...s, duration_sec: s.duration_sec == null ? null : Number(s.duration_sec) })) as CenterRows["stories"],
      books: books as BookRow[],
      sessions: sessions as SessionRow[],
      volunteers: volunteers as KioskVolunteer[],
    };
  }

  async addVolunteer(orgId: string, name: string) {
    if (!orgId) throw new CenterError("not_found", "Центр не найден");
    const found = await step("волонтёр", () => this.db.selectFrom("kiosk_volunteers").select(VOLUNTEER_COLS).where("name", "ilike", name).where((eb) => volunteersOf(eb, orgId)).limit(1).execute());
    const existing = found[0] as KioskVolunteer | undefined;
    if (existing) return existing.active ? existing : this.setVolunteerActive(orgId, existing.id, true);
    const row = await step("новый волонтёр", () => this.db.insertInto("kiosk_volunteers").values({ name, org_id: orgId }).returning(VOLUNTEER_COLS).executeTakeFirstOrThrow());
    return row as KioskVolunteer;
  }

  async setVolunteerActive(orgId: string, id: string, active: boolean) {
    if (!isUuid(id)) throw new CenterError("not_found", "Такого волонтёра нет в списке");
    const row = await step("волонтёр", () => this.db.updateTable("kiosk_volunteers").set({ active }).where("id", "=", id).where((eb) => volunteersOf(eb, orgId)).returning(VOLUNTEER_COLS).executeTakeFirst());
    if (!row) throw new CenterError("not_found", "Такого волонтёра нет в списке");
    return row as KioskVolunteer;
  }
}
