import "server-only";
// Р5в (флаг rod_v1, docs/v3/ROD.md §4, §6, §8): общее для экранов приглашения. Решения и права владельца — lib/rod/service.ts и
// lib/authz, свои книги — lib/account/rod-books.ts; здесь — карточка просящей семьи и тексты отказов. Имён и токенов в логах нет.
import { headers } from "next/headers";
import { accountsOn } from "@/lib/auth/server";
import type { AuthService } from "@/lib/auth/service";
import type { FamilyAction } from "@/lib/authz";
import { getFamilyStore } from "@/lib/db/access";
import type { Key } from "@/lib/i18n/translate";
import { displayRules } from "@/lib/rod/rules";
import { rodService, type RodService } from "@/lib/rod/service";
import { rodForMe } from "@/lib/rod/shown";
import { RodError } from "@/lib/rod/state";
import { shortName } from "./asker";

export interface Me {
  accountId: string;
  service: Pick<AuthService, "myFamilies" | "bookOwner" | "displayName" | "maskedEmail">;
}

/** Пригласить и подтвердить (§4) — только владелец и код не старше 10 минут. */
export const ROD_FRESH: FamilyAction = "rod_manage";

/** null — флаг выключен, Род этому человеку не открыт (Ф3, lib/rod/shown.ts) или нет базы: экранов нет. */
export async function rodScreens(): Promise<RodService | null> {
  return accountsOn() && (await rodForMe()) ? rodService() : null;
}

export const said = (e: unknown) => (e instanceof RodError ? e.code : e instanceof Error ? e.message.slice(0, 120) : "ошибка"); // i18n-ok: только в лог

export interface Asker {
  familyId: string;
  book: string;
  /** «Мар… П.»; null — имени в аккаунте нет */
  name: string | null;
  masked: string | null;
}

/** Всё, что пригласивший видит о просящей семье до «Да, это наши» (§10.1): название книги, имя сокращённо, почта маской. */
export async function askerOf(me: Me, familyId: string): Promise<Asker | null> {
  const [view, owner] = await Promise.all([getFamilyStore().getFamilyById(familyId), me.service.bookOwner(familyId)]);
  if (!view || !owner) return null;
  return { familyId, book: view.family.name, ...(await cardOf(me, owner)) };
}

/** Имя и почта аккаунта так, как их увидит другая семья. */
export async function cardOf(me: Me, accountId: string): Promise<Pick<Asker, "name" | "masked">> {
  const [name, masked] = await Promise.all([me.service.displayName(accountId).catch(() => null), me.service.maskedEmail(accountId).catch(() => null)]);
  return { name: shortName(name), masked };
}

export async function siteOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = (h.get("x-forwarded-proto") ?? (/^(localhost|127\.)/.test(host) ? "http" : "https")).split(",")[0]!.trim();
  return `${proto}://${host}`;
}

// ---------------- что показать после нажатия ----------------

export const NOTICE = {
  sent: "rod.r.sent",
  confirmed: "rod.r.confirmed",
  declined: "rod.r.declined",
  revoked: "rod.r.revoked",
  accepted: "rod.r.accepted",
  ok: "rod.r.ok",
  person: "rod.r.person",
  own_book: "rod.r.own_book",
  already: "rod.r.already",
  expired: "rod.r.expired",
  gone: "rod.r.gone",
  second: "rt.second.text",
  two: "rt.m.mode.two",
  full: "rod.r.full",
  theirs: "rod.r.theirs",
  region: "rod.r.region",
  owner: "rod.r.owner",
  fail: "rod.r.fail",
  // Р5г: древо Рода
  linked: "rt.r.linked",
  asked: "rt.r.asked",
  kin: "rt.r.kin",
  cut: "rt.r.cut",
  apart: "rt.r.apart",
  kinword: "rt.r.kinword",
  unseen: "rt.person",
  hint_no: "rt.hint.rejected",
  hint_gone: "rt.hint.gone",
  blocked: "rt.r.blocked",
  unblocked: "rt.r.unblocked",
  left: "rt.r.left",
  excluded: "rt.r.excluded",
  saved: "rt.r.saved",
  added: "rt.r.added",
  unhid: "rt.unhid",
  away: "rt.away.closed",
  task: "rt.r.task",
  task_ours: "rt.r.task.ours",
  choose: "rt.r.choose",
  sponsor: "rt.r.sponsor",
  barred: "rt.barred.title",
} as const satisfies Record<string, Key>;
export type Notice = keyof typeof NOTICE;
export const GOOD: ReadonlySet<Notice> = new Set<Notice>(["sent", "confirmed", "declined", "revoked", "accepted", "linked", "asked", "kin", "cut", "apart", "hint_no", "blocked", "unblocked", "left", "excluded", "saved", "added", "unhid", "task", "task_ours"]);
export const noticeOf = (r: string | undefined): Notice | null => (r && Object.hasOwn(NOTICE, r) ? (r as Notice) : null);

const REFUSED: Record<RodError["code"], Notice> = {
  not_owner: "owner",
  not_found: "gone",
  own_book: "own_book",
  already: "already",
  expired: "expired",
  choose_rod: "choose",
  warning: "ok",
  warning_theirs: "theirs",
  second_rod: "second",
  not_sponsor: "sponsor",
  full_families: "full",
  full_books: "full",
  full_people: "full",
  two_rods: "two",
  wrong_person: "person",
  asked_away: "away",
  excluded: "barred",
};
/** Отказ сервиса → текст; всё неизвестное — «не получилось», причина только в логе. */
export function refused(e: unknown, what: string): Notice {
  if (!(e instanceof RodError)) console.warn(`[rod] ${what}: ${said(e)}`);
  return e instanceof RodError ? REFUSED[e.code] : "fail";
}

/** Строгие правила показа, действующие сейчас: предупреждение говорит о самом широком показе, эти строки — о нынешнем (§10.8). */
export function rulesNow(): Key[] {
  const { living, children } = displayRules();
  return [...(living === "all" ? [] : [living === "consent" ? "rod.now.consent" : "rod.now.deceased"] as const), children === "name" ? "rod.kids.name" : "rod.kids.none"];
}
