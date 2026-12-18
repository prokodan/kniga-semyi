-- В2a (#1487, флаг book_editions): глава «Внуки спрашивают» — вопросы родных рассказчику. Только добавляет.
--
-- kin_links — ссылка для родных «Задайте вопрос …»: свой токен, в базе только хэш (HMAC-SHA256(TOKEN_PEPPER, токен) — как
--   family_tokens.token_hash). Ссылка даёт одно право — задать вопрос (lib/authz, действие kin_ask): ни рассказов, ни книги.
--   Токен выводится из id строки (как у ссылки киоска), поэтому владелец может показать ссылку снова; отзыв — revoked_at.
-- kin_questions — вопрос родного: текст и имя шифруются ключом семьи (lib/db/kin/fields.ts: «e1:<версия ключа>:…»; пока
--   шифрование не настроено — «p:…», как остальное содержимое семьи); возраст — число. status: active / removed (владелец
--   книги убрал вопрос одним касанием); verdict — решение фильтра этики (ok / window / refused / hard / bad), его считает
--   сервер при записи и интервью ещё раз перед вопросом. answer_story_id — история-ответ (stories.question_id = kin-<id>).
-- Доступ — только сервер (service_role); политик нет.

create table if not exists public.kin_links (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  scope text not null default 'ask' check (scope ~ '^[a-z][a-z_]{1,19}$'),
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  last_used_at timestamptz
);
create unique index if not exists kin_links_token_hash on public.kin_links (token_hash);
create index if not exists kin_links_family_active on public.kin_links (family_id, scope) where revoked_at is null;

grant all on table public.kin_links to service_role;
alter table public.kin_links enable row level security;

create table if not exists public.kin_questions (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  storyteller_id uuid references public.storytellers(id) on delete cascade,
  question_enc text not null check (char_length(question_enc) <= 4000),
  asker_enc text not null check (char_length(asker_enc) <= 1000),
  asker_age smallint check (asker_age between 1 and 120),
  lang text check (lang ~ '^[a-z]{2}$'),
  status text not null default 'active' check (status in ('active', 'removed')),
  verdict text not null default 'ok' check (verdict ~ '^[a-z][a-z_]{1,19}$'),
  answer_story_id uuid references public.stories(id) on delete set null,
  created_at timestamptz not null default now(),
  removed_at timestamptz
);
create index if not exists kin_questions_family on public.kin_questions (family_id, created_at);

grant all on table public.kin_questions to service_role;
alter table public.kin_questions enable row level security;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.kin_links, public.kin_questions from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
