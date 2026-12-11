-- А2з (решение Данила 11.12 по #1095, п. 5): общий лимит запросов кода и проверки с одного IP на глобальном хосте —
-- поверх лимитов региона (code_ip, verify_ip считаются в базе региона аккаунта, и перебор почт через глобальный хост
-- делился бы между базами). Новая область лимита host_ip в той же таблице auth_rate (ключ — HMAC IP, как у code_ip).
-- Только добавляет значение в ограничение; строки не трогает.
alter table public.auth_rate drop constraint if exists auth_rate_scope_check;
alter table public.auth_rate
  add constraint auth_rate_scope_check check (scope in ('code_email', 'code_ip', 'verify_ip', 'host_ip'));
