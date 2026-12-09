// А1е: раскрытие семьи в админке — порядок шагов без next/* и базы (зависимости передаются, тесты — flow.test.ts).
//   1) проверка входа: семья (uuid) есть, причина — код из списка, номер обращения — без ПД;
//   2) запись в access_log — ДО выдачи гранта; не записалось — грант не выдаём (как key_open в ADR 0003);
//   3) грант (cookie) — делает вызывающий по ok: true;
//   4) тревога в бот — обезличенно: псевдоним, код причины, номер обращения, срок. Не ушла — грант остаётся (журнал уже
//      есть), оператор видит причину в ответе.
import { isReasonCode, REASON_RU, REVEAL_MINUTES, REVEAL_RESOURCE, TICKET_RE, type ReasonCode } from "./config";
import { anonLabel } from "./label";
import { isFamilyId } from "./reveal";

export type AccessEntry = {
  actor_kind: "operator";
  /** Не имя: «admin:<хэш сессии>» — разные входы различимы, cookie не восстановить. */
  actor_id: string;
  family_id: string;
  action: "reveal";
  resource: string;
  reason_code: ReasonCode;
  ticket: string | null;
  ip_hash: string | null;
};

export type AlertResult = { sent: boolean; reason?: string };

export interface RevealDeps {
  /** Семья есть? Демо раскрывать не нужно — имя и так видно. */
  family(id: string): Promise<{ isDemo: boolean } | null>;
  log(entry: AccessEntry): Promise<void>;
  alert(text: string): Promise<AlertResult>;
}

export type RevealInput = {
  familyId: unknown;
  reason: unknown;
  ticket: unknown;
  actorId: string;
  ipHash: string | null;
  salt: string | undefined;
  /** «прод» / «staging» — в тексте тревоги. */
  envLabel: string;
};

export type RevealOutcome =
  | { ok: true; familyId: string; label: string; alert: AlertResult }
  | { ok: false; error: "bad_family" | "bad_reason" | "bad_ticket" | "not_found" | "demo" | "log_failed"; message: string };

/** Текст тревоги — без имени, токена, id семьи и текста причины: только псевдоним и коды. */
export function revealAlertText(a: { label: string; reason: ReasonCode; ticket: string | null; envLabel: string }): string {
  const ticket = a.ticket ? ` · обращение ${a.ticket}` : "";
  return `🔐 Админка (${a.envLabel}): открыты данные семьи ${a.label} · причина: ${REASON_RU[a.reason]}${ticket} · на ${REVEAL_MINUTES} мин · запись в access_log`;
}

export async function revealFlow(input: RevealInput, deps: RevealDeps): Promise<RevealOutcome> {
  if (!isFamilyId(input.familyId)) return { ok: false, error: "bad_family", message: "Неизвестная семья." };
  const familyId = input.familyId.toLowerCase();
  if (!isReasonCode(input.reason)) return { ok: false, error: "bad_reason", message: "Выберите причину — без неё данные семьи не открываются." };
  const rawTicket = typeof input.ticket === "string" ? input.ticket.trim() : "";
  if (rawTicket && !TICKET_RE.test(rawTicket)) {
    return { ok: false, error: "bad_ticket", message: "Номер обращения — только латиница, цифры и # / . _ - (до 40 знаков), без имён и контактов." };
  }
  const fam = await deps.family(familyId);
  if (!fam) return { ok: false, error: "not_found", message: "Семья не найдена." };
  if (fam.isDemo) return { ok: false, error: "demo", message: "Это демо — его данные и так видны." };
  const label = anonLabel(familyId, input.salt);
  const ticket = rawTicket || null;
  try {
    await deps.log({
      actor_kind: "operator",
      actor_id: input.actorId,
      family_id: familyId,
      action: "reveal",
      resource: REVEAL_RESOURCE,
      reason_code: input.reason,
      ticket,
      ip_hash: input.ipHash,
    });
  } catch {
    return { ok: false, error: "log_failed", message: "Не удалось записать в журнал доступа — данные семьи не открыты. Попробуйте ещё раз." };
  }
  let alert: AlertResult;
  try {
    alert = await deps.alert(revealAlertText({ label, reason: input.reason, ticket, envLabel: input.envLabel }));
  } catch {
    alert = { sent: false, reason: "бот не ответил" };
  }
  return { ok: true, familyId, label, alert };
}
