-- А2ж (решение Данила по #1068, 11.12; ADR 0001 §3.1, §3.3): до запуска kz1 регион читает глобальные индексы напрямую —
-- адресом глобальной базы (стек eu) и ОТДЕЛЬНОЙ ролью только на select трёх таблиц индекса. Только добавляет: роль, права,
-- политики. Копия индекса в базе региона — вместе с запуском kz1 (отдельная issue).
--
-- region_index_reader — роль БЕЗ входа (nologin): пароля нет, в репозиторий ничего секретного не попадает. Включение — шаг
-- Данила вне миграции (docs/REGIONS.md §4б): `alter role region_index_reader login password '…'` в SQL-редакторе глобальной
-- базы + GLOBAL_INDEX_DATABASE_URL в окружении контейнера региона. Роль видит только family_index, token_index,
-- account_index (там только id семей, HMAC и id регионов — без ПД) и только читает.

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'region_index_reader') then
    create role region_index_reader nologin noinherit;
  end if;
end
$$;

grant usage on schema public to region_index_reader;
grant select on table public.family_index, public.token_index, public.account_index to region_index_reader;

-- RLS на таблицах включён (20261211170000): без политики роль не увидит строк. Только select.
drop policy if exists region_index_reader_select on public.family_index;
create policy region_index_reader_select on public.family_index for select to region_index_reader using (true);
drop policy if exists region_index_reader_select on public.token_index;
create policy region_index_reader_select on public.token_index for select to region_index_reader using (true);
drop policy if exists region_index_reader_select on public.account_index;
create policy region_index_reader_select on public.account_index for select to region_index_reader using (true);
