-- Т14 (#1171, решение Данила 12.12): доверие входу через Google.
-- Без кода Google пускает только там, где Google — хозяин почты: @gmail.com / @googlemail.com и аккаунты Google Workspace
-- (claim hd в id_token). Для остальных почт при первом входе через Google один раз подтверждаем ящик кодом на почту;
-- после этого запоминаем, КАКОЙ Google-аккаунт подтвердил ящик, и дальше он входит без кода.
--
-- Принцип приватности №1: идентификатор Google-аккаунта (sub) открытым текстом не храним — только
-- google_sub_hmac = HMAC-SHA256(AUTH_PEPPER, "google-sub:" + sub) (lib/auth/core.ts googleSubHmac).
-- Смена почты аккаунта гасит отметку (новый ящик — новое подтверждение). Только добавляет колонку.
alter table public.accounts add column if not exists google_sub_hmac text check (google_sub_hmac ~ '^[0-9a-f]{64}$');
