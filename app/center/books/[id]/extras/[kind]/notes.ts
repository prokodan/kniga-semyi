// Ц9: какие допы бывают у книги центра и чем закончилось нажатие — ?r=… , слово — cx.e.r.*.
export const PAID_KINDS = ["tale", "audio", "lang"] as const;
export type PaidKind = (typeof PAID_KINDS)[number];
export const EXTRA_KINDS = ["little", ...PAID_KINDS] as const;
export type ExtraKind = (typeof EXTRA_KINDS)[number];
export const isExtraKind = (s: unknown): s is ExtraKind => (EXTRA_KINDS as readonly unknown[]).includes(s);
export const isPaidKind = (s: unknown): s is PaidKind => (PAID_KINDS as readonly unknown[]).includes(s);

const NOTES = ["ok", "started", "retried", "empty", "closed", "early", "busy", "agree", "check", "again", "err"] as const;
export type ExtraNote = (typeof NOTES)[number];
export const isExtraNote = (s: unknown): s is ExtraNote => (NOTES as readonly unknown[]).includes(s);
export const goodNote = (n: ExtraNote): boolean => n === "ok" || n === "started" || n === "retried";
