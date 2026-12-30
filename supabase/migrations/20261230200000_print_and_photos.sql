-- П0 (30.12, docs/v3/PRINT.md): печать через партнёров (флаг print_partners_v1) и фото в книге (book_photos_v1, photo_story_v1) — одна
-- миграция на обе очереди. Только добавляет: новые таблицы и две пустые колонки у print_deliveries. С выключенными флагами эти таблицы
-- никто не читает; прежние заказы, цены (public.prices, org_prices) и print_stage не меняются.
--
-- Деньги: *_kzt — целые тенге. Деньги партнёра — numeric(14,2) в валюте его тарифа. Доли — базисные пункты (250 = 2,5 %).
-- Имён, адресов и текстов семьи здесь нет: доставка — в print_deliveries и org_prints шифртекстом, файлы — в папке семьи под её ключом.

-- ── партнёры ──

create table public.print_partners (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  -- draft — заведён, ещё не принимает заказы; paused — новых заказов нет, начатые доделывает; closed — только история и расчёты
  status text not null default 'draft' check (status in ('draft', 'active', 'paused', 'closed')),
  pause_reason text check (char_length(pause_reason) <= 300),
  currency text not null default 'KZT' check (currency ~ '^[A-Z]{3}$'),
  -- требования к файлу (§1.9 решения): кратность страниц, вылеты, толщина листа в микрометрах (корешок = страницы / 2 × лист + обложка)
  page_multiple integer not null default 4 check (page_multiple between 1 and 64),
  bleed_mm numeric(4, 1) not null default 3 check (bleed_mm between 0 and 20),
  trim_width_mm integer not null default 148 check (trim_width_mm between 80 and 400),
  trim_height_mm integer not null default 210 check (trim_height_mm between 80 and 400),
  sheet_um integer not null default 120 check (sheet_um between 40 and 500),
  cover_um integer not null default 600 check (cover_um between 0 and 10000),
  image_dpi integer not null default 300 check (image_dpi between 150 and 600),
  file_note text check (char_length(file_note) <= 1000),
  created_by text check (char_length(created_by) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- страны ДОСТАВКИ и очередь: заказ страны и вида идёт первому активному с наименьшим priority
create table public.print_partner_countries (
  partner_id uuid not null references public.print_partners (id),
  country text not null check (country ~ '^[A-Z]{2}$'),
  kind text not null check (kind in ('standard', 'full')),
  priority integer not null default 100 check (priority between 1 and 1000),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (partner_id, country, kind)
);
create index print_partner_countries_route_idx on public.print_partner_countries (country, kind, priority) where active;

create table public.print_members (
  partner_id uuid not null references public.print_partners (id),
  account_id uuid not null references public.accounts (id) on delete cascade,
  role text not null check (role in ('manager', 'staff')),
  added_by text check (char_length(added_by) <= 80),
  created_at timestamptz not null default now(),
  removed_at timestamptz,
  primary key (partner_id, account_id)
);
create index print_members_account_idx on public.print_members (account_id) where removed_at is null;

create table public.print_invites (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.print_partners (id),
  email_hmac text not null,
  email_enc text not null,
  role text not null check (role in ('manager', 'staff')),
  token_hmac text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_by text check (char_length(created_by) <= 80),
  created_at timestamptz not null default now()
);
create index print_invites_partner_idx on public.print_invites (partner_id, created_at desc);

-- ── тариф, настройки цены, курс ──

-- Версия тарифа партнёра на страну и вид книги. Строка после решения не меняется: новая цена — новая строка.
create table public.print_tariffs (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.print_partners (id),
  country text not null check (country ~ '^[A-Z]{2}$'),
  kind text not null check (kind in ('standard', 'full')),
  version integer not null check (version >= 1),
  -- proposed — ждёт ответа другой стороны; accepted — действует с valid_from; countered — на неё ответили своей (reply_to новой строки)
  status text not null default 'proposed' check (status in ('proposed', 'accepted', 'declined', 'countered', 'withdrawn')),
  proposed_by text not null check (proposed_by in ('us', 'partner')),
  author text check (char_length(author) <= 80),
  reply_to uuid references public.print_tariffs (id),
  currency text not null default 'KZT' check (currency ~ '^[A-Z]{3}$'),
  vat_included boolean not null default true,
  vat_bp integer not null default 0 check (vat_bp between 0 and 5000),
  lead_days integer not null check (lead_days between 1 and 90),
  min_pages integer not null check (min_pages >= 1),
  max_pages integer not null check (max_pages <= 2000),
  -- PrintTariffBody (lib/print/types.ts): постранично или «ступени», скидки от тиража, упаковка, доставка по зонам
  body jsonb not null check (jsonb_typeof(body) = 'object'),
  comment text check (char_length(comment) <= 500),
  valid_from timestamptz,
  valid_to timestamptz,
  decided_by text check (char_length(decided_by) <= 80),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  unique (partner_id, country, kind, version),
  check (min_pages <= max_pages),
  check (status <> 'accepted' or (valid_from is not null and decided_at is not null))
);
-- у пары «партнёр — страна — вид» одновременно ждёт ответа не больше одного предложения: два встречных нажатия не создают двух веток
create unique index print_tariffs_open_idx on public.print_tariffs (partner_id, country, kind) where status = 'proposed';
create index print_tariffs_live_idx on public.print_tariffs (partner_id, country, kind, valid_from desc) where status = 'accepted';

-- Режим и настройки цены — версия на страну, вид и «кому» (семья или пакет центра). Действует последняя строка с valid_from ≤ сейчас.
-- «Вернуть прежний режим» — новая строка со значениями прежней (reverts).
create table public.print_price_rules (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope in ('family', 'center')),
  country text not null check (country ~ '^[A-Z]{2}$'),
  kind text not null check (kind in ('standard', 'full')),
  version integer not null check (version >= 1),
  mode text not null check (mode in ('fixed', 'tariff', 'closed')),
  fixed_kzt integer check (fixed_kzt between 0 and 10000000),
  fixed_copy_kzt integer check (fixed_copy_kzt between 0 and 10000000),
  profit_kzt integer not null check (profit_kzt between 0 and 1000000),
  copy_profit_kzt integer not null check (copy_profit_kzt between 0 and 1000000),
  digital_cost_kzt integer not null check (digital_cost_kzt between 0 and 1000000),
  acquiring_bp integer not null default 250 check (acquiring_bp between 0 and 3000),
  turnover_bp integer not null default 300 check (turnover_bp between 0 and 3000),
  vat_mode text not null default 'none' check (vat_mode in ('none', 'payer')),
  vat_bp integer not null default 1600 check (vat_bp between 0 and 5000),
  -- «вверх до …900»: шаг 1000, хвост 900
  round_step integer not null default 1000 check (round_step between 1 and 100000),
  round_tail integer not null default 900 check (round_tail >= 0),
  min_price_kzt integer not null check (min_price_kzt >= 0),
  max_price_kzt integer not null,
  min_profit_kzt integer not null check (min_profit_kzt >= 0),
  -- пакет центра: до скольких страниц книга входит в пакет и сколько прибавляет аудиокнига; для семьи — null
  package_pages integer check (package_pages between 1 and 2000),
  set_extra_kzt integer check (set_extra_kzt between 0 and 1000000),
  quote_days integer not null default 7 check (quote_days between 1 and 60),
  rate_days integer not null default 30 check (rate_days between 1 and 365),
  valid_from timestamptz not null default now(),
  author text check (char_length(author) <= 80),
  note text check (char_length(note) <= 500),
  reverts uuid references public.print_price_rules (id),
  created_at timestamptz not null default now(),
  unique (scope, country, kind, version),
  check (round_tail < round_step),
  check (min_price_kzt <= max_price_kzt),
  check (acquiring_bp + turnover_bp < 10000),
  check (mode <> 'fixed' or (fixed_kzt is not null and fixed_copy_kzt is not null))
);
create index print_price_rules_live_idx on public.print_price_rules (scope, country, kind, valid_from desc);

create table public.print_rates (
  id bigint generated always as identity primary key,
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  kzt_per_unit numeric(14, 6) not null check (kzt_per_unit > 0),
  as_of date not null,
  author text check (char_length(author) <= 80),
  created_at timestamptz not null default now()
);
create index print_rates_idx on public.print_rates (currency, as_of desc, id desc);

-- ── файл для типографии и расчёт для семьи ──

-- Сборка печатного файла книги. Готовая строка не переписывается: правка книги — новая строка. Файлы — <family_id>/print/<id>/… под
-- ключом семьи. book_hash — отпечаток содержимого: тот же hash и те же требования — берём готовый файл.
create table public.print_files (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  kind text not null check (kind in ('standard', 'full')),
  lang text not null check (lang ~ '^[a-z]{2}(\+[a-z]{2})?$'),
  book_hash text not null check (char_length(book_hash) <= 80),
  -- PrintFileSpec: формат, вылеты, лист, кратность — с чем собран
  spec jsonb not null check (jsonb_typeof(spec) = 'object'),
  status text not null default 'queued' check (status in ('queued', 'building', 'ready', 'failed')),
  block_path text,
  cover_path text,
  -- все страницы печатного блока, вместе с пустыми в конце; bw + color + photo = pages
  pages integer check (pages >= 0),
  pages_bw integer check (pages_bw >= 0),
  pages_color integer check (pages_color >= 0),
  pages_photo integer check (pages_photo >= 0),
  pages_blank integer check (pages_blank >= 0),
  photos integer not null default 0 check (photos >= 0),
  photos_small integer not null default 0 check (photos_small >= 0),
  spine_mm numeric(5, 1),
  bytes bigint check (bytes >= 0),
  sha256 text check (sha256 ~ '^[0-9a-f]{64}$'),
  attempts integer not null default 0 check (attempts >= 0),
  error text check (char_length(error) <= 200),
  created_at timestamptz not null default now(),
  ready_at timestamptz,
  -- «Всё верно, печатайте так»: без подтверждения оплата печати не открывается
  confirmed_at timestamptz,
  confirmed_by text check (char_length(confirmed_by) <= 80),
  -- оплаченный тираж ссылается на файл: такой файл не удаляют и не собирают заново
  used_at timestamptz,
  check (status <> 'ready' or (block_path is not null and cover_path is not null and pages is not null and ready_at is not null)),
  check (pages is null or pages = pages_bw + pages_color + pages_photo)
);
create index print_files_family_idx on public.print_files (family_id, created_at desc);
create unique index print_files_active_idx on public.print_files (family_id, kind, lang) where status in ('queued', 'building');

-- Точная цена для семьи: держится quote_days. Прибыль и себестоимость — только в snapshot, наружу не отдаются.
create table public.print_quotes (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  country text not null check (country ~ '^[A-Z]{2}$'),
  zone text not null default 'main' check (zone ~ '^[a-z0-9_-]{1,40}$'),
  kind text not null check (kind in ('standard', 'full')),
  copies integer not null default 1 check (copies between 1 and 20),
  file_id uuid references public.print_files (id) on delete cascade,
  -- ok — можно платить; review — «уточняем цену» (вне границ или прибыль ниже минимальной), решаем мы; used — по нему создан заказ
  status text not null default 'ok' check (status in ('ok', 'review', 'used', 'replaced')),
  review_reason text check (review_reason in ('below_min', 'above_max', 'low_profit', 'pages', 'other')),
  first_kzt integer check (first_kzt >= 0),
  copy_kzt integer check (copy_kzt >= 0),
  total_kzt integer check (total_kzt >= 0),
  partner_id uuid references public.print_partners (id),
  tariff_id uuid references public.print_tariffs (id),
  rule_id uuid not null references public.print_price_rules (id),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (status = 'review' or total_kzt is not null)
);
create index print_quotes_family_idx on public.print_quotes (family_id, created_at desc);
create index print_quotes_review_idx on public.print_quotes (created_at) where status = 'review';

-- ── заказы ──

-- Один тираж у партнёра. Заказ семьи (order_id → orders.id) или заявка центра (org_print_id → org_prints.id). Внешних ключей на orders,
-- org_prints и families нет намеренно: книгу удалили или перевезли — тираж, деньги и история остаются (только id, без ПД).
create table public.print_orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity,
  source text not null check (source in ('family', 'center')),
  order_id uuid,
  org_print_id uuid,
  family_id uuid,
  org_ref text check (char_length(org_ref) <= 60),
  demo boolean not null default false,
  country text not null check (country ~ '^[A-Z]{2}$'),
  zone text not null default 'main' check (zone ~ '^[a-z0-9_-]{1,40}$'),
  kind text not null check (kind in ('standard', 'full')),
  copies integer not null check (copies between 1 and 100),
  file_id uuid,
  pages integer check (pages >= 0),
  pages_bw integer check (pages_bw >= 0),
  pages_color integer check (pages_color >= 0),
  pages_photo integer check (pages_photo >= 0),
  partner_id uuid references public.print_partners (id),
  tariff_id uuid references public.print_tariffs (id),
  -- сколько причитается партнёру за тираж, в валюте тарифа; null — партнёра нет или цена «фиксированная» без тарифа
  partner_sum numeric(14, 2) check (partner_sum >= 0),
  partner_currency text check (partner_currency ~ '^[A-Z]{3}$'),
  lead_days integer check (lead_days between 1 and 90),
  status text not null default 'paid' check (
    status in ('paid', 'new', 'accepted', 'file_ok', 'printing', 'ready', 'sent', 'delivered', 'file_problem', 'declined', 'defect', 'cancelled')
  ),
  -- растёт на 1 с каждым переходом: сравнение-и-замена, два нажатия сразу — одно действие
  rev integer not null default 0 check (rev >= 0),
  reprints integer not null default 0 check (reprints >= 0),
  -- книга центра длиннее package_pages: центр не доплачивает, отметка для нас
  over_package boolean not null default false,
  tracking text check (char_length(tracking) <= 60),
  carrier text check (char_length(carrier) <= 60),
  due_at timestamptz,
  created_at timestamptz not null default now(),
  assigned_at timestamptz,
  accepted_at timestamptz,
  printing_at timestamptz,
  ready_at timestamptz,
  sent_at timestamptz,
  delivered_at timestamptz,
  changed_at timestamptz not null default now(),
  check ((source = 'family') = (order_id is not null)),
  check ((source = 'center') = (org_print_id is not null)),
  -- «Новый у партнёра» без партнёра не бывает; остальные шаги без партнёра — печатаем сами
  check (status <> 'new' or partner_id is not null)
);
create unique index print_orders_number_idx on public.print_orders (number);
-- один заказ семьи (заявка центра) — один тираж, сколько бы раз ни пришло «оплачено»; перепечатка — тот же тираж (reprints)
create unique index print_orders_order_idx on public.print_orders (order_id) where order_id is not null;
create unique index print_orders_org_print_idx on public.print_orders (org_print_id) where org_print_id is not null;
create index print_orders_partner_idx on public.print_orders (partner_id, status, due_at);
create index print_orders_status_idx on public.print_orders (status, changed_at);
create index print_orders_family_idx on public.print_orders (family_id);

