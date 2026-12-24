// Ц6: чем закончилось действие с передачей — ?r=… . Ключ — хвост ch.hand.r.*.
export const HAND_NOTES = ["handed", "refused", "revoked", "mailed", "bad_email", "many", "mail_err", "no_account", "gone", "demo", "deleting", "err"] as const;
export type HandNote = (typeof HAND_NOTES)[number];
export const isHandNote = (s: unknown): s is HandNote => (HAND_NOTES as readonly unknown[]).includes(s);
export const isGoodHandNote = (n: HandNote): boolean => n === "handed" || n === "refused" || n === "revoked" || n === "mailed";
