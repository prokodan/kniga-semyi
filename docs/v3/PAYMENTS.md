# v3 — оплата: порт, провайдеры, чеки, возвраты, каталог и цены

Чат 3B, 09.12.2026. Часть `docs/v3/SPEC.md`. Всё про провайдеров, налоги и кассу — по открытым страницам на 09.12.2026, **не юридическое
и не бухгалтерское заключение**; ставки и возможности фиксирует договор. Пометка **проверить** — спросить у менеджера, бухгалтера или юриста.

## 1. Что есть сейчас

> **10.12, чат S1а (флаг `payments_v2`):** сделано §2–§3 на демо-провайдере — см. §7а «Как включить» и §8 «Что сделано и что нужно
> для настоящего эквайера». Таблица ниже — путь **без флага** (он остаётся до PR «убрать флаг»).

| Факт | Где |
| --- | --- |
| Порт `PaymentPort { name, quote(req), checkout(req) }`, один адаптер `demo`: заказ сразу `paid_demo`, `redirectUrl = null` | `lib/payments/index.ts` |
| Цены — константы: цифра 6 900 / 14 900 / 24 900 ₸, печать 39 900 / 59 900 ₸, сказка 6 900 ₸, язык 4 900 ₸, B2B 25 000 ₸ за историю; «скоро» — шесть допов | `lib/payments/index.ts`, названия — `lib/payments/plans.ts`, тест `index.test.ts` |
| Таблица `demo_orders(family_id, product, amount_kzt, extras jsonb, status, provider, paid_at)`; продукты `digital`, `print`, `lang`, `tale2`; версия книги — допом `plan:digital-2` | миграция `20261122000000_init.sql:134`, `lib/types/index.ts:354` |
| `POST /api/checkout` — токен семьи, план, допы; защита от двойного нажатия — в памяти процесса (`inFlight`) и поиском такого же оплаченного заказа | `app/api/checkout/route.ts`, `orders.ts` |
| «Книга оплачена» = есть строка `demo_orders` (`digital` / `print`, `paid_demo`); от этого зависит стена оплаты после бесплатной главы | `lib/interview/repo.ts:489`, `lib/interview/engine.ts` |
| Доступ к сказке — отдельная таблица `tale_access(kind, source: gift / order / purchase, order_id)` | миграция `20261201230000_tale_access.sql`, `lib/tale/access.ts` |
| `demo_orders` читают ещё: админка семей, смена и покупка языка, метрики бота (SQL-функция `bot_product_metrics`), удаление семей | `app/admin/families/_lib/*`, `app/api/families/[token]/langs/*`, миграция `20261207140000`, `scripts/delete-families.ts` |
| События воронки: `paywall_shown` есть, события оплаты нет | `lib/analytics/props.ts` |

## 2. Данные

Региональная база (ADR 0001 §3.1: заказы — рядом с семьёй). Миграции только добавляют; `grant` и RLS — как требует `AGENTS.md`. `demo_orders` остаётся как есть.

```sql
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity,            -- № заказа для чека, письма и поддержки
  family_id uuid not null,                               -- без внешнего ключа: запись переживает удаление семьи (как access_log)
  user_id uuid, org_id uuid,                             -- кто платил, если вошёл; заказ организации (счёт) — org_id
  payer_login_hmac text, payer_email_enc text,           -- куда слать чек; стираются при удалении семьи
  mode text not null check (mode in ('live','demo')),
  status text not null check (status in ('created','pending','paid','failed','cancelled','expired','refunded','partially_refunded')),
  provider text not null,                                -- demo | halyk | freedompay | invoice …
  provider_payment_id text,
  currency text not null default 'KZT',
  amount_kzt int not null check (amount_kzt >= 0), refunded_kzt int not null default 0,
  price_version text not null,                           -- версия прайса, по которой посчитан заказ
  idempotency_key text not null unique,
  created_at timestamptz not null default now(), paid_at timestamptz, expires_at timestamptz
);
create unique index orders_provider_payment on public.orders (provider, provider_payment_id) where provider_payment_id is not null;
create index orders_family on public.orders (family_id, created_at desc);
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  sku text not null, title text not null,                -- название из каталога, без имён семьи
  qty int not null default 1, unit_kzt int not null, discount_kzt int not null default 0, total_kzt int not null,
  meta jsonb not null default '{}'::jsonb                -- { "lang": "kk" }, { "rule": "second_book" }
);
create table public.payment_events (                     -- каждое уведомление провайдера — один раз
  id bigint generated always as identity primary key,
  provider text not null, event_id text not null, order_id uuid,
  kind text not null,                                    -- paid | failed | refunded | recurring_charged …
  amount_kzt int, received_at timestamptz not null default now(), body_hash text not null,
  unique (provider, event_id)
);
create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  amount_kzt int not null check (amount_kzt > 0),        -- сколько возвращаем в этой строке (частичных строк у заказа может быть несколько)
  reason_code text not null,                             -- family_request | defect | duplicate | fraud | provider
  status text not null check (status in ('requested','done','failed')),
  provider_refund_id text, requested_by text not null,   -- actor_kind:actor_id, как в access_log
  created_at timestamptz not null default now(), done_at timestamptz
);
create table public.receipts (                           -- фискальные чеки
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id), refund_id uuid,
  kind text not null check (kind in ('sale','refund')),
  fiscal_sign text, kkm_reg text, ofd_url text, issued_at timestamptz, source text not null   -- кто пробил: провайдер или касса
);
create table public.entitlements (                       -- что семье можно: источник правды вместо «есть оплаченный заказ»
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  sku text not null, storyteller_id uuid,
  source text not null check (source in ('order','gift','org','demo','migration')),
  order_id uuid, starts_at timestamptz not null default now(), ends_at timestamptz, revoked_at timestamptz,
  unique (order_id, sku)
);
create index entitlements_family on public.entitlements (family_id) where revoked_at is null;
```

- Сырое тело уведомления не храним (в нём бывают почта и маска карты) — только поля выше и хэш тела.
- Удаление семьи: `entitlements` уходят каскадом; у `orders` стираются `payer_*` и `user_id`, строки остаются (Р16).
  `scripts/delete-families.ts` сейчас удаляет `demo_orders` — дополнить правилом для `orders`.
- `tale_access` остаётся (счётчик «Написать заново» живёт там); право на сказку дублируется строкой `entitlements`, чтобы проверка «что куплено» была в одном месте.
- Перенос: скрипт `scripts/orders-backfill.ts` (идемпотентный) — `demo_orders` → `entitlements`: демо-семьям `source = demo`, остальным — по решению Р12.
- Метрики бота: `bot_product_metrics` считает «оплату» по `demo_orders` — новая версия функции читает `orders` с `mode = live`
  (замена существующей функции, новых `rpc` не добавляем); событие `order_paid` (сумма, код SKU — без текстов и id) в `EVENT_KINDS`.

## 3. Порт и поток

### 3.1 Порт

`lib/payments/port.ts` (Z6). Расчёт цены — не дело провайдера: `quote` уходит в `lib/billing`.

```ts
export interface PaymentProvider {
  readonly name: string;                                   // "demo" | "halyk" | "freedompay"
  readonly supports: { refund: boolean; recurring: boolean; fiscal: boolean; resultUrlPerPayment: boolean };
  create(i: { orderId: string; number: number; amountKzt: number; description: string;   // описание без имён: «Книга семьи, заказ № 1042»
              items: ReceiptItem[]; returnUrl: string; failUrl: string; resultUrl: string;
              receiptEmail?: string; saveCard?: boolean }): Promise<{ providerPaymentId: string; redirectUrl: string | null; status: "pending" | "paid" }>;
  /** Проверяет подпись. null — не наше или подпись неверна (ручка отвечает 400 и шлёт тревогу). */
  parseWebhook(i: { headers: Headers; rawBody: string }): Promise<ProviderEvent | null>;
  ack(event: ProviderEvent, ok: boolean): Response;        // ответ в формате провайдера
  status(providerPaymentId: string): Promise<{ status: "pending" | "paid" | "failed" | "refunded"; amountKzt: number }>;
  refund(i: { providerPaymentId: string; amountKzt: number; reason: string; idempotencyKey?: string }): Promise<{ providerRefundId: string; status: "done" | "requested" }>;
  charge?(i: { cardToken: string; orderId: string; amountKzt: number; description: string }): Promise<{ providerPaymentId: string; status: "pending" | "paid" | "failed" }>;
}
export interface ProviderEvent { eventId: string; kind: "paid" | "failed" | "refunded"; providerPaymentId: string; orderId: string | null; amountKzt: number; cardToken?: string; receipt?: { fiscalSign: string; ofdUrl: string } }
```

Адаптеры: `lib/payments/providers/demo.ts` (сегодняшнее поведение на новых таблицах), `…/<провайдер>.ts` (один на запуск),
`…/invoice.ts` (счёт юрлицу, отметка оплаты оператором — после А5). Выбор — `PAY_PROVIDER` + `PAYMENTS_MODE`, по образцу роутера `lib/ai`.

### 3.2 Поток

