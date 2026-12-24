// Ц8: чем закончилось действие в «Помощи» — ?r=… . Ключ — хвост cd.h.r.*.
import type { HelpNote } from "@/lib/centers/tickets";

const HELP_NOTES: Readonly<Record<HelpNote, boolean>> = { sent: true, closed: true, need_text: false, long: false, gone: false, err: false };
export const isHelpNote = (s: unknown): s is HelpNote => typeof s === "string" && Object.hasOwn(HELP_NOTES, s);
export const isGood = (n: HelpNote): boolean => HELP_NOTES[n];
