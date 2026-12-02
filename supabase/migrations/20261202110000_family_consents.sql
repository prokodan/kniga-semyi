-- #577 (флаг consent_v2): согласие галочкой вместо голосового. Строка = одно данное согласие: семья (и рассказчик, если
-- известен), вид, версии документов, когда и где дано (start — галочка на /start при создании книги, screen — запасной
-- экран для семьи без согласия). Прежнее голосовое согласие остаётся в storytellers.consent_at / consent_audio_url —
-- запись разрешена при любом из двух. Строки не правим и не удаляем (журнал); отзыв согласия — отдельная строка позже.
-- Миграция только добавляет.
create table if not exists public.family_consents (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  -- рассказчик, если известен (на /start — созданный вместе с книгой); null — согласие за семью
  storyteller_id uuid references public.storytellers(id) on delete cascade,
  -- recording — «рассказчик знает, что рассказ записывается для семейной книги, и согласен» + обработка ПД по политике
  kind text not null default 'recording' check (kind in ('recording')),
  -- версии документов из content/legal/*.md на момент галочки
  policy_version text not null,
  consent_version text not null,
  -- start — галочка при создании книги; screen — запасной экран перед страницей семьи / записью
  method text not null check (method in ('start', 'screen')),
  created_at timestamptz not null default now()
);
create index if not exists family_consents_family_idx on public.family_consents (family_id, created_at);
alter table public.family_consents enable row level security;
grant all on table public.family_consents to service_role;