1. `/checkout/<токен>` (Z4): корзина из каталога → `POST /api/checkout` `{ items: [{ sku, … }], idempotencyKey }` (ключ — UUID, созданный страницей).
2. Сервер: `requireActor` + `can(pay)`; регион семьи продаётся? (РФ и, по Р14, не-РК — отказ «скоро»); цены — `priceFor` (клиент цену не присылает);
   почта для чека — из сессии или из поля формы → `orders` (`created`) + `order_items`. Повтор с тем же ключом возвращает тот же заказ.
3. `provider.create(…)` → `orders.status = pending`, `provider_payment_id` → ответ `{ redirectUrl }` → браузер уходит на страницу оплаты провайдера.
   Данные карты вводятся там; к нам не попадают.
4. Уведомление: `POST /api/payments/webhook/<провайдер>` → `parseWebhook` → вставка в `payment_events` (повтор → ответ «принято» без действий) →
   сверка суммы и валюты с заказом → `orders.status = paid` условным обновлением `where status in ('created','pending')` → `entitlements` (upsert по `(order_id, sku)`) →
   чек (`receipts`) → письмо `receipt` → событие `order_paid` → `ack`.
5. Возврат человека: `/checkout/<токен>/done?order=<id>` опрашивает `GET /api/orders/<id>` (3 → 5 → 10 с). Страница возврата сама ничего не открывает:
   права даёт только уведомление или сверка.
6. Сверка: задание `payments-reconcile` раз в 5 минут — `pending` старше 15 минут → `provider.status`; `paid` без `entitlements` → доделать шаг 4;
   `created` и `pending` старше 24 часов → `expired`. Реестр заданий — А2б; до него — шаг в `/api/cron/kick`.

### 3.3 Состояния и идемпотентность

```
created → pending → paid → partially_refunded → refunded
   │         ├────→ failed
   └─────────┴────→ cancelled | expired
```

- Транзакций через PostgREST нет, новые `rpc` запрещены (`AGENTS.md`). Поэтому «оплата → права» — цепочка идемпотентных шагов: уникальные ключи
  (`payment_events`, `entitlements`), условное обновление статуса, сверка доводит оборванное. С Kysely (А3) — одна транзакция.
- Защита `inFlight` в памяти процесса (`app/api/checkout/route.ts`) заменяется ключом идемпотентности в базе — работает на нескольких экземплярах.
- Неповторяемые товары (книга рассказчика, язык) второй раз не продаются: сервер возвращает существующее право.
- Тревога в бот (обезличенно): неверная подпись уведомления; сумма не сошлась; ≥ 3 неуспешных платежа за 10 минут; `pending` старше часа.

### 3.4 Демо как режим

| Правило | |
| --- | --- |
| Когда | `PAYMENTS_MODE=demo` (по умолчанию: локально, превью, staging), семьи `is_demo`, показ в киоске, семьи без флага `payments_live` |
| Как выглядит | на кнопке и после оплаты — «Демо-оплата: деньги не списываются» |
| В данных | `orders.mode = demo`, `provider = demo`, `entitlements.source = demo`; в выручку, воронку оплаты и письма-чеки не попадает |
| Запрет | в Production с `PAYMENTS_MODE=live` обычная семья демо-оплатой не платит; подарок — действие оператора (`source = gift`, запись в `access_log`) |
| Тесты | `AI_MODE=mock` + `PAYMENTS_MODE=demo` + `MAIL_MODE=mock` — `npm run check` и e2e без ключей, как сейчас |

## 4. Чеки, возвраты, счета

### 4.1 Фискализация в РК — что нужно

