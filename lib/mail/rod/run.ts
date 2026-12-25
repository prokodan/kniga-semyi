// Р5д (docs/v3/ROD.md §4, §8.3, флаг rod_v1): письма владельцам о Роде. Берём события журнала rod_events, у которых письма ещё не было,
// и шлём по одному письму на книгу и вид новости. Чистый модуль: хранилище, почта, адреса и часы — параметрами (проводка — ./server.ts).
//
// Дважды не уйдёт: событие занимаем до отправки. Временный отказ почты — возвращаем в очередь, следующий запуск попробует снова.
// Не уйдёт и лишнее: запрос уже решён, подсказку разобрали, семьи разошлись, новости больше трёх дней — закрываем без письма.
// Приватность №1: в письме и в логе — вид новости; имён, адресов, чисел и текста подсказки нет.
import type { NoticeStore } from "@/lib/db/rod/notices";
import { REMIND_HOURS } from "@/lib/rod/limits";
import type { RodOpen } from "@/lib/rod/shown";
import type { RodWorld } from "@/lib/rod/state";
import type { RodEvent, RodEventType } from "@/lib/types";
import { isQuietHour } from "../lifecycle/rules";
import { MailError, type MailParams, type MailTemplate } from "../port";
import type { RodNoticeKind } from "./texts";

const HOUR = 3600_000;
/** Новость старше — уже не новость (почта долго не работала, флаг включили обратно). */
export const STALE_MS = 72 * HOUR;
/** О подсказках — не чаще раза в сутки на книгу: родня может прислать десять подряд. */
export const HINT_EVERY_MS = 24 * HOUR;

/** Спокойные новости: их несколько — одно письмо changes. */
const CALM: ReadonlySet<RodEventType> = new Set<RodEventType>(["joined", "left", "split", "line_only", "owner_changed", "paused", "resumed", "link_confirmed", "link_removed"]);
/** Сначала то, что ждёт ответа */
const FIRST: readonly RodEventType[] = ["requested", "reminded_72", "reminded_24", "link_proposed", "two_rods", "sponsor", "confirmed", "excluded", "declined", "expired", "hint"];

const REMINDERS: Partial<Record<RodEventType, 24 | 72>> = { reminded_24: 24, reminded_72: 72 };
const remindType = (h: 24 | 72): RodEventType => (h === 24 ? "reminded_24" : "reminded_72");

export interface RodNoticeDeps {
  store: NoticeStore;
  /** Погасить запросы старше 14 дней (RodService.expire) */
  expire(): Promise<unknown>;
  /** Почта владельца; null — слать некому */
  recipient(familyId: string): Promise<string | null>;
  /** Отписался ли владелец от напоминаний */
  remindersOff(accountId: string): Promise<boolean>;
  send<T extends MailTemplate>(template: T, to: string, params: MailParams[T]): Promise<unknown>;
  /** Р6б: что принятая книга получила в деньгах — скидку, зачёт за оплаченную раньше или ничего (в том числе при выключенном rod_discount). */
  perk?(familyId: string): Promise<"discount" | "credit" | null>;
  /** Ф3: кому открыт Род (lib/rod/shown.ts). Не передали — всем */
  open?(): Promise<RodOpen>;
  /** Кнопка письма */
  url(): string;
  unsubscribeUrl(accountId: string): string;
  now(): Date;
  log(line: string): void;
}

export interface RodNoticeSummary {
  reminders: number;
  sent: number;
  /** Закрыто без письма */
  closed: number;
  /** Некому слать */
  skipped: number;
  retryLater: number;
  failed: number;
  cutOff: boolean;
}

/** Ещё важно? Пока событие ждало письма, запрос могли решить, а семьи — разойтись. */
export function stillMatters(e: RodEvent, w: RodWorld, now: Date): boolean {
  if (now.getTime() - Date.parse(e.created_at) > STALE_MS) return false;
  const inRod = w.members.filter((m) => m.family_id === e.family_id && m.state !== "requested");
  switch (e.type) {
    case "requested":
    case "reminded_24":
    case "reminded_72":
      return w.members.some((m) => m.state === "requested" && m.family_id === e.about_family && m.sponsor_family === e.family_id);
    case "hint":
      return w.hints.some((h) => h.to_family === e.family_id && h.from_family === e.about_family);
    case "link_proposed":
      return w.links.some((l) => l.state === "pending" && [l.family_a, l.family_b].includes(e.family_id) && [l.family_a, l.family_b].includes(e.about_family!));
    case "two_rods":
      return inRod.length > 1;
    case "sponsor":
      return w.members.some((m) => m.family_id === e.about_family && m.sponsor_family === e.family_id && m.state !== "requested");
    case "declined":
    case "expired":
    case "excluded":
      return true; // книга могла и не состоять в Роде
    default:
      return inRod.length > 0;
  }
}

