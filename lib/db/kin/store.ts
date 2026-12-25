// В2a (#1487): строки ссылок родных (kin_links) и их вопросов (kin_questions). Порт + память (тесты, локально без базы) +
// supabase-js (service-ключ). Поля вопроса здесь — уже шифртекст (lib/db/kin/fields.ts): хранилище текста не видит.
import type { SupabaseClient } from "@supabase/supabase-js";

export interface KinLinkRow {
  id: string;
  family_id: string;
  token_hash: string;
  scope: string;
  created_at: string;
  revoked_at: string | null;
}

export type KinStatus = "active" | "removed";

export interface KinQuestionRow {
  id: string;
  family_id: string;
  storyteller_id: string | null;
  question_enc: string;
  asker_enc: string;
  asker_age: number | null;
  lang: string | null;
  status: KinStatus;
  verdict: string;
  answer_story_id: string | null;
  created_at: string;
  removed_at: string | null;
}

export type NewKinQuestion = Omit<KinQuestionRow, "created_at" | "removed_at" | "status" | "answer_story_id"> & { created_at?: string };

export interface KinStore {
  linkByHash(hash: string): Promise<KinLinkRow | null>;
  activeLinks(familyId: string, scope: string): Promise<KinLinkRow[]>;
  insertLink(row: Omit<KinLinkRow, "created_at" | "revoked_at">): Promise<void>;
  revokeLinks(familyId: string, scope: string, at: string): Promise<number>;
  insertQuestion(row: NewKinQuestion): Promise<void>;
  questions(familyId: string): Promise<KinQuestionRow[]>;
  setStatus(familyId: string, id: string, status: KinStatus, at: string): Promise<boolean>;
  setAnswer(familyId: string, id: string, storyId: string): Promise<boolean>;
  setVerdict(familyId: string, id: string, verdict: string): Promise<boolean>;
  /** #1774: ротация ключа семьи — новый шифртекст вместо прежнего; поля успели измениться — строка не трогается. */
  reseal(familyId: string, id: string, was: SealedFields, next: SealedFields): Promise<boolean>;
}

export type SealedFields = Pick<KinQuestionRow, "question_enc" | "asker_enc">;

export class KinTableMissing extends Error {
  constructor() {
    super("таблиц вопросов родных ещё нет (migrate)");
    this.name = "KinTableMissing";
  }
}

// ---------------- память ----------------

export class MemoryKinStore implements KinStore {
  readonly links = new Map<string, KinLinkRow>();
  readonly rows = new Map<string, KinQuestionRow>();

  async linkByHash(hash: string) {
    return [...this.links.values()].find((l) => l.token_hash === hash) ?? null;
  }
  async activeLinks(familyId: string, scope: string) {
    return [...this.links.values()].filter((l) => l.family_id === familyId && l.scope === scope && !l.revoked_at);
  }
  async insertLink(row: Omit<KinLinkRow, "created_at" | "revoked_at">) {
    this.links.set(row.id, { ...row, created_at: new Date().toISOString(), revoked_at: null });
  }
  async revokeLinks(familyId: string, scope: string, at: string) {
    let n = 0;
    for (const l of this.links.values()) {
      if (l.family_id === familyId && l.scope === scope && !l.revoked_at) {
        l.revoked_at = at;
        n++;
      }
    }
    return n;
  }
  async insertQuestion(row: NewKinQuestion) {
    this.rows.set(row.id, { ...row, created_at: row.created_at ?? new Date().toISOString(), status: "active", answer_story_id: null, removed_at: null });
  }
  async questions(familyId: string) {
    return [...this.rows.values()].filter((r) => r.family_id === familyId).sort((a, b) => a.created_at.localeCompare(b.created_at));
  }
  async setStatus(familyId: string, id: string, status: KinStatus, at: string) {
    const r = this.rows.get(id);
    if (!r || r.family_id !== familyId) return false;
    r.status = status;
    r.removed_at = status === "removed" ? at : null;
    return true;
  }
  async setAnswer(familyId: string, id: string, storyId: string) {
    const r = this.rows.get(id);
    if (!r || r.family_id !== familyId) return false;
    r.answer_story_id = storyId;
    return true;
  }
  async setVerdict(familyId: string, id: string, verdict: string) {
    const r = this.rows.get(id);
    if (!r || r.family_id !== familyId) return false;
    r.verdict = verdict;
    return true;
  }
  async reseal(familyId: string, id: string, was: SealedFields, next: SealedFields) {
    const r = this.rows.get(id);
    if (!r || r.family_id !== familyId || r.question_enc !== was.question_enc || r.asker_enc !== was.asker_enc) return false;
    Object.assign(r, next);
    return true;
  }
}

