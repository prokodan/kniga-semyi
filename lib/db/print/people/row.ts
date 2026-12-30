import type { Selectable } from "kysely";
import type { PartnerSeat, PrintPartner } from "@/lib/print/partners";
import type { PartnerStatus } from "@/lib/print/types";
import type { DB } from "../../sql/schema";

/** Строка print_partners → партнёр. Кто завёл и когда — только админке (П3). */
export const asPartner = (p: Selectable<DB["print_partners"]>): PrintPartner => ({
  id: p.id,
  name: p.name,
  status: p.status as PartnerStatus,
  pauseReason: p.pause_reason,
  currency: p.currency,
  spec: {
    pageMultiple: p.page_multiple,
    bleedMm: Number(p.bleed_mm),
    trimWidthMm: p.trim_width_mm,
    trimHeightMm: p.trim_height_mm,
    sheetUm: p.sheet_um,
    coverUm: p.cover_um,
    imageDpi: p.image_dpi,
  },
  fileNote: p.file_note,
});

export const closedLast = (a: PartnerSeat, b: PartnerSeat): number => Number(a.partner.status === "closed") - Number(b.partner.status === "closed");
