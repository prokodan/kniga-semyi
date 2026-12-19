-- Г2: автопроверка дублей библиотеки озвучки (lib/voice/check.ts, check-run.ts). Только добавляет поля в voice_clips:
--   check_status — ok | fail | error (проверка не выполнена технически); null — дубль не проверяли (русская библиотека,
--                  живой синтез, пробы — их проверка не касается);
--   check_score  — «звучит как носитель» 1–5 (оценка модели, принимающей аудио; пока шага в роутере нет — null);
--   check_note   — причина и распознанный текст (фразы библиотеки — данных семей нет).
-- voice-promote переносит в прод только дубли фраз не по-русски с check_status = ok.
alter table public.voice_clips add column if not exists check_status text;
alter table public.voice_clips add column if not exists check_score smallint;
alter table public.voice_clips add column if not exists check_note text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'voice_clips_check_status_chk') then
    alter table public.voice_clips add constraint voice_clips_check_status_chk check (check_status is null or check_status in ('ok', 'fail', 'error'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'voice_clips_check_score_chk') then
    alter table public.voice_clips add constraint voice_clips_check_score_chk check (check_score is null or check_score between 1 and 5);
  end if;
end $$;

-- фильтр «не прошли проверку» в /admin/voice и отчёты — по немногим строкам с итогом
create index if not exists voice_clips_check_status_idx on public.voice_clips (check_status) where check_status is not null;

-- AGENTS.md: права service_role и RLS (таблица прежняя — повтор безопасен)
grant all on table public.voice_clips to service_role;
alter table public.voice_clips enable row level security;
