-- Л4d (#1310, флаг review_v2): учёт наград носителям — свои таблицы вместо app_settings (ключи l2e.reward.*, Л2e).
-- review_rewards — одна строка на ссылку носителя (review_links.id): «Принять сессию» нажата (accepted_*), итог выдачи кода
--   (status), носитель (holder = HMAC почты на AUTH_PEPPER, 64 hex), подпись награды; почта носителя ДО письма с кодом —
--   только шифртекстом (mail_enc, ACCOUNT_KEY, AAD «review-email:<hmac>», как review_contacts) и стирается после письма.
-- review_reward_holders — счётчик принятых сессий носителя (для «3 сессии → 100 %»).
-- Кода награды здесь нет: он уходит только письмом. Почты в открытом виде нет.
create table if not exists public.review_rewards (
  link_id uuid primary key references public.review_links (id) on delete cascade,
  accepted_at timestamptz,
  accepted_by text,
  status text check (status in ('sent', 'no_contact', 'cooldown', 'not_configured', 'error')),
  holder text check (holder ~ '^[0-9a-f]{64}$'),
  label text,
  counted boolean not null default false,
  mail_h text check (mail_h ~ '^[0-9a-f]{64}$'),
  mail_enc text,
  updated_at timestamptz not null default now()
);
grant all on table public.review_rewards to service_role;
alter table public.review_rewards enable row level security;

create table if not exists public.review_reward_holders (
  holder text primary key check (holder ~ '^[0-9a-f]{64}$'),
  accepted integer not null default 0 check (accepted >= 0),
  since_full integer not null default 0 check (since_full >= 0),
  updated_at timestamptz not null default now()
);
grant all on table public.review_reward_holders to service_role;
alter table public.review_reward_holders enable row level security;

-- Перенос из app_settings: значение — jsonb-строка с JSON внутри (PlatformStore.setSetting). Пустая строка — стёрто.
insert into public.review_rewards (link_id, accepted_at, accepted_by, status, holder, label, counted)
select l.id,
       nullif(v ->> 'accepted_at', '')::timestamptz,
       v ->> 'by',
       case when v ->> 'status' in ('sent', 'no_contact', 'cooldown', 'not_configured', 'error') then v ->> 'status' end,
       case when v ->> 'holder' ~ '^[0-9a-f]{64}$' then v ->> 'holder' end,
       v ->> 'label',
       coalesce((v ->> 'counted')::boolean, false)
  from (
    select substr(key, length('l2e.reward.link.') + 1) as link, (value #>> '{}')::jsonb as v
      from public.app_settings
     where key like 'l2e.reward.link.%' and jsonb_typeof(value) = 'string' and value #>> '{}' like '{%'
  ) s
  join public.review_links l on l.id::text = s.link
on conflict (link_id) do nothing;

insert into public.review_rewards (link_id, mail_h, mail_enc)
select l.id, v ->> 'h', v ->> 'enc'
  from (
    select substr(key, length('l2e.reward.mail.') + 1) as link, (value #>> '{}')::jsonb as v
      from public.app_settings
     where key like 'l2e.reward.mail.%' and jsonb_typeof(value) = 'string' and value #>> '{}' like '{%'
  ) s
  join public.review_links l on l.id::text = s.link
 where v ->> 'h' ~ '^[0-9a-f]{64}$' and coalesce(v ->> 'enc', '') <> ''
on conflict (link_id) do update set mail_h = excluded.mail_h, mail_enc = excluded.mail_enc;

insert into public.review_reward_holders (holder, accepted, since_full)
select substr(key, length('l2e.reward.holder.') + 1),
       greatest(0, coalesce((v ->> 'accepted')::int, 0)),
       greatest(0, coalesce((v ->> 'sinceFull')::int, 0))
  from (
    select key, (value #>> '{}')::jsonb as v
      from public.app_settings
     where key like 'l2e.reward.holder.%' and jsonb_typeof(value) = 'string' and value #>> '{}' like '{%'
  ) s
 where substr(key, length('l2e.reward.holder.') + 1) ~ '^[0-9a-f]{64}$'
on conflict (holder) do nothing;

-- Почта носителя (шифртекст) не должна жить в двух местах: перенесли — стираем из app_settings. Остальные ключи
-- l2e.reward.* остаются как были (код их больше не читает).
delete from public.app_settings where key like 'l2e.reward.mail.%';
