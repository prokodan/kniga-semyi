// Ц7: чем закончилось действие на «Ссылках» — ?r=… . Ключ — хвост cm.l.r.*.
export const LINK_NOTES = ["gift", "revoked", "community", "off", "need_name", "empty", "closed", "started", "gone", "err"] as const;
export type LinkNote = (typeof LINK_NOTES)[number];
export const isLinkNote = (s: unknown): s is LinkNote => (LINK_NOTES as readonly unknown[]).includes(s);
export const isGood = (n: LinkNote): boolean => n === "gift" || n === "revoked" || n === "community" || n === "off";
