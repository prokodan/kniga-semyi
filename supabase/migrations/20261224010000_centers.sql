-- Ц1 (docs/v3/CENTERS.md §3, флаг centers_v1): центры — аккаунты центров, участники, волонтёры, планшеты, книги у центра.
-- Одна миграция на все чаты Ц1–Ц9. Только добавляет: новые таблицы пустые, к kiosk_volunteers и org_prices — новые колонки.
-- Данные живых семей не меняются: старые книги киоска АКНЦ остаются без строки org_books и читаются как книги АКНЦ
-- (lib/centers/books.ts → centerOf). Триггеров, SQL-функций и заданий нет (ADR 0001).
--
-- Имена, телефоны, почта, адреса, тексты обращений — только *_enc (AES-256-GCM, ключ ACCOUNT_KEY вне базы, AAD org:<таблица>:<id>:<поле>).
-- Ссылки, коды и планшеты — только *_hmac / token_hash. created_by, added_by и т. п. — id аккаунта без внешнего ключа: это запись
-- «кто сделал», она переживает удаление аккаунта и переезд семьи.

create table public.orgs (
  id text primary key check (id ~ '^[a-z][a-z0-9_]{1,29}$'),
  name text not null check (char_length(name) between 1 and 120),
  kind text not null default 'culture' check (kind in ('culture', 'community', 'museum', 'other')),
  country text not null check (country ~ '^[A-Z]{2}$'),
  city text check (char_length(city) <= 80),
  status text not null default 'draft' check (status in ('draft', 'review', 'active', 'leaving', 'closed', 'declined')),
  contact_enc text,
  data_region text not null default 'eu',
  tz text not null default 'Asia/Almaty' check (char_length(tz) between 1 and 60),
  billing text not null default 'balance' check (billing in ('balance', 'free')),
  -- общий PIN (CENTER_PIN, KIOSK_PIN) — только у АКНЦ и только пока true
  pin_login boolean not null default false,
  book_seq integer not null default 0 check (book_seq >= 0),
  setup_step integer not null default 0 check (setup_step between 0 and 9),
  created_by uuid,
  created_at timestamptz not null default now(),
  submitted_at timestamptz,
  active_at timestamptz,
  leaving_at timestamptz,
  closed_at timestamptz,
  decline_reason text check (char_length(decline_reason) <= 500)
);
create index orgs_status_idx on public.orgs (status, created_at);

create table public.org_brand (
  org_id text primary key references public.orgs (id),
  logo_path text check (char_length(logo_path) <= 200),
  color text not null default 'walnut' check (color in ('walnut', 'copper', 'jade', 'sea', 'plum', 'graphite')),
  greeting jsonb not null default '{}'::jsonb check (jsonb_typeof(greeting) = 'object'),
  langs text[] not null default '{}',
  packs text[] not null default '{}',
  idle text not null default 'covers' check (idle in ('covers', 'logo')),
  updated_at timestamptz not null default now()
);

create table public.org_members (
  org_id text not null references public.orgs (id),
  account_id uuid not null references public.accounts (id) on delete cascade,
  role text not null check (role in ('manager', 'staff')),
  title text check (char_length(title) <= 60),
  added_by uuid,
  created_at timestamptz not null default now(),
  removed_at timestamptz,
  primary key (org_id, account_id)
);
create index org_members_account_idx on public.org_members (account_id) where removed_at is null;

