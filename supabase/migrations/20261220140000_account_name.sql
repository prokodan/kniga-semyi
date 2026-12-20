-- А-шапка (#1663; флаг account_nav, в Production выключен): имя в «Настройках» аккаунта (/account/settings).
-- Только добавляет одну колонку. Имя — личные данные, поэтому хранится шифртекстом, как почта (email_enc): AES-256-GCM, ключ
-- ACCOUNT_KEY, AAD — «account-name:<id аккаунта>» (lib/auth/crypto.ts). null — имя не задано (в шапке — первая буква почты).
-- Новой таблицы нет: grant и RLS у accounts уже есть (20261210150000_accounts.sql).
alter table public.accounts add column if not exists name_enc text;
