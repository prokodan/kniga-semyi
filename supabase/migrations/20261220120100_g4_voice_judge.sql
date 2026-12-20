-- Г4 (#1634): оценка дубля библиотеки озвучки «звучит как носитель» (шаг ИИ voice_judge, lib/voice/judge.ts, judge-run.ts).
-- Только добавляет поля в voice_clips (у фраз библиотеки; записи семей этим шагом не оцениваются):
--   judge_native — 1–5: 5 — неотличимо от носителя … 1 — не тот язык; null — не оценивали;
--   judge_lang   — на каком языке прозвучало по мнению судьи (ISO 639-1 или other);
--   judge_issues — проблемы: [{"code": "accent" | "stress" | "mispronounced" | "wrong_language" | "read_instruction" |
--                  "extra_words" | "cut_off" | "unnatural_pause", "note": "…"}];
--   judge_model  — модель, давшая оценку (cache — ответ из ai_cache, модель прежнего вызова);
--   judged_at    — когда оценили.
-- Только подсказка: повтора синтеза по оценке нет; voice-promote учитывает оценку лишь со входом min_judge (по умолчанию нет).
alter table public.voice_clips add column if not exists judge_native smallint;
alter table public.voice_clips add column if not exists judge_lang text;
alter table public.voice_clips add column if not exists judge_issues jsonb;
alter table public.voice_clips add column if not exists judge_model text;
alter table public.voice_clips add column if not exists judged_at timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'voice_clips_judge_native_chk') then
    alter table public.voice_clips add constraint voice_clips_judge_native_chk check (judge_native is null or judge_native between 1 and 5);
  end if;
end $$;

-- «худшие сверху» и фильтр «оценка ≤ 3» в /admin/voice, отчёт voice-library — по немногим оценённым строкам
create index if not exists voice_clips_judge_native_idx on public.voice_clips (judge_native) where judge_native is not null;

-- AGENTS.md: права service_role и RLS (таблица прежняя — повтор безопасен)
grant all on table public.voice_clips to service_role;
alter table public.voice_clips enable row level security;
