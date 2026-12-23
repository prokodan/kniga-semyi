// Ц1 (docs/v3/CENTERS.md §11): единый словарь статусов центра. Слово — ключ ce.status.* в словарях, тон и значок — здесь.
// Показывает их один компонент (components/center/StatusChip.tsx, Ц5): значок + слово, цвет никогда не один. Чистый модуль.
import type { BookOrigin, BookPaid, Custody, OrgBookRow } from "@/lib/types";
import type { Key } from "@/lib/i18n/dict/ru";

/** off — muted, work — gold, ok — jade, bad — danger, info — ink-soft (токены design_v3). */
export type Tone = "off" | "work" | "ok" | "bad" | "info";

export type StatusIcon =
  | "alert" | "archive" | "book" | "bookmark" | "box" | "calendar" | "check" | "clock" | "cross" | "dash" | "envelope" | "eye" | "eye_off"
  | "hand" | "home" | "hourglass" | "link" | "lock" | "mic" | "paper" | "pencil" | "person_question" | "printer" | "screen" | "sun"
  | "tablet" | "unlinked";

export interface StatusView {
  key: Key;
  tone: Tone;
  icon: StatusIcon;
}

const s = (key: Key, tone: Tone, icon: StatusIcon): StatusView => ({ key, tone, icon });

export const STATUS = {
  book: {
    wait: s("ce.status.book.wait", "off", "clock"),
    recording: s("ce.status.book.recording", "work", "mic"),
    ready: s("ce.status.book.ready", "ok", "book"),
    to_family: s("ce.status.book.to_family", "work", "envelope"),
    confirm: s("ce.status.book.confirm", "bad", "person_question"),
    family: s("ce.status.book.family", "ok", "home"),
    detached: s("ce.status.book.detached", "off", "unlinked"),
    closed: s("ce.status.book.closed", "off", "lock"),
  },
  show: {
    screen: s("ce.status.show.screen", "ok", "screen"),
    staff: s("ce.status.show.staff", "info", "eye"),
    none: s("ce.status.show.none", "off", "eye_off"),
    asked: s("ce.status.show.asked", "work", "hourglass"),
  },
  paid: {
    held: s("ce.status.paid.held", "work", "bookmark"),
    spent: s("ce.status.paid.spent", "ok", "check"),
    none: s("ce.status.paid.none", "off", "dash"),
    legacy: s("ce.status.paid.legacy", "off", "archive"),
    community: s("ce.status.paid.community", "info", "home"),
  },
  gift: {
    created: s("ce.status.gift.created", "off", "link"),
    opened: s("ce.status.gift.opened", "info", "eye"),
    started: s("ce.status.gift.started", "work", "mic"),
    spent: s("ce.status.gift.spent", "ok", "check"),
    revoked: s("ce.status.gift.revoked", "off", "cross"),
  },
  elder: {
    waiting: s("ce.status.elder.waiting", "off", "calendar"),
    recorded: s("ce.status.elder.recorded", "ok", "check"),
    missed: s("ce.status.elder.missed", "bad", "alert"),
    cancelled: s("ce.status.elder.cancelled", "off", "cross"),
  },
  invoice: {
    issued: s("ce.status.invoice.issued", "work", "clock"),
    paid: s("ce.status.invoice.paid", "ok", "check"),
    cancelled: s("ce.status.invoice.cancelled", "off", "cross"),
  },
  print: {
    new: s("ce.status.print.new", "off", "paper"),
    printing: s("ce.status.print.printing", "work", "printer"),
    sent: s("ce.status.print.sent", "info", "box"),
    handed: s("ce.status.print.handed", "ok", "hand"),
    cancelled: s("ce.status.print.cancelled", "off", "cross"),
  },
  ticket: {
    new: s("ce.status.ticket.new", "work", "clock"),
    answered: s("ce.status.ticket.answered", "ok", "envelope"),
    closed: s("ce.status.ticket.closed", "off", "check"),
  },
  tablet: {
    on: s("ce.status.tablet.on", "ok", "tablet"),
    day: s("ce.status.tablet.day", "work", "sun"),
    silent: s("ce.status.tablet.silent", "bad", "alert"),
    revoked: s("ce.status.tablet.revoked", "off", "cross"),
  },
  org: {
    draft: s("ce.status.org.draft", "off", "pencil"),
    review: s("ce.status.org.review", "work", "clock"),
    active: s("ce.status.org.active", "ok", "check"),
    leaving: s("ce.status.org.leaving", "bad", "calendar"),
    closed: s("ce.status.org.closed", "off", "lock"),
    declined: s("ce.status.org.declined", "bad", "cross"),
  },
} as const satisfies Record<string, Record<string, StatusView>>;

export type StatusKind = keyof typeof STATUS;
export type BookStatusKey = keyof (typeof STATUS)["book"];
export type ShowStatusKey = keyof (typeof STATUS)["show"];
export type PaidStatusKey = keyof (typeof STATUS)["paid"];
export type TabletStatusKey = keyof (typeof STATUS)["tablet"];

/** Сколько рассказано и готово: stories — главы, которые начали рассказывать, ready — готовые, total — сколько всего в книге (8). */
export interface BookProgress {
  stories: number;
  ready: number;
  total: number;
}

type StatusRow = Pick<OrgBookRow, "family_id" | "plan"> & { custody: Custody };

/**
 * Статус книги — первое подошедшее (§11). handover — у книги есть передача, где семья уже ждёт «Да, это семья» (org_handovers.status =
 * 'waiting'). hasOwner — у семьи есть владелец-аккаунт: он главнее строки (§3.4).
 */
export function bookStatus(row: StatusRow, progress: BookProgress, o: { handoverWaiting?: boolean; hasOwner?: boolean } = {}): BookStatusKey {
  if (row.custody === "closed") return "closed";
  if (row.custody === "detached" || !row.family_id) return "detached";
  if (row.custody === "family" || o.hasOwner) return "family";
  if (o.handoverWaiting) return "confirm";
  const allReady = progress.total > 0 && progress.ready >= progress.total;
  if (allReady) return row.plan === "center" ? "ready" : "to_family";
  return progress.stories > 0 ? "recording" : "wait";
}

export function showStatus(row: Pick<OrgBookRow, "show_staff" | "show_screen">, asked = false): ShowStatusKey {
  if (row.show_screen) return "screen";
  if (row.show_staff) return "staff";
  return asked ? "asked" : "none";
}

/** Книга по ссылке общины — платит семья: строки баланса нет, какой бы paid ни стоял. */
export const paidStatus = (row: { origin: BookOrigin; paid: BookPaid }): PaidStatusKey => (row.origin === "community" ? "community" : row.paid);

export function tabletStatus(t: { revoked_at: string | null; day_id: string | null; last_seen_at: string | null }, now: Date, silentMs: number): TabletStatusKey {
  if (t.revoked_at) return "revoked";
  if (!t.last_seen_at || now.getTime() - Date.parse(t.last_seen_at) > silentMs) return "silent";
  return t.day_id ? "day" : "on";
}
