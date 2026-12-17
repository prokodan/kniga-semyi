// Л4d (#1310 #1311 #1312, флаг review_v2): контракт хранилища «Языков». Реализации — sql.ts (Kysely) и MemoryLangsStore
// (локально и в тестах). Наружу — только числа, id вопросов банка и HMAC носителя; ни текстов семей, ни имён, ни id семей.

export type RewardStatus = "sent" | "no_contact" | "cooldown" | "not_configured" | "error";

/** Строка учёта награды по ссылке носителя. accepted_at = null — «Принять сессию» ещё не нажата (есть только почта). */
export interface RewardRec {
  link_id: string;
  accepted_at: string | null;
  accepted_by: string | null;
  status: RewardStatus | null;
  holder: string | null;
  label: string | null;
  counted: boolean;
  /** Почта носителя до письма с кодом: HMAC и шифртекст; после письма — null */
  mail_h: string | null;
  mail_enc: string | null;
}

export interface HolderRec {
  holder: string;
  accepted: number;
  since_full: number;
}

/** Глава пилота: только счётчики (абзацев в тексте сборщика и абзацев с правкой семьи). */
export interface PilotChapter {
  /** Внутренний ключ для подсчёта семей; наружу не уходит */
  family: string;
  paragraphs: number;
  edited: number;
}

/** Сессия интервью для сигналов: язык фраз и id вопросов банка (без текстов). */
export interface SignalSession {
  family: string;
  lang: string;
  skipped: string[];
  answered: string[];
  /** Переспросов услышанного (сверка имени «правильно ли я расслышал?» — state.name_checked) */
  reasks: number;
}

export interface SignalEvent {
  family: string;
  kind: string;
  outcome: string;
}

export interface SignalRows {
  sessions: SignalSession[];
  /** Язык фраз семьи — по последней сессии (все сессии семьи, не только окно) */
  familyLang: Map<string, string>;
  events: SignalEvent[];
  /** Правки написания имён семьёй за окно — ключ семьи */
  spellings: string[];
}

/** Демо-глава для песочницы: только семьи is_demo. */
export interface DemoChapterKey {
  family_id: string;
  storyteller_id: string;
  block: string;
  spoken: string[];
}

export interface LangsStore {
  reward(linkId: string): Promise<RewardRec | null>;
  rewards(linkIds: readonly string[]): Promise<RewardRec[]>;
  /** upsert по link_id: только переданные поля */
  saveReward(linkId: string, patch: Partial<Omit<RewardRec, "link_id">>): Promise<void>;
  holder(h: string): Promise<HolderRec | null>;
  saveHolder(r: HolderRec): Promise<void>;
  /** Главы на языке lang у семей пилота (labs содержит label), без демо. */
  pilotChapters(lang: string, label: string): Promise<PilotChapter[]>;
  /** Сырьё сигналов прода за days дней (без демо-семей). */
  signalRows(days: number): Promise<SignalRows>;
  /** Демо-главы (is_demo) для песочницы — до limit штук. */
  demoChapters(limit: number): Promise<DemoChapterKey[]>;
  /** Семья — демо? null — нет такой */
  isDemoFamily(familyId: string): Promise<boolean | null>;
}

export class MemoryLangsStore implements LangsStore {
  rewardsBy = new Map<string, RewardRec>();
  holders = new Map<string, HolderRec>();
  pilot: { lang: string; label: string; rows: PilotChapter[] }[] = [];
  signals: SignalRows = { sessions: [], familyLang: new Map(), events: [], spellings: [] };
  demos: DemoChapterKey[] = [];
  demoFamilies = new Map<string, boolean>();

  async reward(linkId: string) {
    return this.rewardsBy.get(linkId) ?? null;
  }
  async rewards(linkIds: readonly string[]) {
    return linkIds.map((id) => this.rewardsBy.get(id)).filter((r): r is RewardRec => Boolean(r));
  }
  async saveReward(linkId: string, patch: Partial<Omit<RewardRec, "link_id">>) {
    const was = this.rewardsBy.get(linkId) ?? {
      link_id: linkId,
      accepted_at: null,
      accepted_by: null,
      status: null,
      holder: null,
      label: null,
      counted: false,
      mail_h: null,
      mail_enc: null,
    };
    this.rewardsBy.set(linkId, { ...was, ...patch, link_id: linkId });
  }
  async holder(h: string) {
    return this.holders.get(h) ?? null;
  }
  async saveHolder(r: HolderRec) {
    this.holders.set(r.holder, { ...r });
  }
  async pilotChapters(lang: string, label: string) {
    return this.pilot.filter((p) => p.lang === lang && p.label === label).flatMap((p) => p.rows);
  }
  async signalRows() {
    return this.signals;
  }
  async demoChapters(limit: number) {
    return this.demos.slice(0, limit);
  }
  async isDemoFamily(familyId: string) {
    return this.demoFamilies.get(familyId) ?? null;
  }
}

/** Абзацы текста главы: через пустую строку (как у сборщика). */
export function paragraphCount(text: string | null | undefined): number {
  if (!text) return 0;
  return text.split(/\n\s*\n/).filter((p) => p.trim()).length;
}

/** Абзацев с правкой семьи: колонка book_chapters.manual — массив { paragraph }, на абзац — одна. */
export function editedCount(manual: unknown, paragraphs: number): number {
  if (!Array.isArray(manual)) return 0;
  const at = new Set<number>();
  for (const x of manual) {
    const p = (x as { paragraph?: unknown })?.paragraph;
    if (typeof p === "number" && Number.isInteger(p) && p >= 0 && (paragraphs === 0 || p < paragraphs)) at.add(p);
  }
  return at.size;
}

const ids = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && /^[a-z0-9-]{1,40}$/.test(x)) : []);

/** Язык фраз и вопросы из sessions.state (SessionState: phrase_lang, skipped_question_ids, answered_question_ids). */
export function sessionSignal(family: string, state: unknown): SignalSession {
  const s = (state ?? {}) as Record<string, unknown>;
  const lang = typeof s.phrase_lang === "string" && /^[a-z]{2}$/.test(s.phrase_lang) ? s.phrase_lang : "ru";
  const reasks = Array.isArray(s.name_checked) ? s.name_checked.length : 0;
  return { family, lang, skipped: ids(s.skipped_question_ids), answered: ids(s.answered_question_ids), reasks };
}
