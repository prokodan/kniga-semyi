// Хранилище конвейера: stories, имя рассказчика, аудио из Storage, проверка ссылки семьи.
// Интерфейс PipelineRepo и MemoryPipelineRepo — тесты и локальный запуск без базы (делит Map историй с интервью-агентом,
// чтобы ответ из /api/sessions сразу обрабатывался). А3-3: прод-адаптеры — lib/db/pipeline (supabase.ts прежний, sql.ts на Kysely),
// выбор — pipelineRepoOrNull() оттуда; доступа к базе в этом файле больше нет.
import { isRecipeAnswer } from "@/content/questions/recipe";
import { isKinAnswer } from "@/content/questions/kin";
import { nameHints } from "@/lib/interview/names";
import type { BookLang, FamilyEntity, SpokenLang, Story } from "@/lib/types";
import { mirrorRows, withStoryTexts, type StoryTextRow } from "@/lib/book/texts";
import { mergeEntities, rankEntities, type EntityDraft } from "./entities";
import { effectiveBookLangs } from "./langs";

export type PipelinePatch = Partial<
  Pick<
    Story,
    "transcript" | "followups" | "text_ru" | "title" | "quote" | "facts" | "text_ko" | "title_ko" | "quote_ko" | "status" | "error" | "duration_sec" | "kick_attempts" | "step_started_at" | "deferred_followup" | "addition_pending" | "audio_parts" | "transcript_live" | "asr_unsure"
  >
>;

export interface AudioFile {
  base64: string;
  mimeType: string;
  bytes: number;
}

export interface PipelineRepo {
  getStory(id: string): Promise<Story | null>;
  updateStory(id: string, patch: PipelinePatch): Promise<void>;
  storytellerName(storytellerId: string): Promise<string>;
  /** Аудио истории: путь в бакете audio (`<family>/<story>.webm`, можно с префиксом `audio/`) или https-ссылка */
  loadAudio(audioUrl: string): Promise<AudioFile>;
  checkFamilyToken(familyId: string, token: string): Promise<boolean>;
  /**
   * Интервью ещё на вопросе этой истории (может задать уточнение) — главу собирать рано (пункт 4).
   * Нет реализации — не держим.
   */
  interviewHold?(story: Story, now?: number): Promise<boolean>;
  /**
   * #458: текст уточнения интервью, на которое отвечает запись-уточнение `child` (сессия ещё ждёт ответа на него), —
   * чтобы ответ, приклеенный конвейером раньше интервью, не остался без вопроса. Нет реализации / не знаем — null.
   */
  pendingFollowup?(parent: Story, child: Story): Promise<string | null>;
  /** #149: семья правила главу (story_texts.origin = family у ru) — поздний ответ не пересобирает её. Нет — «не правили». */
  familyEdited?(story: Story): Promise<boolean>;
  /** Имена и места для расшифровки и редактуры (пункт 5). Нет реализации — без подсказок. */
  nameHints?(story: Story): Promise<string[]>;
  /**
   * #300: язык рассказа рассказчика (storytellers.spoken_langs) — только если семье включён флаг spoken_kk.
   * null / нет реализации — расшифровка как до #300 (ru + корё мар).
   */
  spokenLangs?(story: Story): Promise<SpokenLang[] | null>;
  /**
   * #418: пакеты семьи (families.culture_packs), если семье включён флаг spoken_mixed; иначе null. По ним — подсказки
   * смешанной речи (только при kz / ua), слова пакетов в словарь семьи и текст главы без «[неразборчиво]».
   * null / нет реализации — как до #418.
   */
  mixedPacks?(story: Story): Promise<string[] | null>;
  /** #98: записи-уточнения этой истории (parent_story_id = id). Нет реализации — только то, что приклеило интервью. */
  children?(story: Story): Promise<Pick<Story, "id" | "transcript" | "status" | "created_at">[]>;
  /** #98: более ранние основные истории того же рассказчика (не пропущенные) — чтобы не повторять рассказ в двух главах. */
  earlier?(story: Story): Promise<Pick<Story, "id" | "transcript" | "followups" | "created_at">[]>;
  /** #102: словарь семьи (family_entities). Нет реализации / нет таблицы — пустой. */
  familyEntities?(story: Story): Promise<FamilyEntity[]>;
  /** #102: дописать в словарь семьи сущности собранной главы (source='family' не перезаписывается). */
  saveEntities?(story: Story, drafts: EntityDraft[]): Promise<void>;
  /** #265: дописать древо семьи после словаря (без ИИ, идемпотентно). Нет реализации — не трогаем. */
  updateTree?(story: Story): Promise<void>;
  /** #121 #124: запомнить корейское написание (только где name_ko ещё пусто — первая глава задаёт его для всей книги). */
  saveSpellings?(story: Story, spellings: { id: string; name_ko: string }[]): Promise<void>;
  /** #298: то же для казахского — family_entities.name_kk (только где пусто; до migrate колонки нет — ошибка, глава не падает). */
  saveSpellingsKk?(story: Story, spellings: { id: string; name_kk: string }[]): Promise<void>;
  /**
   * #231: языки книги семьи (с учётом флага lang_kk) и языки, на которые глава уже переведена (строки story_texts).
   * Нет реализации — как до #231: перевод на корейский, пока нет text_ko.
   */
  translationPlan?(story: Story): Promise<{ langs: BookLang[]; have: BookLang[] }>;
  /**
   * #231: перевод главы на язык без колонок в stories (kk) — строка story_texts (origin ai). Л4e: `original` — строка-
   * оригинал истории на языке рассказа (is_original); `sourceHash` — хэш оригинала, с которого сделан перевод (#1322).
   */
  saveText?(story: Story, lang: BookLang, t: TextFields, opts?: SaveTextOpts): Promise<void>;
  /**
   * #231: пересборка — убрать переводы ИИ без колонок (kk): иначе перевод старого текста остался бы в книге.
   * Л4e: у истории на языке рассказа (`native`) — все переводы ИИ (ru и ko тоже: колонок у неё нет); строку-оригинал —
   * только с `original` (пересборка с edit). Правки семьи не трогаются никогда.
   */
  dropTranslations?(story: Story, opts?: DropTextsOpts): Promise<void>;
  /** Л4e: строки story_texts истории (оригинал на языке рассказа, переводы, правки). Нет реализации — как до Л4e. */
  storyTexts?(story: Story): Promise<StoryTextRow[]>;
  /**
   * #233: культурные пакеты семьи — по ним текст вопроса для edit и уточнение после поздней расшифровки.
   * null / нет реализации — банк V0.
   */
  culturePacks?(story: Story): Promise<string[] | null>;
}