-- НАШИ деньги заказа: выручка, себестоимость, прибыль, снимок расчёта. Отдельная таблица, чтобы запрос кабинета партнёра не мог их
-- захватить. Строка не меняется: оплаченный заказ не пересчитывается никогда.
create table public.print_order_money (
  print_order_id uuid primary key references public.print_orders (id),
  quote_id uuid,
  tariff_id uuid references public.print_tariffs (id),
  rule_id uuid references public.print_price_rules (id),
  price_kzt integer not null check (price_kzt >= 0),
  discount_kzt integer not null default 0 check (discount_kzt >= 0),
  credit_kzt integer not null default 0 check (credit_kzt >= 0),
  paid_kzt integer not null check (paid_kzt >= 0),
  cost_kzt integer not null check (cost_kzt >= 0),
  profit_kzt integer not null,
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  created_at timestamptz not null default now()
);

-- История. key — ключ повтора: то же нажатие второй раз не пишет второй строки.
create table public.print_order_events (
  id bigint generated always as identity primary key,
  print_order_id uuid not null references public.print_orders (id),
  action text not null check (action ~ '^[a-z][a-z_]{1,39}$'),
  from_status text,
  to_status text not null,
  side text not null check (side in ('us', 'partner', 'family', 'system')),
  actor text check (char_length(actor) <= 80),
  partner_id uuid,
  reason text check (char_length(reason) <= 500),
  key text not null check (char_length(key) between 1 and 80),
  at timestamptz not null default now(),
  unique (print_order_id, key)
);

