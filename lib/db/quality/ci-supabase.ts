// А3-9: запросы CI-скриптов контура качества (scripts/quality-eval-result.ts, quality-pr-closed.ts, quality-propose.ts) к staging на supabase-js —
// предложения по ветке / номеру PR, находки предложения, самопроверочная ссылка отзыва. Прежние запросы перенесены без изменений
// (раньше `db.from(…)` стояли в скриптах). Клиент staging строит скрипт по секретам workflow (STAGING_SUPABASE_*), поэтому путь Kysely
// (DATABASE_URL приложения) не применяется. Без server-only: запускает tsx. Ответы — как у supabase-js: { data, error }.
import type { SupabaseClient } from "@supabase/supabase-js";

type Err = { message: string } | null;

export class SupabaseQualityCi {
  constructor(private db: SupabaseClient) {}

  /** Предложение по ветке, а если нет — по номеру PR (cols — список колонок supabase-js). */
  async proposalByBranch<T>(cols: string, branch: string, pr: number | null): Promise<{ row: T | undefined; error: Err }> {
    let { data: rows, error } = await this.db.from("quality_proposals").select(cols).eq("branch", branch).limit(1);
    if (!error && !rows?.length && pr) ({ data: rows, error } = await this.db.from("quality_proposals").select(cols).eq("pr_number", pr).limit(1));
    return { row: (rows as T[] | null)?.[0], error };
  }

  /** Обновить предложение. */
  async updateProposal(id: string, patch: Record<string, unknown>): Promise<Err> {
    const { error } = await this.db.from("quality_proposals").update(patch).eq("id", id);
    return error;
  }

  /** Находки предложения: feedback_ids и count (для числа отзывов). */
  async findingsOfProposal(ids: readonly string[]): Promise<{ data: { feedback_ids: string[] | null; count: number }[]; error: Err }> {
    const { data, error } = await this.db.from("quality_findings").select("feedback_ids, count").in("id", [...ids]);
    return { data: (data ?? []) as { feedback_ids: string[] | null; count: number }[], error };
  }

  /** #397: находки «proposed» предложения — патчем обратно (в новые). Возвращает их id. */
  async reopenProposed(proposalId: string, patch: Record<string, unknown>): Promise<{ ids: { id: string }[]; error: Err }> {
    const { data, error } = await this.db.from("quality_findings").update(patch).eq("proposal_id", proposalId).eq("status", "proposed").select("id");
    return { ids: (data ?? []) as { id: string }[], error };
  }

  /** Статусы предложений по id (по 100 за запрос — вызывающий режет список). */
  async proposalStatuses(ids: readonly string[]): Promise<{ data: { id: string; status: string }[]; error: Err }> {
    const { data, error } = await this.db.from("quality_proposals").select("id, status").in("id", [...ids]);
    return { data: (data ?? []) as { id: string; status: string }[], error };
  }

  /** Самопроверка Q3: вымышленная ссылка отзыва → пункт → правки. Возвращает id ссылки; ошибка — исключение «таблица: текст». */
  async insertSelftestReview(link: object, item: (linkId: string) => object, feedback: (itemId: string) => object[]): Promise<string> {
    const { data: l, error } = await this.db.from("review_links").insert(link as never).select("id").single();
    if (error) throw new Error(`review_links: ${error.message}`);
    const linkId = (l as { id: string }).id;
    const { data: it, error: e2 } = await this.db.from("review_items").insert(item(linkId) as never).select("id").single();
    if (e2) throw new Error(`review_items: ${e2.message}`);
    const itemId = (it as { id: string }).id;
    const { error: e3 } = await this.db.from("review_feedback").insert(feedback(itemId) as never);
    if (e3) throw new Error(`review_feedback: ${e3.message}`);
    return linkId;
  }
}
