// Хранилище интервью: sessions и stories. SupabaseInterviewRepo — прод (service-ключ, только сервер),
// MemoryInterviewRepo — тесты, симулятор (I15) и локальный запуск без базы.
import type { SupabaseClient } from "@supabase/supabase-js";
import { nameHints } from "./names";
import { loadNameHints } from "./names-db";
import type { Family, Session, SessionMode, Story } from "@/lib/types";
import { familyPacks } from "./bank";
import { familyEditedIn } from "./edited";
import type { SessionState } from "./policy";
import type { SpineState } from "./spine";
import type { ChapterGapsRow, GapSource, TellerStory } from "./gaps";
import type { LineLang, NamePair } from "./question-line";
import { namesForTranslate } from "@/lib/pipeline/entities";
import { namesForTranslateKk } from "@/lib/pipeline/kk";
import { isAlias } from "@/lib/entities/alias";
import { tokenService } from "@/lib/db/token-service";

export type StoryDraft = Pick<Story, "family_id" | "storyteller_id" | "session_id" | "question_id" | "block" | "transcript">;
export type StoryPatch = Partial<Pick<Story, "question_id" | "block" | "followups" | "transcript" | "parent_story_id" | "status" | "deferred_followup" | "addition_pending" | "question_text" | "touched">>;

export interface InterviewRepo {
  createSession(s: { family_id: string; storyteller_id: string; mode: SessionMode; volunteer_id: string | null; state: SessionState }): Promise<Session>;
  getSession(id: string): Promise<Session | null>;
  saveState(id: string, state: SessionState, ended?: boolean): Promise<void>;
  getStory(id: string): Promise<Story | null>;
  /** #108: вопросы, на которые рассказчик уже ответил в любых сессиях (основные рассказы, кроме skipped) */
  answeredQuestionIds?(storytellerId: string): Promise<string[]>;
  createStory(d: StoryDraft): Promise<Story>;
  updateStory(id: string, patch: StoryPatch): Promise<void>;
  /** Рассказчик принадлежит семье */
  storytellerBelongs(familyId: string, storytellerId: string): Promise<boolean>;
  /** Токен из ссылки семьи подходит семье (А1б: по хэшу в family_tokens или служебный — lib/db/tokens.ts) */
  checkFamilyToken(familyId: string, token: string): Promise<boolean>;
  /** Имя рассказчика для фразы-связки (необязательно) */
  storytellerName?(storytellerId: string): Promise<string>;
  /** Имена и места семьи + словарь (пункт 5) — для переспроса неуверенно распознанного имени */
  nameHints?(storytellerId: string): Promise<string[]>;
  /** #99: прошлые ответы рассказчика (основной ответ + уточнения, по времени) — не спрашивать уже рассказанное */
  earlierAnswers?(storytellerId: string): Promise<string[]>;
  /**
   * #677 B4 (флаг multi_topic): прошлые рассказы с их разметкой (stories.touched) — для дайджеста вместо обрезки до 300
   * знаков. Нет реализации / нет колонки / ошибка — earlierAnswers, как раньше.
   */
  earlierStories?(storytellerId: string): Promise<{ answer: string; touched: Story["touched"] }[]>;
  /** #486: события из facts прошлых глав рассказчика («война», «депортация 1937») — «тема звучала» по смыслу без ИИ */
  earlierEvents?(storytellerId: string): Promise<string[]>;
  /**
   * #140: уточнения, отложенные конвейером (stories.deferred_followup.status = "ask") по основным рассказам
   * рассказчика, от старых к новым. Нет колонки / ошибка — пусто (интервью идёт как до #140).
   */
  deferredFollowups?(storytellerId: string): Promise<DeferredAsk[]>;
  /**
   * #233: культурные пакеты семьи для банка вопросов. null / нет реализации — пакеты по умолчанию.
   * Читается один раз при старте сессии и запоминается в sessions.state.packs.
   */
  culturePacks?(familyId: string): Promise<string[] | null>;
  /**
   * #149: семья правила главу в черновике (story_texts.origin = family у ru). Такую главу ответ на уточнение не
   * пересобирает — только дописывается в followups. Нет реализации / ошибка — «не правили».
   */
  familyEdited?(storyId: string): Promise<boolean>;
  /**
   * #413: открытая сессия семьи (mode family), которую стоит продолжить с другого устройства или после перезагрузки:
   * сессия последней записи рассказчика, если она не завершена; иначе — самая новая незавершённая, начатая после этой
   * записи (только открыли и ещё ничего не записали). Нет реализации / null — новая сессия, как до #413.
   */
  resumableSession?(storytellerId: string): Promise<Session | null>;
  /** #446 (флаг book_assembler): карточка рассказчика для костяка — пол (#415 / #459) и год рождения (/start). */
  storytellerCard?(storytellerId: string): Promise<StorytellerCard | null>;
  /**
   * #446: имена людей, которые семья подтвердила или поправила в словаре (#414 «Имя верное», source = family), без
   * скрытых записей-псевдонимов прежнего написания (#412 / #440). Такое имя не переспрашиваем — вплетаем в вопрос.
   */
  confirmedNames?(storytellerId: string): Promise<string[]>;
  /** #446: костяк последней сессии рассказчика (слоты, дети, темы) — новая сессия не спрашивает уже известное. */
  lastSpine?(storytellerId: string): Promise<SpineState | null>;
  /**
   * #894 (флаг record_loop): что рассказчик прошёл во ВСЕХ прошлых сессиях — пропущенное кнопкой и отказом
   * (skipped_question_ids), рассказанное разметкой монологов и «уже отвечено» (covered_question_ids), закрытые главы
   * (covered_blocks). Как lib/book/complete-db.ts собирает skipped. Нет реализации — новая сессия, как до #894.
   */
  pastProgress?(storytellerId: string): Promise<PastProgress>;
  /**
   * #446 (решение Данила 01.12): книга оплачена — есть демо-заказ книги (demo_orders: digital / print, paid_demo).
   * Нет реализации — бесплатная глава не ограничивает интервью (тесты, симулятор, локальный режим, киоск).
   */
  bookPaid?(familyId: string): Promise<boolean>;
  /**
   * #492 (подфлаг gap_questions): собранные главы рассказчика с их пробелами (book_chapters.gaps — пишет сборщик) и его
   * основные рассказы — по ним интервью решает, о чём можно спросить (lib/interview/gaps.ts). Нет реализации / ошибка —
   * вопросов по пробелам нет.
   */
  gapSource?(storytellerId: string): Promise<GapSource>;
  /**
   * #553: как семья пишет имена и места на языке строки вопроса (словарь семьи) — чтобы имя в строке под вопросом было
   * написано так же, как в книге. Нет реализации / ошибка — перевод без словаря.
   */
  lineNames?(familyId: string, langs: readonly LineLang[]): Promise<Partial<Record<LineLang, NamePair[]>>>;
}

