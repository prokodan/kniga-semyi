// А3-4: InterviewRepo на Kysely + pg (docs/REPOSITORY.md §5). Тот же контракт, что MemoryInterviewRepo и SupabaseInterviewRepo —
// контрактный тест lib/db/interview/interview.test.ts (память = Kysely на PGlite). Логику интервью не трогаем: те же запросы,
// те же пределы (limit), те же «ошибка → как раньше» (где supabase-путь глотал ошибку — глотаем, где бросал — бросаем «<что>: <текст>»).
// Отличия от supabase-js (§3): stories.duration_sec — numeric (строка → Number); время приходит «…123Z»; нет строки → undefined (→ null);
// sessions.state и jsonb-поля историй пишутся только через json(), а null в nullable jsonb — настоящий NULL, не jsonb 'null'.
// Колонки перечислены явно (§2 п. 7): families читаем только culture_packs / labs / source — открытый access_token не читается вообще.
import { familyPacks } from "@/lib/interview/bank";
import type { ChapterGapsRow, GapSource } from "@/lib/interview/gaps";
import { nameHints } from "@/lib/interview/names";
import type { SessionState } from "@/lib/interview/policy";
import type { LineLang, NamePair } from "@/lib/interview/question-line";
import {
  asDeferred,
  EARLIER_STORIES,
  eventsOf,
  GAP_STORIES,
  isResumable,
  mergePastProgress,
  storyAnswer,
  type DeferredAsk,
  type InterviewRepo,
  type StoryDraft,
  type StoryPatch,
  type StorytellerCard,
} from "@/lib/interview/repo";
import type { FamilySource } from "@/lib/source-rules";
import { namesForTranslate, rankEntities } from "@/lib/pipeline/entities";
import { namesForTranslateKk } from "@/lib/pipeline/kk";
import { isAlias } from "@/lib/entities/alias";
import type { Family, FamilyEntity, Session, Story, StoryFact } from "@/lib/types";
import { SqlTokenRows } from "../family/tokens-sql";
import { json, type DbOrTx } from "../sql/core";
import { tokenConfig, TokenService } from "../tokens";

const SESSION_COLS = ["id", "family_id", "storyteller_id", "mode", "volunteer_id", "state", "started_at", "ended_at"] as const;

/** Все колонки Story (тип домена) — то же, что отдавал select("*") у supabase-js. */
const STORY_COLS = [
  "id",
  "family_id",
  "storyteller_id",
  "session_id",
  "parent_story_id",
  "question_id",
  "block",
  "audio_url",
  "duration_sec",
  "transcript",
  "text_ru",
  "text_ko",
  "title",
  "title_ko",
  "quote",
  "quote_ko",
  "facts",
  "followups",
  "status",
  "error",
  "sort_order",
  "kick_attempts",
  "deferred_followup",
  "step_started_at",
  "addition_pending",
  "question_text",
  "touched",
  "fragments",
  "audio_parts",
  "transcript_live",
  "asr_unsure",
  "created_at",
  "updated_at",
] as const;

/** Поля словаря, которых хватает rankEntities / isAlias / namesForTranslate / namesForTranslateKk. */
const ENTITY_COLS = ["id", "kind", "name_ru", "name_ko", "name_kk", "source", "story_ids", "same_as", "updated_at"] as const;

function fail(what: string, e: unknown): never {
  throw new Error(`${what}: ${e instanceof Error ? e.message : "нет данных"}`);
}

/** Именованный шаг: ошибка базы → «<что>: <текст>», как у supabase-js-пути (текст без данных семьи). */
async function step<T>(what: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    return fail(what, e);
  }
}

/** numeric приходит строкой (§3): длительность — число, как отдавал PostgREST. */
const toStory = (row: { duration_sec: string | number | null }): Story =>
  ({ ...row, duration_sec: row.duration_sec == null ? null : Number(row.duration_sec) }) as unknown as Story;
const toSession = (row: unknown): Session => row as Session;

/**
 * Подсказки имён (пункт 5) на Kysely — как loadNameHints (lib/db/interview/names.ts): карточка рассказчика, название семьи,
 * словарь семьи, люди и места прошлых глав. Ошибка словаря (нет таблицы до migrate) — просто без словаря; ошибка карточки
 * или историй — исключение (интервью берёт подсказки без базы).
 */
