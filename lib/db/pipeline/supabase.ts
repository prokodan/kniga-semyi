import "server-only";
// А3-3: SupabasePipelineRepo — прежний код доступа конвейера (было lib/pipeline/repo.ts) без изменений, только импорты.
// Прод (service-ключ, только сервер). Новый путь — sql.ts; выбор — index.ts. PipelineOps (kick / heal / языки книги) — внизу.
import { recordedPacks } from "@/content/packs";
import type { SupabaseClient } from "@supabase/supabase-js";
import { nameHints } from "@/lib/interview/names";
import { familyPacks } from "@/lib/interview/bank";
import { loadNameHints } from "@/lib/interview/names-db";
import { familyEditedIn } from "@/lib/interview/edited";
import type { BookLang, Family, FamilyEntity, SpokenLang, Story } from "@/lib/types";
import { loadStoryTexts, withStoryTexts } from "@/lib/book/texts";
import { mergeEntities, type EntityDraft } from "@/lib/pipeline/entities";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import { audioEmpty, audioHttpError, audioMime, audioMissing, audioTooBig, COLUMN_LANGS, holdsStory, pendingQuestionFor, type AudioFile, type PipelinePatch, type PipelineRepo, type TextFields, type DropTextsOpts, type SaveTextOpts } from "@/lib/pipeline/repo";
import { HOURLY_WAITS } from "@/lib/pipeline/wait-mark";
import { getBytes, getObjectStore } from "../storage";
import { tokenService } from "../token-service";
import type { FamilyLangsRow, HealRow, KickRow, PipelineOps, PipelineRepoOptions } from "./types";

type SupabasePipelineOptions = PipelineRepoOptions;


const MAX_AUDIO_BYTES = 19 * 1024 * 1024; // inline-аудио Gemini ограничено ~20 МБ на запрос

const off = () => false;

export class SupabasePipelineRepo implements PipelineRepo {
  private langKk: NonNullable<SupabasePipelineOptions["langKk"]>;
  private bookAny: NonNullable<SupabasePipelineOptions["bookAny"]>;
  private langTr: NonNullable<SupabasePipelineOptions["langTr"]>;
  private tree: SupabasePipelineOptions["tree"] | null;
  private spokenKk: NonNullable<SupabasePipelineOptions["spokenKk"]>;
  private mixed: NonNullable<SupabasePipelineOptions["mixed"]>;

  constructor(
    private db: SupabaseClient,
    private bucket = "audio",
    opts: SupabasePipelineOptions = {},
  ) {
    this.langKk = opts.langKk ?? off;
    this.bookAny = opts.bookAny ?? off;
    this.langTr = opts.langTr ?? off;
    this.tree = opts.tree ?? null;
    this.spokenKk = opts.spokenKk ?? off;
    this.mixed = opts.mixed ?? off;
  }

  async mixedPacks(story: Story) {
    // "*": culture_packs / labs — колонки миграций #230 / #223; ошибка / нет семьи / флаг выключен — как до #418
    const { data, error } = await this.db.from("families").select("*").eq("id", story.family_id).maybeSingle();
    if (error || !data) return null;
    const family = data as Pick<Family, "id" | "labs" | "source" | "culture_packs">;
    if (!this.mixed(family)) return null;
    return [...recordedPacks(family.culture_packs)];
  }

  async spokenLangs(story: Story) {
    // "*": spoken_langs / labs — колонки миграций #230 / #223; ошибка / нет данных — как до #300
    const [fam, st] = await Promise.all([
      this.db.from("families").select("*").eq("id", story.family_id).maybeSingle(),
      this.db.from("storytellers").select("*").eq("id", story.storyteller_id).maybeSingle(),
    ]);
    if (fam.error || !fam.data || !this.spokenKk(fam.data as Pick<Family, "id" | "labs" | "source">)) return null;
    const langs = (st.data as { spoken_langs?: SpokenLang[] | null } | null)?.spoken_langs;
    return langs?.length ? langs : null;
  }

  async updateTree(story: Story) {
    if (!this.tree) return;
    // "*": до migrate запрос не должен падать
    const { data, error } = await this.db.from("families").select("*").eq("id", story.family_id).maybeSingle();
    if (error) throw new Error(`семья истории: ${error.message}`);
    await this.tree((data ?? { id: story.family_id }) as Pick<Family, "id" | "labs">);
  }