- С 2026 года действует новый Налоговый кодекс; применение ККМ — статьи 110–111. Чек нужен при оплате картой и мобильным платежом, в том числе
  при удалённой оплате картой или по платёжной ссылке: электронный чек формируется и направляется покупателю
  ([finance.kz](https://finance.kz/articles/online-kassa-kazahstan), [balanc.kz](https://balanc.kz/kassa-kkm-2026-cheki-oplata/)). **Проверить** у бухгалтера применительно к цифровой услуге.
- Нужно: онлайн-ККМ, зарегистрированная на юрлицо, договор с ОФД, в чеке — БИН / ИИН, наименование, сумма, фискальный признак;
  покупателю — ссылка на чек у ОФД. Мы кладём её в `receipts.ofd_url` и в письмо `receipt`.
- Варианты: (а) чек пробивает эквайер (Halyk ePay заявляет автоматическую отправку чеков в ОФД; у Freedom Pay позиции чека передаются в запросе платежа;
  у TipTop Pay — облачная касса, аренда 3 000–4 000 ₸ в месяц по [странице тарифов](https://cloudpayments.kz/online-kassa)); (б) отдельная облачная касса с API — порт `Fiscal`.
  Рекомендация (Р18) — (а); в порте провайдера это `supports.fiscal` и `ProviderEvent.receipt`.
- Наименования в чеке — из `order_items.title` («Книга семьи: цифровая, Стандарт»), без имён. Нужен ли код Национального каталога товаров для услуги — **проверить**.
- НДС: порог постановки на учёт — 10 000 МРП (43,25 млн ₸ в 2026), ставка 16 % ([gov.kz](https://www.gov.kz/situations/817/intro?lang=ru)).
  При ≈ 3 000 книг «Стандарт» в год порог пройден — заложить в экономику; цены на сайте — конечные.

### 4.2 Возвраты

| | К запуску | После (S4d) |
| --- | --- | --- |
| Кто | семья пишет в поддержку или жмёт «Вернуть деньги» в кабинете (заявка) | то же |
| Как | оператор делает возврат в кабинете провайдера и отмечает в админке по № заказа: `refunds`, статус заказа, `entitlements.revoked_at` | `provider.refund` из админки, чек возврата и письмо `refund` автоматически |
| Правило (Р13, юрист) | 14 дней полностью, если книга не собрана; печать — до передачи в типографию; брак печати — перепечатка или возврат | — |
| Журнал | `access_log` (`operator`, `refund`), тревога в бот при возврате | — |

**Частичный возврат (Т12, #1126, флаг `payments_v2`).** `orders.refunded_kzt` — сколько уже возвращено (≤ `amount_kzt`, CHECK `orders_refunded_within_amount`); у заказа несколько строк `refunds`.
Сумма возврата ≤ остатка (`amount_kzt − refunded_kzt`), целая, ≥ `supports.minPartialRefundKzt` провайдера (halyk — 10 ₸; demo — 1 ₸); причина обязательна.
Статус `partially_refunded` — деньги частично возвращены; **права остаются, пока остаток > 0** (покомпозиционного отзыва прав нет: что осталось оплаченным — остаётся оплаченным),
возврат всего остатка → `refunded` и снятие прав (`entitlements.revoked_at`). Зачёт при печати и «вторая книга» считаются от остатка пропорционально.
Строка `refunds` создаётся **до** вызова провайдера (`requested`), её id — ключ повтора у провайдера (`idempotencyKey`; у halyk — `externalID`):
сбой провайдера оставляет `requested`, повтор той же суммы идёт тем же ключом и не списывает дважды; открытые `requested` моложе 30 минут удерживают остаток от параллельного второго возврата.
Уведомление банка о возврате меньше остатка права не снимает; сумма ≥ остатка или не указана — полный возврат. Идемпотентность вебхука — по `provider_refund_id`.
Админка «Операции»: рядом с «Вернуть» — форма «Вернуть часть» (сумма, причина) и «Вернуть остаток X и снять права»; каждый возврат — запись в `access_log` (`operator`, `refund`) и письмо `refund`.

Закон о защите прав потребителей (№ 274-IV) описывает 14 дней для непродовольственного товара надлежащего качества; как это ложится на цифровую услугу,
изготовленную по записи семьи, — вопрос юристу.

### 4.3 Счета юрлицам (центры, грантодатели)

Не через эквайринг: счёт и акт, оплата переводом. `orders.org_id`, `provider = invoice`, оплату отмечает оператор; документы — PDF тем же движком,
что книга (`@react-pdf/renderer` уже в зависимостях). Это кабинет центра 2.0 (#589) — после `orgs` (волна А5).

## 5. Провайдеры для РК

### 5.1 Сравнение (публичные страницы, 09.12.2026)

| | Halyk ePay | Freedom Pay | TipTop Pay | Kaspi |
| --- | --- | --- | --- | --- |
| Карты в тенге | Visa, Mastercard, UnionPay, AmEx; Apple Pay, Samsung Pay; QR | Visa, Mastercard; Apple Pay, Google Pay; счета, QR | Visa, Mastercard; Apple Pay, Google Pay; ссылки на оплату | оплата внутри приложения Kaspi (Gold, Red, Kredit) |
| Kaspi как способ | нет | на сайте не заявлен — **проверить** | нет | да |
| Публичная ставка | карты Halyk 2,5 %, других банков РК 3 %, AmEx и др. 4 %; без абонентской платы ([epayment.kz](https://epayment.kz/)); на [странице банка](https://halykbank.kz/business/payment/epay) — «от 0,9 %» (похоже, QR) — **проверить** | 3,5 %, минимум 25 ₸ ([freedompay.kz](https://freedompay.kz/)); у Freedom Bank — 1,2 % своим картам, 3,5 % остальным ([справка банка](https://support.bankffin.kz/business/internet-ekvajring)) | от 2,5 %, зависит от сферы и оборота ([тарифы](https://tiptoppay.kz/tarify)) | 0,95 % с Kaspi Gold по QR и счёту — по вторичным источникам; в программе «Платежи на Kaspi.kz» интернет-магазинам — индивидуально, «прочее» до 6 % ([kaspi.kz](https://kaspi.kz/webpay/partnership)) |
| Рекуррент («Семья+») | «Оплата по подписке» и сохранённая карта заявлены | есть в API: признак рекуррента в запросе платежа ([документация](https://docs.freedompay.kz)) | есть: подписки и оплата в один клик ([решения](https://tiptoppay.kz/payment-solutions)) | автосписания нет: счёт выставляется, клиент подтверждает сам ([пояснение](https://apipay.kz/recurring-payments-kaspi)) |
| Фискализация | «онлайн-фискализация»: чеки в ОФД автоматически | позиции чека в запросе; касса re:Kassa на сайте — «скоро» — **проверить** | облачная онлайн-касса | Kaspi-Касса для Kaspi Pay; для удалённой оплаты — **проверить** |
| Юрлицо | счёт в Halyk, заявка, договор; ИИН или БИН | ИП или ТОО, БИН / ИИН, сайт | ИП или ТОО из РК | ИП или ТОО со счётом Kaspi Pay |
| Уведомления, API | API, SDK, виджет, тестовый кабинет; формат уведомлений — **проверить** в `epayment.kz/docs` | адрес результата на каждый платёж, повторы, подпись, запрос статуса, тестовый хост | виджет и API; уведомления с подписью — **проверить** | открытого API приёма платежей с самостоятельной регистрацией не нашли (§5.2) |
| Срок подключения | «не больше недели» по публикациям — **проверить** | — | — | — |

Запасной вариант той же формы — интернет-эквайринг Банка ЦентрКредит: 2,8 %, минимум 25 ₸, рекуррент заявлен, нужен счёт юрлица-резидента ([bcc.kz](https://www.bcc.kz/business/payments/ecom/)).

### 5.2 Kaspi

- Официальная страница программы «Платежи на Kaspi.kz» описывает заявку, договор и комиссии по сферам; API и протокола на ней нет.
- Обзоры расходятся: студии-интеграторы пишут про ключи API в кабинете, сервисы автоматизации — что открытого API приёма платежей у Kaspi Pay нет
  и они работают через штатную роль «Кассир» в кабинете продавца ([пример](https://aitole.kz/kaspi-api/)). Такие сервисы — не официальная интеграция:
  для сервиса с принципом приватности №1 это лишний посредник с доступом к кассе.
- Вывод: вопрос менеджеру Kaspi — «удалённый счёт на оплату с уведомлением на наш сервер: есть ли договор и протокол для нашей сферы». До ответа — вторым шагом (Р4).
- Потери без Kaspi ограничены: карта Kaspi Gold — обычная карта Visa или Mastercard и проходит у любого эквайера как «карта другого банка»;
  теряется привычная оплата в приложении и рассрочка. Мерить: доля заказов `pending → expired` на экране оплаты.

### 5.3 Рекомендация

1. **Сейчас:** заявки в Halyk ePay и Freedom Pay (как только есть юрлицо, Р1), шесть вопросов каждому:
   итоговая ставка для нашей сферы и оборота; чек ККМ пробивают они или нужна своя касса; рекуррент по сохранённой карте и условия; возврат через API, полный и частичный;
   адрес уведомления задаётся на платёж (нужно для региональных хостов); срок от заявки до боевых ключей и требования к сайту.
2. **По умолчанию — Halyk ePay:** ниже публичная ставка, фискализация и подписка заявлены на официальной странице. **Freedom Pay — запасной и самый быстрый
   в интеграции:** открытая документация с тестовым хостом, рекуррент и позиции чека видны в API.
   На книге 14 900 ₸ разница 3 % против 3,5 % — ≈ 75 ₸ (`docs/HANDOFF.md` §5.1 закладывал 3 %): решают срок договора и чеки, а не ставка.
3. **Kaspi — вторым шагом** после ответа менеджера; до тех пор на экране оплаты подсказка «Карта Kaspi Gold тоже подходит».
4. **«Семья+» (2028):** рекуррент у карточного эквайера; тем, кто платит через Kaspi, — годовой счёт с напоминанием.
5. Один провайдер на запуск. Второй адаптер — когда появится причина в цифрах (отказы, доля брошенных оплат).

Требования эквайеров к сайту (общие): оферта, политика возврата, политика конфиденциальности, контакты и реквизиты, цены и описание услуги, HTTPS —
это страницы из `SPEC.md` §5.2.

## 6. Каталог и цены

### 6.1 Структура

```ts
// lib/billing/catalog.ts — что продаём; без цен
export interface Sku {
  id: string;                                   // "book.digital.standard"
  kind: "book" | "print" | "extra" | "subscription";
  title: Record<"ru" | "kk" | "ko" | "en", string>;
  grants: string[];                             // права: ["book:standard"], ["lang"], ["tale2"], ["family_plus"]
  per: "storyteller" | "family" | "order";      // книга — на рассказчика; подписка — на семью; экземпляр — на заказ
  repeatable: boolean; sellableFrom?: string;   // «Семья+» — с 2028-01-01
  upgradesFrom?: string[];                      // Стандарт ← Короткая: доплата разницы
}
// lib/billing/price.ts
export function priceFor(sku: string, ctx: { region: string; orgId?: string; familyId?: string; at: Date }): Promise<{ unitKzt: number; discountKzt: number; rule?: string; version: string }>;
```

```sql
create table public.prices (                    -- глобальная часть, без ПД; до А2г — в текущей базе
  sku text not null, region text not null default '*', currency text not null default 'KZT',
  amount int not null check (amount >= 0),
  valid_from timestamptz not null, valid_to timestamptz,
  version text not null,                        -- "2027-03"
  primary key (sku, region, valid_from)
);
create table public.org_prices (                -- региональная, рядом с orgs (#587); после волны А5
  org_id uuid not null references public.orgs(id), sku text not null,
  amount_kzt int not null check (amount_kzt >= 0),
  valid_from timestamptz not null default now(), valid_to timestamptz, note text,
  primary key (org_id, sku, valid_from)
);
```

- Порядок расчёта: цена центра (`org_prices`, только когда платит центр) → правило (`second_book`, доплата при смене версии) → базовая цена региона → `*`.
- Умолчания цен продублированы в `lib/billing/defaults.ts`: без базы (`mock`, тесты, локально) экран оплаты работает; тест сверяет умолчания с последней миграцией цен.
- Смена цены — новая строка `prices` миграцией или из админки (действие оператора, запись в `access_log`); старые заказы хранят свой снимок.
- Цены от доллара по курсу 460 (план 28.11, `docs/HANDOFF.md` §5.1) не делаем: экономика задаёт цены в тенге.

### 6.2 Что меняется в коде

| Файл | Что |
| --- | --- |
| `lib/billing/{catalog,price,rules,defaults,index}.ts` + тесты | новое (Z6) |
| `lib/payments/index.ts`, `plans.ts`, `langs.ts` | константы цен и `quoteKzt` уходят в `lib/billing`; остаются порт и адаптеры; `index.test.ts` («цены из финмодели») переписывается на новый прайс |
| `app/(family)/checkout/[token]/*`, `extras/[token]/page.tsx`, `f/[token]/tales/page.tsx`, `lib/tale/index.ts` | читают каталог и `priceFor`; один компонент `OfferCard` (Z4) |
| `app/api/checkout/route.ts`, `orders.ts` | заказ в `orders`; `DemoOrderStore` → `OrderStore` |
| `lib/interview/repo.ts` (`bookPaid`), `lib/tale/access.ts`, `app/api/families/[token]/langs/*` | читают `entitlements` |
| `app/admin/families/_lib/*` | «оплачено» — из `orders` и `entitlements`, по № заказа, без имён |
| `supabase/migrations/<дата>_orders.sql`, `<дата>_prices.sql` | §2, §6.1 |

### 6.3 Цены экономики против кода

| Что | В коде сегодня | Экономика (промпт 3B) | Действие |
| --- | --- | --- | --- |
| Цифровая книга, три версии | 6 900 / 14 900 / 24 900 ₸ | 12 900 / 14 900 / 16 900 ₸ | новые строки `prices`; смысл версий — Р11 и #588 |
| Печатная книга | 39 900 / 59 900 ₸ | 39 900 / 59 900 ₸ | без изменений |
| Вторая книга в семье | −40 % (в документах; в коде правила нет) | −20 % | правило `second_book` в `lib/billing/rules.ts` |
| «Семья+» | «Семейный архив» 1 490 ₸ в месяц, «скоро» | 9 900 ₸ в год, с 2028 | SKU `sub.family_plus.year`, `sellableFrom = 2028-01-01`; строка «архив 1 490 ₸» снимается с витрины |
| Сказка 2.0, доп. язык | 6 900 ₸, 4 900 ₸ (черновик) | нет данных | Р11 |
| «Скоро»: экземпляр 17 900, видео 14 900, древо 9 900, перевод 4 900, «Наследие» 89 900 ₸ | есть | нет данных | Р11 |
| B2B центра | 25 000 ₸ за историю | нет данных | `org_prices`, Р17 |

### 6.4 «Семья+» (2028) — что заложить уже сейчас

- `entitlements.ends_at` и `source` есть с первого дня; подписка — это право со сроком, а не отдельный механизм.
- Рекуррент: галочка согласия на автосписание при первой оплате, `saveCard`, токен карты хранится у провайдера, у нас — ссылка на него шифртекстом.
- Продление: письмо за 7 дней, списание, три попытки за 7 дней, затем право истекает. Без подписки книга, голос и PDF остаются
  (`docs/HANDOFF.md` §5.1: «книга растёт», а не плата за хранение) — состав подписки подтвердить (Р11).
- К запуску в марте 2027 ничего из этого не включается: достаточно, чтобы выбранный эквайер рекуррент умел (вопрос 3 из §5.3).

## 7. Проверки перед включением живых платежей (S3a, S3c)

1. Уведомление с неверной подписью — 400 и тревога; с верной, но другой суммой — заказ не оплачен, тревога.
2. Одно уведомление, присланное три раза, — одно право и одно письмо.
3. Два одновременных нажатия «Оплатить» — один заказ.
4. Оплата прошла, уведомление не пришло — сверка открывает права не позже чем через 20 минут.
5. Страница возврата без уведомления прав не открывает; чужой `order` в адресе не показывает чужой заказ.
6. В журналах, боте, `payment_events`, письмах нет почт, масок карт, имён.
7. Первая живая оплата командой на минимальную позицию → чек виден у ОФД → возврат → чек возврата.
8. Демо-заказы не попадают в выручку; обычная семья в Production не может оплатить демо.

## 7а. S1а: как включить (10.12)

Сделано за флагом `payments_v2` (scope global, в Production выключен; превью / staging — `FLAGS_ON=*`).

1. **Слить PR** → workflow `migrate` применит `20261210230000_payments_v2.sql` (staging и прод). Без флага ничего не меняется.
2. **Staging (превью PR):** `/checkout/<токен>` — цены 12 900 / 14 900 / 16 900 ₸, «Оплатить (демо)» → `orders` (paid) → `entitlements`;
   сказка в допах → то же; `/admin/families` → «Цена книги» с № заказа → «Вернуть и снять права» (причина «проверка») → стена оплаты
   снова на месте, сказка закрыта. Режим со страницей оплаты: `PAY_DEMO_FLOW=redirect` в Vercel Preview.
3. **Перенос старых покупок (Р12), сначала staging, потом прод — только Данил:**
   ```
   # dry run — только план (короткие id семей, SKU), ничего не пишет
   NEXT_PUBLIC_SUPABASE_URL=https://<проект>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<ключ> npx tsx scripts/payments-backfill.ts
   # запись (повтор безопасен: ключ legacy:<id>, права unique)
   NEXT_PUBLIC_SUPABASE_URL=https://<проект>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<ключ> PB_APPLY=1 npx tsx scripts/payments-backfill.ts
   # только демо-семьи прода (Пак, Хан):  … PB_FAMILIES=c3dc4316,a95cf79f …
   ```
   Демо-семьи получают `source = demo`, остальные — `migration`. Пока переноса нет, работает совместимость: у семьи нет строк права →
   читается старый `demo_orders`.
4. **Прод:** Vercel Env Production — `COMMUNITY_CODES=akcc:<код АКНЦ>` (без него в проде кодов нет; вне Production по умолчанию
   `akcc:АКНЦ`), `DEMO_PAY_SECRET` (необязательно; иначе `CRON_SECRET`). Затем `FLAGS_ON` Production + `payments_v2` или PR «включить
   payments_v2» (`everyone: true`).

Окружение: `PAY_PROVIDER` (`demo`; `halyk` — с S2c-0, §8а), `PAY_DEMO_FLOW` (`instant` | `redirect`), `DEMO_PAY_SECRET`, `COMMUNITY_CODES`.

## 7б. Т3: доплата, зачёт, язык, зависшие платежи, метрики (10.12)

Всё за флагом `payments_v2` (вход — `accounts_v1`), в Production выключено. **Решения Данила 10.12:** повышение тарифа цифровой версии
той же книги — доплата разницей; печать после купленной цифры — цена печати минус уже уплаченное за цифру (зачёт); «вторая книга −20 %» —
только НОВАЯ книга (другой рассказчик / другая семья того же плательщика).

**Правила (`lib/payments/books.ts`, `pricing.ts`; «та же книга» — один рассказчик, `meta.storyteller`, пусто = главная книга семьи):**

| Что покупают | Что уже есть у этой книги | Цена | Правило |
| --- | --- | --- | --- |
| цифра выше тарифом | цифра ниже | прайс(новый) − прайс(старый) | `upgrade` |
| печать | цифра любого тарифа | печать − сумма, уплаченная за цифру этой книги (с доплатами) | `print_credit` |
| любое из того же | то же или выше / печать уже есть | не продаётся второй раз («у вас уже есть») | `owned` |
| цифра / печать | ничего, но у плательщика уже есть другая книга | −20 % | `second_book` |
| язык книги | — | 4 900 ₸ за язык, `extra.lang.<код>`; повтор того же языка — тот же заказ | `orders` + `entitlements` |

Скидка общины −15 % считается с остатка после зачёта. Семье любого центра печать −15 % и без кода (`center_print:<центр>`, флаг `centers_v1`, А2),
тоже с остатка; скидки не складываются. Центр за печать к записанной книге платит разницу (`docs/v3/CENTERS.md` §8.6). Старые покупки из `demo_orders`
зачитываются как `min(уплачено, текущий прайс)`. Примеры расчётов — в описании PR.

**Зависшие платежи (#984).** Задание `payments.reconcile` (`lib/jobs`, раз в 5 минут, только при `payments_v2`): заказ `created` /
`pending` старше `PAY_PENDING_MIN` (15) → `provider.status` → paid (права выдаются) / failed; не решился за сутки → `expired`; оплачен,
но без прав дольше 48 ч → права выдаются повторно. Бот: критичная тревога `payments_stuck`, если что-то висит дольше 60 минут.

**Метрики бота (#985).** При `payments_v2` воронка «оплачено» — семьи когорты с оплаченной книгой из `orders` (демо + живые вместе;
разделение по `mode` — когда появятся живые платежи), `/unit` и недельный отчёт берут среднюю цену цифровой книги из `orders`
(нужно ≥ 3 покупок, иначе константа 14 900 ₸). Чек: шаблон `receipt` в порте Mailer; отправка — `log`, не подключена к потоку оплаты.

**Порядок запуска на проде:** 1) слить PR; 2) **backfill ДО флага** — иначе воронка недосчитает старые оплаты;
3) включить `payments_v2`.

```
# GitHub → Actions → payments-backfill → Run workflow
#   target: staging (по умолчанию) → apply: false (план) → проверить Summary → apply: true
#   потом то же с target: prod; families — пусто (все) или начала id через запятую
# то же локально (нужны ключи):
NEXT_PUBLIC_SUPABASE_URL=https://<проект>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<ключ> PB_APPLY=1 npx tsx scripts/payments-backfill.ts
```

**Не сделано (отдельные issues):** событие `order_paid`; `paywall_conv` бота всё ещё из `demo_orders` (нужна миграция
`bot_family_milestones`); покупка «второй книги» для нового рассказчика / другой семьи в UI; цены допов-языков в `BookHubPage`;
возврат цифровой книги после печати с зачётом; двухшаговая покупка языка для настоящего эквайера; отправка чека.

## 7в. S3d: хвосты денег (10.12)

Всё за флагом `payments_v2` (в Production выключен). Миграция `20261211150000_s3d_money_tails.sql` (только добавляет колонки и индекс,
пересоздаёт `bot_family_milestones`).

| Что | Как | Где |
| --- | --- | --- |
| Одно списание (#1013) | `orders.open_key` — товар открытого заказа (`book:main`, `book:<рассказчик>`, `extra.tale2`, `extra.lang.kk`); частичный уникальный индекс `(family_id, open_key) where status in (created, pending)`. Та же корзина — тот же заказ (две вкладки, два устройства, ключ «семья + минута» на границе минуты); другая корзина на тот же товар — прежний открытый заказ `cancelled`, побеждает последняя | `service.createOrder`, `store.openOrder`, `insertOrder` |
| Поздняя оплата перекрытого заказа | заказ ещё не оплачен, а другой заказ того же товара оплачен ПОСЛЕ его создания (брошенный платёж, вторая вкладка, гонка повышений) → `paid` без прав, `refund_request_reason = duplicate`, `provider.refund`, тревога в бот «двойная оплата» (№ и сумма). Сверка такие заказы не «дописывает» | `service.settlePaid` |
| Статус печати (#1015, #1005) | черновик (`created` / `pending`) → оплачено (`paid`) → передано в типографию → отправлено (`orders.print_stage`). Отметки — `/admin/families` → «Печать» (право `service_manage`, строка `access_log` `print_stage`). После типографии: возврат печати — только оператором с причиной «брак» (Р13), заявка из кабинета и удаление книги владельцем — отказ тёплым текстом; удаление по сроку ждёт отправки; оператор по обращению удалить может | `lib/payments/print.ts`, `service.setPrintStage`, `lib/jobs/cabinet/service.ts` |
| Заявка на возврат и удаление (#1014) | при удалении семьи у заказа стирается только `account_id`; заявка (время, код причины) остаётся, в админке — № заказа, сумма, причина и «книга удалена» без семьи. **Финальный текст — юрист (#1007)** | `family-delete/sql.ts`, `scripts/delete-families.ts`, `cabinet/sql.ts` |
| Права (#1016) | заявка на возврат — владелец без свежего кода (решение Данила, `REFUND_REQUEST_NEED`); покупка «Сказки» — правом `pay`, остальное в `/api/extras/tale` — `edit` | `lib/jobs/cabinet/service.ts`, `app/api/extras/tale/_lib/need.ts` |
| После оплаты (#985, #995, #1000) | один раз при переходе в `paid`: событие `order_paid` (SKU, сумма, скидка, режим, число позиций — без id и имён); живые деньги — ещё письмо-чек владельцу (шаблон `receipt`, порт `Mailer`) и строка в бот. Демо-оплата чеком не является | `lib/payments/after-paid.ts`, `server.ts` |
| Метрики бота | воронка «оплачено» — только `mode = live` (и в SQL-вехах); демо и перенос `demo_orders` — строкой «💳 Оплаты: живые … · демо …» (меньше 3 — «<3» без суммы); средняя цена книги — только живые | `lib/bot/ops.ts`, `orders-metrics.ts` |

~~Остаточный риск: два уведомления «оплачено» по двум разным заказам одного товара в одну и ту же долю секунды~~ — закрыт в Т7а (§7г).

## 7г. Т7а: гонка уведомлений, вторая книга после возврата, перенос демо-покупок (10.12)

Всё за флагом `payments_v2` (в Production выключен). Миграций нет.

| Что | Как | Где |
| --- | --- | --- |
| Гонка двух уведомлений по разным заказам одного товара (#1041) | Kysely: «проверка перекрытия → оплачено» под замком до конца транзакции `pay:<семья>:<товар>` (`xactLock`, `PaymentsStore.serialize`) — второе уведомление видит первую оплату и становится «двойной оплатой». Любой путь (supabase-js — без транзакций): после оплаты повторная проверка — оплаченный (не «duplicate») заказ того же товара с пересекающимся окном «создан → оплачен»; лишний — оплаченный позже (при равенстве — с бо́льшим №), одно правило у обоих обработчиков; `markDuplicate` (сравнение-и-замена: только один обработчик делает возврат) снимает права, ставит заявку `duplicate`, возврат у провайдера и тревога. Чек и `order_paid` — только у оставшегося | `service.settlePaid`, `raceLoser`, `store.markDuplicate`, `SqlPaymentsStore.serialize` |
| «Вторая книга −20 %» после возврата первой (#1015 п. 1) | возвращённая книга (право снято) не входит ни в «вторую книгу», ни в зачёт — и у плательщика, и у другого рассказчика той же семьи: новая покупка — по полной цене. Тест | `service.ownedBooks`, `payer.test.ts` |
| Старые демо-покупки после `payments-backfill` (#1015 п. 2) | backfill переносит `demo_orders` в `orders` + `entitlements` (права есть, книга «уже куплена»); зачёт при печати и доплата за тариф — те же, что до переноса: строка заказа `price_version = legacy` зачитывается не больше текущей цены тарифа (раньше «Стандарт + Сказка» 21 800 ₸ после переноса зачитывались целиком: печать стоила бы 18 100 вместо 25 000 ₸) | `service.ownedBooks`, `scripts/payments-backfill.test.ts` |

## 8. S1а: что сделано и что нужно для настоящего эквайера

| Слой | Где | Состояние |
| --- | --- | --- |
| Таблицы | `prices`, `org_prices`, `orders` (позиции снимком в `items`, без `order_items`), `payment_events`, `entitlements` | ✅ миграция `20261210230000`; `refunds` и `receipts` — с первым живым провайдером |
| Каталог и цены | `lib/payments/catalog.ts` (SKU, права, зеркало прайса), `pricing.ts` (`quote`) | ✅ экономика 05.12; Р11-пометки `verify` — язык и «скоро» |
| Порт | `lib/payments/port.ts` — `PaymentProvider { create, parseWebhook, status, refund }`, `TRANSITIONS` | ✅ |
| Сервис | `lib/payments/service.ts` — `createOrder`, `createPayment`, `handleWebhook`, `getStatus`, `refund`, `rightState` | ✅ идемпотентно; Kysely — одна транзакция |
| Демо | `lib/payments/providers/demo.ts` — HMAC-SHA256 уведомления, instant / redirect, возврат сразу | ✅ |
| Хранилище | `lib/db/payments` (supabase-js, Kysely, память) | ✅ область `payments` за `repo_sql` |
| Ручки | `POST /api/checkout`, `POST /api/payments/webhook/<провайдер>`, `POST /api/checkout/pay` | ✅ |
| Права | `bookPaid` (интервью), сказка (`lib/tale`), «Цена книги» и возврат (`/admin/families`) | ✅; язык книги — старым путём (#983) |
| Сверка зависших `pending`, истечение заказов | задание в реестре `lib/jobs` (А2б) | ⏳ #984 |
| Письмо-чек, событие `order_paid`, метрики бота по `orders` | `lib/payments/after-paid.ts`, `lib/bot/ops.ts` | ✅ S3d (§7в) |

**Адаптер настоящего эквайера** (`lib/payments/providers/<halyk|freedompay>.ts`, тот же `PaymentProvider`). Halyk ePay — сделан
на тестовом стенде, §8а; ниже — исходный план (S1а).

- `create` — запрос платежа: сумма в тиынах или тенге (по протоколу), `order_id` = `orders.id`, описание «Книга семьи, заказ № N»
  (без имён), позиции чека из `orders.items`, `returnUrl` / `failUrl`, адрес уведомления `…/api/payments/webhook/<имя>` (нужен
  адрес на платёж — регионы); ответ → `providerRef` + `redirectUrl` (страница оплаты провайдера).
- `parseWebhook` — проверка подписи (Halyk: подпись / токен по их документации; Freedom Pay: `pg_sig` — MD5 / SHA-256 от параметров
  с секретом), разбор статуса в `paid | failed | refunded`, сумма и валюта для сверки; заголовок подписи — в `SIGNATURE_HEADER`
  ручки вебхука; формат ответа провайдеру («OK» / XML у Freedom Pay) — добавить `ack` в порт.
- `status` — запрос статуса по `providerRef` (сверка). `refund` — полный возврат по API (частичный — позже).
- `supports.fiscal` — чек ККМ у эквайера (Р18) → `receipts`.

**Что нужно от ТОО и эквайера:** юрлицо (Р1) и расчётный счёт; договор интернет-эквайринга; боевые и тестовые ключи (merchant id,
секрет подписи) → Vercel Env; онлайн-ККМ и ОФД (или фискализация эквайера, Р18); оферта, политика возврата (Р13), политика
конфиденциальности, реквизиты и контакты на сайте; домен с HTTPS (Р2); ответы на шесть вопросов §5.3 (ставка, чек, рекуррент,
возврат по API, адрес уведомления на платёж, срок). Для «Семьи+» (2028) — рекуррент по сохранённой карте.

## 8а. S2c-0: Halyk ePay на тестовом стенде (11.12)

Решение Данила 10.12: до ТОО — только демо-оплата, но архитектура как у настоящей; эквайер — Halyk ePay, запасной Freedom Pay, Kaspi позже.
Всё за флагом `payments_v2` (в Production выключен); провайдер выбирается в суперадминке («Провайдеры», `staff_v1`, право
`platform_manage` — только суперадмин); **в Production — demo**: тестовый стенд там не подключается и не выбирается.
Протокол — по публичной документации [epayment.kz/docs](https://epayment.kz/en-US/docs) на 11.12.2026; чего там нет — не угадано,
а вынесено в вопросы банку (#1124).

| Шаг | Как | Где |
| --- | --- | --- |
| Создать платёж | № счёта (`invoiceId`) — 12 цифр из хэша id заказа (повтор — тот же счёт: банк не примет вторую оплату); токен оплаты у банка (`scope=payment`, `invoiceID`, `amount`, `secret_hash`, `terminal`, `postLink`) — ключи и сумма проверяются до редиректа; `orders.provider_ref` = № счёта | `providers/halyk.ts` `create` |
| Редирект / виджет | наша страница `GET /api/payments/halyk/pay?r=<запечатано>` берёт свежий токен и вызывает `halyk.pay()` из `payment-api.js` банка → карта вводится у банка. В банк **не уходит токен семьи**: адреса возврата запечатаны (AES-256-GCM, сутки), банк видит `/api/payments/halyk/back?r=…` → редирект только на свой сайт | `app/api/payments/halyk/{pay,back}` |
| Уведомление | postLink (JSON) → `POST /api/payments/webhook/halyk`: `secret_hash` = HMAC(секрет, № счёта), свой терминал; «ok» → **сверка со статусом у банка** (`CHARGE`, сумма и валюта — из статуса) → `paid` + права тем же путём, что у demo; «error» → `failed` (поздняя оплата пройдёт: failed → paid). Повтор — `payment_events` (`<id транзакции>:ok`) | `parseWebhook`, ручка вебхука |
| Статус (сверка) | `GET check-status/payment/transaction/<счёт>`: `CHARGE` → paid, `REFUND` → refunded, отказ (101) → failed, «не найден» (102) → ждать; `AUTH` и неописанные — ждать (права не открываются, через сутки `expired`) | `status` |
| Возврат | по id транзакции из статуса: полный — `POST operation/<id>/refund`; частичный — `?amount=<тенге>&externalID=<детерминирован>` (минимум 10 ₸); повтор полного по уже возвращённому — без запроса. Сервис и админка пока возвращают только полностью — #1126 | `refund` |
| Суммы | внутри адаптера — целые тиыны; в протоколе — тенге числом (единица в документации не названа — проверить, #1124) | `kztToTiyn`, `protocolToTiyn` |
| Режим заказа | тестовый стенд → `orders.mode = demo` (в выручку, воронку и письма-чеки не попадает); `HALYK_ENV=prod` → `live` | `mode` |
| Чек и фискализация | `supports.fiscal = false` — отдельная issue #1125 | — |
| Тесты | **один контракт порта для demo и halyk** (через сервис на памяти: заказ → платёж → уведомление → права, повтор, подделка, чужая сумма, отказ → поздняя оплата, сверка без уведомления, возврат) + тесты адаптера на моке протокола (`providers/halyk-mock.ts`) | `providers/contract.test.ts`, `providers/halyk.test.ts` |

### Окружение

| Имя | Где | Что |
| --- | --- | --- |
| `HALYK_CLIENT_ID`, `HALYK_CLIENT_SECRET`, `HALYK_TERMINAL` | Vercel Env | ClientID, ClientSecret, TerminalID мерчанта. Все три — иначе «не настроен» |
| `HALYK_ENV` | Vercel Env | `test` (по умолчанию) — тестовый стенд; `prod` — боевой, **только после договора** |
| `HALYK_OAUTH_URL`, `HALYK_API_URL`, `HALYK_PAYFORM_JS` | Vercel Env, необязательно | переопределить адреса (по умолчанию — из документации, `HALYK_HOSTS`) |
| `HALYK_TEST_CLIENT_ID`, `HALYK_TEST_CLIENT_SECRET`, `HALYK_TEST_TERMINAL` | GitHub Secrets | тестовый мерчант для workflow `payments-halyk-sandbox` |

Экран «Провайдеры»: halyk — «подключён (тест)» при заданных `HALYK_*` и `HALYK_ENV≠prod` вне Production; «тест — не в Production» в
Production; «не настроен» без ключей. Ключи сняли после выбора — новые заказы молча идут через demo (выбор в базе не ломает оплату).

### Как проверить на стенде (тестовые данные — только из публичной документации)

1. GitHub Secrets `HALYK_TEST_*` и Vercel Env **Preview** `HALYK_CLIENT_ID / _SECRET / _TERMINAL` — значения тестового мерчанта «Платежи» со
   страницы [Test credentials](https://epayment.kz/en-US/docs/Test-credentials) (#1124).
2. **Actions → payments-halyk-sandbox → smoke** — токены, статус «не найден», токен оплаты. Денег и карт нет.
3. Превью (staging): `/admin/providers` → «Оплата» → **Halyk ePay — подключён (тест)** → «Сохранить оплату». Книга демо-семьи →
   «Оплатить» → наша страница → страница банка → тестовая карта со страницы Test credentials (с пометкой unlock) → возврат на сайт;
   права откроются по postLink (или сверкой через 15 мин). Заказ — `mode = demo`.
4. № счёта — `orders.provider_ref` этого заказа (staging) → **payments-halyk-sandbox → status** (`CHARGE`) → **refund** (10 ₸, затем
   остаток; в Summary — что банк пишет в `statusName` после частичного) — или «Вернуть и снять права» в админке (полный возврат).
5. Вернуть в «Провайдерах» demo.

### Что подставить после договора (ТОО)

- Vercel Env **Production**: боевые `HALYK_CLIENT_ID`, `HALYK_CLIENT_SECRET`, `HALYK_TERMINAL` и `HALYK_ENV=prod`. Адреса банка по
  умолчанию — боевые из документации: токен `https://epay-oauth.homebank.kz/oauth2/token`, API `https://epay-api.homebank.kz`,
  страница оплаты `https://epay.homebank.kz/payform/payment-api.js`.
- Адрес уведомлений (postLink) задаётся на каждый платёж: `https://<домен>/api/payments/webhook/halyk` (регионы — свой хост, Р2);
  в кабинете банка ничего не прописывать не нужно, если банк не попросит.
- Терминал — **одностадийный** (по документации — по умолчанию); двухстадийный (`AUTH`) адаптер не поддерживает.
- Ответы банка на вопросы #1124; чек — #1125; частичный возврат из админки — #1126.
- Включение: «Провайдеры» → Halyk ePay (суперадмин), потом PR «включить payments_v2» по правилу флагов. Первая живая оплата — §7 п. 7.

## 11. Л1f: промокоды (16.12, флаг `promo_v1`, #1274)

Решения Данила 16.12. Код: `lib/payments/promo/*` (правила скидки без `node:crypto` — `rules.ts`; хэши, годность — `core.ts`;
порт — `service.ts`; хранилище — `store.ts` + `lib/db/promo` на Kysely; ручки — `checkout.ts`), расчёт — `lib/payments/pricing.ts`.

### Типы и настройки
| Тип | Код | Умолчания |
| --- | --- | --- |
| Личный одноразовый | 10 знаков без путаных 0 / O / 1 / I (`ABCDE-FGHJK`, дефис — только для глаз), показ один раз, в базе HMAC | 1 использование, без срока |
| Кампания | читаемый (`ZIMA2027`, латиница / цифры / дефис, 4–24), в базе HMAC и сам код (его раздают) | 50 использований, 30 дней, бюджет ₸ — по желанию |
| Подарок 100 % | как личный; конкретный товар (`gift_sku`) | 1 использование |

Настройки кампании: % / ₸ / 100 %; товары — группы `book.digital` (тарифы), `book.print` (печать), `extra.lang`, `extra.tale2`
(пусто — на всё); срок; лимит одного кода; бюджет ₸; «только первая покупка»; привязка к почте (HMAC, тот же, что
`accounts.email_hmac`). Таблицы — миграция `20261216160000_l1f_promo.sql`: `promo_campaigns`, `promo_codes`, `promo_redemptions`,
`promo_attempts` (grant `service_role` + RLS, доступ только через `lib/db/promo`).

### Правила
- **На позицию — одна лучшая скидка.** Промокод — ещё один кандидат в `quote()` рядом с `second_book` и `community:*`; не складывается;
  при равенстве проигрывает (вторая книга / код общины остаются). У повышения тарифа и печати после цифры — на остаток после зачёта,
  наравне с кодом общины. Скидка в ₸ — на одну позицию заказа (и не больше её цены). Правило строки — `promo:<8 знаков id кода>`.
- **100 %** (подарок, «100 %», 100 % в процентах, ₸ на всю цену) — только аккаунту с подтверждённой почтой (вход кодом или Google).
  **100 % на печать** — только с галочкой «Разрешить 100 % на печать» (подарок печати без неё не создаётся; у кампании без неё скидка
  на печать = 0).
- **Один код кампании на аккаунт и на семью** — уникальные индексы `promo_redemptions` по живым броням и оплаченным.
- **Бронь** (`reserve`): одна транзакция под замком кампании — гасит просроченные брони кода, проверяет «использований < лимита» и
  бюджет, увеличивает их; держится 30 минут, без оплаты гаснет (использование и бюджет возвращаются). Оплата → `consume` (из
  `onPaid` сервиса оплаты). Оплата пришла позже 30 минут — всё равно «оплачено» (семья заплатила цену со скидкой; лимит может быть
  превышен на 1).
- **Заказ на 0 ₸** — тем же путём, что оплата: `orders` (режим `promo`, провайдер `promo`, без провайдера) → права `entitlements` →
  письмо-чек со строкой «Скидка по промокоду −…». В бот — нет (это не выручка).
- **Возврат** — только реально оплаченное: заказ по промокоду на 0 ₸ не возвращается («возвращать нечего»); заказ со скидкой —
  возвращается сумма оплаты. Код после возврата **не восстанавливается** (активация остаётся «оплачено»).
- **Защита:** 5 неудачных попыток за 10 минут на аккаунт, устройство (cookie `ks_dev`) и IP — каждый ключ отдельно, дальше
  «Слишком много попыток»; иначе ответ всегда «Код не подошёл» (не раскрываем, есть ли код, истёк ли он, почему не подошёл).
  30 неудач у всех за 10 минут — одна тревога в бот (без кодов). 3 и больше книг с одного устройства — пометка в `/admin/promo`.
  В логах и аналитике — только 8 знаков id кода и кампании и `h:<8>` хэша почты.

### Где видно
- **Оплата** (`/checkout/<токен>`, флаг `promo_v1` + `payments_v2`): свёрнутая строка «Есть промокод?» → «Промокод −20 % → −2 980 ₸»
  (итог считает сервер) или «У вас уже скидка больше — оставили её». `?promo=…` и ссылка `/checkout/promo/<код>` (cookie
  `ks_promo`, 30 дней) подставляют код — проверяет только сервер.
- **Подарок:** `/checkout/<токен>/gift` — «Активировать подарок» (код → что дарят → «Активировать», без оплаты). Подарок — для книги
  открытой ссылки; без входа — «Войти».
- **Админка** `/admin/promo` (без флага, `requireActor`: просмотр — `service_view`, изменения — `service_manage`): 4 цифры (выдано,
  активировано, ₸ скидки, докупки — живые оплаты семей с кодом после заказа с кодом), «Новая кампания», список (статус, X из N,
  бюджет, «Выключить», «Скопировать ссылку»), внутри — коды, активации, пометки. Личные коды показываются один раз — после создания.
- **Письмо с кодом** — шаблон `promo_code` (порт `Mailer`, `CODE_TEMPLATES`: в очередь `jobs` не кладём).

### Порт для Н2 (награда носителю)
`rewardReviewer({ holder, sessions, email? })` из `lib/payments/promo/server.ts`: за принятую сессию — личный код −50 % (тарифы, язык,
сказка; печать не входит), за 3 принятые сессии — подарок 100 % на цифровую «Стандарт»; не чаще 1 кода за 30 дней на носителя (обе
кампании вместе, `holder` в базе — HMAC); с `email` — письмо с кодом. Кампании системные: `reviewer_half`, `reviewer_full`.
Общий порт — `promoService().issueCode({ campaign, emailHash?, holder? })`.

### Как включить
1. Слияние → `migrate` (staging, потом prod). Нужны `DATABASE_URL` (область Kysely `promo`) и `AUTH_PEPPER` (без них в Production
   промокоды выключены; вне Production — память процесса и постоянный перец).
2. Превью / staging (`FLAGS_ON=*`): создать кампанию в `/admin/promo`, пройти оплату с кодом и подарок с телефона.
3. Семьям из `families.labs` (`/admin/families` → «promo_v1 — включить семье»), потом PR «включить promo_v1».

## 12. В1c: версии книги и апгрейд (18.12, флаг `book_editions`, #1484)
Решения Данила 18.12: «Корни» бесплатны и одинаковы для всех; дальше — версия книги, она действует после оплаты.

| Что | Как |
| --- | --- |
| Версии | SKU `book.short` / `book.standard` / `book.full` (миграция `20261218150000_b1c_book_editions.sql`, цены = цифровые тарифы 05.12; Полная — текущая, меняется одной строкой `prices`) |
| Право с версией | право на SKU версии; `editionOfRights(entitlements)` / `payments.editionOf(familyId)` / `familyEdition(familyId)` (server) — самая полная действующая; нет — `null` |
| Апгрейд | товар `upgrade.<от>.<до>` (только вверх): цена версии «до» − цена версии «от» по **текущему каталогу** (rule `upgrade`, зачёт в `creditKzt`); выдаёт право на версию «до» (`grantSkuOf`); в любой момент, в том числе после готовой книги |
| Понижения нет | `upgrade.full.short` не существует; версия та же или ниже купленной — «уже есть», возвращается прежний заказ |
| Скидки | «одна лучшая» как у повышения тарифа: код общины или промокод на остаток после зачёта, «второй книги» на апгрейде нет; промокод группы «Тарифы (цифровая книга)» / тарифа `book.digital.<версия>` действует и на версию, и на апгрейд до неё; подарок цифровой книги семье с версиями — версия или апгрейд до неё |
| Возврат | книга и её апгрейды — один товар: вернуть раньший заказ нельзя, пока позднейшая доплата оплачена (`creditedBy`); полный возврат доплаты снимает право на версию «до» — версия снова прежняя |
| Гонка | книга и апгрейд — один открытый заказ `book:main`: две вкладки с разными апгрейдами — последняя корзина, поздняя оплата закрытой — «двойная оплата» с возвратом |
| Версия на книгу (семью) | решение Данила 19.12 (#1537): все рассказчики книги пользуются её версией; версия другого рассказчика той же семьи — та же книга (апгрейд или «уже есть», `bookRelation` / `editionOfOwned`), «вторая книга −20 %» на версии внутри семьи не продаётся |
| Возврат посреди интервью | полный возврат доплаты — открытая сессия интервью переходит на прежнюю версию со следующего вопроса (`editionRefunded`, #1534); после покупки понижения нет |
| Семьи без версии | купленная до флага `book.digital.*` / печать / `demo_orders` — тарифы и доплата как сейчас (`usesEditions`), байт в байт |

Ручки: `/api/checkout` — с флагом тариф `digital-N` превращается в `book.<версия>` или `upgrade.<сейчас>.<до>` (`editionBookSku`);
`/api/checkout/gift` — то же для подарка цифровой книги. Новых полей в запросе нет: апгрейд = выбрать тариф полнее (UI — В1d).

## 13. А4: аудиокнига — продажа допа (19.12, флаг `audiobook_v1`, #1518)

Решения Данила (волна «Аудиокнига», 18–19.12): две дорожки — B «Голос рассказчика» (настоящие ответы с вопросами, голос не синтезируется)
и A «Книга вслух» (диктор читает текст по главам). Доп — при любой версии книги и у семьи без версии.

| SKU | Цена | Что даёт | Право |
| --- | --- | --- | --- |
| `extra.audiobook` | 6 900 ₸ | B и A на основном языке книги (первый язык книги; `meta.lang` строки) | `extra.audiobook` |
| `extra.audiobook.lang` | 2 900 ₸ | A на следующем языке книги | `extra.audiobook.lang.<код>` |
| `extra.audiobook.redo` | 2 900 ₸ | A заново на языке (переозвучка) | `extra.audiobook.redo.<код>` (на заказ) |

- **Правила** (`lib/payments/audiobook.ts`; сервис — `createOrder`):
  - следующий язык и переозвучка — только после основной покупки;
  - переозвучка — только на языке с первичной озвучкой;
  - купленное — прежний заказ без второго платежа.
  Сервер ещё требует от порта А1 «первичная готова и другой A на языке не ждёт» (`narrated()`). Гонка — общие `open_key` / `supersededBy` / `raceLoser` по `productKey`, в который входит язык.
- **Записи** — порт `AudiobookSalePort` (`lib/payments/audiobook-port.ts`) после оплаты (`onPaid` и сама покупка), идемпотентно по заказу, языку и дорожке. Статусы: A — `awaiting_confirmation`, B — `queued`. С #1523 — адаптер порта А1 (`a1AudiobookSale` в `lib/payments/audiobook-server.ts`): первичная — `create` → `paid`, переозвучка — `redo` (по номеру переозвучки языка против `redo_count`, повтор не делает её второй раз), «озвучено» — строка A «готово».
- **Промокоды:** группы «Аудиокнига» (`extra.audiobook`, покрывает и языки, и переозвучку) и «Переозвучка аудиокниги» (`extra.audiobook.redo`).
  - **Наша ошибка в озвучке:** кампания `free` на группу «Переозвучка аудиокниги», код семье. Заказ 0 ₸ (`mode: promo`), нужен аккаунт с подтверждённой почтой.
  - Подарочный код на допе не принимается.
- **Экраны:** раздел «Аудиокнига» в «Тариф и покупки», оплата `/checkout/<токен>/audiobook`, «Дополнения», ручка `POST /api/families/<токен>/audiobook/buy` (`pay`).
- **Пока нет:**
  - фильтра языков по слою «голос» реестра — появится в ТР4, сейчас A — на всех языках книги;
  - возврата аудиокниги после озвучки.

## 14. И2: −20 % — только на вторую оплаченную книгу аккаунта (22.12, флаг `books_nav`, #1705, #1687, #1684)

Решение Данила 22.12: «−20 % только на вторую оплаченную книгу аккаунта, откуда бы её ни начали; третья и дальше — полная цена».
Работает только вместе с `payments_v2`. `books_nav` выключен — цены и обещания прежние. Миграций нет.

Одно место для цены и обещания — `lib/payments/second-book.ts`: `accountBooksFor` (цена: `payerBooksOf` → `POST /api/checkout`, экран
тарифов, оплата) и `newBookDiscount` / `newBookOffer` (обещание: «Мои книги», страница книги, древо, `/start`). Скидка — когда у аккаунта
оплачена ровно одна другая книга.

| «Стандарт», случай | Было | Стало |
| --- | --- | --- |
| вторая — с первой книги | 11 920 ₸ | 11 920 ₸ |
| вторая — с главной или из кабинета без ссылки на книгу | 14 900 ₸ | **11 920 ₸** |
| третья — с первой книги | 14 900 ₸ | 14 900 ₸ |
| третья — со второй книги или из кабинета | 11 920 ₸ | **14 900 ₸** |
| одна оплачена, рядом неоплаченная, новая — из кабинета | 14 900 ₸ | **11 920 ₸**, если станет второй оплаченной |
| первую вернули, покупают следующую | 14 900 ₸ | 14 900 ₸ |
| первую вернули ПОСЛЕ покупки второй, покупают следующую | 11 920 ₸ | 11 920 ₸ (она снова вторая; сколько вернём за первую — §17) |
| семья без аккаунта, любой случай | как считалось | так же |

Чья книга:

- книга считается тому, кто её владелец **сейчас**: кто платил, не хранится (`orders.account_id` пуст). Передали — ушла из счёта прежнего
  владельца и пришла новому;
- книга, где человек соавтор или читатель, — не его: ни скидку не даёт, ни отнимает;
- купленная по ссылке без входа и связанная с книгами аккаунта (`family_payers`) — считается, пока у неё нет своего владельца;
- книги в других регионах (`regions_v1`) считаются. Не смогли прочитать — полная цена и никакого обещания.

Обещание: строка «со скидкой» видна, только если книга, начатая этим человеком прямо сейчас, выйдет со скидкой. До оплаты первой книги
строки «Вторая книга в семье…» больше нет — ни на древе, ни на `/start`, в том числе у семей без аккаунта (цены у них прежние).
И6 (#1709): карточка готовой книги «Кого запишем следующим?» на странице книги обещает тем же `newBookOffer`, своего счёта у неё нет.

Известное: две начатые и неоплаченные книги обе показывают −20 %, пока одну не купят, — тогда вторая станет третьей и подорожает на экране
до оплаты. С флагом `price_recheck` (§16) цена сверяется и перед самим списанием. Без аккаунта третья книга, начатая со второй, по-прежнему выходит со скидкой: аккаунта нет — считать не по чему.

Тесты: `lib/payments/second-book.test.ts` (таблица выше, возврат, передача, соавтор, без аккаунта), `lib/account/books.test.ts`
(снимок цен: флаг выключен `14 900 · 11 920 · 14 900 · 11 920`, включён `14 900 · 11 920 · 14 900 · 14 900`), `e2e/saas.journey.spec.ts`.

## 15. Р6а: скидка Рода и зачёт (23.12, флаг `rod_discount`, `docs/v3/ROD.md` §11)

Работает, только когда включены `rod_discount`, `rod_v1` и `payments_v2`; в Production — только семьям, которым Род открыт (`docs/v3/ROD.md` §10.9). Иначе у сервиса оплаты нет
хука `rod`, и расчёт прежний. Миграция `20261223000300_rod_money.sql` добавляет столбцы в `rod_discounts` и `rod_credits`.

| Правило строки | Что это | На что |
| --- | --- | --- |
| `rod` | «Книга Рода» −20 % | одна новая цифровая книга заказа; не печать, не доплата за тариф, не дополнения |
| `rod_credit` | зачёт в ₸, сумма — `rodCreditKzt` | одна позиция: дополнение или печать; при печати после цифры — сверх зачёта уплаченного |

Обе — ещё один кандидат в `quote()`: на позиции остаётся одна, большая. При равенстве зачёт не тратится.

**Порядок:** `offer` (что положено) → `quote` → заказ → `take` (занять под общим замком Рода) → оплата → `paid`. Не дали занять — заказ
закрыт, ответ `api.pay.busy`; молча дороже не берём. `createOrder({ expectKzt })` — та же защита для суммы с экрана.

**Кто первый.** «Первая книга аккаунта» — тот же счёт, что у «второй книги» (§14), но от `books_nav` не зависит: `ownerPaidBooks` и
`firstPaidBook` в `lib/payments/second-book.ts`.

**Зачёт хранится, но правда — в заказах.** Состояние выводится из фактов при каждом чтении (`creditNow` в `lib/payments/rod/rules.ts`):
книгу вернули любым путём, хоть частично, — зачёта нет, даже если уведомление о возврате прошло мимо.

| Случай | Что с деньгами |
| --- | --- |
| вернули книгу, зачёт не потрачен | сгорел; второго аккаунту не будет |
| книгу вернул оператор, зачёт потрачен | остаётся потраченным; сумма и № заказа видны в `/admin/families` рядом с возвратом |
| вернули покупку с зачётом целиком | деньгами — уплаченное, зачёт снова действует до прежнего дня; вернули часть — не возвращается |
| просьба о возврате книги ждёт решения | зачётом не заплатить |
| зачёт больше цены | заказ на 0 ₸ без банка (`mode: promo`), остаток не хранится |

**Экраны (Р6б).** `rodScreen(книга, товар)` → `RodView` без причин отказа; цена — `quote()` с `rodInputs(view)` или `extraPrice`. Экран шлёт сумму
в `expectKzt` (`expects`). Зачёт, занятый начатой оплатой другого товара, в цену не входит (`rodFor`). Слова — `pay.rod.*`, блок — `RodNote`.

Тесты: `lib/payments/rod/*.test.ts`, `lib/payments/pricing.test.ts`.

## 16. П2: пересчёт цены перед оплатой (23.12, флаг `price_recheck`, #1762)

Нужен `payments_v2`. Перед списанием цена считается заново тем же `quote()`: на экране оформления, на странице оплаты демо и перед формой
Halyk. Не та, что видел человек, — `409 price_changed`, «Было X, стало Y», списания нет; согласился — новый заказ на новую сумму, прежний
закрыт. Флаг выключен — заказ платится по цене, с которой создан. Контракт для новых цен (Ц7) и ограничения — `docs/status/П2.md`.

## 17. П2: первую книгу возвращаем за вычетом скидки второй (23.12, флаг `refund_second_book`, #1055)

Решение Данила 11.12. До флага (и сейчас, пока он выключен) первая возвращается полностью, 14 900 ₸, а вторая остаётся купленной за 11 920 ₸.

**Главное правило:** сколько бы книг ни вернули и в каком порядке, у семьи остаётся уплаченной цена оставшихся книг.

| Что куплено и что вернули | Возврат | Осталось у нас |
|---|---|---|
| А 14 900, Б 11 920; вернули А | 11 920 (удержали 2 980) | 14 900 за Б |
| потом вернули и Б | 11 920 за Б + 2 980 по заказу А, сами | 0 |
| А и Б; сначала вернули Б | 11 920, потом за А — 14 900 | 0 |
| вернули А (удержали 2 980), купили В за 11 920, вернули Б или В | 11 920, второй раз не вычитаем | 14 900 |
| три книги; вернули первую | полностью: из двух оставшихся одна законно «вторая» | — |

- **Когда вычитаем:** возврат всего остатка заказа с книгой, причина «просьба семьи», после него у покупателя остаётся ОДНА оплаченная книга, и
  куплена она со скидкой `second_book`. Брак, двойная оплата, проверка и возврат части — без вычета.
- **Чьи книги:** тот же круг, что у цены второй книги (§14): аккаунт владельца, без входа — связь `family_payers`. `buyerFamilies` в `second-book.ts`.
- **Счёт** — `lib/payments/second-refund.ts`; `refundPlan` в сервисе оплаты: «вернём, удержим, из-за какого заказа».
- **Данные, без миграции:** строка `refunds` с причиной `net_second_book` закрывает заказ (`refunded`, права сняты), `refunded_kzt` — сколько
  вернули. Удержанное = `amount_kzt − refunded_kzt`. Вернули вторую — строка `held_second_book` на разницу, `refunded_kzt` дорастает до суммы заказа.
- **Экраны:** оплата второй книги, правило и форма заявки в кабинете, чек; у оператора — сначала сумма, возврат по отметке «Вычет проверил».
- **Сбой:** книги не посчитались — не возвращаем, просим повторить. Удержанное не вернулось само — тревога оператору, сумма — вручную.
- **Не умеем:** книги другого региона не видим; возврат, сделанный прямо в кабинете банка, вычет не делает; ночная сводка бота удержанное
  в выручку не добавляет (в `/admin/families` оно посчитано).
- **До включения:** условия возврата и оферта (`docs/legal/QUESTIONS.md` В-37) — там сейчас «вернём полностью».

## 18. П1: печать по расчёту (31.12, флаг `print_partners_v1`, `docs/v3/PRINT.md`, #2161)

Флаг выключен — печать 39 900 / 59 900 ₸ из каталога, как раньше. Включён — цену тиража даёт расчёт печати, а скидки, зачёт и код считает тот же
`quote()` поверх неё.

- **Клиент присылает** `print: { country, zone, copies, fileId }`. Цены, страниц и скидки в запросе нет: лишнее поле — `400`. Расчёт — `print-ask.ts`.
- **Показали = списали.** Перед оплатой цена считается заново (§16 работает и без `price_recheck`): другая — `409 price_changed`, «было / стало».
  Названная цена держится 7 дней.
- **Не продаём** (`400`): `print_file` — подтверждённого макета нет, он чужой или устарел (без макета отдаём только подарок по коду «100 %»); `print_closed` — партнёр на паузе, тариф кончился, печать закрыта;
  `print_soon` — страны нет; `print_review` — цена вне границ или прибыль ниже минимальной, команде уходит сообщение.
- **Минимальная прибыль** проверяется после всех скидок по первому экземпляру. Зачёт цифровой книги — полученные деньги, прибыль он не снижает.
  Зачёт Рода уменьшается ровно настолько, чтобы минимум остался.
- **Код «100 % на печать»** дарит один экземпляр, следующие — по своей цене.
- **Повторный тираж:** без зачёта цифровой книги и без «второй книги», остальные скидки работают. Та же сумма в течение 10 минут — та же покупка.
- **Оплатили** (`print-paid.ts`): заказ печати со снимком — тариф, настройки, страницы, каждая строка себестоимости, скидка, прибыль. Больше он не
  пересчитывается. Уходит партнёру, по чьему тарифу названа цена; партнёр на паузе или файла нет — ждёт в нашей очереди. Не завёлся — доведёт сверка.
- **Возврат** — до «В печати»: сначала отменяется заказ печати, потом возвращаются деньги. Уже печатают — отказ.
