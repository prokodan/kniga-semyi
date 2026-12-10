-- Т7а (#1036; флаг accounts_v1, в Production выключен): почта аккаунта не принимает письма.
-- Только добавляет одну колонку. Ставится, когда почтовый сервер отклонил адрес насовсем (SMTP 5xx на RCPT → mail_log
-- status rejected); снимается, когда письмо на этот адрес снова принято, человек вошёл по коду с этой почты или сменил почту.
-- Пока стоит — письма, кроме кодов (вход, смена почты), на адрес не шлём, а в /account/security — «Почта не принимает письма».
-- Адреса здесь нет: связь с журналом писем — accounts.email_hmac = mail_log.to_hmac.
alter table public.accounts add column if not exists email_bounced_at timestamptz;
