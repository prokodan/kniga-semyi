-- Р5а (docs/v3/ROD.md §8, §9.1; флаги rod_v1 и rod_discount): Род — книги РАЗНЫХ владельцев, связанные общим предком.
-- Только добавляет. Имён, текстов и ссылок здесь нет, только id; исключение — rod_hints.text_enc: шифртекст ключом книги-получателя.
-- Пишет только сервер (service_role). Книгу удалили — всё, что о ней, уходит каскадом. Порядок шагов и права — lib/rod.

-- Род. Названия нет: каждая семья видит «Род по линии <свой якорь>» из своей карточки.
create table if not exists public.rods (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

-- Участие книги в Роде. sponsor_family — поручитель (книга, которая подтвердила); своя же книга — основатель, поручителя у неё нет;
-- null — поручителя не стало (книгу удалили), сервер назначит нового. mode anchor_line — Роду видна только линия общего предка.
create table if not exists public.rod_members (
  rod_id uuid not null references public.rods(id) on delete cascade,
  family_id uuid not null references public.families(id) on delete cascade,
  state text not null default 'requested' constraint rod_members_state_check check (state in ('requested', 'active', 'paused')),
  mode text not null default 'all' constraint rod_members_mode_check check (mode in ('all', 'anchor_line')),
  sponsor_family uuid references public.families(id) on delete set null,
  hide_children boolean not null default false,
  requested_at timestamptz not null default now(),
  joined_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (rod_id, family_id),
  constraint rod_members_joined_check check (state = 'requested' or joined_at is not null)
);
create index if not exists rod_members_family_idx on public.rod_members (family_id);
create index if not exists rod_members_sponsor_idx on public.rod_members (sponsor_family) where sponsor_family is not null;
create index if not exists rod_members_requested_idx on public.rod_members (requested_at) where state = 'requested';

-- Приглашение: одна ссылка — одна семья, 14 дней, отзыв. Токена в базе нет, только хэш с перцем ссылок. anchor_person — общий предок
-- в книге пригласившего. rod_id null — Рода ещё нет; separate — «Отдельный Род» (случай 11).
create table if not exists public.rod_invites (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  anchor_person uuid not null references public.family_entities(id) on delete cascade,
  rod_id uuid references public.rods(id) on delete set null,
  separate boolean not null default false,
  token_hash text not null unique,
  created_by uuid references public.accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  used_at timestamptz,
  used_by uuid references public.families(id) on delete set null
);
create index if not exists rod_invites_family_idx on public.rod_invites (family_id, created_at);
create index if not exists rod_invites_person_idx on public.rod_invites (anchor_person);
create index if not exists rod_invites_rod_idx on public.rod_invites (rod_id) where rod_id is not null;
create index if not exists rod_invites_used_by_idx on public.rod_invites (used_by) where used_by is not null;

-- «Скрыть от Рода»: человек не виден ни одному Роду этой книги.
create table if not exists public.rod_hidden (
  family_id uuid not null references public.families(id) on delete cascade,
  person_id uuid not null references public.family_entities(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (family_id, person_id)
);
create index if not exists rod_hidden_person_idx on public.rod_hidden (person_id);

-- Согласия для Рода (§10.8) с версией текста: warning — владелец принял предупреждение о показе книги; person — человек согласен, чтобы
-- его видела родня (настройка «живые — только с согласия»). Журнал: новая версия — новая строка, отзыв — revoked_at.
create table if not exists public.rod_consents (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  person_id uuid references public.family_entities(id) on delete cascade,
  kind text not null constraint rod_consents_kind_check check (kind in ('warning', 'person')),
  text_version text not null,
  account_id uuid references public.accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  constraint rod_consents_person_check check ((kind = 'person') = (person_id is not null))
);
create index if not exists rod_consents_family_idx on public.rod_consents (family_id, kind, created_at);
create index if not exists rod_consents_person_idx on public.rod_consents (person_id) where person_id is not null;
create index if not exists rod_consents_account_idx on public.rod_consents (account_id) where account_id is not null;

-- «Кто он вашему рассказчику?»: родство рассказчика книги с человеком чужой книги того же Рода (случай 10).
create table if not exists public.rod_kin_claims (
  id uuid primary key default gen_random_uuid(),
  rod_id uuid not null references public.rods(id) on delete cascade,
  family_id uuid not null references public.families(id) on delete cascade,
  storyteller_id uuid not null references public.storytellers(id) on delete cascade,
  target_family uuid not null references public.families(id) on delete cascade,
  target_person uuid not null references public.family_entities(id) on delete cascade,
  kin text not null constraint rod_kin_claims_kin_check check (length(kin) between 1 and 40),
  created_by uuid references public.accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint rod_kin_claims_books_check check (family_id <> target_family),
  constraint rod_kin_claims_key unique (rod_id, storyteller_id, target_person)
);
create index if not exists rod_kin_claims_family_idx on public.rod_kin_claims (family_id);
create index if not exists rod_kin_claims_storyteller_idx on public.rod_kin_claims (storyteller_id);
create index if not exists rod_kin_claims_target_idx on public.rod_kin_claims (target_family);
create index if not exists rod_kin_claims_person_idx on public.rod_kin_claims (target_person);
create index if not exists rod_kin_claims_created_by_idx on public.rod_kin_claims (created_by) where created_by is not null;

-- Подсказка родни (логика — чат Р5д): text_enc — только шифртекст ключом книги-получателя (to_family).
create table if not exists public.rod_hints (
  id uuid primary key default gen_random_uuid(),
  rod_id uuid not null references public.rods(id) on delete cascade,
  from_family uuid not null references public.families(id) on delete cascade,
  to_family uuid not null references public.families(id) on delete cascade,
  person_id uuid not null references public.family_entities(id) on delete cascade,
  text_enc text not null,
  state text not null default 'pending' constraint rod_hints_state_check check (state in ('pending', 'accepted', 'rejected')),
  created_by uuid references public.accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  constraint rod_hints_books_check check (from_family <> to_family)
);
create index if not exists rod_hints_rod_idx on public.rod_hints (rod_id);
create index if not exists rod_hints_to_idx on public.rod_hints (to_family, state);
create index if not exists rod_hints_from_idx on public.rod_hints (from_family);
create index if not exists rod_hints_person_idx on public.rod_hints (person_id);
create index if not exists rod_hints_created_by_idx on public.rod_hints (created_by) where created_by is not null;

-- Журнал событий для уведомлений: строка на каждую книгу-адресата. Без имён, текстов и причин. people — сколько людей стало не видно.
-- Рода может уже не быть (распался), а событие ещё не отправлено — rod_id тогда null. notified_at — письмо отправлено (чат Р5д).
create table if not exists public.rod_events (
  id uuid primary key default gen_random_uuid(),
  type text not null constraint rod_events_type_check check (type in (
    'requested', 'confirmed', 'declined', 'expired', 'joined', 'left', 'excluded', 'split', 'two_rods', 'sponsor', 'line_only',
    'owner_changed', 'paused', 'resumed', 'link_proposed', 'link_confirmed', 'link_removed', 'hint', 'reminded_24', 'reminded_72')),
  rod_id uuid references public.rods(id) on delete set null,
  family_id uuid not null references public.families(id) on delete cascade,
  about_family uuid references public.families(id) on delete set null,
  people integer constraint rod_events_people_check check (people >= 0),
  created_at timestamptz not null default now(),
  notified_at timestamptz
);
create index if not exists rod_events_family_idx on public.rod_events (family_id, created_at);
create index if not exists rod_events_rod_idx on public.rod_events (rod_id) where rod_id is not null;
create index if not exists rod_events_about_idx on public.rod_events (about_family) where about_family is not null;
create index if not exists rod_events_waiting_idx on public.rod_events (created_at) where notified_at is null;

-- «Уберите меня» (§10.5, логика — чат Р5е). Скрытие от родни — rod_hidden, сразу. hidden | removed | operator — что выбрал владелец.
-- Человека удалили из древа — просьба остаётся без него (ответить просившему ещё нужно).
create table if not exists public.person_requests (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  person_id uuid references public.family_entities(id) on delete set null,
  state text not null default 'open' constraint person_requests_state_check check (state in ('open', 'hidden', 'removed', 'operator', 'closed')),
  created_at timestamptz not null default now(),
  owner_due_at timestamptz not null,
  reminded_at timestamptz,
  decided_at timestamptz,
  answered_at timestamptz
);
create index if not exists person_requests_family_idx on public.person_requests (family_id);
create index if not exists person_requests_person_idx on public.person_requests (person_id) where person_id is not null;
create index if not exists person_requests_due_idx on public.person_requests (owner_due_at) where state = 'open';

-- Скидка Рода (§11.1, логика — чат Р6а): счётчик «не больше 5 за 365 дней». Книгу удалили — строка остаётся, счётчик не обнуляется.
-- Раскол Рода копирует строки в новую часть, поэтому заказ уникален внутри Рода, а не вообще.
create table if not exists public.rod_discounts (
  id uuid primary key default gen_random_uuid(),
  rod_id uuid not null references public.rods(id) on delete cascade,
  family_id uuid references public.families(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint rod_discounts_order_key unique (rod_id, order_id)
);
create index if not exists rod_discounts_rod_idx on public.rod_discounts (rod_id, created_at);
create index if not exists rod_discounts_family_idx on public.rod_discounts (family_id) where family_id is not null;
create index if not exists rod_discounts_order_idx on public.rod_discounts (order_id) where order_id is not null;

-- Зачёт Рода (§11.3, логика — чат Р6а): один на аккаунт, только за первую цифровую книгу. pending — книгу ещё можно вернуть.
create table if not exists public.rod_credits (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null unique references public.accounts(id) on delete cascade,
  family_id uuid not null references public.families(id) on delete cascade,
  rod_id uuid references public.rods(id) on delete set null,
  order_id uuid not null references public.orders(id) on delete cascade,
  amount_kzt integer not null constraint rod_credits_amount_check check (amount_kzt > 0),
  state text not null default 'pending' constraint rod_credits_state_check check (state in ('pending', 'active', 'used', 'burned', 'expired')),
  created_at timestamptz not null default now(),
  activated_at timestamptz,
  expires_at timestamptz,
  used_order_id uuid references public.orders(id) on delete set null
);
create index if not exists rod_credits_family_idx on public.rod_credits (family_id);
create index if not exists rod_credits_rod_idx on public.rod_credits (rod_id) where rod_id is not null;
create index if not exists rod_credits_order_idx on public.rod_credits (order_id);
create index if not exists rod_credits_used_order_idx on public.rod_credits (used_order_id) where used_order_id is not null;

-- Скрепки Рода — своя таблица, а не строки person_links: там пара людей единственная на весь слой, а здесь одна пара может быть скреплена
-- в двух Родах сразу (случай 14). Таблицу семьи не трогаем. pending — предложила одна семья (proposed_family), вторая ещё не
-- подтвердила; paused — человек вне линии предка; anchor — общий предок. Книга или человек удалены — скрепка уходит с ними.
create table if not exists public.rod_links (
  id uuid primary key default gen_random_uuid(),
  rod_id uuid not null references public.rods(id) on delete cascade,
  family_a uuid not null references public.families(id) on delete cascade,
  person_a uuid not null references public.family_entities(id) on delete cascade,
  family_b uuid not null references public.families(id) on delete cascade,
  person_b uuid not null references public.family_entities(id) on delete cascade,
  origin text not null constraint rod_links_origin_check check (origin in ('manual', 'anchor')),
  state text not null default 'pending' constraint rod_links_state_check check (state in ('active', 'pending', 'paused', 'rejected')),
  proposed_family uuid,
  created_by uuid references public.accounts(id) on delete set null,
  confirmed_by uuid references public.accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rod_links_books_check check (family_a <> family_b),
  constraint rod_links_order_check check (person_a < person_b),
  constraint rod_links_proposed_check check (proposed_family is null or proposed_family in (family_a, family_b)),
  constraint rod_links_pair_key unique (rod_id, person_a, person_b)
);
create index if not exists rod_links_family_a_idx on public.rod_links (family_a);
create index if not exists rod_links_family_b_idx on public.rod_links (family_b);
create index if not exists rod_links_person_a_idx on public.rod_links (person_a);
create index if not exists rod_links_person_b_idx on public.rod_links (person_b);
create index if not exists rod_links_created_by_idx on public.rod_links (created_by) where created_by is not null;
create index if not exists rod_links_confirmed_by_idx on public.rod_links (confirmed_by) where confirmed_by is not null;

grant all on table public.rods to service_role;
grant all on table public.rod_members to service_role;
grant all on table public.rod_links to service_role;
grant all on table public.rod_invites to service_role;
grant all on table public.rod_hidden to service_role;
grant all on table public.rod_consents to service_role;
grant all on table public.rod_kin_claims to service_role;
grant all on table public.rod_hints to service_role;
grant all on table public.rod_events to service_role;
grant all on table public.person_requests to service_role;
grant all on table public.rod_discounts to service_role;
grant all on table public.rod_credits to service_role;
alter table public.rods enable row level security;
alter table public.rod_members enable row level security;
alter table public.rod_links enable row level security;
alter table public.rod_invites enable row level security;
alter table public.rod_hidden enable row level security;
alter table public.rod_consents enable row level security;
alter table public.rod_kin_claims enable row level security;
alter table public.rod_hints enable row level security;
alter table public.rod_events enable row level security;
alter table public.person_requests enable row level security;
alter table public.rod_discounts enable row level security;
alter table public.rod_credits enable row level security;
