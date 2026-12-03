-- #587 (чат N4, флаг kiosk_v2): общие настройки сайта ключ → значение. Первая настройка — переключатель «Киоск на v2»
-- из /admin/families: key = 'kiosk_v2', value = {"on": true | false}. Строки нет — решает окружение (флаг kiosk_v2 в
-- lib/flags/registry.ts: Production выключен, staging включён). staging и прод — разные базы, у каждой своя строка.
-- Читает и пишет только сервер (service_role); браузер в базу не ходит.
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

grant all on table public.app_settings to service_role;
alter table public.app_settings enable row level security;
