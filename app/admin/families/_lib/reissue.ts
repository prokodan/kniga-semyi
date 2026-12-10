// А1б: «Перевыпустить ссылку» в /admin/families — порядок шагов без next/* и базы (зависимости передаются, тест — reissue.test.ts).
//   1) проверка входа: семья (uuid) есть, причина — код из списка (как у раскрытия А1е), номер обращения — без ПД;
//   2) строка access_log — ДО перевыпуска; не записалась — ссылку не трогаем;
//   3) перевыпуск: новая ссылка, все старые отозваны (lib/db reissueFamilyLink);
//   4) тревога в бот — обезличенно (псевдоним, причина, сколько ссылок отозвано). Не ушла — ссылка всё равно новая,
//      оператор видит причину в ответе.
// Новая ссылка возвращается вызывающему ОДИН раз (ответ server action) — ни в журнал, ни в тревогу, ни в URL она не попадает.
import { isReasonCode, REASON_RU, TICKET_RE, type ReasonCode } from "@/lib/privacy/config";
import { anonLabel } from "@/lib/privacy/label";
import { isFamilyId } from "@/lib/privacy/reveal";

export const REISSUE_ACTION = "reissue_link";
export const REISSUE_RESOURCE = "ссылка семьи: новая выдана оператору один раз, все старые отозваны";

export type ReissueEntry = {
  actor_kind: "operator";
  actor_id: string;
  family_id: string;
  action: typeof REISSUE_ACTION;
  resource: string;
  reason_code: ReasonCode;
  ticket: string | null;
  ip_hash: string | null;
};

export interface ReissueDeps {
  /**
   * Т7а (#1016 п. 4): может ли тот, кто зовёт, перевыпускать ссылки (can(manage_links)) — спрашивается ВСЕГДА, первым шагом,
   * до разбора id: отказ не зависит от того, верный ли id прислали. null — id не разобран.
   */
  allowed(familyId: string | null): boolean;
  family(id: string): Promise<{ isDemo: boolean } | null>;
  log(entry: ReissueEntry): Promise<void>;
  reissue(id: string): Promise<{ token: string; revoked: number }>;
  alert(text: string): Promise<{ sent: boolean; reason?: string }>;
}

export type ReissueInput = {
  familyId: unknown;
  reason: unknown;
  ticket: unknown;
  actorId: string;
  ipHash: string | null;
  salt: string | undefined;
  envLabel: string;
};

export type ReissueOutcome =
  | { ok: true; familyId: string; label: string; token: string; revoked: number; alert: { sent: boolean; reason?: string } }
  | { ok: false; error: "forbidden" | "bad_family" | "bad_reason" | "bad_ticket" | "not_found" | "log_failed" | "reissue_failed"; message: string };

/** Текст тревоги — без имени, id семьи, токена и ссылки. */
export function reissueAlertText(a: { label: string; reason: ReasonCode; ticket: string | null; envLabel: string; revoked: number; demo: boolean }): string {
  const ticket = a.ticket ? ` · обращение ${a.ticket}` : "";
  const demo = a.demo ? " (демо)" : "";
  return `🔑 Админка (${a.envLabel}): перевыпущена ссылка семьи ${a.label}${demo} · причина: ${REASON_RU[a.reason]}${ticket} · старых ссылок отозвано: ${a.revoked} · запись в access_log`;
}

export async function reissueFlow(input: ReissueInput, deps: ReissueDeps): Promise<ReissueOutcome> {
  if (!deps.allowed(isFamilyId(input.familyId) ? input.familyId.toLowerCase() : null)) {
    return { ok: false, error: "forbidden", message: "У вашей роли нет прав перевыпускать ссылки семей." };
  }
  if (!isFamilyId(input.familyId)) return { ok: false, error: "bad_family", message: "Неизвестная семья." };
  const familyId = input.familyId.toLowerCase();
  if (!isReasonCode(input.reason)) return { ok: false, error: "bad_reason", message: "Выберите причину — без неё ссылку не перевыпускаем." };
  const rawTicket = typeof input.ticket === "string" ? input.ticket.trim() : "";
  if (rawTicket && !TICKET_RE.test(rawTicket)) {
    return { ok: false, error: "bad_ticket", message: "Номер обращения — только латиница, цифры и # / . _ - (до 40 знаков), без имён и контактов." };
  }
  const fam = await deps.family(familyId);
  if (!fam) return { ok: false, error: "not_found", message: "Семья не найдена." };
  const ticket = rawTicket || null;
  try {
    await deps.log({
      actor_kind: "operator",
      actor_id: input.actorId,
      family_id: familyId,
      action: REISSUE_ACTION,
      resource: REISSUE_RESOURCE,
      reason_code: input.reason,
      ticket,
      ip_hash: input.ipHash,
    });
  } catch {
    return { ok: false, error: "log_failed", message: "Не удалось записать в журнал доступа — ссылку не перевыпустили. Попробуйте ещё раз." };
  }
  let out: { token: string; revoked: number };
  try {
    out = await deps.reissue(familyId);
  } catch {
    return { ok: false, error: "reissue_failed", message: "Ссылку перевыпустить не удалось (запись в журнале есть). Попробуйте ещё раз; если повторится — смотрите /api/health → tokens." };
  }
  const label = anonLabel(familyId, input.salt);
  let alert: { sent: boolean; reason?: string };
  try {
    alert = await deps.alert(reissueAlertText({ label, reason: input.reason, ticket, envLabel: input.envLabel, revoked: out.revoked, demo: fam.isDemo }));
  } catch {
    alert = { sent: false, reason: "бот не ответил" };
  }
  return { ok: true, familyId, label, token: out.token, revoked: out.revoked, alert };
}
