// СГЕНЕРИРОВАНО: npm run db:types (scripts/db-types.ts ← supabase/migrations через PGlite). Руками не править.
// Типы значений — как отдаёт слой lib/db/sql (parsers.ts): int8 → number, timestamptz → строка ISO, numeric → строка.
// ColumnType<чтение, вставка, обновление>: jsonb пишется только через json(v), время — строкой ISO или Date.
import type { ColumnType, Generated, GeneratedAlways } from "kysely";
import type { JsonParam, JsonValue } from "./core";

export type Timestamp = ColumnType<string, string | Date, string | Date>;
export type Numeric = ColumnType<string, string | number, string | number>;
export type Json = ColumnType<JsonValue, JsonParam, JsonParam>;

export interface AccessLog {
  id: GeneratedAlways<number>;
  at: ColumnType<string, string | Date | undefined, string | Date>;
  actor_kind: string;
  actor_id: string;
  family_id: string | null;
  action: string;
  resource: string | null;
  reason_code: string | null;
  ticket: string | null;
  ip_hash: string | null;
}

export interface AccountIndex {
  login_hmac: string;
  region: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface Accounts {
  id: Generated<string>;
  email_hmac: string;
  email_enc: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  last_login_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  deleted_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  email_bounced_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  mail_reminders_off_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  google_sub_hmac: string | null;
  name_enc: string | null;
}

export interface AiCache {
  input_hash: string;
  step: string;
  provider: string;
  model: string;
  output: Json;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  family_id: string | null;
  expires_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface AiProviders {
  provider: string;
  enabled: Generated<boolean>;
  paid: Generated<boolean>;
  daily_budget_usd: ColumnType<string | null, string | number | null, string | number | null>;
  monthly_budget_usd: ColumnType<string | null, string | number | null, string | number | null>;
  cooldown_minutes: Generated<number>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface AiRoutes {
  step: string;
  providers: Json;
  pinned_provider: string | null;
  timeout_ms: Generated<number>;
  enabled: Generated<boolean>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface AiUsage {
  id: GeneratedAlways<number>;
  step: string;
  provider: string;
  model: string;
  status: string;
  input_tokens: number | null;
  output_tokens: number | null;
  audio_seconds: ColumnType<string | null, string | number | null, string | number | null>;
  images: number | null;
  cost_usd: ColumnType<string, string | number | undefined, string | number>;
  latency_ms: number | null;
  error: string | null;
  story_id: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  env: Generated<string>;
  family_id: string | null;
}

export interface AppSettings {
  key: string;
  value: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface AudiobookLocks {
  key: string;
  until: Timestamp;
}

export interface AudiobookShares {
  family_id: string;
  rev: Generated<number>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface AudiobookTtsDays {
  day: string;
  spent_usd: ColumnType<string, string | number | undefined, string | number>;
  calls: Generated<number>;
  chars: Generated<number>;
  alerted_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  provider_alerted_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface Audiobooks {
  id: Generated<string>;
  family_id: string;
  lang: string;
  track: string;
  status: Generated<string>;
  voice: string | null;
  edition: string | null;
  confirmed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  chapters: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  chapters_total: Generated<number>;
  chapters_done: Generated<number>;
  duration_sec: number | null;
  redo_count: Generated<number>;
  attempts: Generated<number>;
  error: string | null;
  ready_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  added_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  ver: Generated<number>;
  live: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
}

export interface AuthCodes {
  id: Generated<string>;
  email_hmac: string;
  code_hmac: string;
  challenge_hmac: string;
  purpose: string;
  family_id: string | null;
  attempts: Generated<number>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  expires_at: Timestamp;
  used_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  ip_hash: string | null;
}

export interface AuthRate {
  id: GeneratedAlways<number>;
  scope: string;
  key_hash: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface AuthSessions {
  id: Generated<string>;
  account_id: string;
  token_hash: string;
  device: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  last_seen_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  reauth_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  expires_at: Timestamp;
  max_expires_at: Timestamp;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface BookChapters {
  id: Generated<string>;
  family_id: string;
  storyteller_id: string;
  block: string;
  lang: Generated<string>;
  title: string | null;
  text: string | null;
  story_order: Generated<string[]>;
  captions: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  epigraph: string | null;
  source_hash: string;
  scores: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  checks: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  gaps: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  status: Generated<string>;
  error: string | null;
  attempts: Generated<number>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  link: string | null;
  link_hash: string | null;
  review: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
  manual: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
}

export interface BookLangConsents {
  id: Generated<string>;
  family_id: string;
  storyteller_id: string | null;
  reason: string;
  from_langs: string[];
  langs: string[];
  text: string;
  agreed_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface BookPhotos {
  id: Generated<string>;
  family_id: string;
  slot: string | null;
  in_print: Generated<boolean>;
  story_id: string | null;
  session_id: string | null;
  storyteller_id: string | null;
  screen_path: string;
  print_path: string;
  width: number;
  height: number;
  bytes: number;
  sha256: string;
  caption: string | null;
  caption_lang: string | null;
  captions: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  removed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface Books {
  id: Generated<string>;
  family_id: string;
  status: Generated<"draft" | "building" | "ready" | "failed">;
  title: string | null;
  cover: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  pdf_url: string | null;
  page_count: number | null;
  error: string | null;
  built_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface BotSettings {
  chat_id: number;
  prefs: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface BotUsers {
  tg_id: number;
  name: string;
  github_login: string | null;
  role: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface BreakGlassGrants {
  id: Generated<string>;
  family_id: string;
  requested_by: string;
  reason_code: string;
  ticket: string | null;
  requested_at: ColumnType<string, string | Date | undefined, string | Date>;
  not_before: Timestamp;
  approved_by: string | null;
  self_approved: Generated<boolean>;
  opened_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  expires_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  closed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  closed_by: string | null;
  close_reason: string | null;
}

export interface ChapterRefresh {
  family_id: string;
  storyteller_id: string;
  block: string;
  first_marked_at: ColumnType<string, string | Date | undefined, string | Date>;
  due_at: ColumnType<string, string | Date | undefined, string | Date>;
  reasons: Generated<string[]>;
  running_until: ColumnType<string | null, string | Date | null, string | Date | null>;
  rerun: Generated<boolean>;
  run_id: string | null;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface CountryGateDaily {
  day: string;
  country: string;
  shown: Generated<number>;
}

export interface DemoOrders {
  id: Generated<string>;
  family_id: string;
  product: string;
  amount_kzt: number;
  extras: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  status: Generated<"created" | "paid_demo" | "cancelled">;
  provider: Generated<string>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  paid_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface EmailChanges {
  id: Generated<string>;
  account_id: string;
  session_id: string;
  new_email_hmac: string;
  new_email_enc: string;
  old_code_hmac: string;
  new_code_hmac: string;
  attempts: Generated<number>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  expires_at: Timestamp;
  used_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface Entitlements {
  id: Generated<string>;
  family_id: string;
  sku: string;
  source: string;
  order_id: string | null;
  granted_at: ColumnType<string, string | Date | undefined, string | Date>;
  ends_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  revoke_reason: string | null;
}

export interface Extras {
  id: Generated<string>;
  family_id: string;
  type: string;
  status: Generated<string>;
  data: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface Families {
  id: Generated<string>;
  name: string;
  access_token: Generated<string | null>;
  gift_date: string | null;
  source: Generated<"family" | "kiosk">;
  contact: string | null;
  archive_consent: Generated<boolean>;
  is_demo: Generated<boolean>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  labs: Generated<string[]>;
  book_langs: Generated<string[]>;
  culture_packs: Generated<string[]>;
  welcome_autoplayed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  welcome_done_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  region: string | null;
  data_region: Generated<string>;
  owner_claimed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  deletion_scheduled_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  deletion_by: string | null;
  export_requested_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  export_ready_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  export_failed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  export_failed_reason: string | null;
  write_locked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  moved_to: string | null;
  moved_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  narrator_tree_by: string | null;
}

export interface FamilyConsents {
  id: Generated<string>;
  family_id: string;
  storyteller_id: string | null;
  kind: Generated<string>;
  policy_version: string;
  consent_version: string;
  method: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  action: Generated<string>;
}

export interface FamilyDecisions {
  id: Generated<string>;
  family_id: string;
  kind: string;
  key: string;
  choice: string | null;
  payload: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  decided_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface FamilyEntities {
  id: Generated<string>;
  family_id: string;
  kind: string;
  name_ru: string;
  name_ko: string | null;
  description: string | null;
  story_ids: Generated<string[]>;
  source: Generated<string>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  birth_year: number | null;
  death_year: number | null;
  gender: string | null;
  same_as: string | null;
  photo_url: string | null;
  name_kk: string | null;
  birth_place: string | null;
  deceased: Generated<boolean>;
}

export interface FamilyIndex {
  family_id: string;
  region: string;
  epoch: Generated<number>;
  state: Generated<string>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface FamilyInvites {
  id: Generated<string>;
  family_id: string;
  email_hmac: string;
  email_enc: string;
  code_hmac: string;
  role: Generated<string>;
  invited_by: string | null;
  attempts: Generated<number>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  expires_at: Timestamp;
  accepted_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  accepted_by: string | null;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface FamilyMembers {
  family_id: string;
  account_id: string;
  role: string;
  invited_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  merge_pending_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface FamilyMoveEvents {
  id: GeneratedAlways<number>;
  move_id: string;
  at: ColumnType<string, string | Date | undefined, string | Date>;
  from_state: string | null;
  to_state: string;
  step: string | null;
  actor_kind: string;
  code: string | null;
}

export interface FamilyMoves {
  id: Generated<string>;
  family_id: string;
  from_region: string;
  to_region: string;
  state: Generated<string>;
  step: Generated<string>;
  cursor: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  chain: Generated<string>;
  rollback: Generated<boolean>;
  version: Generated<number>;
  reason: string | null;
  actor_kind: string;
  request_code: string;
  report: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  locked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  switched_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  purge_after: ColumnType<string | null, string | Date | null, string | Date | null>;
  finished_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  merged_accounts: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
}

export interface FamilyPayers {
  family_id: string;
  payer_family_id: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface FamilyRelations {
  id: Generated<string>;
  family_id: string;
  from_entity_id: string;
  to_entity_id: string;
  kind: string;
  source: Generated<string>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface FamilySpellings {
  id: Generated<string>;
  family_id: string;
  entity_id: string | null;
  from_ru: string | null;
  to_ru: string | null;
  from_ko: string | null;
  to_ko: string | null;
  source: Generated<string>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface FamilyTokens {
  id: Generated<string>;
  family_id: string;
  token_hash: string;
  kind: Generated<string>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  last_used_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  account_id: string | null;
}

export interface FamilyVoices {
  id: Generated<string>;
  family_id: string;
  link_id: string | null;
  status: Generated<string>;
  lang: string | null;
  mime: string;
  duration_sec: number;
  consent_version: string;
  consent_at: Timestamp;
  owner_key_hash: string;
  attempts: Generated<number>;
  error: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface FamilyWordVoice {
  id: Generated<string>;
  family_id: string;
  word: string;
  word_key: string;
  lang: Generated<string>;
  say: string;
  source: Generated<string>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface Feedback {
  id: Generated<string>;
  family_short: string | null;
  page: string;
  kind: string;
  message: Generated<string>;
  device: Generated<string>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface Jobs {
  id: Generated<string>;
  kind: string;
  key: string;
  payload: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  status: Generated<string>;
  available_at: ColumnType<string, string | Date | undefined, string | Date>;
  attempts: Generated<number>;
  max_attempts: Generated<number>;
  locked_by: string | null;
  last_error: string | null;
  result: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  finished_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface KinLinks {
  id: Generated<string>;
  family_id: string;
  token_hash: string;
  scope: Generated<string>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  last_used_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface KinQuestions {
  id: Generated<string>;
  family_id: string;
  storyteller_id: string | null;
  question_enc: string;
  asker_enc: string;
  asker_age: number | null;
  lang: string | null;
  status: Generated<string>;
  verdict: Generated<string>;
  answer_story_id: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  removed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface KioskVolunteers {
  id: Generated<string>;
  name: string;
  active: Generated<boolean>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  org_id: string | null;
  code_hmac: string | null;
  code_set_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface MailLifecycle {
  account_id: string;
  family_id: string;
  type: string;
  sent_at: ColumnType<string, string | Date | undefined, string | Date>;
  times: Generated<number>;
}

export interface MailLog {
  id: GeneratedAlways<number>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  template: string;
  to_hmac: string;
  driver: string;
  status: string;
  attempt: Generated<number>;
  error_code: string | null;
  message_id: string | null;
}

export interface Orders {
  id: Generated<string>;
  number: GeneratedAlways<number>;
  family_id: string;
  account_id: string | null;
  org_ref: string | null;
  mode: Generated<string>;
  status: Generated<string>;
  items: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  amount_kzt: number;
  discount_kzt: Generated<number>;
  currency: Generated<string>;
  price_version: string;
  discount_rule: string | null;
  provider: string;
  provider_ref: string | null;
  idempotency_key: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  paid_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  refunded_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  refund_requested_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  refund_request_reason: string | null;
  open_key: string | null;
  print_stage: string | null;
  print_stage_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  number_region: string | null;
  refunded_kzt: Generated<number>;
}

export interface OrgAccessRequests {
  id: Generated<string>;
  org_book_id: string;
  want_staff: Generated<boolean>;
  want_screen: Generated<boolean>;
  asked_by: string | null;
  asked_at: ColumnType<string, string | Date | undefined, string | Date>;
  answer: string | null;
  answered_by: string | null;
  answered_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface OrgBalance {
  org_id: string;
  unit: string;
  available: Generated<number>;
  held: Generated<number>;
  warned_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface OrgBalanceLog {
  id: GeneratedAlways<number>;
  org_id: string;
  unit: string;
  kind: string;
  d_available: number;
  d_held: number;
  after_available: number;
  after_held: number;
  idem: string;
  org_book_id: string | null;
  link_id: string | null;
  invoice_id: string | null;
  actor: string;
  reason: string | null;
  at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface OrgBooks {
  id: Generated<string>;
  org_id: string;
  number: number;
  family_id: string | null;
  origin: string;
  plan: Generated<string>;
  custody: Generated<string>;
  link_open: Generated<boolean>;
  show_staff: Generated<boolean>;
  show_screen: Generated<boolean>;
  paid: Generated<string>;
  parent_id: string | null;
  parent_person: string | null;
  volunteer_id: string | null;
  asked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  idem: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  first_chapter_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  handed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  detached_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  closed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  charge_family_id: string | null;
}

export interface OrgBrand {
  org_id: string;
  logo_path: string | null;
  color: Generated<string>;
  greeting: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  langs: Generated<string[]>;
  packs: Generated<string[]>;
  idle: Generated<string>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface OrgDays {
  id: Generated<string>;
  org_id: string;
  tablet_id: string;
  volunteer_id: string | null;
  opened_at: ColumnType<string, string | Date | undefined, string | Date>;
  closes_at: Timestamp;
  closed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  closed_by: string | null;
}

export interface OrgElders {
  id: Generated<string>;
  org_id: string;
  name_enc: string;
  phone_enc: string | null;
  visit_on: string | null;
  volunteer_id: string | null;
  status: Generated<string>;
  agreed_at: ColumnType<string, string | Date | undefined, string | Date>;
  agreed_by: string | null;
  org_book_id: string | null;
  delete_after: string;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  parent_id: string | null;
  parent_person: string | null;
  birth_year: number | null;
}

export interface OrgEvents {
  id: GeneratedAlways<number>;
  org_id: string;
  actor_kind: string;
  actor_ref: string | null;
  action: string;
  ref: string | null;
  at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface OrgFamilies {
  family_id: string;
  org_ref: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  link_id: string | null;
}

export interface OrgHandoverBooks {
  handover_id: string;
  org_book_id: string;
}

export interface OrgHandovers {
  id: Generated<string>;
  org_id: string;
  kind: string;
  token_hmac: string;
  status: Generated<string>;
  claimed_account: string | null;
  claimed_name_enc: string | null;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  opened_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  claimed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  confirmed_by: string | null;
  confirmed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  expires_at: Timestamp;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface OrgInvites {
  id: Generated<string>;
  org_id: string;
  email_hmac: string;
  email_enc: string;
  role: string;
  token_hmac: string;
  expires_at: Timestamp;
  accepted_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface OrgInvoices {
  id: Generated<string>;
  org_id: string;
  number: GeneratedAlways<number>;
  lines: Json;
  total_kzt: number;
  status: Generated<string>;
  demo: Generated<boolean>;
  idem: string;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  paid_by: string | null;
  paid_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  cancelled_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface OrgLinks {
  id: Generated<string>;
  org_id: string;
  kind: string;
  token_hmac: string;
  recipient_enc: string | null;
  status: Generated<string>;
  org_book_id: string | null;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  opened_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  started_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  spent_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface OrgMembers {
  org_id: string;
  account_id: string;
  role: string;
  title: string | null;
  added_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  removed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface OrgPrices {
  org_ref: string;
  sku: string;
  amount_kzt: number;
  valid_from: ColumnType<string, string | Date | undefined, string | Date>;
  valid_to: ColumnType<string | null, string | Date | null, string | Date | null>;
  note: string | null;
  min_qty: Generated<number>;
}

export interface OrgPrints {
  id: Generated<string>;
  org_id: string;
  org_book_id: string;
  copies: number;
  delivery_enc: string;
  status: Generated<string>;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  changed_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface OrgShowConsents {
  id: GeneratedAlways<number>;
  org_book_id: string;
  staff: boolean;
  screen: boolean;
  by: string;
  text_version: string;
  at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface OrgTabletCodes {
  id: Generated<string>;
  org_id: string;
  code_hmac: string;
  name: string;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  expires_at: Timestamp;
  used_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface OrgTablets {
  id: Generated<string>;
  org_id: string;
  name: string;
  token_hash: string;
  mode: Generated<string>;
  day_id: string | null;
  family_id: string | null;
  bad_codes: Generated<number>;
  paused_until: ColumnType<string | null, string | Date | null, string | Date | null>;
  paired_by: string | null;
  paired_at: ColumnType<string, string | Date | undefined, string | Date>;
  last_seen_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  revoked_by: string | null;
}

export interface OrgTicketMessages {
  id: Generated<string>;
  ticket_id: string;
  author: string;
  author_ref: string;
  body_enc: string;
  at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface OrgTickets {
  id: Generated<string>;
  org_id: string;
  number: GeneratedAlways<number>;
  topic: string;
  status: Generated<string>;
  org_book_id: string | null;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  answered_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  closed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface Orgs {
  id: string;
  name: string;
  kind: Generated<string>;
  country: string;
  city: string | null;
  status: Generated<string>;
  contact_enc: string | null;
  data_region: Generated<string>;
  tz: Generated<string>;
  billing: Generated<string>;
  pin_login: Generated<boolean>;
  book_seq: Generated<number>;
  setup_step: Generated<number>;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  submitted_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  active_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  leaving_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  closed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  decline_reason: string | null;
}

export interface OwnerTransfers {
  id: Generated<string>;
  family_id: string;
  from_account: string;
  to_account: string;
  token_hmac: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  expires_at: Timestamp;
  confirmed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  cancelled_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  cancel_reason: string | null;
}

export interface PayerIndex {
  family_id: string;
  payer_hmac: string;
  region: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PaymentEvents {
  id: GeneratedAlways<number>;
  provider: string;
  event_id: string;
  order_id: string | null;
  kind: string;
  amount_kzt: number | null;
  body_hash: string;
  received_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PersonLinks {
  id: Generated<string>;
  scope: Generated<string>;
  family_a: string;
  person_a: string;
  family_b: string;
  person_b: string;
  origin: string;
  state: Generated<string>;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PersonRequests {
  id: Generated<string>;
  family_id: string;
  person_id: string | null;
  state: Generated<string>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  owner_due_at: Timestamp;
  reminded_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  decided_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  answered_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  notified_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface PinAttempts {
  id: GeneratedAlways<number>;
  scope: string;
  ip_hash: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface Prices {
  sku: string;
  kind: string;
  region: Generated<string>;
  currency: Generated<string>;
  amount_kzt: number;
  active: Generated<boolean>;
  version: string;
  valid_from: ColumnType<string, string | Date | undefined, string | Date>;
  valid_to: ColumnType<string | null, string | Date | null, string | Date | null>;
  note: string | null;
}

export interface PrintAccess {
  id: GeneratedAlways<number>;
  print_order_id: string;
  partner_id: string | null;
  side: string;
  actor: string;
  what: string;
  at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintDeliveries {
  order_id: string;
  family_id: string;
  delivery_enc: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  country: string | null;
  zone: string | null;
}

export interface PrintFiles {
  id: Generated<string>;
  family_id: string;
  kind: string;
  lang: string;
  book_hash: string;
  spec: Json;
  status: Generated<string>;
  block_path: string | null;
  cover_path: string | null;
  pages: number | null;
  pages_bw: number | null;
  pages_color: number | null;
  pages_photo: number | null;
  pages_blank: number | null;
  photos: Generated<number>;
  photos_small: Generated<number>;
  spine_mm: ColumnType<string | null, string | number | null, string | number | null>;
  bytes: number | null;
  sha256: string | null;
  attempts: Generated<number>;
  error: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  ready_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  confirmed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  confirmed_by: string | null;
  used_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface PrintInterest {
  country: string;
  family_id: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  notified_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface PrintInvites {
  id: Generated<string>;
  partner_id: string;
  email_hmac: string;
  email_enc: string;
  role: string;
  token_hmac: string;
  expires_at: Timestamp;
  accepted_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintLog {
  id: GeneratedAlways<number>;
  partner_id: string | null;
  side: string;
  actor: string | null;
  action: string;
  ref: string | null;
  at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintMembers {
  partner_id: string;
  account_id: string;
  role: string;
  added_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  removed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface PrintMessages {
  id: Generated<string>;
  print_order_id: string;
  partner_id: string;
  side: string;
  actor: string | null;
  body: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintOrderEvents {
  id: GeneratedAlways<number>;
  print_order_id: string;
  action: string;
  from_status: string | null;
  to_status: string;
  side: string;
  actor: string | null;
  partner_id: string | null;
  reason: string | null;
  key: string;
  at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintOrderMoney {
  print_order_id: string;
  quote_id: string | null;
  tariff_id: string | null;
  rule_id: string | null;
  price_kzt: number;
  discount_kzt: Generated<number>;
  credit_kzt: Generated<number>;
  paid_kzt: number;
  cost_kzt: number;
  profit_kzt: number;
  snapshot: Json;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintOrders {
  id: Generated<string>;
  number: GeneratedAlways<number>;
  source: string;
  order_id: string | null;
  org_print_id: string | null;
  family_id: string | null;
  org_ref: string | null;
  demo: Generated<boolean>;
  country: string;
  zone: Generated<string>;
  kind: string;
  copies: number;
  file_id: string | null;
  pages: number | null;
  pages_bw: number | null;
  pages_color: number | null;
  pages_photo: number | null;
  partner_id: string | null;
  tariff_id: string | null;
  partner_sum: ColumnType<string | null, string | number | null, string | number | null>;
  partner_currency: string | null;
  lead_days: number | null;
  status: Generated<string>;
  rev: Generated<number>;
  reprints: Generated<number>;
  over_package: Generated<boolean>;
  tracking: string | null;
  carrier: string | null;
  due_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  assigned_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  accepted_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  printing_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  ready_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  sent_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  delivered_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  changed_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintPartnerCountries {
  partner_id: string;
  country: string;
  kind: string;
  priority: Generated<number>;
  active: Generated<boolean>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintPartners {
  id: Generated<string>;
  name: string;
  status: Generated<string>;
  pause_reason: string | null;
  currency: Generated<string>;
  page_multiple: Generated<number>;
  bleed_mm: ColumnType<string, string | number | undefined, string | number>;
  trim_width_mm: Generated<number>;
  trim_height_mm: Generated<number>;
  sheet_um: Generated<number>;
  cover_um: Generated<number>;
  image_dpi: Generated<number>;
  file_note: string | null;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintPayouts {
  partner_id: string;
  month: string;
  currency: string;
  orders: Generated<number>;
  copies: Generated<number>;
  sum: ColumnType<string, string | number | undefined, string | number>;
  surcharges: ColumnType<string, string | number | undefined, string | number>;
  status: Generated<string>;
  closed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  paid_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  paid_by: string | null;
  note: string | null;
}

export interface PrintPriceRules {
  id: Generated<string>;
  scope: string;
  country: string;
  kind: string;
  version: number;
  mode: string;
  fixed_kzt: number | null;
  fixed_copy_kzt: number | null;
  profit_kzt: number;
  copy_profit_kzt: number;
  digital_cost_kzt: number;
  acquiring_bp: Generated<number>;
  turnover_bp: Generated<number>;
  vat_mode: Generated<string>;
  vat_bp: Generated<number>;
  round_step: Generated<number>;
  round_tail: Generated<number>;
  min_price_kzt: number;
  max_price_kzt: number;
  min_profit_kzt: number;
  package_pages: number | null;
  set_extra_kzt: number | null;
  quote_days: Generated<number>;
  rate_days: Generated<number>;
  valid_from: ColumnType<string, string | Date | undefined, string | Date>;
  author: string | null;
  note: string | null;
  reverts: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintQuotes {
  id: Generated<string>;
  family_id: string;
  country: string;
  zone: Generated<string>;
  kind: string;
  copies: Generated<number>;
  file_id: string | null;
  status: Generated<string>;
  review_reason: string | null;
  first_kzt: number | null;
  copy_kzt: number | null;
  total_kzt: number | null;
  partner_id: string | null;
  tariff_id: string | null;
  rule_id: string;
  snapshot: Json;
  expires_at: Timestamp;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintRates {
  id: GeneratedAlways<number>;
  currency: string;
  kzt_per_unit: Numeric;
  as_of: string;
  author: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintSurcharges {
  id: Generated<string>;
  print_order_id: string;
  partner_id: string;
  amount: Numeric;
  currency: string;
  amount_kzt: number | null;
  reason: string;
  status: Generated<string>;
  asked_by: string | null;
  decided_by: string | null;
  decided_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintTariffs {
  id: Generated<string>;
  partner_id: string;
  country: string;
  kind: string;
  version: number;
  status: Generated<string>;
  proposed_by: string;
  author: string | null;
  reply_to: string | null;
  currency: Generated<string>;
  vat_included: Generated<boolean>;
  vat_bp: Generated<number>;
  lead_days: number;
  min_pages: number;
  max_pages: number;
  body: Json;
  comment: string | null;
  valid_from: ColumnType<string | null, string | Date | null, string | Date | null>;
  valid_to: ColumnType<string | null, string | Date | null, string | Date | null>;
  decided_by: string | null;
  decided_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PrintWarnings {
  print_order_id: string;
  kind: string;
  due_at: Timestamp;
  sent_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface ProductEvents {
  id: GeneratedAlways<number>;
  family_id: string;
  kind: string;
  props: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PromoAttempts {
  id: GeneratedAlways<number>;
  key_hash: string;
  ok: boolean;
  at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PromoCampaigns {
  id: Generated<string>;
  slug: string | null;
  kind: string;
  title: string;
  discount_kind: string;
  discount_value: Generated<number>;
  skus: Generated<string[]>;
  gift_sku: string | null;
  starts_at: ColumnType<string, string | Date | undefined, string | Date>;
  ends_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  max_uses: number | null;
  budget_kzt: number | null;
  budget_used_kzt: Generated<number>;
  first_purchase_only: Generated<boolean>;
  allow_free_print: Generated<boolean>;
  active: Generated<boolean>;
  created_by: Generated<string>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PromoCodes {
  id: Generated<string>;
  campaign_id: string;
  code_hash: string;
  code_text: string | null;
  email_hash: string | null;
  holder_hash: string | null;
  max_uses: number | null;
  uses: Generated<number>;
  active: Generated<boolean>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface PromoRedemptions {
  id: Generated<string>;
  code_id: string;
  campaign_id: string;
  family_id: string;
  account_id: string | null;
  order_id: string | null;
  status: Generated<string>;
  discount_kzt: Generated<number>;
  device_hash: string | null;
  ip_hash: string | null;
  reserved_at: ColumnType<string, string | Date | undefined, string | Date>;
  expires_at: Timestamp;
  consumed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  released_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface QualityDigestItems {
  item_id: string;
  feedback_at: Timestamp;
  digest_id: string | null;
  findings: Generated<number>;
  analyzed_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface QualityDigests {
  id: Generated<string>;
  trigger: Generated<string>;
  status: Generated<string>;
  items_seen: Generated<number>;
  items_analyzed: Generated<number>;
  findings_new: Generated<number>;
  findings_merged: Generated<number>;
  calls: Generated<number>;
  cost_usd: ColumnType<string, string | number | undefined, string | number>;
  proposed: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  error: string | null;
  started_at: ColumnType<string, string | Date | undefined, string | Date>;
  finished_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface QualityFindings {
  id: Generated<string>;
  feedback_id: string | null;
  feedback_ids: Generated<string[]>;
  item_ids: Generated<string[]>;
  link_ids: Generated<string[]>;
  pair: string;
  component: string;
  severity: Generated<string>;
  summary: string;
  evidence: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  fix: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  fingerprint: string;
  count: Generated<number>;
  status: Generated<string>;
  proposal_id: string | null;
  digest_id: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  decision: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
}

export interface QualityItems {
  id: Generated<string>;
  run_id: string;
  position: Generated<number>;
  title: string | null;
  src_text: string;
  out_text: string;
  lang_from: string;
  lang_to: string;
  step: Generated<string>;
  focus_terms: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface QualityPersonas {
  id: Generated<string>;
  pair: string;
  pack: Generated<string>;
  name: string;
  bio: string;
  speech_style: Generated<string>;
  tags: Generated<string[]>;
  status: Generated<string>;
  source: Generated<string>;
  seed_key: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface QualityProposals {
  id: Generated<string>;
  pair: string;
  findings: Generated<string[]>;
  components: Generated<string[]>;
  branch: string | null;
  pr_number: number | null;
  pr_url: string | null;
  files: Generated<string[]>;
  issues: Generated<number[]>;
  summary: Generated<string>;
  eval_before: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
  eval_after: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
  status: Generated<string>;
  reject_reason: string | null;
  trigger: Generated<string>;
  run_id: string | null;
  error: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface QualityRuns {
  id: Generated<string>;
  kind: string;
  ref_id: string;
  pair: string;
  commit_sha: string | null;
  prompt_versions: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  models: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  env: Generated<string>;
  status: Generated<string>;
  calls: Generated<number>;
  cost_usd: ColumnType<string, string | number | undefined, string | number>;
  error: string | null;
  batch: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface QualityTexts {
  id: Generated<string>;
  pair: string;
  persona_id: string | null;
  event: Generated<string>;
  text_src: string;
  nuance_tags: Generated<string[]>;
  focus_terms: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  status: Generated<string>;
  source: Generated<string>;
  seed_key: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface Refunds {
  id: Generated<string>;
  order_id: string;
  amount_kzt: number;
  reason_code: string;
  status: Generated<string>;
  provider_refund_id: string | null;
  requested_by: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  done_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface RegionDefaults {
  country: string;
  region_id: Generated<string>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface ReviewContacts {
  link_id: string;
  email_enc: string;
  email_hmac: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface ReviewFeedback {
  id: Generated<string>;
  item_id: string;
  paragraph: Generated<number>;
  edited_text: string | null;
  ratings: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  comment: string | null;
  skipped: Generated<boolean>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  terms: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
}

export interface ReviewItems {
  id: Generated<string>;
  link_id: string;
  position: Generated<number>;
  kind: string;
  source_lang: string;
  target_lang: string;
  title: string | null;
  source_text: string;
  model_text: string;
  prompt_version: string | null;
  persona: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  focus_terms: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
  item_ref: string | null;
}

export interface ReviewLinks {
  id: Generated<string>;
  token_hash: string;
  pair: string;
  mode: Generated<string>;
  reviewer_label: string;
  items_set: string;
  expires_at: Timestamp;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  kind: string | null;
  criteria: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
  ui_lang: string | null;
  completed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface ReviewRewardHolders {
  holder: string;
  accepted: Generated<number>;
  since_full: Generated<number>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface ReviewRewards {
  link_id: string;
  accepted_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  accepted_by: string | null;
  status: string | null;
  holder: string | null;
  label: string | null;
  counted: Generated<boolean>;
  mail_h: string | null;
  mail_enc: string | null;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface RodAway {
  family_id: string;
  home_region: string;
  rods: Generated<number>;
  kin: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  since: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface RodConsents {
  id: Generated<string>;
  family_id: string;
  person_id: string | null;
  kind: string;
  text_version: string;
  account_id: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface RodCredits {
  id: Generated<string>;
  account_id: string;
  family_id: string;
  rod_id: string | null;
  order_id: string;
  amount_kzt: number;
  state: Generated<string>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  activated_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  expires_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  used_order_id: string | null;
  held_until: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface RodDiscounts {
  id: Generated<string>;
  rod_id: string;
  family_id: string | null;
  order_id: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  sponsor_family: string | null;
  sponsor_account: string | null;
  account_id: string | null;
  held_until: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface RodEvents {
  id: Generated<string>;
  type: string;
  rod_id: string | null;
  family_id: string;
  about_family: string | null;
  people: number | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  notified_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface RodExclusions {
  rod_id: string;
  family_id: string;
  account_id: string | null;
  by_family: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface RodHidden {
  family_id: string;
  person_id: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface RodHintBlocks {
  family_id: string;
  from_family: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface RodHints {
  id: Generated<string>;
  rod_id: string;
  from_family: string;
  to_family: string;
  person_id: string;
  text_enc: string;
  state: Generated<string>;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  decided_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface RodInvites {
  id: Generated<string>;
  family_id: string;
  anchor_person: string;
  rod_id: string | null;
  separate: Generated<boolean>;
  token_hash: string;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  expires_at: Timestamp;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  used_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  used_by: string | null;
}

export interface RodKinClaims {
  id: Generated<string>;
  rod_id: string;
  family_id: string;
  storyteller_id: string;
  target_family: string;
  target_person: string;
  kin: string;
  created_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface RodLinks {
  id: Generated<string>;
  rod_id: string;
  family_a: string;
  person_a: string;
  family_b: string;
  person_b: string;
  origin: string;
  state: Generated<string>;
  proposed_family: string | null;
  created_by: string | null;
  confirmed_by: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface RodMembers {
  rod_id: string;
  family_id: string;
  state: Generated<string>;
  mode: Generated<string>;
  sponsor_family: string | null;
  hide_children: Generated<boolean>;
  requested_at: ColumnType<string, string | Date | undefined, string | Date>;
  joined_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface RodParked {
  family_id: string;
  rod_id: string;
  data: Json;
  told: Generated<boolean>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface Rods {
  id: Generated<string>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface Sessions {
  id: Generated<string>;
  family_id: string;
  storyteller_id: string;
  mode: Generated<"family" | "kiosk">;
  volunteer_id: string | null;
  state: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  started_at: ColumnType<string, string | Date | undefined, string | Date>;
  ended_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface Staff {
  id: Generated<string>;
  email_hmac: string;
  email_enc: string;
  role: string;
  active: Generated<boolean>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  created_by: string;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_by: string;
}

export interface Stories {
  id: Generated<string>;
  family_id: string;
  storyteller_id: string;
  session_id: string | null;
  question_id: string | null;
  block: string | null;
  audio_url: string | null;
  duration_sec: ColumnType<string | null, string | number | null, string | number | null>;
  transcript: string | null;
  text_ru: string | null;
  text_ko: string | null;
  title: string | null;
  title_ko: string | null;
  quote: string | null;
  quote_ko: string | null;
  facts: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  followups: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  status: Generated<"uploaded" | "transcribing" | "editing" | "translating" | "ready" | "failed" | "skipped">;
  error: string | null;
  sort_order: number | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  parent_story_id: string | null;
  kick_attempts: Generated<number>;
  step_started_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  deferred_followup: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
  addition_pending: Generated<boolean>;
  question_text: string | null;
  touched: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
  fragments: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
  audio_parts: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
  transcript_live: string | null;
  asr_unsure: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
}

export interface StoryTexts {
  story_id: string;
  lang: string;
  title: string | null;
  text: string | null;
  quote: string | null;
  origin: Generated<string>;
  status: Generated<string>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  is_original: Generated<boolean>;
  source_hash: string | null;
}

export interface Storytellers {
  id: Generated<string>;
  family_id: string;
  name: string;
  name_ko: string | null;
  birth_year: number | null;
  death_year: number | null;
  birth_place: string | null;
  photo_url: string | null;
  consent_audio_url: string | null;
  consent_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  spoken_langs: Generated<string[]>;
  entity_id: string | null;
  gender: string | null;
}

export interface SupportEmailChanges {
  id: Generated<string>;
  account_id: string;
  old_email_hmac: string;
  new_email_hmac: string;
  new_email_enc: string;
  confirm_hmac: string;
  code_hmac: string;
  attempts: Generated<number>;
  sends: Generated<number>;
  code_sent_at: Timestamp;
  cancel_hmac: string;
  old_notice: Generated<string>;
  basis: string;
  ticket: string | null;
  requested_by: string;
  requested_at: Timestamp;
  not_before: Timestamp;
  expires_at: Timestamp;
  code_ok_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  approved_by: string | null;
  approved_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  applied_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  closed_at: ColumnType<string | null, string | Date | null, string | Date | null>;
  close_reason: string | null;
}

export interface TaleAccess {
  id: Generated<string>;
  family_id: string;
  kind: string;
  source: string;
  order_id: string | null;
  rewrites_left: Generated<number>;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface TokenIndex {
  token_hmac: string;
  region: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface VoiceClips {
  hash: string;
  kind: string;
  text: string;
  synth_text: string;
  voice: string;
  style: Generated<string>;
  model: string;
  used_model: string | null;
  take: Generated<number>;
  path: string | null;
  mime: string | null;
  bytes: number | null;
  duration_ms: number | null;
  status: Generated<string>;
  error: string | null;
  family_id: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
  public: Generated<boolean>;
  orig_path: string | null;
  audio_version: Generated<number>;
  audio: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
  check_status: string | null;
  check_score: number | null;
  check_note: string | null;
  judge_native: number | null;
  judge_lang: string | null;
  judge_issues: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
  judge_model: string | null;
  judged_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface VoiceEvents {
  id: Generated<string>;
  family_id: string | null;
  outcome: string;
  kind: string;
  wait_ms: number | null;
  reason: string | null;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  filler: Generated<boolean>;
  total_ms: number | null;
  bridge_neutral: Generated<boolean>;
  stages: ColumnType<JsonValue | null, JsonParam | null, JsonParam | null>;
}

export interface VoiceLibrary {
  text_key: string;
  spec_key: string;
  text: string;
  kind: string;
  ref: string | null;
  takes: Generated<string[]>;
  round: Generated<number>;
  chosen: number | null;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface VoiceLinks {
  id: Generated<string>;
  family_id: string;
  token_hash: string;
  created_at: ColumnType<string, string | Date | undefined, string | Date>;
  revoked_at: ColumnType<string | null, string | Date | null, string | Date | null>;
}

export interface VoiceSettings {
  key: string;
  value: ColumnType<JsonValue, JsonParam | undefined, JsonParam>;
  updated_at: ColumnType<string, string | Date | undefined, string | Date>;
}

export interface DB {
  access_log: AccessLog;
  account_index: AccountIndex;
  accounts: Accounts;
  ai_cache: AiCache;
  ai_providers: AiProviders;
  ai_routes: AiRoutes;
  ai_usage: AiUsage;
  app_settings: AppSettings;
  audiobook_locks: AudiobookLocks;
  audiobook_shares: AudiobookShares;
  audiobook_tts_days: AudiobookTtsDays;
  audiobooks: Audiobooks;
  auth_codes: AuthCodes;
  auth_rate: AuthRate;
  auth_sessions: AuthSessions;
  book_chapters: BookChapters;
  book_lang_consents: BookLangConsents;
  book_photos: BookPhotos;
  books: Books;
  bot_settings: BotSettings;
  bot_users: BotUsers;
  break_glass_grants: BreakGlassGrants;
  chapter_refresh: ChapterRefresh;
  country_gate_daily: CountryGateDaily;
  demo_orders: DemoOrders;
  email_changes: EmailChanges;
  entitlements: Entitlements;
  extras: Extras;
  families: Families;
  family_consents: FamilyConsents;
  family_decisions: FamilyDecisions;
  family_entities: FamilyEntities;
  family_index: FamilyIndex;
  family_invites: FamilyInvites;
  family_members: FamilyMembers;
  family_move_events: FamilyMoveEvents;
  family_moves: FamilyMoves;
  family_payers: FamilyPayers;
  family_relations: FamilyRelations;
  family_spellings: FamilySpellings;
  family_tokens: FamilyTokens;
  family_voices: FamilyVoices;
  family_word_voice: FamilyWordVoice;
  feedback: Feedback;
  jobs: Jobs;
  kin_links: KinLinks;
  kin_questions: KinQuestions;
  kiosk_volunteers: KioskVolunteers;
  mail_lifecycle: MailLifecycle;
  mail_log: MailLog;
  orders: Orders;
  org_access_requests: OrgAccessRequests;
  org_balance: OrgBalance;
  org_balance_log: OrgBalanceLog;
  org_books: OrgBooks;
  org_brand: OrgBrand;
  org_days: OrgDays;
  org_elders: OrgElders;
  org_events: OrgEvents;
  org_families: OrgFamilies;
  org_handover_books: OrgHandoverBooks;
  org_handovers: OrgHandovers;
  org_invites: OrgInvites;
  org_invoices: OrgInvoices;
  org_links: OrgLinks;
  org_members: OrgMembers;
  org_prices: OrgPrices;
  org_prints: OrgPrints;
  org_show_consents: OrgShowConsents;
  org_tablet_codes: OrgTabletCodes;
  org_tablets: OrgTablets;
  org_ticket_messages: OrgTicketMessages;
  org_tickets: OrgTickets;
  orgs: Orgs;
  owner_transfers: OwnerTransfers;
  payer_index: PayerIndex;
  payment_events: PaymentEvents;
  person_links: PersonLinks;
  person_requests: PersonRequests;
  pin_attempts: PinAttempts;
  prices: Prices;
  print_access: PrintAccess;
  print_deliveries: PrintDeliveries;
  print_files: PrintFiles;
  print_interest: PrintInterest;
  print_invites: PrintInvites;
  print_log: PrintLog;
  print_members: PrintMembers;
  print_messages: PrintMessages;
  print_order_events: PrintOrderEvents;
  print_order_money: PrintOrderMoney;
  print_orders: PrintOrders;
  print_partner_countries: PrintPartnerCountries;
  print_partners: PrintPartners;
  print_payouts: PrintPayouts;
  print_price_rules: PrintPriceRules;
  print_quotes: PrintQuotes;
  print_rates: PrintRates;
  print_surcharges: PrintSurcharges;
  print_tariffs: PrintTariffs;
  print_warnings: PrintWarnings;
  product_events: ProductEvents;
  promo_attempts: PromoAttempts;
  promo_campaigns: PromoCampaigns;
  promo_codes: PromoCodes;
  promo_redemptions: PromoRedemptions;
  quality_digest_items: QualityDigestItems;
  quality_digests: QualityDigests;
  quality_findings: QualityFindings;
  quality_items: QualityItems;
  quality_personas: QualityPersonas;
  quality_proposals: QualityProposals;
  quality_runs: QualityRuns;
  quality_texts: QualityTexts;
  refunds: Refunds;
  region_defaults: RegionDefaults;
  review_contacts: ReviewContacts;
  review_feedback: ReviewFeedback;
  review_items: ReviewItems;
  review_links: ReviewLinks;
  review_reward_holders: ReviewRewardHolders;
  review_rewards: ReviewRewards;
  rod_away: RodAway;
  rod_consents: RodConsents;
  rod_credits: RodCredits;
  rod_discounts: RodDiscounts;
  rod_events: RodEvents;
  rod_exclusions: RodExclusions;
  rod_hidden: RodHidden;
  rod_hint_blocks: RodHintBlocks;
  rod_hints: RodHints;
  rod_invites: RodInvites;
  rod_kin_claims: RodKinClaims;
  rod_links: RodLinks;
  rod_members: RodMembers;
  rod_parked: RodParked;
  rods: Rods;
  sessions: Sessions;
  staff: Staff;
  stories: Stories;
  story_texts: StoryTexts;
  storytellers: Storytellers;
  support_email_changes: SupportEmailChanges;
  tale_access: TaleAccess;
  token_index: TokenIndex;
  voice_clips: VoiceClips;
  voice_events: VoiceEvents;
  voice_library: VoiceLibrary;
  voice_links: VoiceLinks;
  voice_settings: VoiceSettings;
}
