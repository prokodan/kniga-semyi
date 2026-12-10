-- Т2 (остаточный риск PR #954): eval на своём раннере (kniga-heavy) читает из прода только ai_routes (какие модели в маршрутах),
-- но получал для этого SUPABASE_DB_URL — строку подключения под postgres с правом записи. Здесь — роль только на чтение
-- одной таблицы; в workflow eval вместо SUPABASE_DB_URL берётся отдельный секрет EVAL_DB_URL (строка этой роли).
--
-- Роль создаётся БЕЗ входа и без пароля: пароль в репозиторий не кладём. Вход и пароль включает Данил вручную, после чего
-- собирает EVAL_DB_URL. Пока пароля нет, роль войти не может, а eval без EVAL_DB_URL берёт модели из lib/ai/config.ts.
--
-- Шаги Данилу (после слияния и прогона migrate на проде; SQL Editor Supabase прода, один раз):
--   1. Придумать пароль (≥ 24 знаков, только буквы и цифры — чтобы не экранировать в URL), не класть в чат и репозиторий.
--   2. Выполнить (подставить пароль вместо <ПАРОЛЬ>; запрос в историю SQL Editor не сохранять):
--        alter role eval_reader with login password '<ПАРОЛЬ>';
--   3. Строка подключения — как SUPABASE_DB_URL (Connect → Transaction pooler, порт 6543), но пользователь
--      eval_reader.<ref проекта> и новый пароль:
--        postgresql://eval_reader.<ref>:<ПАРОЛЬ>@<хост пулера>:6543/postgres
--   4. GitHub → Settings → Secrets and variables → Actions → New repository secret: EVAL_DB_URL = эта строка.
--   5. Проверка: Actions → eval → Run workflow; шаг «ai_routes» не пишет «::warning::ai_routes не прочитаны».
--      Если пишет — смотреть, что роль входит (пароль, имя пользователя с .<ref>), а не возвращать SUPABASE_DB_URL.
--   6. Отключить доступ можно в любой момент: alter role eval_reader with nologin;
--
-- Что роль может: select из public.ai_routes (step, providers…). Чего не может: любую запись, чтение остальных таблиц
-- (families, stories, book_chapters, ai_cache… — прав нет, на них нет и политик), создание объектов. Функции public с
-- execute для PUBLIC — все security invoker (выполняются с правами вызывающего), то есть записи через них тоже нет;
-- supabase/eval-reader.test.ts проверяет это на всех миграциях. Миграция только добавляет: таблиц не создаёт.

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'eval_reader') then
    create role eval_reader nologin;
  end if;
end
$$;

-- вошедшая роль: только чтение, короткие запросы, мало соединений, схема только public
alter role eval_reader set default_transaction_read_only = on;
alter role eval_reader set statement_timeout = '15s';
alter role eval_reader set search_path = public;
alter role eval_reader connection limit 5;

grant usage on schema public to eval_reader;
revoke all on all tables in schema public from eval_reader;
grant select on table public.ai_routes to eval_reader;

-- ai_routes под RLS: роль не обходит его, поэтому нужна своя политика на чтение (service_role RLS обходит)
drop policy if exists eval_reader_select_ai_routes on public.ai_routes;
create policy eval_reader_select_ai_routes on public.ai_routes for select to eval_reader using (true);
