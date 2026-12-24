// Ц8: чем закончилось действие в «Печати» — ?r=… . Ключ — хвост cd.p.r.*.
import type { PrintNote } from "@/lib/centers/print";

const PRINT_NOTES: Readonly<Record<PrintNote, boolean>> = { ordered: true, cancelled: true, empty: false, late: false, gone: false, closed: false, need_address: false, bad_copies: false, err: false };
export const isPrintNote = (s: unknown): s is PrintNote => typeof s === "string" && Object.hasOwn(PRINT_NOTES, s);
export const isGood = (n: PrintNote): boolean => PRINT_NOTES[n];