  async culturePacks(story: Story) {
    // "*": culture_packs — колонка миграции #230; ошибка / нет семьи — банк V0. 2C-3: пакеты у всех (флаг culture_packs не читаем).
    const { data, error } = await this.db.from("families").select("*").eq("id", story.family_id).maybeSingle();
    if (error || !data) return null;
    return familyPacks(data as Pick<Family, "id" | "source" | "culture_packs">, true);
  }

  async getStory(id: string) {
    const { data, error } = await this.db.from("stories").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(`чтение истории: ${error.message}`);
    if (!data) return null;
    // #230: тексты — из story_texts, если строка есть, иначе колонки (до migrate таблицы нет — читаем колонки).
    // Запись — колонками, в story_texts их зеркалит триггер stories_mirror_texts.
    return withStoryTexts(data as Story, await loadStoryTexts(this.db, [id]));
  }
  async updateStory(id: string, patch: PipelinePatch) {
    const { error } = await this.db
      .from("stories")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) throw new Error(`обновление истории: ${error.message}`);
  }
  async storytellerName(storytellerId: string) {
    const { data } = await this.db.from("storytellers").select("name").eq("id", storytellerId).maybeSingle();
    return (data as { name?: string } | null)?.name ?? "";
  }
  async loadAudio(audioUrl: string): Promise<AudioFile> {
    let buf: Buffer;
    let type: string;
    if (/^https?:\/\//i.test(audioUrl)) {
      const res = await fetch(audioUrl);
      if (!res.ok) throw audioHttpError(res.status);
      const blob = await res.blob();
      buf = Buffer.from(await blob.arrayBuffer());
      type = blob.type;
    } else {
      const path = audioUrl.replace(/^\/+/, "").replace(new RegExp(`^${this.bucket}/`), "");
      const file = await getBytes(getObjectStore(this.db), this.bucket, path).catch((e: unknown) => {
        throw new Error(`аудио из хранилища: ${e instanceof Error ? e.message : String(e)}`);
      });
      if (!file) throw audioMissing();
      buf = Buffer.from(file.bytes);
      type = file.contentType;
    }
    if (buf.length === 0) throw audioEmpty();
    if (buf.length > MAX_AUDIO_BYTES) throw audioTooBig();
    return { base64: buf.toString("base64"), mimeType: audioMime(type, audioUrl), bytes: buf.length };
  }
  async checkFamilyToken(familyId: string, token: string) {
    return tokenService(this.db).matches(familyId, token); // А1б: по хэшу ссылки или служебный токен (kick)
  }
  async nameHints(story: Story) {
    try {
      return await loadNameHints(this.db, story.storyteller_id, () => true); // 2C-3: пакеты семьи у всех
    } catch {
      return nameHints({}); // без карточки — хотя бы словарь
    }
  }
  async familyEntities(story: Story) {
    const { data, error } = await this.db.from("family_entities").select("*").eq("family_id", story.family_id).limit(500);
    if (error) return []; // нет таблицы до migrate — работаем без словаря
    return (data ?? []) as FamilyEntity[];
  }
  async saveSpellings(story: Story, spellings: { id: string; name_ko: string }[]) {
    for (const sp of spellings) {
      // только пустое написание: соседняя глава могла успеть раньше — тогда её вариант и остаётся
      const { error } = await this.db.from("family_entities").update({ name_ko: sp.name_ko }).eq("id", sp.id).eq("family_id", story.family_id).is("name_ko", null);
      if (error) throw new Error(`словарь семьи: ${error.message}`);
    }
  }
  async saveSpellingsKk(story: Story, spellings: { id: string; name_kk: string }[]) {
    for (const sp of spellings) {
      const { error } = await this.db.from("family_entities").update({ name_kk: sp.name_kk }).eq("id", sp.id).eq("family_id", story.family_id).is("name_kk", null);
      if (error) throw new Error(`словарь семьи (kk): ${error.message}`);
    }
  }
  async saveEntities(story: Story, drafts: EntityDraft[]) {
    if (drafts.length === 0) return;
    const existing = await this.familyEntities(story);
    const { inserts, updates } = mergeEntities(existing, drafts, story.family_id, story.id);
    for (const u of updates) {
      const { error } = await this.db.from("family_entities").update(u.patch).eq("id", u.id);
      if (error) throw new Error(`словарь семьи: ${error.message}`);
    }
    for (const row of inserts) {
      const { error } = await this.db.from("family_entities").insert(row);
      // 23505 — ту же запись только что добавила соседняя глава: дописываем главу к ней
      if (error?.code === "23505") {
        const again = mergeEntities(await this.familyEntities(story), [{ kind: row.kind, name_ru: row.name_ru, description: row.description }], story.family_id, story.id);
        for (const u of again.updates) await this.db.from("family_entities").update(u.patch).eq("id", u.id);
      } else if (error) throw new Error(`словарь семьи: ${error.message}`);
    }
  }
  async children(story: Story) {
    const { data, error } = await this.db.from("stories").select("id, transcript, status, created_at").eq("parent_story_id", story.id);
    if (error) throw new Error(`уточнения истории: ${error.message}`);
    return (data ?? []) as Pick<Story, "id" | "transcript" | "status" | "created_at">[];
  }
  async earlier(story: Story) {
    const { data, error } = await this.db
      .from("stories")
      .select("id, transcript, followups, created_at")
      .eq("storyteller_id", story.storyteller_id)
      .is("parent_story_id", null)
      .neq("status", "skipped")
      .neq("id", story.id)
      .lt("created_at", story.created_at)
      .order("created_at", { ascending: true })
      .limit(80);
    if (error) throw new Error(`прошлые истории: ${error.message}`);
    return (data ?? []) as Pick<Story, "id" | "transcript" | "followups" | "created_at">[];
  }
  async translationPlan(story: Story) {
    // "*": book_langs / labs появились миграциями — до migrate запрос не должен падать (тогда — как сейчас)
    const { data, error } = await this.db.from("families").select("*").eq("id", story.family_id).maybeSingle();
    if (error) throw new Error(`семья истории: ${error.message}`);
    const f = (data ?? { id: story.family_id }) as Pick<Family, "id" | "labs" | "source" | "book_langs">;
    const langs = effectiveBookLangs(f, { kk: this.langKk(f), any: this.bookAny(f), tr: this.langTr(f) }); // Л8a (A-01): флаги книги целиком; ТР3: и lang_tr
    if (langs.every((l) => COLUMN_LANGS.includes(l))) return { langs, have: [] }; // ru / ko — по колонкам, без запроса
    const rows = await loadStoryTexts(this.db, [story.id]);
    return { langs, have: rows.filter((r) => r.text != null).map((r) => r.lang) };
  }
  async saveText(story: Story, lang: BookLang, t: TextFields, opts: SaveTextOpts = {}) {
    // Л4e: колонки оригинала и хэша — только на пути на языке рассказа (до migrate их нет; без флага не пишем)
    const l4e = opts.original || opts.sourceHash !== undefined ? { is_original: Boolean(opts.original), source_hash: opts.sourceHash ?? null } : {};
    const { error } = await this.db
      .from("story_texts")
      .upsert({ story_id: story.id, lang, ...t, origin: opts.origin ?? "ai", status: "ready", ...l4e }, { onConflict: "story_id,lang" });
    if (error) throw new Error(`перевод ${lang}: ${error.message}`);
  }
  async dropTranslations(story: Story, opts: DropTextsOpts = {}) {
    const q = this.db.from("story_texts").delete().eq("story_id", story.id);
    // Л4e: история на языке рассказа — переводы ИИ на все языки (ru / ko тоже: колонок у неё нет); пересборка с edit —
    // и оригинал, даже поправленный семьёй (как у старой истории: text_ru → null удаляет строку ru)
    const { error } = !opts.native
      ? await q.eq("origin", "ai").not("lang", "in", "(ru,ko)")
      : opts.original
        ? await q.or("origin.eq.ai,is_original.eq.true")
        : await q.eq("origin", "ai").eq("is_original", false);
    if (error) console.warn(`[pipeline] старые переводы ${story.id.slice(0, 8)}:`, error.message); // нет таблицы до migrate — не страшно
  }
  async storyTexts(story: Story) {
    return loadStoryTexts(this.db, [story.id]);
  }
  async familyEdited(story: Story) {
    return familyEditedIn(this.db, story.id);
  }
  async interviewHold(story: Story, now?: number) {
    if (!story.session_id) return false;
    const { data, error } = await this.db.from("sessions").select("ended_at, state").eq("id", story.session_id).maybeSingle();
    if (error) return false; // не знаем — не держим главу
    return holdsStory(data as { ended_at: string | null; state: Record<string, unknown> } | null, story, now);
  }
  async pendingFollowup(parent: Story, child: Story) {
    const id = child.session_id ?? parent.session_id;
    if (!id) return null;
    const { data, error } = await this.db.from("sessions").select("ended_at, state").eq("id", id).maybeSingle();
    if (error) return null; // не знаем — ответ остаётся без вопроса, как раньше
    return pendingQuestionFor(data as { ended_at: string | null; state: Record<string, unknown> } | null, parent, child);
  }
}