export interface TextFields {
  title: string | null;
  text: string | null;
  quote: string | null;
}

/** Л4e: как сохранить строку story_texts. */
export interface SaveTextOpts {
  /** Строка — оригинал истории на языке рассказа (после редактора) */
  original?: boolean;
  /** Хэш оригинала, с которого сделан перевод (textHash) */
  sourceHash?: string | null;
  /** #1322: кто пишет — правка семьи (family) не перетирается переводом ИИ. Нет — ai, как всегда. */
  origin?: "ai" | "family";
}

/** Л4e: что убрать при пересборке. */
export interface DropTextsOpts {
  /** История на языке рассказа: переводы ИИ на все языки, включая ru / ko */
  native?: boolean;
  /** И строку-оригинал (пересборка с edit) */
  original?: boolean;
}

/** Колонок у этих языков нет — их переводы живут только в story_texts. */
export const COLUMN_LANGS: readonly string[] = ["ru", "ko"];

/** Более ранние основные истории рассказчика: не уточнения, не пропуски, создана раньше. */
export function isEarlier(s: Pick<Story, "id" | "storyteller_id" | "parent_story_id" | "status" | "created_at"> & Partial<Pick<Story, "question_id">>, story: Story): boolean {
  // Д8b: ответы блока «Рецепт семьи» — не прошлые рассказы (в контекст расшифровки главы не идут)
  return s.id !== story.id && s.storyteller_id === story.storyteller_id && !s.parent_story_id && !isRecipeAnswer(s.question_id) && !isKinAnswer(s.question_id) && s.status !== "skipped" && s.created_at < story.created_at;
}

/**
 * #458: уточнение, которое сессия интервью задала к истории `parent` и на которое ещё ждёт ответа, — вопрос к записи
 * `child`. Только когда это однозначно: сессия не завершена, её текущая история — `parent`, уточнение висит и задано
 * не позже, чем сделана запись (после записи интервью могло задать уже следующее уточнение — оно не к этому ответу).
 */
