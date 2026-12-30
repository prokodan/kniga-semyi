import "server-only";
// П4 (docs/v3/PRINT.md §3.1): общее ручек «Печатная книга». Клиент шлёт только страну, вид и число экземпляров — цену считает сервер.
import { z } from "zod";
import { isCountry } from "@/components/print-family/countries";
import { AccessError } from "@/lib/db/access";
import { familyPrintOn } from "@/components/print-family/view";
import { COPIES_MAX, MAIN_ZONE, PRINT_KINDS } from "@/lib/print/types";

export const Country = z.string().refine(isCountry);
export const Kind = z.enum(PRINT_KINDS);
export const AskBody = z.object({ country: Country, kind: Kind, copies: z.number().int().min(1).max(COPIES_MAX) }).transform((b) => ({ ...b, zone: MAIN_ZONE }));

/** Флаг выключен или расчёта нет — ручек как будто нет. */
export function mustBeOn(): void {
  if (!familyPrintOn()) throw new AccessError("not_found", "Not found");
}