export async function loadNameHintsSql(db: DbOrTx, storytellerId: string, packsOn?: (family: Pick<Family, "id" | "labs">) => boolean): Promise<string[]> {
  const [card, stories] = await Promise.all([
    db.selectFrom("storytellers").select(["name", "birth_place", "family_id"]).where("id", "=", storytellerId).executeTakeFirst(),
    db
      .selectFrom("stories")
      .select("facts")
      .where("storyteller_id", "=", storytellerId)
      .where("status", "=", "ready")
      .orderBy("created_at", "desc")
      .orderBy("id", "desc")
      .limit(30)
      .execute(),
  ]);
  let familyName: string | null = null;
  let entities: string[] = [];
  let packs: string[] | null = null;
  if (card?.family_id) {
    const [family, ents] = await Promise.all([
      db.selectFrom("families").select(["id", "name", "labs", "culture_packs"]).where("id", "=", card.family_id).executeTakeFirst(),
      // #440: same_as — rankEntities пропускает скрытые записи-псевдонимы прежнего написания (#412)
      db
        .selectFrom("family_entities")
        .select(["name_ru", "source", "story_ids", "updated_at", "same_as"])
        .where("family_id", "=", card.family_id)
        .limit(300)
        .execute()
        .catch(() => null),
    ]);
    familyName = family?.name ?? null;
    if (family && packsOn) packs = familyPacks(family, packsOn(family as Pick<Family, "id" | "labs">));
    if (ents) entities = rankEntities(ents as Pick<FamilyEntity, "name_ru" | "source" | "story_ids" | "updated_at" | "same_as">[]).map((e) => e.name_ru);
  }
  const facts = stories.flatMap((s) => (s.facts as StoryFact[] | null) ?? []);
  return nameHints({ storytellerName: card?.name, birthPlace: card?.birth_place, familyName, facts, entities }, packs);
}

/**
 * #149: «семья правила главу» (story_texts.origin = family у строки ru) на Kysely. Нет таблицы / ошибка — «не правили» (как до #149).
 * #1002: общий для интервью и конвейера (раньше SqlPipelineRepo повторял запрос).
 */
export async function familyEditedSql(db: DbOrTx, storyId: string): Promise<boolean> {
  try {
    const row = await db.selectFrom("story_texts").select("origin").where("story_id", "=", storyId).where("lang", "=", "ru").executeTakeFirst();
    return row?.origin === "family";
  } catch {
    return false;
  }
}

export class SqlInterviewRepo implements InterviewRepo {
  private tokens: TokenService;
  constructor(private db: DbOrTx) {
    this.tokens = new TokenService(new SqlTokenRows(db), tokenConfig());
  }

  async familyEdited(storyId: string) {
    return familyEditedSql(this.db, storyId);
  }

  async familySource(familyId: string): Promise<{ labs?: string[]; source?: FamilySource } | null> {
    // ошибка / нет семьи — null: решает окружение
    try {
      const row = await this.db.selectFrom("families").select(["labs", "source"]).where("id", "=", familyId).executeTakeFirst();
      return row ? { labs: row.labs, source: row.source } : null;
    } catch {
      return null;
    }
  }

  async culturePacks(familyId: string) {
    // ошибка / нет семьи — null (банк V0)
    try {
      const row = await this.db.selectFrom("families").select(["id", "culture_packs"]).where("id", "=", familyId).executeTakeFirst();
      return row ? familyPacks(row, true) : null;
    } catch {
      return null;
    }
  }

