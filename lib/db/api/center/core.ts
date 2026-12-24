// Контракт источника кабинета центра (I9) — вынесен из app/api/center/_lib/source.ts (А3б): адаптеры lib/db/api/center/{supabase,sql}.ts
// не импортируют app/**. source.ts реэкспортирует. Типы строк сводки — app/api/center/_lib/stats.ts (только типы).
import type { KioskVolunteer } from "@/lib/types";
import type { CenterRows } from "@/app/api/center/_lib/stats";

export class CenterError extends Error {
  constructor(
    readonly code: "bad_request" | "not_found",
    message: string,
  ) {
    super(message);
    this.name = "CenterError";
  }
}

export interface CenterSource {
  /** supabase — база (путь Kysely или supabase-js: наружу видно одно и то же); memory — память сервера */
  readonly kind: "supabase" | "memory";
  /** Ц1: только книги этого центра и его волонтёры; неизвестный центр — пусто */
  rows(orgId: string): Promise<CenterRows>;
  addVolunteer(orgId: string, name: string): Promise<KioskVolunteer>;
  /** Чужой волонтёр — not_found, как несуществующий */
  setVolunteerActive(orgId: string, id: string, active: boolean): Promise<KioskVolunteer>;
}

/** PostgREST по умолчанию отдаёт до 1000 строк — для MLP с запасом берём до 10 000. */
export const CENTER_ROWS_MAX = 9_999;