export interface StorytellerCard {
  gender: "f" | "m" | null;
  birthYear: number | null;
  /** Место рождения из анкеты /start (QA-аудит 04.12, п. 1.3: известное не спрашиваем). Нет — не указано. */
  birthPlace?: string | null;
}

/** #413: сессию можно продолжить — семейная, не завершена, есть текущий вопрос. */
export function isResumable(s: Pick<Session, "mode" | "ended_at" | "state"> | null | undefined): s is Session {
  if (!s || s.mode !== "family" || s.ended_at) return false;
  const st = (s.state ?? {}) as SessionState;
  return !st.finished && Boolean(st.current_question_id);
}

export interface DeferredAsk {
  storyId: string;
  questionId: string;
  text: string;
}

function asDeferred(s: Pick<Story, "id" | "question_id" | "deferred_followup" | "parent_story_id" | "status">): DeferredAsk | null {
  const d = s.deferred_followup;
  if (!d || d.status !== "ask" || !d.text?.trim() || s.parent_story_id || s.status === "skipped") return null;
  const questionId = d.question_id || s.question_id;
  return questionId ? { storyId: s.id, questionId, text: d.text.trim() } : null;
}

/** Ответ истории одной строкой: расшифровка + ответы на уточнения. */
/** #486: события из facts истории (с годом, если есть) — для «тема звучала» без ИИ. */
function eventsOf(facts: Story["facts"] | null | undefined): string[] {
  return (facts ?? [])
    .filter((f) => f?.type === "event" && typeof f.value === "string" && f.value.trim())
    .map((f) => (f.year ? `${f.value.trim()} ${f.year}` : f.value.trim()))
    .slice(0, 20);
}

