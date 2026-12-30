import "server-only";
// Ц8 (docs/v3/CENTERS.md §12.2, §12.5): «Написать нам». Центр пишет из кабинета, команда отвечает из админки. Текст лежит шифртекстом;
// в бот, журналы и письма он не попадает: там только номер обращения.
import { centerTicketAlert } from "@/lib/bot/centers";
import { requireCareStore, type CenterTicket, type TicketMessage } from "@/lib/db/centers/care";
import type { CenterActor } from "@/lib/db/centers/types";
import { centerMailUrl } from "@/lib/mail/centers/send";
import { TICKET_TOPICS, type OrgRow, type TicketTopic } from "@/lib/types";
import { openContact } from "./apply";
import { addDays, orgDay } from "./elders";
import { mailTo, type Mail } from "./mail-account";
import { openText, sealText } from "./secret";
import { isWorkday } from "./workdays";

export const TEXT_MAX = 2000;
/** Команда работает по часам Алматы, пн–пт, кроме праздников Казахстана (./workdays). */
const TEAM_TZ = "Asia/Almaty";

/** Тема «Оплата» — только руководителю: сотрудник её не выбирает и таких обращений не видит. */
export const topicsFor = (manager: boolean): TicketTopic[] => TICKET_TOPICS.filter((t) => manager || t !== "pay");

/** «Ответить до»: один рабочий день. Спросили в пятницу, субботу или воскресенье — понедельник, а если он праздник — следующий рабочий. */
export function answerBy(askedAt: string): string {
  let day = addDays(orgDay(TEAM_TZ, new Date(askedAt)), 1);
  while (!isWorkday(day)) day = addDays(day, 1);
  return day;
}
export const isLate = (askedAt: string, now: Date = new Date()): boolean => orgDay(TEAM_TZ, now) > answerBy(askedAt);

export interface MessageView {
  id: string;
  from: "center" | "team";
  /** null — прочитать не получилось */
  text: string | null;
  at: string;
}
export const readMessages = (rows: readonly TicketMessage[]): MessageView[] => rows.map((m) => ({ id: m.id, from: m.author, text: openText("org_ticket_messages", m.id, m.body_enc), at: m.at }));

const clean = (raw: string) => raw.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

export type HelpNote = "sent" | "closed" | "need_text" | "long" | "gone" | "err";

/** Кто пишет: account — на его почту придёт письмо с номером. */
export interface Writer {
  actor: CenterActor;
  accountId: string | null;
  manager: boolean;
}
export interface TicketDeps {
  origin?: string;
  mail?: Mail;
  alert?: () => Promise<unknown>;
}

function sealed(id: string, raw: string): { bodyEnc: string } | HelpNote {
  const text = clean(raw);
  if (!text) return "need_text";
  if (text.length > TEXT_MAX) return "long";
  const bodyEnc = sealText("org_ticket_messages", id, text);
  return bodyEnc ? { bodyEnc } : "err";
}

const mailAbout = (org: Pick<OrgRow, "id" | "name" | "contact_enc">, accountId: string, kind: "ticket_sent" | "ticket_answered", t: { id: string; number: number }, d: TicketDeps) =>
  mailTo(org.id, accountId, { kind, center: org.name, url: centerMailUrl(`/center/help/${t.id}`, d.origin ?? ""), vars: { n: String(t.number) } }, openContact(org)?.lang ?? "ru", d.mail);

export async function openTicket(org: OrgRow, i: { id: string; topic: string; book: string; text: string }, w: Writer, d: TicketDeps = {}): Promise<HelpNote> {
  const topic = topicsFor(w.manager).find((t) => t === i.topic);
  if (!topic) return "err";
  const body = sealed(i.id, i.text);
  if (typeof body === "string") return body;
  const bookNumber = /^\d{1,6}$/.test(i.book) ? Number(i.book) : null;
  // id первого сообщения тот же, что у обращения: форму отправили дважды — второй строки не будет
  const made = await requireCareStore().createTicket(org.id, { id: i.id, topic, bookNumber, by: w.accountId, message: { id: i.id, ...body } }, w.actor);
  if (!made) return "gone";
  if (made.made) {
    await (d.alert ?? centerTicketAlert)();
    if (w.accountId) await mailAbout(org, w.accountId, "ticket_sent", { id: i.id, number: made.number }, d);
  }
  return "sent";
}

export async function replyTicket(orgId: string, ticketId: string, i: { id: string; text: string }, w: Writer): Promise<HelpNote> {
  const body = sealed(i.id, i.text);
  if (typeof body === "string") return body;
  return (await requireCareStore().reply(orgId, ticketId, { id: i.id, ...body }, w.manager, w.actor)) ? "sent" : "gone";
}

/** Ответ команды: письмо тому, кто спрашивал. mailed — дошло ли оно до отправки. */
export async function answerTicket(
  org: (orgId: string) => Promise<OrgRow | null>,
  ticketId: string,
  i: { id: string; text: string },
  actor: CenterActor,
  d: TicketDeps = {},
): Promise<{ r: HelpNote; ticket?: CenterTicket; mailed: boolean }> {
  const body = sealed(i.id, i.text);
  if (typeof body === "string") return { r: body, mailed: false };
  const done = await requireCareStore().teamReply(ticketId, { id: i.id, ...body }, actor);
  if (!done) return { r: "gone", mailed: false };
  const { ticket, made } = done;
  const o = made && ticket.created_by ? await org(ticket.org_id) : null;
  return { r: "sent", ticket, mailed: Boolean(o && (await mailAbout(o, ticket.created_by!, "ticket_answered", ticket, d))) || !made };
}
