// Хранилище интервью: sessions и stories — интерфейс, память и чистые помощники. Доступ к базе (supabase-js и Kysely, А3-4) —
// lib/db/interview/: SupabaseInterviewRepo / SqlInterviewRepo, выбор — interviewRepo() (docs/REPOSITORY.md §5).
// MemoryInterviewRepo — тесты, симулятор (I15) и локальный запуск без базы.
import { nameHints } from "./names";
import type { Session, SessionMode, Story } from "@/lib/types";
import type { StoryTextRow } from "@/lib/book/texts";
import type { SessionState } from "./policy";
import type { SpineState } from "./spine";
import type { ChapterGapsRow, GapSource, TellerStory } from "./gaps";
import type { LineLang, NamePair } from "./question-line";
import type { FamilySource } from "@/lib/source-rules";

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
   * Л6b (#1382): строки story_texts истории — у истории на языке рассказа (Л4e) оригинал живёт только там (text_ru пуст).
   * Поздний ответ на уточнение решает по оригиналу на её языке. Нет реализации / ошибка — пусто (как до Л6b).
   */
  storyTexts?(storyId: string): Promise<StoryTextRow[]>;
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
  /**
   * А3-4: labs и источник семьи (families.labs / families.source) — контекст флага (2C-5, lib/interview/index.ts). Нет реализации
   * (память) — контекст берётся из локального хранилища семей. Ошибка / нет семьи — null: решает окружение.
   */
  familySource?(familyId: string): Promise<{ labs?: string[]; source?: FamilySource } | null>;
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

export function asDeferred(s: Pick<Story, "id" | "question_id" | "deferred_followup" | "parent_story_id" | "status">): DeferredAsk | null {
  const d = s.deferred_followup;
  if (!d || d.status !== "ask" || !d.text?.trim() || s.parent_story_id || s.status === "skipped") return null;
  const questionId = d.question_id || s.question_id;
  return questionId ? { storyId: s.id, questionId, text: d.text.trim() } : null;
}

/** Ответ истории одной строкой: расшифровка + ответы на уточнения. */
/** #486: события из facts истории (с годом, если есть) — для «тема звучала» без ИИ. */
export function eventsOf(facts: Story["facts"] | null | undefined): string[] {
  return (facts ?? [])
    .filter((f) => f?.type === "event" && typeof f.value === "string" && f.value.trim())
    .map((f) => (f.year ? `${f.value.trim()} ${f.year}` : f.value.trim()))
    .slice(0, 20);
}

export function storyAnswer(s: Pick<Story, "transcript" | "followups">): string {
  return [s.transcript ?? "", ...(s.followups ?? []).map((f) => f.answer)].filter((p) => p.trim()).join(" ");
}

/** Сколько последних историй смотреть для «уже отвечено». */
export const EARLIER_STORIES = 30;
/** #492: сколько основных рассказов рассказчика читать для пробелов (полная книга — около 45). */
export const GAP_STORIES = 200;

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
  /** Л6b: строки story_texts по истории (тесты кладут сами: оригинал на языке рассказа, правки семьи) */
  texts = new Map<string, StoryTextRow[]>();
  async storyTexts(storyId: string) {
    return this.texts.get(storyId) ?? [];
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