function storyAnswer(s: Pick<Story, "transcript" | "followups">): string {
  return [s.transcript ?? "", ...(s.followups ?? []).map((f) => f.answer)].filter((p) => p.trim()).join(" ");
}

/** Сколько последних историй смотреть для «уже отвечено». */
const EARLIER_STORIES = 30;
/** #492: сколько основных рассказов рассказчика читать для пробелов (полная книга — около 45). */
const GAP_STORIES = 200;

// ---------------- Memory ----------------

/** #894: пройденное рассказчиком во всех прошлых сессиях (repo.pastProgress). */
export interface PastProgress {
  skipped: string[];
  covered: string[];
  blocks: string[];
}

/** #894: собрать пройденное из state сессий (порядок не важен, без повторов). */
export function mergePastProgress(states: readonly (Pick<SessionState, "skipped_question_ids" | "covered_question_ids" | "covered_blocks"> | null | undefined)[]): PastProgress {
  const skipped = new Set<string>();
  const covered = new Set<string>();
  const blocks = new Set<string>();
  for (const st of states) {
    for (const id of st?.skipped_question_ids ?? []) skipped.add(id);
    for (const id of st?.covered_question_ids ?? []) covered.add(id);
    for (const b of st?.covered_blocks ?? []) blocks.add(b);
  }
  return { skipped: [...skipped], covered: [...covered], blocks: [...blocks] };
}

export class MemoryInterviewRepo implements InterviewRepo {
  sessions = new Map<string, Session>();
  stories = new Map<string, Story>();
  /** familyId → { token, storytellers } — тесты и локальный режим заводят семьи сами */
  families = new Map<string, { token: string; storytellers: Set<string> }>();
  /** #149: главы, которые правила семья (тесты и локальная правка черновика кладут сами) */
  edited = new Set<string>();
  private seq = 0;

  private id(prefix: string) {
    this.seq += 1;
    return `${prefix}-${String(this.seq).padStart(6, "0")}`;
  }

  addFamily(familyId: string, token: string, storytellerIds: string[]) {
    this.families.set(familyId, { token, storytellers: new Set(storytellerIds) });
  }

  /** #233: пакеты семей (тесты кладут сами; локальный режим — из MemoryFamilyStore через resolver). Нет — null. */
  packs = new Map<string, string[] | null>();
  packsResolver?: (familyId: string) => string[] | null;
  async familyEdited(storyId: string) {
    return this.edited.has(storyId);
  }
  async culturePacks(familyId: string) {
    return this.packs.get(familyId) ?? this.packsResolver?.(familyId) ?? null;
  }

