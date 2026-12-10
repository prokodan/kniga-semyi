-- А4-1 (флаг files_enc; ADR 0002 §2): keystore — обёрнутые ключи семей (DEK) для шифрования файлов.
-- Только добавляет: новая схема keystore и одна таблица. Данные семей не трогает.
--
-- keystore.family_keys — DEK семьи (32 случайных байта), обёрнутый KEK-ом (EnvKms: секрет окружения FAMILY_KEK;
--   позже — KMS региона). Открытого ключа в базе нет. Удаление строк семьи = её файлы больше не читаются (crypto-shredding,
--   ADR 0002 §5 шаг 2). Внешнего ключа на families нет нарочно: keystore должен уметь жить отдельно от данных
--   (своя роль, свой срок копий — вопросы в PR А4-1).
-- Схема не в public: PostgREST (service-ключ) её не видит. Читает только приложение через DATABASE_URL (Kysely, lib/db/keys).
-- service_role прав нет нарочно — держатель service-ключа не должен получать обёртки ключей.

create schema if not exists keystore;
revoke all on schema keystore from public;

create table if not exists keystore.family_keys (
  family_id uuid not null,
  key_version integer not null check (key_version > 0),
  wrapped_dek bytea not null check (octet_length(wrapped_dek) between 32 and 512),
  kek_id text not null check (kek_id ~ '^[A-Za-z0-9._:-]{1,64}$'),
  created_at timestamptz not null default now(),
  primary key (family_id, key_version)
);

revoke all on table keystore.family_keys from public;
alter table keystore.family_keys enable row level security;
