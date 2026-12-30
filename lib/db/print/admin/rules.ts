// П3: общее для памяти и Kysely — сборка карточки партнёра, проверка перехода состояния, отбор задач «уточняем цену».
import type { Selectable } from "kysely";
import { STATUS_MOVES, type PartnerCard, type ReviewTask, type StatusResult } from "@/lib/print/admin/store";
import type { PartnerStatus, PrintKind, PrintOrderStatus } from "@/lib/print/types";
import type { DB } from "../../sql/schema";
import { asPartner } from "../people/row";

export type R<T extends keyof DB> = Selectable<DB[T]>;

/** Партнёр ещё должен что-то сделать с заказом. */
export const PARTNER_OPEN = ["new", "accepted", "file_ok", "file_problem", "printing", "ready", "defect"] as const satisfies readonly PrintOrderStatus[];

export const clip = (v: string | null | undefined, max: number): string | null => v?.trim().slice(0, max) || null;
export const iso = (v: string | Date): string => new Date(v).toISOString();

interface CardRows {
  countries: readonly R<"print_partner_countries">[];
  members: readonly Pick<R<"print_members">, "partner_id" | "role">[];
  invites: readonly Pick<R<"print_invites">, "partner_id">[];
  orders: readonly Pick<R<"print_orders">, "partner_id">[];
  tariffs: readonly Pick<R<"print_tariffs">, "partner_id">[];
}

export function asCard(p: R<"print_partners">, r: CardRows): PartnerCard {
  const mine = <T extends { partner_id: string | null }>(rows: readonly T[]) => rows.filter((x) => x.partner_id === p.id);
  const members = mine(r.members);
  return {
    partner: asPartner(p),
    createdAt: iso(p.created_at),
    countries: mine(r.countries)
      .map((c) => ({ country: c.country, kind: c.kind as PrintKind, priority: c.priority, active: c.active }))
      .sort((a, b) => a.country.localeCompare(b.country) || b.kind.localeCompare(a.kind)),
    members: { manager: members.filter((m) => m.role === "manager").length, staff: members.filter((m) => m.role === "staff").length },
    invites: mine(r.invites).length,
    openOrders: mine(r.orders).length,
    hasTariffs: mine(r.tariffs).length > 0,
  };
}

const ORDER: Readonly<Record<PartnerStatus, number>> = { active: 0, draft: 1, paused: 2, closed: 3 };
export const byStatus = (a: PartnerCard, b: PartnerCard): number => ORDER[a.partner.status] - ORDER[b.partner.status] || a.partner.name.localeCompare(b.partner.name, "ru");

export function checkStatus(from: PartnerStatus, to: PartnerStatus, openOrders: number): StatusResult {
  if (from === to) return "same";
  if (!STATUS_MOVES[from].includes(to)) return "not_allowed";
  return to === "closed" && openOrders > 0 ? "open_orders" : "ok";
}

export const asReview = (q: R<"print_quotes">): ReviewTask => ({
  id: q.id,
  familyId: q.family_id,
  country: q.country,
  zone: q.zone,
  kind: q.kind as PrintKind,
  copies: q.copies,
  fileId: q.file_id,
  reason: q.review_reason ?? "other",
  totalKzt: q.total_kzt,
  partnerId: q.partner_id,
  createdAt: iso(q.created_at),
});
