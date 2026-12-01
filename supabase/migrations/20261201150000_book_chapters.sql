-- #447 (сборщик книги 2.0, docs/v2/BOOK_ASSEMBLER.md §3.4–3.6, флаг book_assembler): глава = раздел карты жизни,
-- собранный в один связный текст из готовых историй. Отдельный слой — истории (stories, story_texts) не меняются.
-- Строка на (семья, рассказчик, раздел, язык). Русская строка — сборка (шаг ИИ assemble) + проверки §3.5; строки других
-- языков книги — перевод главы целиком (§3.6). Показываем главу только со status = 'ready'; иначе — историями, как сейчас.
-- Показ на странице семьи и в PDF — 2b (#464). Миграция только добавляет.
create table if not exists public.book_chapters (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  storyteller_id uuid not null references public.storytellers(id) on delete cascade,
  -- раздел карты жизни (LIFE_BLOCKS из lib/types): roots, childhood…
  block text not null,
  -- язык текста (BookLang): ru — сборка, остальные — перевод главы целиком
  lang text not null default 'ru' check (lang in ('ru', 'ko', 'kk')),
  -- подзаголовок главы из слов рассказчика («Тополь, который посадил ата»); название раздела берётся из BLOCKS
  title text,
  -- сплошной текст: абзацы через пустую строку; абзац со строками через одиночный перевод строки — «лесенка» предков (§3.8)
  text text,
  -- порядок историй в главе (stories.id) — по костяку (spineOrder), потом по времени записи
  story_order uuid[] not null default '{}',
  -- подзаголовки по пунктам костяка: [{paragraph: номер абзаца (с 0), text: «Апа», item: «R3»}] (главы > ~600 слов)
  captions jsonb not null default '[]'::jsonb,
  -- эпиграф — одна дословная фраза рассказчика
  epigraph text,
  -- sha256 входа сборки (истории раздела, их тексты, костяк, пол, версия правил): тот же хэш — главу не пересобираем
  source_hash text not null,
  -- оценки: {voice: {share, sentences, verbatim, lengthRatio}, names: {flagged, maxNew}, facts: {lost, extra},
  --          coherence: {seams, flow, order, consistency, repeats, avg, comment}, models: {assemble, judge}, attempts}
  scores jsonb not null default '{}'::jsonb,
  -- что не прошло (и что исправлено без ИИ): [{check, severity, detail}] — для админки и замечания к повтору
  checks jsonb not null default '[]'::jsonb,
  -- пробелы: пустые must-пункты костяка [{item: «R3», title: «Мама», questions: [...]}] → интервью (2c) и /admin/chapters
  gaps jsonb not null default '[]'::jsonb,
  -- assembling — сборка (или ждёт повтора с замечанием); checking — код прошёл, ждёт оценщика «Связности»;
  -- translating — перевод главы (строки не-ru); ready — можно показывать; rejected — проверки не прошли (показываем
  -- историями); failed — ошибка / перевод не прошёл проверки
  status text not null default 'assembling' check (status in ('assembling', 'checking', 'translating', 'ready', 'rejected', 'failed')),
  error text,
  -- сколько заходов сделано по этому хэшу (сборка + повтор; у перевода — попытки)
  attempts int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (family_id, storyteller_id, block, lang)
);
create index if not exists book_chapters_family_idx on public.book_chapters (family_id, storyteller_id);
create index if not exists book_chapters_status_idx on public.book_chapters (status, updated_at);
drop trigger if exists book_chapters_updated_at on public.book_chapters;
create trigger book_chapters_updated_at before update on public.book_chapters for each row execute function set_updated_at();
alter table public.book_chapters enable row level security;
grant all on table public.book_chapters to service_role;

-- Шаг ИИ assemble (lib/ai/types.ts): Flash-Lite → платный резерв. Оценщик «Связности» главы — шаг judge, и он должен быть
-- ДРУГОЙ моделью (§3.5), поэтому judge теперь начинается с Flash (как back_translate); до #447 judge звал только eval,
-- а eval берёт из маршрута Flash-Lite сам (eval/store.ts) — его оценки не меняются. Должно совпадать с DEFAULT_ROUTES
-- в lib/ai/config.ts (config.test сверяет последнюю строку каждого шага).
insert into ai_routes (step, providers, timeout_ms) values
  ('assemble', '[{"provider":"gemini","model":"gemini-2.5-flash-lite","daily_limit":500,"threshold":0.9},{"provider":"openai","model":"gpt-5.4-mini"}]', 50000),
  ('judge', '[{"provider":"gemini","model":"gemini-2.5-flash","daily_limit":20,"threshold":0.9},{"provider":"openai","model":"gpt-5.4-mini"},{"provider":"gemini","model":"gemini-2.5-flash-lite","daily_limit":500,"threshold":0.9}]', 40000)
on conflict (step) do nothing;

-- В базе, где модели уже выбрал workflow ai-models (прод: gemini-3.6-flash / gemini-3.5-flash-lite), берём живые модели
-- из маршрута back_translate (Flash → платный резерв → Flash-Lite): judge — тот же порядок, assemble — Flash-Lite и
-- платный резерв без Flash. Новая база — строки уже такие, правки нет. Повторный запуск ничего не меняет.
update ai_routes j
set providers = b.providers, updated_at = now()
from ai_routes b
where j.step = 'judge' and b.step = 'back_translate'
  and jsonb_array_length(b.providers) > 0
  and j.providers is distinct from b.providers;

update ai_routes a
set providers = x.providers, updated_at = now()
from (
  select jsonb_agg(e order by case when e->>'provider' = 'gemini' then 0 else 1 end, i) as providers
  from ai_routes b, jsonb_array_elements(b.providers) with ordinality as t(e, i)
  where b.step = 'back_translate'
    and (e->>'provider' <> 'gemini' or e->>'model' like '%lite%')
) x
where a.step = 'assemble'
  and x.providers is not null
  and a.providers is distinct from x.providers
  and a.updated_at >= now() - interval '1 minute';
