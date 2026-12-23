// Какие колонки Рода читаем: одни и те же у живых строк (sql.ts) и отложенных (away.ts).
export const INVITE = ["id", "family_id", "anchor_person", "rod_id", "separate", "created_by", "created_at", "expires_at", "revoked_at", "used_at", "used_by"] as const;
export const MEMBER = ["rod_id", "family_id", "state", "mode", "sponsor_family", "hide_children", "requested_at", "joined_at"] as const;
export const LINK = ["id", "rod_id", "family_a", "person_a", "family_b", "person_b", "origin", "state", "proposed_family", "created_by", "confirmed_by", "created_at"] as const;
export const CLAIM = ["id", "rod_id", "family_id", "storyteller_id", "target_family", "target_person", "kin", "created_by", "created_at"] as const;
export const EXCLUSION = ["rod_id", "family_id", "account_id", "by_family", "created_at"] as const;
/** Порядок замка — один на все Роды: решение читает и меняет несколько Родов сразу, а меняют их редко. */
export const ROD_LOCK = "rod";
