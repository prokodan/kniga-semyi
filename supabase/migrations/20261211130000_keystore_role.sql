-- А4-2 (#1020, решение Данила 10.12; ADR 0002 §2): отдельная роль базы для keystore. Только добавляет: роль, права, политика.
--
-- keystore_app — роль БЕЗ входа (nologin): пароля нет, в репозиторий ничего секретного не попадает. Приложение ходит в
-- keystore тем же DATABASE_URL, но каждую операцию с ключами выполняет в транзакции под `set local role keystore_app`
-- (lib/db/keys/sql.ts → lib/db/sql/core.ts asRole): код ключей работает с минимумом прав — только эта таблица, только
-- select / insert / update (перевыпуск обёрток при ротации KEK) / delete (уничтожение ключа при удалении семьи).
-- service_role, anon, authenticated (PostgREST, держатель service-ключа) к keystore по-прежнему без прав.
--
-- Полная изоляция (роль данных приложения keystore не видит вовсе) требует роли со входом и паролем → это шаг Данила
-- вне миграции (ADR 0002 §2.1): `alter role keystore_app login password '…'` в SQL-редакторе + KEYSTORE_DATABASE_URL в Vercel.

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'keystore_app') then
    create role keystore_app nologin noinherit;
  end if;
end
$$;

grant usage on schema keystore to keystore_app;
grant select, insert, update, delete on table keystore.family_keys to keystore_app;

-- RLS на таблице включён (20261211120000): владелец его обходит, keystore_app — нет; без политики роль не увидит строк.
drop policy if exists keystore_app_all on keystore.family_keys;
create policy keystore_app_all on keystore.family_keys for all to keystore_app using (true) with check (true);

-- Кто может «стать» keystore_app: тот, кто применяет миграции (он же — роль DATABASE_URL приложения: postgres / пулер
-- postgres.<проект>). Если DATABASE_URL на другой роли — `grant keystore_app to <роль>` (шаг в PR А4-2).
do $$
begin
  execute format('grant keystore_app to %I', current_user);
  if current_user <> 'postgres' and exists (select 1 from pg_roles where rolname = 'postgres') then
    grant keystore_app to postgres;
  end if;
end
$$;

-- Прочим ролям — ничего (явно, на случай default privileges).
revoke all on table keystore.family_keys from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on schema keystore from %I', r);
      execute format('revoke all on table keystore.family_keys from %I', r);
    end if;
  end loop;
end
$$;