create table public.print_messages (
  id uuid primary key default gen_random_uuid(),
  print_order_id uuid not null references public.print_orders (id),
  -- кому из партнёров видна переписка: заказ передали другому — новый партнёр прежних слов не видит
  partner_id uuid not null references public.print_partners (id),
  side text not null check (side in ('us', 'partner')),
  actor text check (char_length(actor) <= 80),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index print_messages_order_idx on public.print_messages (print_order_id, created_at);

-- Партнёр просит доплату до печати, решаем мы; для семьи цена не меняется.
create table public.print_surcharges (
  id uuid primary key default gen_random_uuid(),
  print_order_id uuid not null references public.print_orders (id),
  partner_id uuid not null references public.print_partners (id),
  amount numeric(14, 2) not null check (amount > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  amount_kzt integer check (amount_kzt >= 0),
  reason text not null check (char_length(reason) between 1 and 500),
  status text not null default 'asked' check (status in ('asked', 'accepted', 'declined', 'withdrawn')),
  asked_by text check (char_length(asked_by) <= 80),
  decided_by text check (char_length(decided_by) <= 80),
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index print_surcharges_open_idx on public.print_surcharges (print_order_id) where status = 'asked';

-- Расчёты за месяц (дата — первое число). Деньги не переводим: учёт и отметка «оплачено».
create table public.print_payouts (
  partner_id uuid not null references public.print_partners (id),
  month date not null check (extract(day from month) = 1),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  orders integer not null default 0 check (orders >= 0),
  copies integer not null default 0 check (copies >= 0),
  sum numeric(14, 2) not null default 0 check (sum >= 0),
  surcharges numeric(14, 2) not null default 0 check (surcharges >= 0),
  status text not null default 'open' check (status in ('open', 'closed', 'paid')),
  closed_at timestamptz,
  paid_at timestamptz,
  paid_by text check (char_length(paid_by) <= 80),
  note text check (char_length(note) <= 300),
  primary key (partner_id, month, currency)
);

-- Предупреждения о сроках: одно на заказ, вид и срок — письмо не уходит дважды.
create table public.print_warnings (
  print_order_id uuid not null references public.print_orders (id),
  kind text not null check (kind in ('not_accepted', 'late', 'no_tracking', 'file_problem')),
  due_at timestamptz not null,
  sent_at timestamptz not null default now(),
  primary key (print_order_id, kind, due_at)
);

-- Каждое открытие файла и адреса: кто, что, когда.
create table public.print_access (
  id bigint generated always as identity primary key,
  print_order_id uuid not null references public.print_orders (id),
  partner_id uuid,
  side text not null check (side in ('us', 'partner')),
  actor text not null check (char_length(actor) between 1 and 80),
  what text not null check (what in ('block', 'cover', 'delivery')),
  at timestamptz not null default now()
);
create index print_access_order_idx on public.print_access (print_order_id, at desc);

-- Журнал печати не про отдельный заказ: партнёр создан и на паузе, режим цены, курс, приглашения, просмотр кабинета командой.
create table public.print_log (
  id bigint generated always as identity primary key,
  partner_id uuid,
  side text not null check (side in ('us', 'partner', 'system')),
  actor text check (char_length(actor) <= 80),
  action text not null check (action ~ '^[a-z][a-z_]{1,39}$'),
  ref text check (char_length(ref) <= 120),
  at timestamptz not null default now()
);
create index print_log_at_idx on public.print_log (at desc);
create index print_log_partner_idx on public.print_log (partner_id, at desc);

-- «Сообщить мне», когда печать появится в стране. Команда видит только число по странам.
create table public.print_interest (
  country text not null check (country ~ '^[A-Z]{2}$'),
  family_id uuid not null references public.families (id) on delete cascade,
  created_at timestamptz not null default now(),
  notified_at timestamptz,
  primary key (country, family_id)
);

-- страна и зона доставки открыто: по ним выбирают партнёра и считают цену. Остальной адрес — по-прежнему шифртекст.
alter table public.print_deliveries add column country text check (country ~ '^[A-Z]{2}$');
alter table public.print_deliveries add column zone text check (zone ~ '^[a-z0-9_-]{1,40}$');

-- ── фото в книге ──

-- Фото у главы и фото, по которому рассказывали. Файлы — <family_id>/book/<id>/screen.jpg и print.jpg в бакете photos под ключом семьи.
create table public.book_photos (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  -- глава или раздел версии книги (lib/photos/slots.ts); null — фото к рассказу, глава ещё не известна
  slot text check (slot ~ '^[a-z][a-z_]{1,39}$'),
  -- печатается в главе; на главу одно (индекс ниже). false — остаётся в книге на сайте при рассказе
  in_print boolean not null default true,
  story_id uuid references public.stories (id) on delete set null,
  session_id uuid references public.sessions (id) on delete set null,
  storyteller_id uuid references public.storytellers (id) on delete set null,
  screen_path text not null,
  print_path text not null,
  width integer not null check (width between 1 and 10000),
  height integer not null check (height between 1 and 10000),
  bytes integer not null check (bytes > 0),
  -- отпечаток файла для печати: повтор загрузки не создаёт второго фото
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  caption text check (char_length(caption) <= 200),
  caption_lang text check (caption_lang ~ '^[a-z]{2}$'),
  -- переводы описания для второго языка книги: {"ko": "…"}
  captions jsonb not null default '{}'::jsonb check (jsonb_typeof(captions) = 'object'),
  created_by text check (char_length(created_by) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- убрали или заменили: строка остаётся до чистки файлов заданием photos.sweep
  removed_at timestamptz,
  check (slot is not null or not in_print)
);
create index book_photos_family_idx on public.book_photos (family_id, created_at);
create unique index book_photos_slot_idx on public.book_photos (family_id, slot) where in_print and removed_at is null;
create unique index book_photos_story_idx on public.book_photos (story_id) where story_id is not null and removed_at is null;
create unique index book_photos_repeat_idx on public.book_photos (family_id, sha256) where removed_at is null;

-- ── доступ: только сервер (service_role) ──

do $do$
declare
  t text;
begin
  foreach t in array array[
    'print_partners', 'print_partner_countries', 'print_members', 'print_invites', 'print_tariffs', 'print_price_rules', 'print_rates',
    'print_files', 'print_quotes', 'print_orders', 'print_order_money', 'print_order_events', 'print_messages', 'print_surcharges',
    'print_payouts', 'print_warnings', 'print_access', 'print_log', 'print_interest', 'book_photos'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select, insert, update, delete on table public.%I to service_role', t);
    begin
      execute format('revoke all on table public.%I from anon, authenticated', t);
    exception when undefined_object then
      null;
    end;
  end loop;
end
$do$;

-- только пополняются: версии цен и курсов, деньги заказа, история, переписка, журналы
revoke update, delete, truncate on table
  public.print_price_rules, public.print_rates, public.print_order_money, public.print_order_events, public.print_messages, public.print_access,
  public.print_log
from service_role;

grant usage, select on sequence public.print_rates_id_seq to service_role;
grant usage, select on sequence public.print_orders_number_seq to service_role;
grant usage, select on sequence public.print_order_events_id_seq to service_role;
grant usage, select on sequence public.print_access_id_seq to service_role;
grant usage, select on sequence public.print_log_id_seq to service_role;

-- ── стартовые правила (решение Данила 30.12): Казахстан, «Фиксированная» ──
-- Семья: 33 900 и 42 900, ещё экземпляр 17 900 и 24 900 (прибыль 3 700 ₸). Пакет центра: 27 900, до 160 страниц, аудиокнига +5 000;
-- минимум прибыли у пакета 5 000: со скидкой центру за 30 книг (−10 %) остаётся 6 579 ₸, и это согласованная цена, а не ошибка тарифа.

insert into public.print_price_rules
  (scope, country, kind, version, mode, fixed_kzt, fixed_copy_kzt, profit_kzt, copy_profit_kzt, digital_cost_kzt, min_price_kzt, max_price_kzt, min_profit_kzt, package_pages, set_extra_kzt, author, note)
values
  ('family', 'KZ', 'standard', 1, 'fixed', 33900, 17900, 14000, 3700, 1750, 19900, 79900, 7500, null, null, 'П0', 'Стартовые значения 30.12'),
  ('family', 'KZ', 'full', 1, 'fixed', 42900, 24900, 15000, 3700, 2750, 24900, 99900, 7500, null, null, 'П0', 'Стартовые значения 30.12'),
  ('center', 'KZ', 'standard', 1, 'fixed', 27900, 17900, 9200, 3700, 1750, 14900, 69900, 5000, 160, 5000, 'П0', 'Стартовые значения 30.12');
