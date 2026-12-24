// Ц7: чем закончилось действие на «Балансе» — ?r=… . Ключ — хвост cm.b.r.*.
export const BALANCE_NOTES = ["issued", "cancelled", "freed", "gone", "no_prices", "bad_qty", "changed", "closed", "free", "err"] as const;
export type BalanceNote = (typeof BALANCE_NOTES)[number];
export const isBalanceNote = (s: unknown): s is BalanceNote => (BALANCE_NOTES as readonly unknown[]).includes(s);
export const isGood = (n: BalanceNote): boolean => n === "issued" || n === "cancelled" || n === "freed";
