-- S4 (#1167, флаг mail_lifecycle): письма владельцу книги по пути семьи — «Книга создана», «Первая глава готова»,
-- «Давно не записывали», «Корни готовы — дальше по тарифу», «Книга собрана — PDF готов» (docs/MAIL.md §8).
-- Приватность №1: ни адреса, ни текста письма, ни имён — только аккаунт, книга, тип и время.

-- Отписка от напоминаний («Давно не записывали», «Корни готовы»): время, когда человек отписался. Служебные письма
-- (код входа, чек, удаление) отписки не имеют. Снять отписку — тот же переключатель в /account.
alter table public.accounts add column if not exists mail_reminders_off_at timestamptz;

-- Что уже отправлено: одна строка на (аккаунт, книга, тип). Первичный ключ = идемпотентность: второй раз то же письмо не уйдёт
-- даже при повторном запуске задания. «Давно не записывали» повторяется — тогда обновляются sent_at и times.
create table if not exists public.mail_lifecycle (
  account_id uuid not null references public.accounts(id) on delete cascade,
  family_id uuid not null references public.families(id) on delete cascade,
  type text not null check (type in ('book_created', 'first_chapter', 'inactive', 'roots_ready', 'book_ready')),
  sent_at timestamptz not null default now(),
  times int not null default 1 check (times >= 1),
  primary key (account_id, family_id, type)
);
create index if not exists mail_lifecycle_sent on public.mail_lifecycle (sent_at);

grant all on table public.mail_lifecycle to service_role;
alter table public.mail_lifecycle enable row level security;
