import "server-only";
// А3-3: PipelineRepo и PipelineOps на Kysely + pg (docs/REPOSITORY.md §5). Контракт тот же, что у MemoryPipelineRepo и
// SupabasePipelineRepo — тест lib/db/pipeline/pipeline.test.ts (память = Kysely на PGlite). Отличия от supabase-js (§3):
// время приходит как «…123Z», stories.duration_sec — numeric (строка → Number), нет строки → undefined (→ null),
// ошибки — «<что>: <текст>» (текст базы без данных семьи), jsonb пишется только через json(), в том числе SQL NULL ≠ JSON null.
// Колонки перечислены явно (§2 п. 7). Логика шагов конвейера не здесь: только запросы.
import { familyPacks } from "@/lib/interview/bank";
import { nameHints } from "@/lib/interview/names";
import { mergeEntities, rankEntities, type EntityDraft } from "@/lib/pipeline/entities";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import {
  audioMime,
  COLUMN_LANGS,
  holdsStory,
  pendingQuestionFor,
  type AudioFile,
  type PipelinePatch,
  type PipelineRepo,
  type TextFields,
} from "@/lib/pipeline/repo";
import { withStoryTexts, type StoryTextRow } from "@/lib/book/texts";
import type { BookLang, Family, FamilyEntity, SpokenLang, Story, StoryFact } from "@/lib/types";
import { json, type DbOrTx } from "../sql/core";
import { getBytes } from "../storage";
import { objectStore } from "../storage/server";
import { tokenConfig, TokenService } from "../tokens";
import { SqlTokenRows } from "../family/tokens-sql";
import type { FamilyLangsRow, HealRow, KickRow, PipelineOps, PipelineRepoOptions } from "./types";

const MAX_AUDIO_BYTES = 19 * 1024 * 1024; // inline-аудио Gemini ограничено ~20 МБ на запрос (как в supabase.ts)

/** Все колонки Story — getStory отдаёт то же, что select("*"), без чужих колонок. */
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

/** Словарь семьи: колонки типа FamilyEntity. */
const ENTITY_COLS = [
  "id",
  "family_id",
  "kind",
  "name_ru",
  "name_ko",
  "name_kk",
  "description",
  "story_ids",
  "source",
  "updated_at",
  "birth_year",
  "death_year",
  "gender",
  "same_as",
  "photo_url",
  "birth_place",
] as const;

/** Семья для флагов и пакетов: id, метки, источник, языки и пакеты. */
const FAMILY_FLAG_COLS = ["id", "labs", "source", "book_langs", "culture_packs"] as const;

type FamilyFlagRow = Pick<Family, "id" | "labs" | "source" | "book_langs" | "culture_packs">;

/** numeric приходит строкой (§3): длительность — число, как отдавал PostgREST. */
const toStory = (row: { duration_sec: string | number | null }): Story =>
  ({ ...row, duration_sec: row.duration_sec == null ? null : Number(row.duration_sec) }) as unknown as Story;

const msg = (e: unknown) => (e instanceof Error ? e.message : "нет данных");

