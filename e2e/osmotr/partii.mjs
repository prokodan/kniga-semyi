// Ф10: точные наборы флагов «прод + партии 1…N» для стенда. Порядок и причины — docs/FLAGS_LAUNCH.md; менять вместе с ним.
// Без зависимостей: читает и job plan (до npm ci), и настройки стенда.

/** FLAGS_ON прода 25.12.2026 (журнал smoke). Языки v2plus (lang_kk, lang_change, spoken_kk, spoken_mixed, tales_v2) включает сам код. */
export const PROD = [
  "accounts_v1", "assembler_q1", "bot_v2", "design_v3", "family_region", "files_enc", "jobs_heavy", "jobs_v2",
  "kiosk_archive_v2", "kiosk_show_v2", "landing_v3", "payments_v2", "poll_backoff", "staff_v1", "test_banner",
];

/** Партии по порядку включения. */
export const PARTII = [
  ["country_gate_v1", "interview_kin", "kin_phrases", "tree_order", "tale_names", "price_recheck", "send_on_done"],
  ["start_v3", "start_short", "account_nav", "steps_forward", "narrator_link", "book_editions", "pay_one_screen", "promo_v1", "mail_lifecycle", "family_recipe_v2", "audiobook_v1"],
  ["books_nav", "family_tree", "family_names", "kin_one_screen"],
  ["i18n_v1", "interview_lang_full", "book_any_lang", "lang_tr", "third_lang", "lang_live", "spoken_ko", "spoken_en", "spoken_uk", "spoken_tr", "careful_talk"],
  ["centers_v1", "rod_v1", "rod_discount"],
];

/** Вне партий: админка и поддержка, семьи их не видят. Включаются отдельно (docs/FLAGS_LAUNCH.md §8). */
export const SLUZHEBNYE = ["quality_loop", "review_v2", "support_email_change"];

/** Что включать нельзя: решение Данила, ждёт юриста или не включается списком. */
export const NELZYA = ["refund_second_book", "regions_v1", "book_native_lang", "consent_v3", "repo_sql", "family_recipe"];

/** Имя в поле flags: «партия 0» — прод сейчас, «партия 3» — прод и партии 1–3. Другое имя — null. */
export function nabor(name) {
  const n = /^партия (\d)$/.exec(String(name ?? "").trim())?.[1];
  if (n === undefined) return null;
  if (Number(n) > PARTII.length) throw new Error(`партий ${PARTII.length}, а не ${n}`);
  return [...PROD, ...PARTII.slice(0, Number(n)).flat()];
}