  async resumableSession(storytellerId: string) {
    const last = await step("последняя запись рассказчика", () =>
      this.db
        .selectFrom("stories")
        .select(["id", "session_id"])
        .where("storyteller_id", "=", storytellerId)
        .where("session_id", "is not", null)
        .orderBy("created_at", "desc")
        .orderBy("id", "desc")
        .limit(1)
        .executeTakeFirst(),
    );
    if (last?.session_id) {
      const own = await this.getSession(last.session_id);
      if (isResumable(own)) return own;
    }
    // «начатая после последней записи»: сравнение — подзапросом по самой записи, а не по строке времени из ответа: pg отдаёт
    // «…123Z» (мс), в базе микросекунды — усечение сдвинуло бы границу
    let q = this.db
      .selectFrom("sessions")
      .select(SESSION_COLS)
      .where("storyteller_id", "=", storytellerId)
      .where("mode", "=", "family")
      .where("ended_at", "is", null)
      .orderBy("started_at", "desc")
      .limit(5);
    if (last) q = q.where("started_at", ">", (eb) => eb.selectFrom("stories").select("created_at").where("id", "=", last.id));
    const rows = await step("открытые сессии", () => q.execute());
    return rows.map(toSession).find((s) => isResumable(s)) ?? null;
  }

  async createSession(s: Parameters<InterviewRepo["createSession"]>[0]) {
    const row = await step("создание сессии", () =>
      this.db
        .insertInto("sessions")
        .values({ family_id: s.family_id, storyteller_id: s.storyteller_id, mode: s.mode, volunteer_id: s.volunteer_id, state: json(s.state) })
        .returning(SESSION_COLS)
        .executeTakeFirstOrThrow(),
    );
    return toSession(row);
  }

  async getSession(id: string) {
    const row = await step("чтение сессии", () => this.db.selectFrom("sessions").select(SESSION_COLS).where("id", "=", id).executeTakeFirst());
    return row ? toSession(row) : null;
  }

  async saveState(id: string, state: SessionState, ended = false) {
    // состояние сессии — jsonb: только json() (§2 п. 5)
    await step("сохранение состояния", () =>
      this.db
        .updateTable("sessions")
        .set(ended ? { state: json(state), ended_at: new Date().toISOString() } : { state: json(state) })
        .where("id", "=", id)
        .execute(),
    );
  }

  async getStory(id: string) {
    const row = await step("чтение истории", () => this.db.selectFrom("stories").select(STORY_COLS).where("id", "=", id).executeTakeFirst());
    return row ? toStory(row) : null;
  }

  async createStory(d: StoryDraft) {
    const row = await step("создание истории", () =>
      this.db
        .insertInto("stories")
        .values({
          family_id: d.family_id,
          storyteller_id: d.storyteller_id,
          session_id: d.session_id,
          question_id: d.question_id,
          block: d.block,
          transcript: d.transcript,
        })
        .returning(STORY_COLS)
        .executeTakeFirstOrThrow(),
    );
    return toStory(row);
  }

  async updateStory(id: string, patch: StoryPatch) {
    // supabase-js выбрасывал undefined из тела запроса — делаем так же; jsonb — через json(), null — настоящий NULL
    const { followups, deferred_followup, touched, ...plain } = patch;
    const set: Record<string, unknown> = { updated_at: new Date().toISOString() };
    for (const [k, v] of Object.entries(plain)) if (v !== undefined) set[k] = v;
    if (followups !== undefined) set.followups = json(followups);
    if (deferred_followup !== undefined) set.deferred_followup = deferred_followup === null ? null : json(deferred_followup);
    if (touched !== undefined) set.touched = touched === null ? null : json(touched);
    await step("обновление истории", () =>
      this.db
        .updateTable("stories")
        .set(set as never)
        .where("id", "=", id)
        .execute(),
    );
  }

  async storytellerBelongs(familyId: string, storytellerId: string) {
    const row = await step("проверка рассказчика", () =>
      this.db.selectFrom("storytellers").select("id").where("id", "=", storytellerId).where("family_id", "=", familyId).executeTakeFirst(),
    );
    return Boolean(row);
  }

  async checkFamilyToken(familyId: string, token: string) {
    return this.tokens.matches(familyId, token); // А1б: по хэшу ссылки или служебный токен (kick)
  }

  async storytellerName(storytellerId: string) {
    try {
      const row = await this.db.selectFrom("storytellers").select("name").where("id", "=", storytellerId).executeTakeFirst();
      return row?.name ?? "";
    } catch {
      return "";
    }
  }