export function pendingQuestionFor(
  session: { ended_at?: string | null; state?: Record<string, unknown> | null } | null,
  parent: Pick<Story, "id">,
  child: Pick<Story, "created_at">,
): string | null {
  if (!session || session.ended_at) return null;
  const st = (session.state ?? {}) as { finished?: boolean; current_story_id?: string | null; pending_followup?: string | null; followup_at?: string | null };
  const text = typeof st.pending_followup === "string" ? st.pending_followup.trim() : "";
  if (st.finished || !text || st.current_story_id !== parent.id) return null;
  if (st.followup_at && child.created_at && new Date(st.followup_at).getTime() > new Date(child.created_at).getTime()) return null;
  return text;
}

/**
 * #296: сколько держать главу без движения в интервью. Уточнение задано (state.followup_at) или ответ ещё не дошёл до
 * интервью (от создания истории) больше этого — семья ушла со страницы записи: не держим (раньше — до 20 мин).
 * Ответ на уточнение придёт позже — свежая глава пересоберётся с ним (releaseAfterInterview).
 */
export const FOLLOWUP_IDLE_MS = 5 * 60_000;

/** Сессия ещё на вопросе этой истории: не завершена, текущий вопрос тот же, он не закрыт и разговор не брошен. */
export function holdsStory(
  session: { ended_at?: string | null; state?: Record<string, unknown> | null } | null,
  story: Pick<Story, "question_id"> & { id?: string; created_at?: string },
  now = Date.now(),
): boolean {
  if (!session || session.ended_at || !story.question_id) return false;
  const st = (session.state ?? {}) as {
    finished?: boolean;
    current_question_id?: string;
    current_story_id?: string | null;
    followup_at?: string | null;
    answered_question_ids?: string[];
    skipped_question_ids?: string[];
  };
  if (st.finished || st.current_question_id !== story.question_id) return false;
  if ((st.answered_question_ids ?? []).includes(story.question_id) || (st.skipped_question_ids ?? []).includes(story.question_id)) return false;
  // #296: последнее движение по этой истории — заданное уточнение, иначе сама запись
  const own = story.id !== undefined && st.current_story_id === story.id;
  const last = own && st.followup_at ? st.followup_at : story.created_at;
  if (!last) return true;
  const t = new Date(last).getTime();
  return !Number.isFinite(t) || now - t < FOLLOWUP_IDLE_MS;
}

const EXT_MIME: Record<string, string> = {
  webm: "audio/webm",
  weba: "audio/webm",
  m4a: "audio/mp4",
  mp4: "audio/mp4",
  aac: "audio/aac",
  mp3: "audio/mpeg",
  mpeg: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  oga: "audio/ogg",
  opus: "audio/ogg",
  flac: "audio/flac",
};

/** MIME без параметров (`audio/webm;codecs=opus` → `audio/webm`); если тип неизвестен — по расширению. */
export function audioMime(type: string | undefined | null, path: string): string {
  const base = (type ?? "").split(";")[0]!.trim().toLowerCase();
  if (base.startsWith("audio/") || base === "video/mp4" || base === "video/webm") return base.replace("video/", "audio/");
  const ext = path.split("?")[0]!.split(".").pop()?.toLowerCase() ?? "";
  return EXT_MIME[ext] ?? "audio/webm";
}

// ---------------- Memory ----------------

/**
 * #1914: беда с самим файлом записи (нет, пустой, слишком большой) — повтор не поможет, глава падает с причиной `plain`.
 * Любая другая ошибка loadAudio — временный сбой хранилища или сети: шаг повторим.
 */
export class AudioFileError extends Error {
  constructor(
    message: string,
    /** Причина простыми словами — её увидит семья */
    readonly plain: string,
  ) {
    super(message);
    this.name = "AudioFileError";
  }
}

export const audioMissing = (message = "аудио из хранилища: файл не найден") => new AudioFileError(message, "файл записи не найден — запишите рассказ ещё раз");
export const audioEmpty = () => new AudioFileError("аудиофайл пустой", "файл записи пустой — запишите рассказ ещё раз");
export const audioTooBig = () => new AudioFileError("аудиофайл больше 19 МБ — запишите рассказ частями", "файл больше 19 МБ — запишите рассказ частями");
/** Запись по ссылке не отдали: 408, 429 и 5xx — временно, остальное — файла по ссылке нет. */
export const audioHttpError = (status: number): Error =>
  status === 408 || status === 429 || status >= 500 ? new Error(`аудио по ссылке: HTTP ${status}`) : audioMissing(`аудио по ссылке: HTTP ${status}`);