/** Письма одной книге: вид → события, которые оно закрывает. */
function letters(events: readonly RodEvent[]): { kind: RodNoticeKind | 24 | 72; events: RodEvent[] }[] {
  const out: { kind: RodNoticeKind | 24 | 72; events: RodEvent[] }[] = [];
  for (const type of FIRST) {
    const of = events.filter((e) => e.type === type);
    if (of.length) out.push({ kind: REMINDERS[type] ?? (type as RodNoticeKind), events: of });
  }
  const calm = events.filter((e) => CALM.has(e.type));
  const kinds = new Set(calm.map((e) => e.type));
  if (calm.length) out.push({ kind: kinds.size > 1 ? "changes" : (calm[0]!.type as RodNoticeKind), events: calm });
  return out;
}

/** «Вас приняли» — с новостью о скидке или зачёте, если они есть. Узнать не вышло — обычное письмо: лучше промолчать, чем обещать. */
async function kindFor(d: RodNoticeDeps, family: string, kind: RodNoticeKind): Promise<RodNoticeKind> {
  const perk = kind === "confirmed" ? await d.perk?.(family).catch(() => null) : null;
  return perk === "discount" ? "confirmed_discount" : perk === "credit" ? "confirmed_credit" : kind;
}

export async function runRodNotices(d: RodNoticeDeps, o: { maxSend: number; readLimit: number; deadline: number }): Promise<RodNoticeSummary> {
  const sum: RodNoticeSummary = { reminders: 0, sent: 0, closed: 0, skipped: 0, retryLater: 0, failed: 0, cutOff: false };
  await d.expire();
  sum.reminders = await d.store.remind(REMIND_HOURS.map((h) => ({ type: remindType(h), ms: h * HOUR })), d.now());
  const byBook = new Map<string, RodEvent[]>();
  for (const e of await d.store.waiting(o.readLimit)) byBook.set(e.family_id, [...(byBook.get(e.family_id) ?? []), e]);

  const close = async (events: readonly RodEvent[]) => {
    await d.store.close(events.map((e) => e.id));
    sum.closed += events.length;
  };
  for (const [family, events] of byBook) {
    const w = await d.store.world(family);
    const matters = events.filter((e) => stillMatters(e, w, d.now()));
    const gone = events.filter((e) => !matters.includes(e));
    if (gone.length) await close(gone);
    if (!matters.length) continue;
    const account = w.owners.get(family) ?? null;
    // Ф3: письмо — только когда Род открыт и получателю, и той семье, о которой событие; событие подождёт и через три дня закроется
    const open = await d.open?.();
    const shut = (o: string | null | undefined) => Boolean(o && open && !open.to(o));
    const to = account && !shut(account) ? await d.recipient(family).catch(() => null) : null;
    const ours = matters.filter((e) => !shut(e.about_family && w.owners.get(e.about_family)));
    sum.skipped += matters.length - ours.length;
    for (const l of letters(ours)) {
      if (sum.sent >= o.maxSend || Date.now() >= o.deadline) return { ...sum, cutOff: true };
      if (!to || !account) {
        sum.skipped++; // событие ждёт: появится почта — напишем, не появится — закроется через три дня
        continue;
      }
      const reminder = typeof l.kind === "number";
      if (reminder && (await d.remindersOff(account))) {
        await close(l.events);
        continue;
      }
      if (reminder && isQuietHour(d.now().getTime())) continue;
      if (l.kind === "hint" && (await d.store.mailedSince(family, "hint", new Date(d.now().getTime() - HINT_EVERY_MS)))) continue;
      const mine = await d.store.claim(l.events.map((e) => e.id), d.now());
      if (!mine.length) continue; // это письмо уже шлёт другой запуск
      try {
        if (typeof l.kind === "number") await d.send("rod_reminder", to, { hours: l.kind, url: d.url(), unsubscribeUrl: d.unsubscribeUrl(account) });
        else await d.send("rod_notice", to, { kind: await kindFor(d, family, l.kind), url: d.url() });
        sum.sent++;
      } catch (e) {
        const permanent = e instanceof MailError && e.kind !== "temporary";
        if (permanent) sum.failed++;
        else {
          sum.retryLater++;
          await d.store.release(mine).catch(() => undefined);
        }
        d.log(`[mail] Род ${l.kind} книга ${family.slice(0, 8)}: ${e instanceof MailError ? e.kind : "ошибка"}${permanent ? "" : " — повтор позже"}`);
      }
    }
  }
  return sum;
}
