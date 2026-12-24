// Ц8: чем закончилось действие в «Печати» — ?r=… . Ключ — хвост cd.p.r.*.
import type { PrintNote as Order } from "@/lib/centers/print";

/** А2: changed — сумма доплаты изменилась, пока смотрели на экран */
export type PrintNote = Order | "changed";

const PRINT_NOTES: Readonly<Record<PrintNote, boolean>> = { ordered: true, cancelled: true, empty: false, late: false, gone: false, closed: false, need_address: false, bad_copies: false, changed: false, err: false };
export const isPrintNote = (s: unknown): s is PrintNote => typeof s === "string" && Object.hasOwn(PRINT_NOTES, s);
export const isGood = (n: PrintNote): boolean => PRINT_NOTES[n];
