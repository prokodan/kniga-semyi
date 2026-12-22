-- С1 (22.12, флаг country_gate_v1): новые страны /start и счётчик по закрытой стране. Только добавляет.
--
-- families.region ограничений по списку не имеет (text), region_defaults принимает любой код из двух букв — менять проверки не нужно.

-- 1) Новые страны списка → eu. EU — «Другая страна ЕС» (код ISO, зарезервированный за Евросоюзом). Строка уже есть
--    (её мог поставить суперадмин) — не трогаем.
insert into public.region_defaults (country, region_id) values
  ('TR', 'eu'), ('UA', 'eu'), ('US', 'eu'), ('DE', 'eu'), ('EU', 'eu')
on conflict (country) do nothing;

-- 2) Сколько раз показали экран «пока не открылись»: страна и день, больше ничего (ни IP, ни имён, ни почты, ни телефона).
--    Глобальная таблица, без ПД и без связи с семьёй.
create table if not exists public.country_gate_daily (
  day date not null,
  country text not null check (country ~ '^[A-Z]{2}$'),
  shown integer not null default 0 check (shown >= 0),
  primary key (day, country)
);

comment on table public.country_gate_daily is 'С1: показы экрана «пока не открылись» по стране рассказчика и дню (Алматы). Без ПД: только страна, день и число.';

grant all on table public.country_gate_daily to service_role;
alter table public.country_gate_daily enable row level security;