  async storytellerCard(storytellerId: string): Promise<StorytellerCard | null> {
    // ошибка / нет рассказчика — null (как у supabase-пути)
    try {
      const st = await this.db.selectFrom("storytellers").select(["gender", "birth_year", "birth_place"]).where("id", "=", storytellerId).executeTakeFirst();
      if (!st) return null;
      const gender = st.gender === "f" || st.gender === "m" ? st.gender : null;
      const birthPlace = st.birth_place?.trim() || null;
      return { gender, birthYear: typeof st.birth_year === "number" ? st.birth_year : null, ...(birthPlace ? { birthPlace } : {}) };
    } catch {
      return null;
    }
  }

  async confirmedNames(storytellerId: string) {
    try {
      const st = await this.db.selectFrom("storytellers").select("family_id").where("id", "=", storytellerId).executeTakeFirst();
      if (!st?.family_id) return [];
      // псевдонимы прежнего написания (#412) подтверждёнными не считаем (#440)
      const rows = await this.db
        .selectFrom("family_entities")
        .select(["name_ru", "source", "story_ids", "same_as"])
        .where("family_id", "=", st.family_id)
        .where("kind", "=", "person")
        .where("source", "=", "family")
        .limit(200)
        .execute();
      return rows.filter((e) => !isAlias(e as Parameters<typeof isAlias>[0]) && e.name_ru?.trim()).map((e) => e.name_ru.trim());
    } catch {
      return [];
    }
  }

  async lastSpine(storytellerId: string) {
    try {
      const rows = await this.db
        .selectFrom("sessions")
        .select(["state", "started_at"])
        .where("storyteller_id", "=", storytellerId)
        .orderBy("started_at", "desc")
        .limit(5)
        .execute();
      const hit = rows.find((r) => (r.state as SessionState | null)?.spine);
      return (hit?.state as SessionState | undefined)?.spine ?? null;
    } catch {
      return null;
    }
  }

  async pastProgress(storytellerId: string) {
    // как lib/book/complete-db.ts: последние 50 сессий рассказчика
    const rows = await step("прошлые сессии", () =>
      this.db.selectFrom("sessions").select(["state", "started_at"]).where("storyteller_id", "=", storytellerId).orderBy("started_at", "desc").limit(50).execute(),
    );
    return mergePastProgress(rows.map((r) => r.state as SessionState | null));
  }

  async bookPaid(familyId: string) {
    // S1а (флаг payments_v2): право «книга» — из entitlements; строк права нет — старый путь demo_orders (совместимость)
    // ленивый импорт: lib/payments/server — server-only, а repo читают и чистые тесты интервью
    const { hasRight, paymentsV2 } = await import("@/lib/payments/server");
    if (paymentsV2()) return hasRight(familyId, "book", () => this.bookPaidLegacy(familyId));
    return this.bookPaidLegacy(familyId);
  }

  private async bookPaidLegacy(familyId: string) {
    const rows = await step("оплата книги", () =>
      this.db
        .selectFrom("demo_orders")
        .select("id")
        .where("family_id", "=", familyId)
        .where("product", "in", ["digital", "print"])
        .where("status", "=", "paid_demo")
        .limit(1)
        .execute(),
    );
    return rows.length > 0;
  }

  async lineNames(familyId: string, langs: readonly LineLang[]) {
    const rows = await step("словарь семьи", () => this.db.selectFrom("family_entities").select(ENTITY_COLS).where("family_id", "=", familyId).limit(300).execute());
    const list = rows as unknown as Parameters<typeof namesForTranslateKk>[0] & Parameters<typeof namesForTranslate>[0];
    const out: Partial<Record<LineLang, NamePair[]>> = {};
    if (langs.includes("ko")) out.ko = namesForTranslate(list);
    if (langs.includes("kk")) out.kk = namesForTranslateKk(list);
    return out;
  }