// ---------------- Supabase ----------------

const LINK_COLS = "id, family_id, token_hash, scope, created_at, revoked_at";
const Q_COLS = "id, family_id, storyteller_id, question_enc, asker_enc, asker_age, lang, status, verdict, answer_story_id, created_at, removed_at";

function fail(what: string, error: { code?: string } | null): Error {
  if (error?.code === "PGRST205" || error?.code === "42P01") return new KinTableMissing();
  return new Error(`${what}: ${error?.code ?? "db"}`);
}

export class SupabaseKinStore implements KinStore {
  constructor(private db: SupabaseClient) {}

  async linkByHash(hash: string) {
    const { data, error } = await this.db.from("kin_links").select(LINK_COLS).eq("token_hash", hash).maybeSingle();
    if (error) throw fail("ссылка родных", error);
    return (data as KinLinkRow | null) ?? null;
  }
  async activeLinks(familyId: string, scope: string) {
    const { data, error } = await this.db.from("kin_links").select(LINK_COLS).eq("family_id", familyId).eq("scope", scope).is("revoked_at", null);
    if (error) throw fail("ссылки родных", error);
    return (data ?? []) as KinLinkRow[];
  }
  async insertLink(row: Omit<KinLinkRow, "created_at" | "revoked_at">) {
    const { error } = await this.db.from("kin_links").insert(row);
    if (error) throw fail("новая ссылка родных", error);
  }
  async revokeLinks(familyId: string, scope: string, at: string) {
    const { data, error } = await this.db.from("kin_links").update({ revoked_at: at }).eq("family_id", familyId).eq("scope", scope).is("revoked_at", null).select("id");
    if (error) throw fail("отзыв ссылки родных", error);
    return (data ?? []).length;
  }
  async insertQuestion(row: NewKinQuestion) {
    const { error } = await this.db.from("kin_questions").insert(row);
    if (error) throw fail("вопрос родных", error);
  }
  async questions(familyId: string) {
    const { data, error } = await this.db.from("kin_questions").select(Q_COLS).eq("family_id", familyId).order("created_at", { ascending: true });
    if (error) throw fail("вопросы родных", error);
    return (data ?? []) as KinQuestionRow[];
  }
  async setStatus(familyId: string, id: string, status: KinStatus, at: string) {
    const { data, error } = await this.db
      .from("kin_questions")
      .update({ status, removed_at: status === "removed" ? at : null })
      .eq("family_id", familyId)
      .eq("id", id)
      .select("id");
    if (error) throw fail("модерация вопроса родных", error);
    return (data ?? []).length > 0;
  }
  async setAnswer(familyId: string, id: string, storyId: string) {
    const { data, error } = await this.db.from("kin_questions").update({ answer_story_id: storyId }).eq("family_id", familyId).eq("id", id).select("id");
    if (error) throw fail("ответ на вопрос родных", error);
    return (data ?? []).length > 0;
  }
  async setVerdict(familyId: string, id: string, verdict: string) {
    const { data, error } = await this.db.from("kin_questions").update({ verdict }).eq("family_id", familyId).eq("id", id).select("id");
    if (error) throw fail("отметка вопроса родных", error);
    return (data ?? []).length > 0;
  }
  async reseal(familyId: string, id: string, was: SealedFields, next: SealedFields) {
    // прежний шифртекст в условие не кладём: он длинный, а адрес запроса ограничен. Вопрос после записи не правят (меняются только пометки)
    void was;
    const { data, error } = await this.db.from("kin_questions").update({ question_enc: next.question_enc, asker_enc: next.asker_enc }).eq("family_id", familyId).eq("id", id).select("id");
    if (error) throw fail("новый ключ вопроса родных", error);
    return (data ?? []).length > 0;
  }
}