// ---------------- PipelineOps: запросы kick / heal / языки книги (прежний код из lib/pipeline/kick.ts, heal.ts, book-langs.ts) ----------------

const KICK_COLS = "id, family_id, status, kick_attempts, error";

export class SupabasePipelineOps implements PipelineOps {
  constructor(private db: SupabaseClient) {}

  async stuckStories(q: { statuses: readonly string[]; before: string; limit: number }) {
    const { data, error } = await this.db
      .from("stories")
      .select(KICK_COLS)
      .in("status", q.statuses as string[])
      .lt("updated_at", q.before)
      .or(`error.is.null,error.not.in.(${HOURLY_WAITS.join(",")})`)
      .order("updated_at", { ascending: true })
      .limit(q.limit);
    if (error) throw new Error(`stories: ${error.message}`);
    return (data ?? []) as KickRow[];
  }

  async budgetWaiting(q: { statuses: readonly string[]; before: string; limit: number }) {
    const { data, error } = await this.db
      .from("stories")
      .select(KICK_COLS)
      .in("error", HOURLY_WAITS as string[])
      .in("status", q.statuses as string[])
      .lt("updated_at", q.before)
      .order("updated_at", { ascending: true })
      .limit(q.limit);
    if (error) throw new Error(`stories (budget): ${error.message}`);
    return (data ?? []) as KickRow[];
  }