export class MemoryPipelineRepo implements PipelineRepo {
  /** Аудио по пути — тесты кладут сюда байты */
  audio = new Map<string, { data: Buffer; mimeType?: string }>();
  names = new Map<string, string>();
  tokens = new Map<string, string>();
  /** Сессии интервью (локальный режим — общая карта с интервью-агентом; тесты кладут сами) */
  sessions: Map<string, { ended_at?: string | null; state?: Record<string, unknown> | null }> | null = null;

  constructor(readonly stories: Map<string, Story> = new Map()) {}

  /** #230: story_texts в памяти — пишется зеркалом колонок, как триггер stories_mirror_texts в базе */
  texts = new Map<string, StoryTextRow[]>();

  add(story: Story) {
    this.stories.set(story.id, structuredClone(story));
    this.texts.set(story.id, mirrorRows(story));
  }
  async getStory(id: string) {
    const s = this.stories.get(id);
    return s ? withStoryTexts(structuredClone(s), this.texts.get(id) ?? []) : null;
  }
  async updateStory(id: string, patch: PipelinePatch) {
    const s = this.stories.get(id);
    if (!s) throw new Error(`история ${id} не найдена`);
    Object.assign(s, structuredClone(patch), { updated_at: new Date().toISOString() });
    // зеркало, как триггер: язык, чьи колонки есть в патче, = колонки; все null (сброс шага) — строки языка нет
    const touched = new Set<string>();
    if ("text_ru" in patch || "title" in patch || "quote" in patch) touched.add("ru");
    if ("text_ko" in patch || "title_ko" in patch || "quote_ko" in patch) touched.add("ko");
    // #231: как триггер stories_stale_translations — новый русский текст делает переводы без колонок (kk) устаревшими
    // (Л4e: строку-оригинал на языке рассказа не трогаем — как триггер после 20261217180000)
    if ("text_ru" in patch) this.texts.set(id, (this.texts.get(id) ?? []).filter((r) => COLUMN_LANGS.includes(r.lang) || r.is_original));
    if (touched.size) {
      const fresh = mirrorRows(s).filter((r) => touched.has(r.lang));
      this.texts.set(id, [...(this.texts.get(id) ?? []).filter((r) => !touched.has(r.lang)), ...fresh]);
    }
  }
  async storytellerName(storytellerId: string) {
    return this.names.get(storytellerId) ?? "";
  }
  async loadAudio(audioUrl: string): Promise<AudioFile> {
    const a = this.audio.get(audioUrl);
    if (!a) throw audioMissing("аудио не найдено в хранилище");
    return { base64: a.data.toString("base64"), mimeType: audioMime(a.mimeType, audioUrl), bytes: a.data.length };
  }
  async checkFamilyToken(familyId: string, token: string) {
    const t = this.tokens.get(familyId);
    return t === undefined ? true : t === token; // без заведённой семьи — локальный режим
  }
  async nameHints(story: Story) {
    const entities = rankEntities(this.entities.filter((e) => e.family_id === story.family_id)).map((e) => e.name_ru);
    return nameHints({ storytellerName: this.names.get(story.storyteller_id), entities });
  }
  entities: FamilyEntity[] = [];
  /** #265: тесты кладут сюда сборку древа; нет — древо не трогаем */
  updateTree?: (story: Story) => Promise<void>;
  async familyEntities(story: Story) {
    return this.entities.filter((e) => e.family_id === story.family_id).map((e) => structuredClone(e));
  }
  async saveSpellings(story: Story, spellings: { id: string; name_ko: string }[]) {
    const now = new Date().toISOString();
    for (const sp of spellings) {
      const e = this.entities.find((x) => x.id === sp.id && x.family_id === story.family_id);
      if (e && !e.name_ko?.trim()) Object.assign(e, { name_ko: sp.name_ko, updated_at: now });
    }
  }
  async saveSpellingsKk(story: Story, spellings: { id: string; name_kk: string }[]) {
    const now = new Date().toISOString();
    for (const sp of spellings) {
      const e = this.entities.find((x) => x.id === sp.id && x.family_id === story.family_id);
      if (e && !e.name_kk?.trim()) Object.assign(e, { name_kk: sp.name_kk, updated_at: now });
    }
  }
  async saveEntities(story: Story, drafts: EntityDraft[]) {
    const { inserts, updates } = mergeEntities(this.entities.filter((e) => e.family_id === story.family_id), drafts, story.family_id, story.id);
    const now = new Date().toISOString();
    for (const u of updates) Object.assign(this.entities.find((e) => e.id === u.id)!, u.patch, { updated_at: now });
    for (const i of inserts) this.entities.push({ ...i, id: `ent-${this.entities.length + 1}`, updated_at: now });
  }
  async children(story: Story) {
    return [...this.stories.values()].filter((s) => s.parent_story_id === story.id).map((s) => structuredClone(s));
  }
  async earlier(story: Story) {
    return [...this.stories.values()].filter((s) => isEarlier(s, story)).map((s) => structuredClone(s));
  }
  async interviewHold(story: Story, now?: number) {
    return story.session_id && this.sessions ? holdsStory(this.sessions.get(story.session_id) ?? null, story, now) : false;
  }
  async pendingFollowup(parent: Story, child: Story) {
    const id = child.session_id ?? parent.session_id;
    return id && this.sessions ? pendingQuestionFor(this.sessions.get(id) ?? null, parent, child) : null;
  }
  /** #149: главы, которые правила семья (тесты кладут сами) */
  edited = new Set<string>();
  async familyEdited(story: Story) {
    return this.edited.has(story.id);
  }
  /** #231: языки книги по семьям (тесты кладут сами); нет — ru, ko. Флаг lang_kk в памяти включён (как локально). */
  bookLangs = new Map<string, BookLang[]>();
  langKkOn = true;
  /** Л8a (A-01): флаг book_any_lang в памяти — выключен (как в Production по умолчанию); тесты включают сами. */
  bookAnyOn = false;
  /** ТР3 (#1529): флаг lang_tr в памяти — выключен (как в Production); тесты включают сами. */
  langTrOn = false;
  /** #300: язык рассказа по рассказчикам (тесты кладут сами); нет — null. Флаг spoken_kk в памяти включён (как локально). */
  spoken = new Map<string, SpokenLang[]>();
  spokenKkOn = true;
  async spokenLangs(story: Story) {
    return this.spokenKkOn ? (this.spoken.get(story.storyteller_id) ?? null) : null;
  }
  /** #418: флаг spoken_mixed в памяти включён (как локально); пакеты — из `packs`, нет — общий + корё (как в базе). */
  mixedOn = true;
  async mixedPacks(story: Story) {
    return this.mixedOn ? (this.packs.get(story.family_id) ?? ["general", "koryo"]) : null;
  }
  /** #233: пакеты семей (тесты кладут сами); нет — null (банк V0). */
  packs = new Map<string, string[] | null>();
  async culturePacks(story: Story) {
    return this.packs.get(story.family_id) ?? null;
  }
  async translationPlan(story: Story) {
    const langs = effectiveBookLangs({ book_langs: this.bookLangs.get(story.family_id) ?? null }, { kk: this.langKkOn, any: this.bookAnyOn, tr: this.langTrOn });
    const have = (this.texts.get(story.id) ?? []).filter((r) => r.text != null).map((r) => r.lang);
    return { langs, have };
  }
  async saveText(story: Story, lang: BookLang, t: TextFields, opts: SaveTextOpts = {}) {
    const rows = (this.texts.get(story.id) ?? []).filter((r) => r.lang !== lang);
    const extra = opts.original || opts.sourceHash !== undefined ? { is_original: Boolean(opts.original), source_hash: opts.sourceHash ?? null } : {};
    this.texts.set(story.id, [...rows, { story_id: story.id, lang, ...t, origin: opts.origin ?? "ai", ...extra }]);
  }
  async dropTranslations(story: Story, opts: DropTextsOpts = {}) {
    const rows = this.texts.get(story.id) ?? [];
    const human = (r: StoryTextRow) => r.origin === "family" || r.origin === "proofread";
    const keep = (r: StoryTextRow) =>
      !opts.native ? human(r) || COLUMN_LANGS.includes(r.lang) : r.is_original ? !opts.original : human(r);
    this.texts.set(story.id, rows.filter(keep));
  }
  async storyTexts(story: Story) {
    return structuredClone(this.texts.get(story.id) ?? []);
  }
}
