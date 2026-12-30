// АВТОГЕНЕРАЦИЯ — не править руками: `npm run flags:gen` (scripts/flags-gen.mjs). Новый флаг = новый файл lib/flags/defs/<имя>.ts.
import type { FlagInfo } from "../info";
import account_nav from "./account_nav";
import accounts_v1 from "./accounts_v1";
import assembler_q1 from "./assembler_q1";
import audiobook_v1 from "./audiobook_v1";
import book_any_lang from "./book_any_lang";
import book_editions from "./book_editions";
import book_native_lang from "./book_native_lang";
import book_photos_v1 from "./book_photos_v1";
import books_nav from "./books_nav";
import bot_v2 from "./bot_v2";
import careful_talk from "./careful_talk";
import centers_v1 from "./centers_v1";
import consent_v3 from "./consent_v3";
import country_gate_v1 from "./country_gate_v1";
import design_v3 from "./design_v3";
import family_names from "./family_names";
import family_recipe from "./family_recipe";
import family_recipe_v2 from "./family_recipe_v2";
import family_region from "./family_region";
import family_tree from "./family_tree";
import files_enc from "./files_enc";
import i18n_v1 from "./i18n_v1";
import interview_kin from "./interview_kin";
import interview_lang_full from "./interview_lang_full";
import jobs_heavy from "./jobs_heavy";
import jobs_v2 from "./jobs_v2";
import kin_one_screen from "./kin_one_screen";
import kin_phrases from "./kin_phrases";
import kiosk_archive_v2 from "./kiosk_archive_v2";
import kiosk_show_v2 from "./kiosk_show_v2";
import landing_v3 from "./landing_v3";
import lang_change from "./lang_change";
import lang_kk from "./lang_kk";
import lang_live from "./lang_live";
import lang_tr from "./lang_tr";
import mail_lifecycle from "./mail_lifecycle";
import narrator_link from "./narrator_link";
import pay_one_screen from "./pay_one_screen";
import payments_v2 from "./payments_v2";
import photo_story_v1 from "./photo_story_v1";
import poll_backoff from "./poll_backoff";
import price_recheck from "./price_recheck";
import print_partners_v1 from "./print_partners_v1";
import promo_v1 from "./promo_v1";
import quality_loop from "./quality_loop";
import refund_second_book from "./refund_second_book";
import regions_v1 from "./regions_v1";
import repo_sql from "./repo_sql";
import review_v2 from "./review_v2";
import rod_discount from "./rod_discount";
import rod_v1 from "./rod_v1";
import send_on_done from "./send_on_done";
import spoken_en from "./spoken_en";
import spoken_kk from "./spoken_kk";
import spoken_ko from "./spoken_ko";
import spoken_mixed from "./spoken_mixed";
import spoken_tr from "./spoken_tr";
import spoken_uk from "./spoken_uk";
import staff_v1 from "./staff_v1";
import start_short from "./start_short";
import start_v3 from "./start_v3";
import steps_forward from "./steps_forward";
import support_email_change from "./support_email_change";
import tale_names from "./tale_names";
import tales_v2 from "./tales_v2";
import test_banner from "./test_banner";
import third_lang from "./third_lang";
import tree_order from "./tree_order";

export const DEFS = {
  account_nav,
  accounts_v1,
  assembler_q1,
  audiobook_v1,
  book_any_lang,
  book_editions,
  book_native_lang,
  book_photos_v1,
  books_nav,
  bot_v2,
  careful_talk,
  centers_v1,
  consent_v3,
  country_gate_v1,
  design_v3,
  family_names,
  family_recipe,
  family_recipe_v2,
  family_region,
  family_tree,
  files_enc,
  i18n_v1,
  interview_kin,
  interview_lang_full,
  jobs_heavy,
  jobs_v2,
  kin_one_screen,
  kin_phrases,
  kiosk_archive_v2,
  kiosk_show_v2,
  landing_v3,
  lang_change,
  lang_kk,
  lang_live,
  lang_tr,
  mail_lifecycle,
  narrator_link,
  pay_one_screen,
  payments_v2,
  photo_story_v1,
  poll_backoff,
  price_recheck,
  print_partners_v1,
  promo_v1,
  quality_loop,
  refund_second_book,
  regions_v1,
  repo_sql,
  review_v2,
  rod_discount,
  rod_v1,
  send_on_done,
  spoken_en,
  spoken_kk,
  spoken_ko,
  spoken_mixed,
  spoken_tr,
  spoken_uk,
  staff_v1,
  start_short,
  start_v3,
  steps_forward,
  support_email_change,
  tale_names,
  tales_v2,
  test_banner,
  third_lang,
  tree_order,
} as const satisfies Record<string, FlagInfo>;
