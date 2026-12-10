-- А2е (#966): снять задания pg_cron, которые заменил реестр очереди `jobs` (docs/JOBS.md §3, §5).
-- ПОРЯДОК (JOBS.md §5, шаг 5): сначала Данил отключает их в проде (cron.alter_job(…, active := false)), через неделю без 🟠 в /status
-- бота — слияние этого PR. Миграция только снимает задания: таблицы и функции не трогает.
--
-- Снимаем (их работу делают задания реестра `bot.digest`, `bot.weekly`, `quality.digest`):
--   bot-digest, bot-weekly, quality-digest.
-- ОСТАВЛЯЕМ, пока тик /api/cron/tick идёт через pg_cron (Vercel Hobby, Vault `kick_url`):
--   kick-stuck            — раз в 5 минут бьёт в /api/cron/tick; без него на Hobby фон по расписанию встанет;
--   cron-history-cleanup  — чистит историю самого pg_cron, пока работает kick-stuck.
-- Снять их — отдельным PR, когда тик перейдёт на Vercel Pro (`*/5` в vercel.json) или внешний планировщик (шаг Данила).
--
-- Безопасно при повторе и там, где pg_cron нет (staging, PGlite): нет расширения / нет задания — молча пропускаем.
do $do$
declare
  n text;
begin
  if to_regclass('cron.job') is null then
    raise notice 'drop_pg_cron_jobs: pg_cron недоступен, снимать нечего';
    return;
  end if;
  foreach n in array array['bot-digest', 'bot-weekly', 'quality-digest'] loop
    begin
      -- cron.unschedule(имя) падает, если задания нет, поэтому сначала проверяем
      if exists (select 1 from cron.job where jobname = n) then
        perform cron.unschedule(n);
      end if;
    exception when others then
      -- не роняем migrate (за ней — другие миграции); задание можно снять руками: select cron.unschedule('<имя>')
      raise warning 'drop_pg_cron_jobs: задание % не снято: %', n, sqlerrm;
    end;
  end loop;
end
$do$;