  /**
   * #413: продолжать открытую сессию при старте. По умолчанию выключено — тесты и симулятор (eval) заводят по нескольку
   * сессий одного рассказчика и ждут новую; локальный режим (lib/interview/index.ts) включает.
   */
  resume = false;
  async resumableSession(storytellerId: string) {
    if (!this.resume) return null;
    const mine = [...this.stories.values()].filter((s) => s.storyteller_id === storytellerId && s.session_id);
    const last = mine.sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id)).at(-1);
    const own = last?.session_id ? this.sessions.get(last.session_id) : undefined;
    if (isResumable(own)) return structuredClone(own);
    const open = [...this.sessions.values()]
      .filter((s) => s.storyteller_id === storytellerId && isResumable(s) && (!last || s.started_at > last.created_at))
      .sort((a, b) => a.started_at.localeCompare(b.started_at) || a.id.localeCompare(b.id))
      .at(-1);
    return open ? structuredClone(open) : null;
  }

  async createSession(s: Parameters<InterviewRepo["createSession"]>[0]) {
    const session: Session = { id: this.id("session"), ...s, started_at: new Date().toISOString(), ended_at: null };
    this.sessions.set(session.id, structuredClone(session));
    return structuredClone(session);
  }
  async getSession(id: string) {
    const s = this.sessions.get(id);
    return s ? structuredClone(s) : null;
  }
  async saveState(id: string, state: SessionState, ended = false) {
    const s = this.sessions.get(id);
    if (!s) throw new Error(`сессия ${id} не найдена`);
    s.state = structuredClone(state);
    if (ended) s.ended_at = new Date().toISOString();
  }
  async getStory(id: string) {
    const s = this.stories.get(id);
    return s ? structuredClone(s) : null;
  }
  async createStory(d: StoryDraft) {
    const now = new Date().toISOString();
    const story: Story = {
      id: this.id("story"),
      parent_story_id: null,
      ...d,
      audio_url: null,
      duration_sec: null,
      text_ru: null,
      text_ko: null,
      title: null,
      title_ko: null,
      quote: null,
      quote_ko: null,
      facts: [],
      followups: [],
      status: "uploaded",
      error: null,
      sort_order: null,
      created_at: now,
      updated_at: now,
    };
    this.stories.set(story.id, story);
    return structuredClone(story);
  }
  async updateStory(id: string, patch: StoryPatch) {
    const s = this.stories.get(id);
    if (!s) throw new Error(`история ${id} не найдена`);
    Object.assign(s, structuredClone(patch), { updated_at: new Date().toISOString() });
  }
  async storytellerBelongs(familyId: string, storytellerId: string) {
    const f = this.families.get(familyId);
    return f ? f.storytellers.has(storytellerId) : true; // без заведённой семьи — локальный режим
  }
  async checkFamilyToken(familyId: string, token: string) {
    const f = this.families.get(familyId);
    return f ? f.token === token : true;
  }
  names = new Map<string, string>();
  async storytellerName(storytellerId: string) {
    return this.names.get(storytellerId) ?? "";
  }
  /** #446: карточки рассказчиков, подтверждённые имена и оплата — тесты и симулятор кладут сами. */
  cards = new Map<string, StorytellerCard>();
  confirmed = new Map<string, string[]>();
  /** Семьи с оплаченной книгой. `paywall = true` включает ограничение бесплатной главы (по умолчанию выключено). */
  paid = new Set<string>();
  paywall = false;
  async storytellerCard(storytellerId: string) {
    return this.cards.get(storytellerId) ?? null;
  }
  async confirmedNames(storytellerId: string) {
    return this.confirmed.get(storytellerId) ?? [];
  }
  async lastSpine(storytellerId: string) {
    const last = [...this.sessions.values()]
      .filter((x) => x.storyteller_id === storytellerId && (x.state as SessionState | undefined)?.spine)
      .sort((a, b) => a.started_at.localeCompare(b.started_at) || a.id.localeCompare(b.id))
      .at(-1);
    return last ? structuredClone((last.state as SessionState).spine!) : null;
  }
  async pastProgress(storytellerId: string) {
    return mergePastProgress([...this.sessions.values()].filter((x) => x.storyteller_id === storytellerId).map((x) => x.state as SessionState | null));
  }
  async bookPaid(familyId: string) {
    return !this.paywall || this.paid.has(familyId);
  }
  async nameHints(storytellerId: string) {
    return nameHints({ storytellerName: this.names.get(storytellerId) });
  }
  /**
   * #492: собранные главы рассказчиков с пробелами — тесты кладут сами (`chapters`), симулятор считает на лету
   * (`chaptersResolver`: что «собрал бы» сборщик из рассказов на эту минуту). Нет ни того, ни другого — глав нет.
   */
  chapters = new Map<string, ChapterGapsRow[]>();
  chaptersResolver?: (storytellerId: string) => ChapterGapsRow[];
  async gapSource(storytellerId: string): Promise<GapSource> {
    const stories: TellerStory[] = [...this.stories.values()]
      .filter((s) => s.storyteller_id === storytellerId && !s.parent_story_id)
      .map((s) => ({ id: s.id, questionId: s.question_id, status: s.status, answer: storyAnswer(s) }));
    return { chapters: this.chapters.get(storytellerId) ?? this.chaptersResolver?.(storytellerId) ?? [], stories };
  }
  async answeredQuestionIds(storytellerId: string) {
    return [...this.stories.values()]
      .filter((s) => s.storyteller_id === storytellerId && s.status !== "skipped" && !s.parent_story_id && s.question_id)
      .map((s) => s.question_id!);
  }
  async deferredFollowups(storytellerId: string) {
    return [...this.stories.values()]
      .filter((s) => s.storyteller_id === storytellerId)
      .map(asDeferred)
      .filter((d): d is DeferredAsk => d !== null);
  }
  async earlierAnswers(storytellerId: string) {
    return [...this.stories.values()]
      .filter((s) => s.storyteller_id === storytellerId && s.status !== "skipped" && !s.parent_story_id)
      .slice(-EARLIER_STORIES)
      .map(storyAnswer)
      .filter(Boolean);
  }
  async earlierStories(storytellerId: string) {
    return [...this.stories.values()]
      .filter((s) => s.storyteller_id === storytellerId && s.status !== "skipped" && !s.parent_story_id)
      .slice(-EARLIER_STORIES)
      .map((s) => ({ answer: storyAnswer(s), touched: s.touched ?? null }))
      .filter((s) => s.answer);
  }
  async earlierEvents(storytellerId: string) {
    return [...this.stories.values()]
      .filter((s) => s.storyteller_id === storytellerId && s.status !== "skipped" && !s.parent_story_id)
      .flatMap((s) => eventsOf(s.facts));
  }
}

