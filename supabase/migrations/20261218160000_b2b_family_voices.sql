-- В2b (#1485, флаг book_editions): «Голоса семьи» — родные записывают 1–2 минуты о рассказчике по своей ссылке.
-- Миграция только добавляет. Принцип приватности №1: в строках — ни имён, ни текстов. Имя, кто он рассказчику, расшифровка
-- и правленый текст лежат файлом <семья>/voices/<id>.json в бакете audio рядом с голосом — файлы семьи шифруются ключом
-- семьи (ADR 0002, А4-1, обёртка EncryptedObjectStore). Здесь — только служебные поля: статус, язык, длина, время согласия.
--
-- voice_links: ссылка «Расскажите о <рассказчик>» — своя на семью; токен выводится из id строки и перца (как ссылка киоска),
-- в базе только HMAC токена (token_hash = family_tokens.token_hash по формуле). Право ссылки — только «записать свой голос»
-- (lib/authz: requireVoiceLink, действие voice_add): рассказов семьи по ней не видно. Отзыв — revoked_at.
create table public.voice_links (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create unique index voice_links_token_hash on public.voice_links (token_hash);
create index voice_links_family_active on public.voice_links (family_id) where revoked_at is null;

alter table public.voice_links enable row level security;
grant all on table public.voice_links to service_role;

-- family_voices: одна запись родного. owner_key_hash — sha256 ключа, который получил браузер записавшего: им он может удалить
-- свою запись (без входа). consent_at — когда записывающий отметил согласие (галочка + имя + кто он рассказчику); без согласия
-- строки нет. status: uploaded → processing → ready | failed (расшифровка и лёгкая правка — существующие шаги ИИ).
create table public.family_voices (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  link_id uuid references public.voice_links(id) on delete set null,
  status text not null default 'uploaded' check (status in ('uploaded', 'processing', 'ready', 'failed')),
  lang text check (lang ~ '^[a-z]{2}$'),
  mime text not null check (char_length(mime) between 3 and 80),
  duration_sec integer not null check (duration_sec between 1 and 300),
  consent_version text not null check (char_length(consent_version) between 1 and 20),
  consent_at timestamptz not null,
  owner_key_hash text not null check (owner_key_hash ~ '^[0-9a-f]{64}$'),
  attempts integer not null default 0,
  error text check (error is null or char_length(error) <= 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index family_voices_family on public.family_voices (family_id, created_at);

alter table public.family_voices enable row level security;
grant all on table public.family_voices to service_role;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.voice_links from anon, authenticated;
  revoke all on table public.family_voices from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
