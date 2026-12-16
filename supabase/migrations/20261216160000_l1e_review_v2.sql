-- Л1e (#1273, флаг review_v2): проверка носителями v2 — ядро. Только добавляет: новые значения в проверках, одна новая таблица.
--
-- Задание v2 живёт в тех же review_links / review_items / review_feedback (#232, #353), что и ссылки «Проверок»:
--   review_links.kind      += phrases | ui | book — тип задания (что проверить); старые text | terms и null (#232) — как были;
--   review_links.pair      — «ru-<целевой язык>» (ru-ru, ru-kk, ru-ko, ru-en, ru-uk): исходник всегда ru, цель — язык слоя;
--   review_links.ui_lang   += en, uk — интерфейс страницы носителя на его языке;
--   review_items.kind      += phrase | ui_string — карточка «Фраза» (вопрос банка / фраза движка) и «Интерфейс» (строка словаря);
--   review_feedback.terms  → {"v2": {v: ok|fix|unclear, fix?, voice?, dictated?}} — ответ на карточку (paragraph = -1).
-- Находки разбора (quality_findings.component) += phrase_text | voice | ui_string.

alter table public.review_links drop constraint if exists review_links_kind_check;
alter table public.review_links
  add constraint review_links_kind_check check (kind is null or kind in ('text', 'terms', 'phrases', 'ui', 'book'));

alter table public.review_links drop constraint if exists review_links_ui_lang_check;
alter table public.review_links
  add constraint review_links_ui_lang_check check (ui_lang is null or ui_lang in ('ru', 'ko', 'kk', 'en', 'uk'));

alter table public.review_items drop constraint if exists review_items_kind_check;
alter table public.review_items
  add constraint review_items_kind_check check (kind in ('chapter', 'question', 'phrase', 'ui_string'));

alter table public.quality_findings drop constraint if exists quality_findings_component_check;
alter table public.quality_findings
  add constraint quality_findings_component_check
  check (component in ('prompt', 'glossary', 'check_rule', 'names', 'model_route', 'bank', 'phrase_text', 'voice', 'ui_string'));

-- Почта носителя (для благодарности и награды, Н2) — только зашифрованной, как почта аккаунтов (ADR 0002, AES-256-GCM,
-- ключ ACCOUNT_KEY, AAD «review-email:<hmac>»); email_hmac — HMAC-SHA256 на AUTH_PEPPER (поиск и логи). Открытого адреса нет.
create table if not exists public.review_contacts (
  link_id uuid primary key references public.review_links(id) on delete cascade,
  email_enc text not null,
  email_hmac text not null check (email_hmac ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);
create index if not exists review_contacts_hmac_idx on public.review_contacts (email_hmac);
alter table public.review_contacts enable row level security;
grant all on table public.review_contacts to service_role;