// ---------------- Supabase ----------------

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`${what}: ${error?.message ?? "нет данных"}`);
}

export class SupabaseInterviewRepo implements InterviewRepo {
  constructor(private db: SupabaseClient) {}

  async familyEdited(storyId: string) {
    return familyEditedIn(this.db, storyId);
  }

  async culturePacks(familyId: string) {
    // "*": culture_packs / labs — колонки миграций #230 / #223; ошибка / нет семьи — банк V0
    const { data, error } = await this.db.from("families").select("*").eq("id", familyId).maybeSingle();
    if (error || !data) return null;
    const family = data as Pick<Family, "id" | "culture_packs">;
    return familyPacks(family, true);
  }

  async resumableSession(storytellerId: string) {
    const { data: last, error } = await this.db
      .from("stories")
      .select("session_id, created_at")
      .eq("storyteller_id", storytellerId)
      .not("session_id", "is", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) fail("последняя запись рассказчика", error);
    const row = last as { session_id: string; created_at: string } | null;
    if (row?.session_id) {
      const own = await this.getSession(row.session_id);
      if (isResumable(own)) return own;
    }
    let q = this.db
      .from("sessions")
      .select("*")
      .eq("storyteller_id", storytellerId)
      .eq("mode", "family")
      .is("ended_at", null)
      .order("started_at", { ascending: false })
      .limit(5);
    if (row?.created_at) q = q.gt("started_at", row.created_at);
    const { data, error: e2 } = await q;
    if (e2) fail("открытые сессии", e2);
    return ((data ?? []) as Session[]).find((s) => isResumable(s)) ?? null;
  }