  async gapSource(storytellerId: string): Promise<GapSource> {
    // Глава раздела — строка на языке оригинала; у строк-переводов gaps пустой (значение по умолчанию), они не мешают.
    const [ch, st] = await Promise.all([
      step("пробелы глав", () =>
        this.db.selectFrom("book_chapters").select(["block", "gaps"]).where("storyteller_id", "=", storytellerId).where("status", "<>", "failed").limit(40).execute(),
      ),
      step("рассказы для пробелов", () =>
        this.db
          .selectFrom("stories")
          .select(["id", "question_id", "status", "transcript", "followups"])
          .where("storyteller_id", "=", storytellerId)
          .where("parent_story_id", "is", null)
          .orderBy("created_at", "asc")
          .orderBy("id", "asc")
          .limit(GAP_STORIES)
          .execute(),
      ),
    ]);
    const chapters = ch.map((r) => ({ block: r.block as ChapterGapsRow["block"], gaps: Array.isArray(r.gaps) ? (r.gaps as unknown as ChapterGapsRow["gaps"]) : [] }));
    const stories = st.map((s) => ({
      id: s.id,
      questionId: s.question_id,
      status: s.status,
      answer: storyAnswer(s as unknown as Pick<Story, "transcript" | "followups">),
    }));
    return { chapters, stories };
  }

  async nameHints(storytellerId: string) {
    try {
      return await loadNameHintsSql(this.db, storytellerId, () => true);
    } catch {
      return nameHints({});
    }
  }

  async answeredQuestionIds(storytellerId: string) {
    const rows = await step("отвеченные вопросы", () =>
      this.db
        .selectFrom("stories")
        .select("question_id")
        .where("storyteller_id", "=", storytellerId)
        .where("parent_story_id", "is", null)
        .where("status", "<>", "skipped")
        .where("question_id", "is not", null)
        .execute(),
    );
    return rows.map((r) => r.question_id as string);
  }

  async deferredFollowups(storytellerId: string) {
    const rows = await step("отложенные уточнения", () =>
      this.db
        .selectFrom("stories")
        .select(["id", "question_id", "deferred_followup", "parent_story_id", "status", "created_at"])
        .where("storyteller_id", "=", storytellerId)
        .where("deferred_followup", "is not", null)
        .orderBy("created_at", "asc")
        .orderBy("id", "asc")
        .limit(20)
        .execute(),
    );
    return (rows as unknown as Story[]).map(asDeferred).filter((d): d is DeferredAsk => d !== null);
  }

  async earlierAnswers(storytellerId: string) {
    const rows = await step("прошлые ответы", () =>
      this.db
        .selectFrom("stories")
        .select(["transcript", "followups", "created_at"])
        .where("storyteller_id", "=", storytellerId)
        .where("parent_story_id", "is", null)
        .where("status", "<>", "skipped")
        .orderBy("created_at", "desc")
        .orderBy("id", "desc")
        .limit(EARLIER_STORIES)
        .execute(),
    );
    return (rows as unknown as Pick<Story, "transcript" | "followups">[]).reverse().map(storyAnswer).filter(Boolean);
  }

  async earlierStories(storytellerId: string) {
    // #677: колонка touched — миграция 20261203110000; до неё запрос падает → движок берёт earlierAnswers
    const rows = await step("прошлые рассказы с разметкой", () =>
      this.db
        .selectFrom("stories")
        .select(["transcript", "followups", "touched", "created_at"])
        .where("storyteller_id", "=", storytellerId)
        .where("parent_story_id", "is", null)
        .where("status", "<>", "skipped")
        .orderBy("created_at", "desc")
        .orderBy("id", "desc")
        .limit(EARLIER_STORIES)
        .execute(),
    );
    return (rows as unknown as Pick<Story, "transcript" | "followups" | "touched">[])
      .reverse()
      .map((s) => ({ answer: storyAnswer(s), touched: s.touched ?? null }))
      .filter((s) => s.answer);
  }

  async earlierEvents(storytellerId: string) {
    const rows = await step("события прошлых глав", () =>
      this.db
        .selectFrom("stories")
        .select("facts")
        .where("storyteller_id", "=", storytellerId)
        .where("parent_story_id", "is", null)
        .where("status", "<>", "skipped")
        .where("facts", "is not", null)
        .orderBy("created_at", "desc")
        .orderBy("id", "desc")
        .limit(60)
        .execute(),
    );
    return (rows as unknown as Pick<Story, "facts">[]).flatMap((r) => eventsOf(r.facts));
  }
}