async function step<T>(what: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${what}: ${msg(e)}`);
  }
}

/** jsonb-колонка, допускающая SQL NULL: null остаётся NULL, а не JSON null (json(null) = 'null'::jsonb). */
const jsonOrNull = (v: unknown) => (v === null ? null : json(v));

/** story_texts для историй. Нет таблицы (до migrate) / ошибка — пусто: читаем старые колонки, как loadStoryTexts. */
async function storyTextRows(db: DbOrTx, storyIds: readonly string[]): Promise<StoryTextRow[]> {
  if (storyIds.length === 0) return []; // пустой in () ломает pg
  try {
    return (await db.selectFrom("story_texts").select(["story_id", "lang", "title", "text", "quote"]).where("story_id", "in", [...storyIds]).execute()) as StoryTextRow[];
  } catch {
    return [];
  }
}

export class SqlPipelineRepo implements PipelineRepo {
  private langKk: NonNullable<PipelineRepoOptions["langKk"]>;
  private tree: PipelineRepoOptions["tree"] | null;
  private spokenKk: NonNullable<PipelineRepoOptions["spokenKk"]>;
  private mixed: NonNullable<PipelineRepoOptions["mixed"]>;
  private tokens: TokenService;

  /** Только Db, не транзакция: сбой вставки (23505 в saveEntities) внутри транзакции оборвал бы её целиком. */
  constructor(
    private db: DbOrTx,
    private bucket = "audio",
    opts: PipelineRepoOptions = {},
  ) {
    this.langKk = opts.langKk ?? (() => false);
    this.tree = opts.tree ?? null;
    this.spokenKk = opts.spokenKk ?? (() => false);
    this.mixed = opts.mixed ?? (() => false);
    this.tokens = new TokenService(new SqlTokenRows(db), tokenConfig());
  }

  /** Строка семьи истории или undefined; ошибка базы — исключение (вызывающий решает: молчать или бросать). */
  private family(familyId: string): Promise<FamilyFlagRow | undefined> {
    return this.db.selectFrom("families").select(FAMILY_FLAG_COLS).where("id", "=", familyId).executeTakeFirst() as Promise<FamilyFlagRow | undefined>;
  }

  async mixedPacks(story: Story) {
    // ошибка / нет семьи / флаг выключен — как до #418
    const family = await this.family(story.family_id).catch(() => undefined);
    if (!family || !this.mixed(family)) return null;
    return family.culture_packs?.length ? [...family.culture_packs] : ["general", "koryo"];
  }

  async spokenLangs(story: Story) {
    // ошибка / нет данных — как до #300
    const [fam, st] = await Promise.all([
      this.family(story.family_id).catch(() => undefined),
      this.db.selectFrom("storytellers").select("spoken_langs").where("id", "=", story.storyteller_id).executeTakeFirst().catch(() => undefined),
    ]);
    if (!fam || !this.spokenKk(fam)) return null;
    const langs = (st?.spoken_langs ?? null) as SpokenLang[] | null;
    return langs?.length ? langs : null;
  }

  async updateTree(story: Story) {
    if (!this.tree) return;
    const family = await step("семья истории", () => this.family(story.family_id));
    await this.tree((family ?? { id: story.family_id }) as Pick<Family, "id" | "labs">);
  }

  async culturePacks(story: Story) {
    // ошибка / нет семьи — банк V0. 2C-3: пакеты у всех (флаг culture_packs не читаем).
    const family = await this.family(story.family_id).catch(() => undefined);
    if (!family) return null;
    return familyPacks(family, true);
  }

  async getStory(id: string) {
    const row = await step("чтение истории", () => this.db.selectFrom("stories").select(STORY_COLS).where("id", "=", id).executeTakeFirst());
    if (!row) return null;
    // #230: тексты — из story_texts, если строка есть, иначе колонки. Запись — колонками, в story_texts их зеркалит триггер.
    return withStoryTexts(toStory(row), await storyTextRows(this.db, [id]));
  }

  async updateStory(id: string, patch: PipelinePatch) {
    const set: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined) continue; // как JSON.stringify в supabase-js
      // jsonb: followups / facts — не NULL; остальные допускают NULL
      set[k] = k === "followups" || k === "facts" ? (v === null ? null : json(v)) : k === "deferred_followup" || k === "audio_parts" || k === "asr_unsure" ? jsonOrNull(v) : v;
    }
    await step("обновление истории", () =>
      this.db
        .updateTable("stories")
        .set({ ...set, updated_at: new Date().toISOString() } as never)
        .where("id", "=", id)
        .execute(),
    );
  }

  async storytellerName(storytellerId: string) {
    // ошибка — пустое имя, как раньше (ответ supabase-js читался без проверки error)
    const row = await this.db.selectFrom("storytellers").select("name").where("id", "=", storytellerId).executeTakeFirst().catch(() => undefined);
    return row?.name ?? "";
  }

  async loadAudio(audioUrl: string): Promise<AudioFile> {
    let buf: Buffer;
    let type: string;
    if (/^https?:\/\//i.test(audioUrl)) {
      const res = await fetch(audioUrl);
      if (!res.ok) throw new Error(`аудио по ссылке: HTTP ${res.status}`);
      const blob = await res.blob();
      buf = Buffer.from(await blob.arrayBuffer());
      type = blob.type;
    } else {
      const path = audioUrl.replace(/^\/+/, "").replace(new RegExp(`^${this.bucket}/`), "");
      const file = await getBytes(objectStore(), this.bucket, path).catch((e: unknown) => {
        throw new Error(`аудио из хранилища: ${e instanceof Error ? e.message : String(e)}`);
      });
      if (!file) throw new Error("аудио из хранилища: файл не найден");
      buf = Buffer.from(file.bytes);
      type = file.contentType;
    }
    if (buf.length === 0) throw new Error("аудиофайл пустой");
    if (buf.length > MAX_AUDIO_BYTES) throw new Error("аудиофайл больше 19 МБ — запишите рассказ частями");
    return { base64: buf.toString("base64"), mimeType: audioMime(type, audioUrl), bytes: buf.length };
  }

  async checkFamilyToken(familyId: string, token: string) {
    return this.tokens.matches(familyId, token); // А1б: по хэшу ссылки или служебный токен (kick)
  }

  async nameHints(story: Story) {
    // Тот же сбор, что loadNameHints (lib/interview/names-db.ts, пакеты семьи у всех — 2C-3), но на Kysely. Сбой — хотя бы словарь.
    try {
      const card = await this.db.selectFrom("storytellers").select(["name", "birth_place", "family_id"]).where("id", "=", story.storyteller_id).executeTakeFirst();
      const stories = await this.db
        .selectFrom("stories")
        .select("facts")
        .where("storyteller_id", "=", story.storyteller_id)
        .where("status", "=", "ready")
        .orderBy("created_at", "desc")
        .limit(30)
        .execute();
      let familyName: string | null = null;
      let entities: string[] = [];
      let packs: string[] | null = null;
      if (card?.family_id) {
        const fam = await this.db.selectFrom("families").select(["id", "name", "labs", "culture_packs"]).where("id", "=", card.family_id).executeTakeFirst();
        familyName = fam?.name ?? null;
        if (fam) packs = familyPacks(fam, true);
        // нет таблицы (миграция ещё не применена) или ошибка — просто без словаря
        entities = await this.db
          .selectFrom("family_entities")
          .select(["name_ru", "source", "story_ids", "updated_at", "same_as"])
          .where("family_id", "=", card.family_id)
          .limit(300)
          .execute()
          .then((rows) => rankEntities(rows as unknown as Pick<FamilyEntity, "name_ru" | "source" | "story_ids" | "updated_at" | "same_as">[]).map((e) => e.name_ru), () => [] as string[]);
      }
      const facts = stories.flatMap((s) => (s.facts as StoryFact[] | null) ?? []);
      return nameHints({ storytellerName: card?.name, birthPlace: card?.birth_place, familyName, facts, entities }, packs);
    } catch {
      return nameHints({}); // без карточки — хотя бы словарь
    }
  }

  async familyEntities(story: Story) {
    try {
      return (await this.db.selectFrom("family_entities").select(ENTITY_COLS).where("family_id", "=", story.family_id).limit(500).execute()) as unknown as FamilyEntity[];
    } catch {
      return []; // нет таблицы до migrate — работаем без словаря
    }
  }

  async saveSpellings(story: Story, spellings: { id: string; name_ko: string }[]) {
    for (const sp of spellings) {
      // только пустое написание: соседняя глава могла успеть раньше — тогда её вариант и остаётся
      await step("словарь семьи", () =>
        this.db.updateTable("family_entities").set({ name_ko: sp.name_ko }).where("id", "=", sp.id).where("family_id", "=", story.family_id).where("name_ko", "is", null).execute(),
      );
    }
  }

  async saveSpellingsKk(story: Story, spellings: { id: string; name_kk: string }[]) {
    for (const sp of spellings) {
      await step("словарь семьи (kk)", () =>
        this.db.updateTable("family_entities").set({ name_kk: sp.name_kk }).where("id", "=", sp.id).where("family_id", "=", story.family_id).where("name_kk", "is", null).execute(),
      );
    }
  }

  async saveEntities(story: Story, drafts: EntityDraft[]) {
    if (drafts.length === 0) return;
    const existing = await this.familyEntities(story);
    const { inserts, updates } = mergeEntities(existing, drafts, story.family_id, story.id);
    for (const u of updates) {
      await step("словарь семьи", () =>
        this.db
          .updateTable("family_entities")
          .set({ ...(u.patch.story_ids ? { story_ids: u.patch.story_ids } : {}), ...(u.patch.description !== undefined ? { description: u.patch.description } : {}) })
          .where("id", "=", u.id)
          .execute(),
      );
    }
    for (const row of inserts) {
      try {
        await this.db
          .insertInto("family_entities")
          .values({ family_id: row.family_id, kind: row.kind, name_ru: row.name_ru, name_ko: row.name_ko, description: row.description, story_ids: row.story_ids, source: row.source })
          .execute();
      } catch (e) {
        // 23505 — ту же запись только что добавила соседняя глава: дописываем главу к ней
        if ((e as { code?: string }).code === "23505") {
          const again = mergeEntities(await this.familyEntities(story), [{ kind: row.kind, name_ru: row.name_ru, description: row.description }], story.family_id, story.id);
          for (const u of again.updates) {
            await this.db
              .updateTable("family_entities")
              .set({ ...(u.patch.story_ids ? { story_ids: u.patch.story_ids } : {}), ...(u.patch.description !== undefined ? { description: u.patch.description } : {}) })
              .where("id", "=", u.id)
              .execute()
              .catch(() => undefined); // как раньше: ответ повторного обновления не проверялся
          }
        } else throw new Error(`словарь семьи: ${msg(e)}`);
      }
    }
  }

  async children(story: Story) {
    const rows = await step("уточнения истории", () =>
      this.db.selectFrom("stories").select(["id", "transcript", "status", "created_at"]).where("parent_story_id", "=", story.id).execute(),
    );
    return rows as Pick<Story, "id" | "transcript" | "status" | "created_at">[];
  }

  async earlier(story: Story) {
    const rows = await step("прошлые истории", () =>
      this.db
        .selectFrom("stories")
        .select(["id", "transcript", "followups", "created_at"])
        .where("storyteller_id", "=", story.storyteller_id)
        .where("parent_story_id", "is", null)
        .where("status", "<>", "skipped")
        .where("id", "<>", story.id)
        // «раньше этой»: сравнение со строкой самой истории в базе, а не с её меткой, прошедшей через мс-округление (§3)
        .where("created_at", "<", (eb) => eb.selectFrom("stories").select("created_at").where("id", "=", story.id))
        .orderBy("created_at", "asc")
        .limit(80)
        .execute(),
    );
    return rows as unknown as Pick<Story, "id" | "transcript" | "followups" | "created_at">[];
  }

  async translationPlan(story: Story) {
    const family = await step("семья истории", () => this.family(story.family_id));
    const f = (family ?? { id: story.family_id }) as Pick<Family, "id" | "labs" | "source" | "book_langs">;
    const langs = effectiveBookLangs(f, this.langKk(f));
    if (langs.every((l) => COLUMN_LANGS.includes(l))) return { langs, have: [] }; // ru / ko — по колонкам, без запроса
    const rows = await storyTextRows(this.db, [story.id]);
    return { langs, have: rows.filter((r) => r.text != null).map((r) => r.lang) as BookLang[] };
  }

  async saveText(story: Story, lang: BookLang, t: TextFields) {
    await step(`перевод ${lang}`, () =>
      this.db
        .insertInto("story_texts")
        .values({ story_id: story.id, lang, title: t.title, text: t.text, quote: t.quote, origin: "ai", status: "ready" })
        .onConflict((oc) => oc.columns(["story_id", "lang"]).doUpdateSet({ title: t.title, text: t.text, quote: t.quote, origin: "ai", status: "ready" }))
        .execute(),
    );
  }

  async dropTranslations(story: Story) {
    try {
      await this.db.deleteFrom("story_texts").where("story_id", "=", story.id).where("origin", "=", "ai").where("lang", "not in", [...COLUMN_LANGS]).execute();
    } catch (e) {
      console.warn(`[pipeline] старые переводы ${story.id.slice(0, 8)}:`, msg(e)); // нет таблицы до migrate — не страшно
    }
  }

  async familyEdited(story: Story) {
    // #149: отметка — story_texts.origin = 'family' у строки ru. Нет таблицы / ошибка — «не правили».
    const row = await this.db.selectFrom("story_texts").select("origin").where("story_id", "=", story.id).where("lang", "=", "ru").executeTakeFirst().catch(() => undefined);
    return row?.origin === "family";
  }

  private async session(id: string) {
    const row = await this.db.selectFrom("sessions").select(["ended_at", "state"]).where("id", "=", id).executeTakeFirst();
    return (row as { ended_at: string | null; state: Record<string, unknown> } | undefined) ?? null;
  }

  async interviewHold(story: Story, now?: number) {
    if (!story.session_id) return false;
    try {
      return holdsStory(await this.session(story.session_id), story, now);
    } catch {
      return false; // не знаем — не держим главу
    }
  }

  async pendingFollowup(parent: Story, child: Story) {
    const id = child.session_id ?? parent.session_id;
    if (!id) return null;
    try {
      return pendingQuestionFor(await this.session(id), parent, child);
    } catch {
      return null; // не знаем — ответ остаётся без вопроса, как раньше
    }
  }
}

// ---------------- PipelineOps ----------------

const KICK_COLS = ["id", "family_id", "status", "kick_attempts"] as const;

export class SqlPipelineOps implements PipelineOps {
  constructor(private db: DbOrTx) {}

  async stuckStories(q: { statuses: readonly string[]; before: string; limit: number }) {
    if (q.statuses.length === 0) return []; // пустой in () ломает pg
    const rows = await step("stories", () =>
      this.db
        .selectFrom("stories")
        .select(KICK_COLS)
        .where("status", "in", q.statuses as never[])
        .where("updated_at", "<", q.before)
        .orderBy("updated_at", "asc")
        .limit(q.limit)
        .execute(),
    );
    return rows as KickRow[];
  }

  async lateFailedStories(q: { errorPrefix: string; retriedBefore: string; createdAfter: string; attemptsBelow: number; limit: number }) {
    const rows = await step("stories (late)", () =>
      this.db
        .selectFrom("stories")
        .select(KICK_COLS)
        .where("status", "=", "failed")
        .where("error", "like", `${q.errorPrefix}%`)
        .where("parent_story_id", "is", null)
        .where("updated_at", "<", q.retriedBefore)
        .where("created_at", ">", q.createdAfter)
        .where("kick_attempts", "<", q.attemptsBelow)
        .orderBy("updated_at", "asc")
        .limit(q.limit)
        .execute(),
    );
    return rows as KickRow[];
  }

  async lastAiFailure(storyId: string) {
    // ошибка чтения — «причина неизвестна», как раньше (ответ читался без проверки error)
    const row = await this.db
      .selectFrom("ai_usage")
      .select(["status", "error"])
      .where("story_id", "=", storyId)
      .where("status", "<>", "ok")
      .where("status", "<>", "cache_hit")
      .orderBy("created_at", "desc")
      .limit(1)
      .executeTakeFirst()
      .catch(() => undefined);
    return row ?? null;
  }

  async failStory(id: string, fromStatus: string, error: string) {
    await this.db
      .updateTable("stories")
      .set({ status: "failed", error, step_started_at: null })
      .where("id", "=", id)
      .where("status", "=", fromStatus as never)
      .execute()
      .catch(() => undefined); // как раньше: ответ не проверялся, следующий запуск попробует снова
  }

  async claimAttempt(id: string, from: number, to: number) {
    const rows = await this.db
      .updateTable("stories")
      .set({ kick_attempts: to })
      .where("id", "=", id)
      .where("kick_attempts", "=", from)
      .returning("id")
      .execute()
      .catch(() => []); // как раньше: ошибка = «не взяли»
    return rows.length > 0;
  }

  async setAttempts(id: string, tries: number) {
    await this.db.updateTable("stories").set({ kick_attempts: tries }).where("id", "=", id).execute().catch(() => undefined);
  }

  async healCandidates(q: { familyId: string; statuses: readonly string[]; before: string; limit: number }) {
    if (q.statuses.length === 0) return [];
    // ошибка — пусто: подталкивание ничего не ломает (в supabase-js error не читался)
    const rows = await this.db
      .selectFrom("stories")
      .select(["id", "status", "updated_at", "step_started_at"])
      .where("family_id", "=", q.familyId)
      .where("status", "in", q.statuses as never[])
      .where("updated_at", "<", q.before)
      .orderBy("updated_at", "asc")
      .limit(q.limit)
      .execute()
      .catch(() => []);
    return rows as HealRow[];
  }

  async familyLangs(familyId: string) {
    // нет семьи / ошибка чтения — null, как у supabase-js
    const row = await this.db.selectFrom("families").select(["id", "book_langs", "labs", "source"]).where("id", "=", familyId).executeTakeFirst().catch(() => undefined);
    return (row as FamilyLangsRow | undefined) ?? null;
  }
}