  async createSession(s: Parameters<InterviewRepo["createSession"]>[0]) {
    const { data, error } = await this.db.from("sessions").insert(s).select("*").single();
    if (error || !data) fail("создание сессии", error);
    return data as Session;
  }
  async getSession(id: string) {
    const { data, error } = await this.db.from("sessions").select("*").eq("id", id).maybeSingle();
    if (error) fail("чтение сессии", error);
    return (data as Session | null) ?? null;
  }
  async saveState(id: string, state: SessionState, ended = false) {
    const patch: Record<string, unknown> = { state };
    if (ended) patch.ended_at = new Date().toISOString();
    const { error } = await this.db.from("sessions").update(patch).eq("id", id);
    if (error) fail("сохранение состояния", error);
  }
  async getStory(id: string) {
    const { data, error } = await this.db.from("stories").select("*").eq("id", id).maybeSingle();
    if (error) fail("чтение истории", error);
    return (data as Story | null) ?? null;
  }
  async createStory(d: StoryDraft) {
    const { data, error } = await this.db.from("stories").insert(d).select("*").single();
    if (error || !data) fail("создание истории", error);
    return data as Story;
  }
  async updateStory(id: string, patch: StoryPatch) {
    const { error } = await this.db
      .from("stories")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) fail("обновление истории", error);
  }
  async storytellerBelongs(familyId: string, storytellerId: string) {
    const { data, error } = await this.db
      .from("storytellers")
      .select("id")
      .eq("id", storytellerId)
      .eq("family_id", familyId)
      .maybeSingle();
    if (error) fail("проверка рассказчика", error);
    return Boolean(data);
  }
  async checkFamilyToken(familyId: string, token: string) {
    return tokenService(this.db).matches(familyId, token); // А1б: по хэшу ссылки или служебный токен (kick)
  }
  async storytellerName(storytellerId: string) {
    const { data } = await this.db.from("storytellers").select("name").eq("id", storytellerId).maybeSingle();
    return (data as { name?: string } | null)?.name ?? "";
  }
  async storytellerCard(storytellerId: string): Promise<StorytellerCard | null> {
    // "*": gender — колонка миграции 20261201120000 (#415); до неё поля просто нет
    const { data, error } = await this.db.from("storytellers").select("*").eq("id", storytellerId).maybeSingle();
    if (error || !data) return null;
    const st = data as { gender?: string | null; birth_year?: number | null; birth_place?: string | null };
    const gender = st.gender === "f" || st.gender === "m" ? st.gender : null;
    const birthPlace = st.birth_place?.trim() || null;
    return { gender, birthYear: typeof st.birth_year === "number" ? st.birth_year : null, ...(birthPlace ? { birthPlace } : {}) };
  }
  async confirmedNames(storytellerId: string) {
    const { data: st } = await this.db.from("storytellers").select("family_id").eq("id", storytellerId).maybeSingle();
    const familyId = (st as { family_id?: string } | null)?.family_id;
    if (!familyId) return [];
    // "*": same_as — колонка древа (#235); псевдонимы прежнего написания (#412) подтверждёнными не считаем (#440)
    const { data, error } = await this.db.from("family_entities").select("*").eq("family_id", familyId).eq("kind", "person").eq("source", "family").limit(200);
    if (error) return [];
    return ((data ?? []) as { name_ru: string; source: "auto" | "family"; story_ids: string[]; same_as?: string | null }[])
      .filter((e) => !isAlias(e) && e.name_ru?.trim())
      .map((e) => e.name_ru.trim());
  }
  async lastSpine(storytellerId: string) {
    const { data, error } = await this.db
      .from("sessions")
      .select("state, started_at")
      .eq("storyteller_id", storytellerId)
      .order("started_at", { ascending: false })
      .limit(5);
    if (error) return null;
    const hit = ((data ?? []) as { state: SessionState | null }[]).find((r) => r.state?.spine);
    return hit?.state?.spine ?? null;
  }
  async pastProgress(storytellerId: string) {
    // как lib/book/complete-db.ts: последние 50 сессий рассказчика
    const { data, error } = await this.db
      .from("sessions")
      .select("state, started_at")
      .eq("storyteller_id", storytellerId)
      .order("started_at", { ascending: false })
      .limit(50);
    if (error) fail("прошлые сессии", error);
    return mergePastProgress(((data ?? []) as { state: SessionState | null }[]).map((r) => r.state));
  }
  async bookPaid(familyId: string) {
    // S1а (флаг payments_v2): право «книга» — из entitlements; строк права нет — старый путь demo_orders (совместимость)
    // ленивый импорт: lib/payments/server — server-only, а repo читают и чистые тесты интервью
    const { hasRight, paymentsV2 } = await import("@/lib/payments/server");
    if (paymentsV2()) return hasRight(familyId, "book", () => this.bookPaidLegacy(familyId));
    return this.bookPaidLegacy(familyId);
  }
  private async bookPaidLegacy(familyId: string) {
    const { data, error } = await this.db
      .from("demo_orders")
      .select("id")
      .eq("family_id", familyId)
      .in("product", ["digital", "print"])
      .eq("status", "paid_demo")
      .limit(1);
    if (error) fail("оплата книги", error);
    return (data ?? []).length > 0;
  }
  async lineNames(familyId: string, langs: readonly LineLang[]) {
    // "*": name_kk — колонка миграции #230; до неё поля просто нет
    const { data, error } = await this.db.from("family_entities").select("*").eq("family_id", familyId).limit(300);
    if (error) fail("словарь семьи", error);
    const list = (data ?? []) as Parameters<typeof namesForTranslateKk>[0] & Parameters<typeof namesForTranslate>[0];
    const out: Partial<Record<LineLang, NamePair[]>> = {};
    if (langs.includes("ko")) out.ko = namesForTranslate(list);
    if (langs.includes("kk")) out.kk = namesForTranslateKk(list);
    return out;
  }
  async gapSource(storytellerId: string): Promise<GapSource> {
    // Глава раздела — строка на языке оригинала; у строк-переводов gaps пустой (значение по умолчанию), они не мешают.
    const [ch, st] = await Promise.all([
      this.db.from("book_chapters").select("block, gaps").eq("storyteller_id", storytellerId).neq("status", "failed").limit(40),
      this.db
        .from("stories")
        .select("id, question_id, status, transcript, followups")
        .eq("storyteller_id", storytellerId)
        .is("parent_story_id", null)
        .order("created_at", { ascending: true })
        .limit(GAP_STORIES),
    ]);
    if (ch.error) fail("пробелы глав", ch.error);
    if (st.error) fail("рассказы для пробелов", st.error);
    const chapters = ((ch.data ?? []) as { block: ChapterGapsRow["block"]; gaps: ChapterGapsRow["gaps"] | null }[]).map((r) => ({ block: r.block, gaps: Array.isArray(r.gaps) ? r.gaps : [] }));
    const stories = ((st.data ?? []) as Pick<Story, "id" | "question_id" | "status" | "transcript" | "followups">[]).map((s) => ({
      id: s.id,
      questionId: s.question_id,
      status: s.status,
      answer: storyAnswer(s),
    }));
    return { chapters, stories };
  }
  async nameHints(storytellerId: string) {
    try {
      return await loadNameHints(this.db, storytellerId, () => true);
    } catch {
      return nameHints({});
    }
  }
  async answeredQuestionIds(storytellerId: string) {
    const { data, error } = await this.db
      .from("stories")
      .select("question_id")
      .eq("storyteller_id", storytellerId)
      .is("parent_story_id", null)
      .neq("status", "skipped")
      .not("question_id", "is", null);
    if (error) fail("отвеченные вопросы", error);
    return ((data ?? []) as { question_id: string }[]).map((r) => r.question_id);
  }
  async deferredFollowups(storytellerId: string) {
    const { data, error } = await this.db
      .from("stories")
      .select("id, question_id, deferred_followup, parent_story_id, status, created_at")
      .eq("storyteller_id", storytellerId)
      .not("deferred_followup", "is", null)
      .order("created_at", { ascending: true })
      .limit(20);
    if (error) fail("отложенные уточнения", error);
    return ((data ?? []) as Story[]).map(asDeferred).filter((d): d is DeferredAsk => d !== null);
  }
  async earlierAnswers(storytellerId: string) {
    const { data, error } = await this.db
      .from("stories")
      .select("transcript, followups, created_at")
      .eq("storyteller_id", storytellerId)
      .is("parent_story_id", null)
      .neq("status", "skipped")
      .order("created_at", { ascending: false })
      .limit(EARLIER_STORIES);
    if (error) fail("прошлые ответы", error);
    return ((data ?? []) as Pick<Story, "transcript" | "followups">[]).reverse().map(storyAnswer).filter(Boolean);
  }
  async earlierStories(storytellerId: string) {
    // #677: колонка touched — миграция 20261203110000; до неё запрос падает → движок берёт earlierAnswers
    const { data, error } = await this.db
      .from("stories")
      .select("transcript, followups, touched, created_at")
      .eq("storyteller_id", storytellerId)
      .is("parent_story_id", null)
      .neq("status", "skipped")
      .order("created_at", { ascending: false })
      .limit(EARLIER_STORIES);
    if (error) fail("прошлые рассказы с разметкой", error);
    return ((data ?? []) as Pick<Story, "transcript" | "followups" | "touched">[])
      .reverse()
      .map((s) => ({ answer: storyAnswer(s), touched: s.touched ?? null }))
      .filter((s) => s.answer);
  }
  async earlierEvents(storytellerId: string) {
    const { data, error } = await this.db
      .from("stories")
      .select("facts")
      .eq("storyteller_id", storytellerId)
      .is("parent_story_id", null)
      .neq("status", "skipped")
      .not("facts", "is", null)
      .order("created_at", { ascending: false })
      .limit(60);
    if (error) fail("события прошлых глав", error);
    return ((data ?? []) as Pick<Story, "facts">[]).flatMap((r) => eventsOf(r.facts));
  }
}

