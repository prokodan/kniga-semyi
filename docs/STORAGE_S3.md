# ObjectStore на настоящем S3 (А3б)

Порт `ObjectStore` (`lib/db/storage`) проверяется на трёх уровнях: двойники (память, Supabase в памяти, HTTP-заглушка S3) — в обычном `npm test`;
**настоящий S3** — отдельным тестовым проектом `npm run test:s3`; **S3-протокол Supabase Storage на staging** — workflow `storage-s3-check`.

## Тестовый проект `test:s3` (#956)

`vitest.s3.config.ts` + `lib/db/storage/s3-real.s3test.ts` (суффикс `.s3test.ts`: основной `npm test` его не видит и не зависит от сети и docker).
Без `S3_TEST_ENDPOINT` проект падает — «пропущено» ничего бы не доказывало. Что проверяется:

- весь контракт `ObjectStore` (`contract.ts`) без шифрования и **с шифрованием файлов семьи** (`EncryptedObjectStore` над настоящим S3; бакет набора —
  `books`, иначе обёртка файлы не шифрует), `putStream` multipart частями 5 МиБ (поток 17 МиБ), Range через границы частей и блоков, `upsert: false`;
- подписанные ссылки по настоящему HTTP: GET, GET с именем файла (`Content-Disposition`), Range → 206, PUT «из браузера»;
- серверная склейка `compose` (UploadPartCopy) на файлах больше порога части 5 МиБ: итог = конкатенация (sha256), Range через швы, источники целы; с шифрованием —
  сборный файл KSEF 2 без расшифровки (А4-3, #1060): итог читается как конкатенация открытых, Range через шов;
- публичная ссылка `voice-public` (только при `S3_TEST_PUBLIC_BASE`).

**CI:** шаг «MinIO → контракт ObjectStore на S3 (#956)» в job `e2e` (`.github/workflows/ci.yml`): MinIO в docker на порту 19000, разовые ключи, `npm run test:s3`;
в журнале печатается время шага (бюджет — +2 мин к job). **С сентября 2026 MinIO Inc. убрала образы с Docker Hub и quay.io — шаг в CI сейчас не скачивает образ, пропускается с предупреждением и контракт на настоящем S3 в CI НЕ выполняет (#1078).** Тот же контракт на настоящем S3 выполняет workflow `kz1` (versitygw вместо MinIO) — на PR, которые трогают базу, хранилище, задания или `deploy/kz1`. Образ не скачался — предупреждение, не красный прогон; красный контракт на поднятом MinIO — ошибка.

Локально с MinIO: `S3_TEST_ENDPOINT=http://127.0.0.1:9000 S3_TEST_ACCESS_KEY=… S3_TEST_SECRET_KEY=… npm run test:s3` (остальные переменные — в шапке файла теста).

## Проверка S3-протокола Supabase Storage на staging (#957)

Workflow `.github/workflows/storage-s3-check.yml` (только вручную, только `target: staging`; входа prod нет). Гоняет тот же `test:s3` против S3-эндпоинта
проекта staging (`STORAGE_DRIVER=s3` на текущем стеке — ADR 0001 §2.2). Пишет и читает только `_s3check/<прогон>/` в бакетах `audio` и `voice-public` и временную
«семью» (случайный uuid) в `books`; шаг «Уборка» убирает всё и после обрыва. Случайные байты, ни семей, ни рассказов, ни токенов.

**Секреты GitHub** (создаёт Данил; workflow их не заводит; если их нет — красный прогон с перечнем недостающих имён, без значений):

| Секрет | Что это | Где взять |
| --- | --- | --- |
| `STAGING_S3_ACCESS_KEY_ID` | ключ доступа S3 | Supabase **staging** → Storage → S3 Connection → New access key |
| `STAGING_S3_SECRET_ACCESS_KEY` | секрет того же ключа (показывается один раз) | там же |
| `STAGING_S3_REGION` | регион проекта staging, например `eu-central-1` | там же, поле Region |
| `STAGING_S3_ENDPOINT` | **необязательно**: по умолчанию `<STAGING_SUPABASE_URL>/storage/v1/s3` | — |

`STAGING_SUPABASE_URL` уже есть (из него берутся эндпоинт и база публичных ссылок `voice-public`). Защита от прода: хост эндпоинта обязан содержать ref проекта из
`STAGING_SUPABASE_URL`, иначе workflow отказывается работать.

Красный прогон — не поломка, а ответ: имя упавшего теста показывает, что Supabase по S3-протоколу не поддерживает (например, UploadPartCopy или подписанные PUT).
Для `compose` это не блокер: при сбое склейка архива уходит на путь потоком (`docs/JOBS.md` §8).

## Серверная склейка `compose` (#1049)

`ObjectStore.compose(bucket, источники, цель, { tail })` → `true` (склеило хранилище, источники не читались заново) или `false` (не умеет: Supabase Storage; при
`files_enc` — источник открытый, сборный или чужой семьи). Файлы семьи при `files_enc` склеиваются без расшифровки — сборный файл формата 2 (ADR 0002 §3, #1060). Используется в `lib/jobs/cabinet/export-chunked.ts` (за флагом `jobs_heavy`). Подробности и ограничения — `docs/JOBS.md` §8.
