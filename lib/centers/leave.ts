import "server-only";
// Ц6 (docs/v3/CENTERS.md §7.5, РД-08): уход центра. 90 дней книги можно передавать семьям, показ работает; первые 30 дней можно передумать;
// на 90-й день непереданные книги — в закрытое хранение, показ и планшеты выключены, центр закрыт. Книг семей уход не касается.
// Кто пришёл и свежий ли код — проверяет вызывающий; переходы состояния — хранилище, одной транзакцией.
import { requireCenterStore, type CenterActor } from "@/lib/db/centers";
import { requireHandoverStore, type LeaveResult, type UndoResult } from "@/lib/db/centers/handover";
import { centerMailUrl } from "@/lib/mail/centers/send";
import type { OrgRow } from "@/lib/types";
import { mailManagers, type Mail } from "./mail-account";
import { CENTER } from "./settings";
import { onlyOpen } from "./shown";

const DAY = 86_400_000;
/** Сколько дней прошло, когда напоминаем: за месяц и за неделю до закрытия */
export const LEAVE_REMIND_DAYS = [60, 83] as const;

export interface LeavePlan {
  /** Последний день: дальше книги закроются */
  endsAt: string;
  /** До какого дня можно передумать; null — уже нельзя */
  undoUntil: string | null;
}

export function leavePlan(leavingAt: string, now: Date = new Date()): LeavePlan {
  const from = Date.parse(leavingAt);
  const undo = from + CENTER.leavingUndoDays * DAY;
  return { endsAt: new Date(from + CENTER.leavingDays * DAY).toISOString(), undoUntil: undo > now.getTime() ? new Date(undo).toISOString() : null };
}

/** День для письма: числом, чтобы читался на любом языке. */
const mailDay = (at: string, tz: string) => new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: tz }).format(new Date(at));

async function tell(org: OrgRow, leavingAt: string, kind: "leave_start" | "leave_soon", origin: string, mail?: Mail): Promise<number> {
  const { left } = await requireHandoverStore().leaving(org.id);
  const vars = { n: String(left), date: mailDay(leavePlan(leavingAt).endsAt, org.tz) };
  return mailManagers(org, { kind, center: org.name, url: centerMailUrl("/center/books", origin), vars }, mail);
}

/** Начать закрытие. Письмо руководителям — сразу; не ушло — центр всё равно закрывается, это видно в кабинете. */
export async function startLeave(orgId: string, actor: CenterActor, origin: string, now: Date = new Date(), mail?: Mail): Promise<LeaveResult> {
  const at = now.toISOString();
  const r = await requireHandoverStore().leave(orgId, at, actor);
  const org = r === "ok" ? await requireCenterStore().org(orgId) : null;
  if (org) await tell(org, at, "leave_start", origin, mail).catch((e: unknown) => console.error("[centers] письмо leave_start:", e instanceof Error ? e.message.slice(0, 120) : "ошибка"));
  return r;
}

export const undoLeave = (orgId: string, actor: CenterActor, now: Date = new Date()): Promise<UndoResult> =>
  requireHandoverStore().stay(orgId, now.toISOString(), CENTER.leavingUndoDays * DAY, actor);

/**
 * Раз в сутки: напомнить и закрыть. Повтор безопасен: письмо помечено в журнале центра (пометка — с днём начала закрытия: передумали и
 * начали снова — напомним снова), а закрыть дважды не даёт состояние центра. Сбой одного центра остальных не останавливает.
 */
export async function leaveTick(now: Date = new Date(), mail?: Mail): Promise<{ closed: number; books: number; mailed: number; failed: number }> {
  const store = requireHandoverStore();
  const done = { closed: 0, books: 0, mailed: 0, failed: 0 };
  for (const org of await onlyOpen(await store.leavers(), (o) => o.id)) {
    if (!org.leaving_at) continue;
    try {
      const passed = now.getTime() - Date.parse(org.leaving_at);
      if (passed >= CENTER.leavingDays * DAY) {
        const c = await store.close(org.id, new Date(now.getTime() - CENTER.leavingDays * DAY).toISOString(), now.toISOString());
        if (c) {
          done.closed++;
          done.books += c.books;
        }
        continue;
      }
      // задание молчало несколько дней — одно письмо, а не два подряд
      const due = LEAVE_REMIND_DAYS.filter((d) => passed >= d * DAY).at(-1);
      if (due && (await store.once(org.id, "leave_mail", `mail:${due}-${Date.parse(org.leaving_at)}`))) done.mailed += await tell(org, org.leaving_at, "leave_soon", "", mail);
    } catch (e) {
      done.failed++;
      console.error("[centers] уход центра:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    }
  }
  return done;
}

/** Название набрали руками: регистр, кавычки и лишние пробелы не важны. */
export function sameName(typed: string, name: string): boolean {
  const n = (s: string) => s.normalize("NFC").toLowerCase().replace(/[«»„“”"'’]/g, "").replace(/\s+/g, " ").trim();
  return n(typed) !== "" && n(typed) === n(name);
}
