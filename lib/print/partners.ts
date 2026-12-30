// П0 (docs/v3/PRINT.md §5): партнёр и его люди — то, что нужно входу в кабинет. Реализация — lib/db/print/people.
import type { PartnerRole, PartnerStatus, PrintFileSpec } from "./types";

export interface PrintPartner {
  id: string;
  name: string;
  status: PartnerStatus;
  /** Почему пауза — словами партнёра или нашими; видят обе стороны */
  pauseReason: string | null;
  currency: string;
  spec: PrintFileSpec;
  fileNote: string | null;
}

export interface PartnerSeat {
  partner: PrintPartner;
  role: PartnerRole;
}

export interface PrintPeopleStore {
  readonly kind: "memory" | "sql";
  partner(id: string): Promise<PrintPartner | null>;
  /** Где человек работает сейчас: снятых нет, закрытые партнёры — в конце. */
  seatsOf(accountId: string): Promise<PartnerSeat[]>;
}

export const isPartnerId = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