create table public.org_invites (
  id uuid primary key default gen_random_uuid(),
  org_id text not null references public.orgs (id),
  email_hmac text not null,
  email_enc text not null,
  role text not null check (role in ('manager', 'staff')),
  token_hmac text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index org_invites_org_idx on public.org_invites (org_id, created_at desc);

-- волонтёры: таблица есть с первого дня; org_id is null читается как aknc, старые строки не трогаем
alter table public.kiosk_volunteers
  add column org_id text references public.orgs (id),
  add column code_hmac text,
  add column code_set_at timestamptz;
-- один и тот же код у двух активных волонтёров одного центра невозможен (null = aknc, поэтому coalesce)
create unique index kiosk_volunteers_org_code_idx on public.kiosk_volunteers (coalesce(org_id, 'aknc'), code_hmac)
  where active and code_hmac is not null;
create index kiosk_volunteers_org_idx on public.kiosk_volunteers (org_id);

create table public.org_tablet_codes (
  id uuid primary key default gen_random_uuid(),
  org_id text not null references public.orgs (id),
  code_hmac text not null unique,
  name text not null check (char_length(name) between 1 and 60),
  created_by uuid,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz
);
create index org_tablet_codes_org_idx on public.org_tablet_codes (org_id, created_at desc);

create table public.org_tablets (
  id uuid primary key default gen_random_uuid(),
  org_id text not null references public.orgs (id),
  name text not null check (char_length(name) between 1 and 60),
  token_hash text not null unique,
  mode text not null default 'show' check (mode in ('work', 'show', 'read')),
  -- открытый день (org_days.id); без внешнего ключа: таблицы ссылаются друг на друга
  day_id uuid,
  -- книга, которую записывают сейчас
  family_id uuid references public.families (id) on delete set null,
  bad_codes integer not null default 0 check (bad_codes >= 0),
  paused_until timestamptz,
  paired_by uuid,
  paired_at timestamptz not null default now(),
  last_seen_at timestamptz,
  revoked_at timestamptz,
  revoked_by uuid
);
create index org_tablets_org_idx on public.org_tablets (org_id, paired_at desc);
create index org_tablets_family_idx on public.org_tablets (family_id) where family_id is not null;

create table public.org_days (
  id uuid primary key default gen_random_uuid(),
  org_id text not null references public.orgs (id),
  tablet_id uuid not null references public.org_tablets (id),
  volunteer_id uuid references public.kiosk_volunteers (id) on delete set null,
  opened_at timestamptz not null default now(),
  closes_at timestamptz not null,
  closed_at timestamptz,
  closed_by text check (closed_by in ('volunteer', 'night', 'cabinet', 'switch'))
);
create unique index org_days_open_idx on public.org_days (tablet_id) where closed_at is null;
create index org_days_org_idx on public.org_days (org_id, opened_at desc);

-- Чья книга и у кого она (§3.4, §4). Главная таблица: одна книга — один центр (unique family_id).
create table public.org_books (
  id uuid primary key default gen_random_uuid(),
  org_id text not null references public.orgs (id),
  number integer not null check (number > 0),
  -- null: книга отвязана или удалена — центру остаётся «Книга № N»
  family_id uuid unique references public.families (id) on delete set null,
  origin text not null check (origin in ('kiosk', 'gift', 'community', 'second', 'legacy')),
  plan text not null default 'center' check (plan in ('now', 'later', 'center')),
  custody text not null default 'center' check (custody in ('center', 'family', 'detached', 'closed')),
  link_open boolean not null default false,
  show_staff boolean not null default false,
  show_screen boolean not null default false,
  paid text not null default 'none' check (paid in ('none', 'held', 'spent', 'legacy')),
  parent_id uuid references public.org_books (id) on delete set null,
  parent_person uuid,
  volunteer_id uuid references public.kiosk_volunteers (id) on delete set null,
  asked_at timestamptz,
  idem text unique check (char_length(idem) between 8 and 120),
  created_at timestamptz not null default now(),
  first_chapter_at timestamptz,
  handed_at timestamptz,
  detached_at timestamptz,
  closed_at timestamptz,
  unique (org_id, number),
  -- отвязанная книга и книга в закрытом хранении не показываются никогда
  constraint org_books_hidden_check check (custody in ('center', 'family') or (not show_staff and not show_screen))
);
create index org_books_org_idx on public.org_books (org_id, custody, created_at desc);
create index org_books_parent_idx on public.org_books (parent_id) where parent_id is not null;

create table public.org_show_consents (
  id bigint generated always as identity primary key,
  org_book_id uuid not null references public.org_books (id),
  staff boolean not null,
  screen boolean not null,
  by text not null check (by in ('narrator', 'owner', 'center_off', 'handover', 'closing')),
  text_version text not null check (char_length(text_version) between 1 and 40),
  at timestamptz not null default now()
);
create index org_show_consents_book_idx on public.org_show_consents (org_book_id, at desc);

create table public.org_access_requests (
  id uuid primary key default gen_random_uuid(),
  org_book_id uuid not null references public.org_books (id),
  want_staff boolean not null default false,
  want_screen boolean not null default false,
  asked_by uuid,
  asked_at timestamptz not null default now(),
  answer text check (answer in ('yes', 'no')),
  answered_by uuid,
  answered_at timestamptz,
  constraint org_access_requests_want_check check (want_staff or want_screen)
);
create index org_access_requests_book_idx on public.org_access_requests (org_book_id, asked_at desc);

create table public.org_handovers (
  id uuid primary key default gen_random_uuid(),
  org_id text not null references public.orgs (id),
  kind text not null check (kind in ('tablet', 'card', 'link')),
  token_hmac text not null unique,
  status text not null default 'open' check (status in ('open', 'waiting', 'done', 'revoked', 'expired')),
  claimed_account uuid,
  claimed_name_enc text,
  created_by uuid,
  created_at timestamptz not null default now(),
  opened_at timestamptz,
  claimed_at timestamptz,
  confirmed_by uuid,
  confirmed_at timestamptz,
  expires_at timestamptz not null,
  revoked_at timestamptz
);
create index org_handovers_org_idx on public.org_handovers (org_id, status, created_at desc);

create table public.org_handover_books (
  handover_id uuid not null references public.org_handovers (id) on delete cascade,
  org_book_id uuid not null references public.org_books (id),
  primary key (handover_id, org_book_id)
);
create index org_handover_books_book_idx on public.org_handover_books (org_book_id);

create table public.org_elders (
  id uuid primary key default gen_random_uuid(),
  org_id text not null references public.orgs (id),
  name_enc text not null,
  phone_enc text,
  visit_on date,
  volunteer_id uuid references public.kiosk_volunteers (id) on delete set null,
  status text not null default 'waiting' check (status in ('waiting', 'recorded', 'missed', 'cancelled')),
  agreed_at timestamptz not null default now(),
  agreed_by uuid,
  org_book_id uuid references public.org_books (id) on delete set null,
  delete_after date not null,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index org_elders_org_idx on public.org_elders (org_id, status, visit_on);
create index org_elders_delete_idx on public.org_elders (delete_after);

create table public.org_links (
  id uuid primary key default gen_random_uuid(),
  org_id text not null references public.orgs (id),
  kind text not null check (kind in ('gift', 'community')),
  token_hmac text not null unique,
  recipient_enc text,
  status text not null default 'created' check (status in ('created', 'opened', 'started', 'spent', 'revoked')),
  org_book_id uuid references public.org_books (id) on delete set null,
  created_by uuid,
  created_at timestamptz not null default now(),
  opened_at timestamptz,
  started_at timestamptz,
  spent_at timestamptz,
  revoked_at timestamptz,
  constraint org_links_recipient_check check (kind = 'gift' or recipient_enc is null)
);
create index org_links_org_idx on public.org_links (org_id, kind, created_at desc);
-- живая ссылка общины у центра одна
create unique index org_links_community_idx on public.org_links (org_id) where kind = 'community' and revoked_at is null;

create table public.org_balance (
  org_id text not null references public.orgs (id),
  unit text not null check (unit in ('book', 'print', 'audio', 'tale', 'lang')),
  available integer not null default 0 check (available >= 0),
  held integer not null default 0 check (held >= 0),
  warned_at timestamptz,
  primary key (org_id, unit)
);

create table public.org_invoices (
  id uuid primary key default gen_random_uuid(),
  org_id text not null references public.orgs (id),
  number bigint generated always as identity unique,
  lines jsonb not null check (jsonb_typeof(lines) = 'array'),
  total_kzt integer not null check (total_kzt >= 0),
  status text not null default 'issued' check (status in ('issued', 'paid', 'cancelled')),
  demo boolean not null default true,
  idem text not null unique check (char_length(idem) between 8 and 120),
  created_by uuid,
  created_at timestamptz not null default now(),
  -- сотрудник команды (staff.id), без внешнего ключа — как в журналах
  paid_by uuid,
  paid_at timestamptz,
  cancelled_at timestamptz
);
create index org_invoices_org_idx on public.org_invoices (org_id, created_at desc);
create index org_invoices_status_idx on public.org_invoices (status, created_at);

create table public.org_balance_log (
  id bigint generated always as identity primary key,
  org_id text not null references public.orgs (id),
  unit text not null check (unit in ('book', 'print', 'audio', 'tale', 'lang')),
  kind text not null check (kind in ('purchase', 'hold', 'release', 'spend', 'grant', 'correct')),
  d_available integer not null,
  d_held integer not null,
  after_available integer not null check (after_available >= 0),
  after_held integer not null check (after_held >= 0),
  idem text not null unique check (char_length(idem) between 3 and 160),
  org_book_id uuid references public.org_books (id),
  link_id uuid references public.org_links (id),
  invoice_id uuid references public.org_invoices (id),
  actor text not null check (char_length(actor) between 1 and 80),
  reason text check (char_length(reason) <= 200),
  at timestamptz not null default now()
);
create index org_balance_log_org_idx on public.org_balance_log (org_id, unit, at desc);

create table public.org_prints (
  id uuid primary key default gen_random_uuid(),
  org_id text not null references public.orgs (id),
  org_book_id uuid not null references public.org_books (id),
  copies integer not null check (copies between 1 and 100),
  delivery_enc text not null,
  status text not null default 'new' check (status in ('new', 'printing', 'sent', 'handed', 'cancelled')),
  created_by uuid,
  created_at timestamptz not null default now(),
  changed_at timestamptz not null default now()
);
create index org_prints_org_idx on public.org_prints (org_id, created_at desc);

create table public.org_tickets (
  id uuid primary key default gen_random_uuid(),
  org_id text not null references public.orgs (id),
  number bigint generated always as identity unique,
  topic text not null check (topic in ('pay', 'kiosk', 'book', 'other')),
  status text not null default 'new' check (status in ('new', 'answered', 'closed')),
  org_book_id uuid references public.org_books (id) on delete set null,
  created_by uuid,
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  closed_at timestamptz
);
create index org_tickets_org_idx on public.org_tickets (org_id, created_at desc);
create index org_tickets_status_idx on public.org_tickets (status, created_at);

create table public.org_ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.org_tickets (id),
  author text not null check (author in ('center', 'team')),
  author_ref text not null check (char_length(author_ref) between 1 and 80),
  body_enc text not null,
  at timestamptz not null default now()
);
create index org_ticket_messages_ticket_idx on public.org_ticket_messages (ticket_id, at);

-- журнал центра: ни имён, ни текстов — ref только «вид:id»
create table public.org_events (
  id bigint generated always as identity primary key,
  org_id text not null references public.orgs (id),
  actor_kind text not null check (actor_kind in ('manager', 'staff', 'volunteer', 'tablet', 'pin', 'support', 'family', 'job')),
  actor_ref text check (char_length(actor_ref) <= 80),
  action text not null check (action ~ '^[a-z][a-z_]{1,39}$'),
  ref text check (ref ~ '^[a-z][a-z_]{1,19}:[A-Za-z0-9_-]{1,64}$'),
  at timestamptz not null default now()
);
create index org_events_org_idx on public.org_events (org_id, at desc);

-- порог «от 30 книг» — в прайсе, а не в коде (Ц7)
alter table public.org_prices add column min_qty integer not null default 1 check (min_qty >= 1);

-- ── доступ: только сервер (service_role) ──

do $do$
declare
  t text;
begin
  foreach t in array array[
    'orgs', 'org_brand', 'org_members', 'org_invites', 'org_tablet_codes', 'org_tablets', 'org_days', 'org_books', 'org_access_requests',
    'org_handovers', 'org_handover_books', 'org_elders', 'org_links', 'org_balance', 'org_invoices', 'org_prints', 'org_tickets',
    'org_show_consents', 'org_balance_log', 'org_ticket_messages', 'org_events'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select, insert, update, delete on table public.%I to service_role', t);
    -- в Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей может не быть)
    begin
      execute format('revoke all on table public.%I from anon, authenticated', t);
    exception when undefined_object then
      null;
    end;
  end loop;
end
$do$;

-- только пополняются: согласия на показ, движения баланса, переписка, журнал
revoke update, delete, truncate on table public.org_show_consents, public.org_balance_log, public.org_ticket_messages, public.org_events from service_role;

grant usage, select on sequence public.org_show_consents_id_seq to service_role;
grant usage, select on sequence public.org_balance_log_id_seq to service_role;
grant usage, select on sequence public.org_events_id_seq to service_role;
grant usage, select on sequence public.org_invoices_number_seq to service_role;
grant usage, select on sequence public.org_tickets_number_seq to service_role;

-- АКНЦ — обычный центр. Без баланса (billing free, РД-11), общий PIN действует, пока Данил его не выключит.
insert into public.orgs (id, name, kind, country, city, status, billing, pin_login, active_at)
values ('aknc', 'АКНЦ', 'culture', 'KZ', 'Алматы', 'active', 'free', true, now())
on conflict (id) do nothing;
insert into public.org_brand (org_id, langs, packs)
values ('aknc', array['ru', 'ko'], array['koryo'])
on conflict (org_id) do nothing;
