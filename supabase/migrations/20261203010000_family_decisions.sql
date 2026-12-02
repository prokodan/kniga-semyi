-- #452 (волна 5, чат E; флаг book_assembler): блок «Решения» на странице семьи — консоль семьи для решения вопросов.
-- Одна строка — одно решение семьи по одному вопросу: противоречие дат между главами (kind = conflict), расхождение
-- рассказа с анкетой (profile, #548), «здесь было неразборчивое место» (unclear, #428), «Рецепт семьи» (recipe: показывать
-- в книге или нет; там же, в payload, — перевод рецепта на языки книги с проверками). Показ главы «главой / рассказами»
-- сюда не пишется — он, как и раньше, в book_chapters.review.
-- key — подпись вопроса (что и где расходится): история поправлена → подпись другая → старое решение к новому вопросу
-- не относится. Текст книги эта таблица не меняет. Только добавляет: новая таблица + grant + RLS (политик нет: сервер —
-- service_role). Кода до миграции не ломает: нет таблицы — решений нет, запись отвечает «пока не получилось».
create table if not exists public.family_decisions (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  kind text not null,
  key text not null,
  -- что решила семья: keep (оставить как есть) | show | hide; null — решения нет (строка хранит только payload)
  choice text,
  payload jsonb not null default '{}'::jsonb,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint family_decisions_unique unique (family_id, kind, key)
);

drop trigger if exists family_decisions_updated_at on public.family_decisions;
create trigger family_decisions_updated_at before update on public.family_decisions for each row execute function set_updated_at();

grant all on table public.family_decisions to service_role;
alter table public.family_decisions enable row level security;