  async lateFailedStories(q: { errorPrefix: string; retriedBefore: string; createdAfter: string; attemptsBelow: number; limit: number }) {
    const { data, error } = await this.db
      .from("stories")
      .select(KICK_COLS)
      .eq("status", "failed")
      .like("error", `${q.errorPrefix}%`)
      .is("parent_story_id", null)
      .lt("updated_at", q.retriedBefore)
      .gt("created_at", q.createdAfter)
      .lt("kick_attempts", q.attemptsBelow)
      .order("updated_at", { ascending: true })
      .limit(q.limit);
    if (error) throw new Error(`stories (late): ${error.message}`);
    return (data ?? []) as KickRow[];
  }

  async lastAiFailure(storyId: string) {
    const { data: last } = await this.db
      .from("ai_usage")
      .select("status, error")
      .eq("story_id", storyId)
      .neq("status", "ok")
      .neq("status", "cache_hit")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return (last as { status: string; error: string | null } | null) ?? null;
  }

  async failStory(id: string, fromStatus: string, error: string) {
    await this.db.from("stories").update({ status: "failed", error, step_started_at: null }).eq("id", id).eq("status", fromStatus);
  }

  async claimAttempt(id: string, from: number, to: number) {
    const { data: took } = await this.db.from("stories").update({ kick_attempts: to }).eq("id", id).eq("kick_attempts", from).select("id");
    return (took ?? []).length > 0;
  }

  async setAttempts(id: string, tries: number) {
    await this.db.from("stories").update({ kick_attempts: tries }).eq("id", id);
  }

  async healCandidates(q: { familyId: string; statuses: readonly string[]; before: string; limit: number }) {
    const { data } = await this.db
      .from("stories")
      .select("id, status, updated_at, step_started_at")
      .eq("family_id", q.familyId)
      .in("status", q.statuses as string[])
      .lt("updated_at", q.before)
      .order("updated_at", { ascending: true })
      .limit(q.limit);
    return (data ?? []) as HealRow[];
  }

  async familyLangs(familyId: string) {
    const { data, error } = await this.db.from("families").select("id, book_langs, labs, source").eq("id", familyId).maybeSingle();
    if (error || !data) return null;
    return data as FamilyLangsRow;
  }
}
