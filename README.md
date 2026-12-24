# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51631466621
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 12, прошло 6, не прошло 6

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 10-77 Банк: личность, текст, архив, непонятный оригинал | desktop | 1. Банк открыт | locator.innerText: Test ended. Call log: - waiting for getByTestId('quality-counters').first()  | нет |
| 10-77 Банк: личность, текст, архив, непонятный оригинал | desktop | 2. «Добавить личность» | locator.isVisible: Target page, context or browser has been closed | нет |
| 10-77 Банк: личность, текст, архив, непонятный оригинал | desktop | 3. «Добавить текст» | locator.isVisible: Target page, context or browser has been closed | нет |
| 10-77 Банк: личность, текст, архив, непонятный оригинал | desktop | 4. «В архив» и «Вернуть из архива» | locator.count: Target page, context or browser has been closed | нет |
| 10-77 Банк: личность, текст, архив, непонятный оригинал | desktop | 5. «Непонятен оригинал»: «Текст в архив» и «Оставить» | не закончен | нет |
| 10-77 Банк: личность, текст, архив, непонятный оригинал | iphone | 1. Банк открыт | locator.innerText: Test ended. Call log: - waiting for getByTestId('quality-counters').first()  | нет |
| 10-77 Банк: личность, текст, архив, непонятный оригинал | iphone | 2. «Добавить личность» | locator.isVisible: Target page, context or browser has been closed | нет |
| 10-77 Банк: личность, текст, архив, непонятный оригинал | iphone | 3. «Добавить текст» | locator.isVisible: Target page, context or browser has been closed | нет |
| 10-77 Банк: личность, текст, архив, непонятный оригинал | iphone | 4. «В архив» и «Вернуть из архива» | не закончен | нет |
| 10-80 Находки: скрыть, вернуть, показать все · 10-81 | desktop | 2. «Скрыть» → «Показать все, со скрытыми» → «Вернуть» | locator.click: Error: strict mode violation: locator('[data-finding]').filter({ hasText: 'скрываемая находка' }).getByRole('button', { name: 'Скрыть' }) resolved to 2 elements: 1) <button type="submit" class="press inline-flex items-center justify-center gap-2 rounded-button text-center disabled:opa | desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok-popytka-2/02-skryt-pokazat-vse-so-skrytymi-vernut-upal.jpg |
| 10-80 Находки: скрыть, вернуть, показать все · 10-81 | desktop | 3. «Разобрать сейчас» и «Завести issue» без ключа GitHub | не закончен | нет |
| 10-80 Находки: скрыть, вернуть, показать все · 10-81 | iphone | 2. «Скрыть» → «Показать все, со скрытыми» → «Вернуть» | locator.click: Error: strict mode violation: locator('[data-finding]').filter({ hasText: 'скрываемая находка' }).getByRole('button', { name: 'Скрыть' }) resolved to 2 elements: 1) <button type="submit" class="press inline-flex items-center justify-center gap-2 rounded-button text-center disabled:opa | iphone/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok-popytka-2/02-skryt-pokazat-vse-so-skrytymi-vernut-upal.jpg |
| 10-80 Находки: скрыть, вернуть, показать все · 10-81 | iphone | 3. «Разобрать сейчас» и «Завести issue» без ключа GitHub | не закончен | нет |
| 10-82 / 10-83 / 10-84 Изменения и История | desktop | 7. 10-84: «История», пара, «Было / стало подробно» | expect(locator).toContainText(expected) failed Locator: getByTestId('history-row').first() Expected substring: "выдуманная причина" Received string:    "отклоненоRU → KZPR #1решено 24.12, 23:19Что меняли: prompts/translate.kk.md (Промпт перевода)По отзывам: 1 · находки: PR есть, проверки не прошли ( | desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/07-10-84-istoriya-para-bylo-stalo-podrobno-upal.jpg |
| 10-82 / 10-83 / 10-84 Изменения и История | iphone | 7. 10-84: «История», пара, «Было / стало подробно» | expect(locator).toContainText(expected) failed Locator: getByTestId('history-row').first() Expected substring: "выдуманная причина" Received string:    "отклоненоRU → KZPR #1решено 24.12, 23:15Что меняли: prompts/translate.kk.md (Промпт перевода)По отзывам: 1 · находки: PR есть, проверки не прошли ( | iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/07-10-84-istoriya-para-bylo-stalo-podrobno-upal.jpg |

## Все шаги

### ✅ 10-75 Качество «Сейчас»: готовые наборы и напоминание — Компьютер

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-75-kachestvo-seychas-gotovy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран «Сейчас» | ✅ прошёл | 0.3 с | [01-ekran-seychas](desktop/b33-a-kachestvo-10-75-kachestvo-seychas-gotovy/01-ekran-seychas.jpg) [01-ekran-seychas-ves](desktop/b33-a-kachestvo-10-75-kachestvo-seychas-gotovy/01-ekran-seychas-ves.jpg) | кнопки: Выдать: носитель kk · 10 мин \| Выдать: носитель ko · 10 мин |
| 2 | «Выдать: …» — ссылка и текст для WhatsApp | ✅ прошёл | 1.0 с |  | кнопки: Скопировать для WhatsApp \| Только ссылку \| Открыть \| Ещё ссылку; после копирования: Скопировать для WhatsApp \| Только ссылку \| Ещё ссылку; ссылка носителя: 200; КНИГА СЕМЬИ Аударманы тексеру Проверка перевода Сәлеметсіз бе! Көмектескеніңізге рақмет. Здравствуйте! Спасибо, что помогаете. Қалай тексеру керек — 30 секунд Как проверять — 30 секунд 1 Абзац дұрыс б |
| 3 | «Ещё ссылку» и «Напоминание для WhatsApp» | ✅ прошёл | 0.7 с | [03-esche-ssylku-i-napominanie-dlya-whatsapp](desktop/b33-a-kachestvo-10-75-kachestvo-seychas-gotovy/03-esche-ssylku-i-napominanie-dlya-whatsapp.jpg) [03-esche-ssylku-i-napominanie-dlya-whatsapp-ves](desktop/b33-a-kachestvo-10-75-kachestvo-seychas-gotovy/03-esche-ssylku-i-napominanie-dlya-whatsapp-ves.jpg) | сделано 0 из 3 · выдана 24.12, 23:01; напоминание: Здравствуйте! Это Данил, «Книга семьи». Напоминаю про проверку перевода 🙂 Там 3 короткие истории, около 6 минут. Продолжить можно по той же ссылке — всё сохранено. Если неудобно, просто напишите, ничего страшного. Спасибо! |

### ✅ 10-75 Качество «Сейчас»: готовые наборы и напоминание — iPhone, вертикально

Роль: лаборатория · папка `iphone/b33-a-kachestvo-10-75-kachestvo-seychas-gotovy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран «Сейчас» | ✅ прошёл | 0.2 с | [01-ekran-seychas](iphone/b33-a-kachestvo-10-75-kachestvo-seychas-gotovy/01-ekran-seychas.jpg) [01-ekran-seychas-ves](iphone/b33-a-kachestvo-10-75-kachestvo-seychas-gotovy/01-ekran-seychas-ves.jpg) | кнопки: Выдать: носитель kk · 10 мин \| Выдать: носитель ko · 10 мин |
| 2 | «Выдать: …» — ссылка и текст для WhatsApp | ✅ прошёл | 1.3 с |  | кнопки: Скопировать для WhatsApp \| Только ссылку \| Открыть \| Ещё ссылку; после копирования: Скопировано ✓ \| Только ссылку \| Ещё ссылку; ссылка носителя: 200; КНИГА СЕМЬИ Аударманы тексеру Проверка перевода Сәлеметсіз бе! Көмектескеніңізге рақмет. Здравствуйте! Спасибо, что помогаете. Қалай тексеру керек — 30 секунд Как проверять — 30 секунд 1 Абзац дұрыс б |
| 3 | «Ещё ссылку» и «Напоминание для WhatsApp» | ✅ прошёл | 0.7 с | [03-esche-ssylku-i-napominanie-dlya-whatsapp](iphone/b33-a-kachestvo-10-75-kachestvo-seychas-gotovy/03-esche-ssylku-i-napominanie-dlya-whatsapp.jpg) [03-esche-ssylku-i-napominanie-dlya-whatsapp-ves](iphone/b33-a-kachestvo-10-75-kachestvo-seychas-gotovy/03-esche-ssylku-i-napominanie-dlya-whatsapp-ves.jpg) | сделано 0 из 3 · выдана 24.12, 22:57; напоминание: Здравствуйте! Это Данил, «Книга семьи». Напоминаю про проверку перевода 🙂 Там 3 короткие истории, около 6 минут. Продолжить можно по той же ссылке — всё сохранено. Если неудобно, просто напишите, ничего страшного. Спасибо! |

### ✅ 10-76 Находки: принять, отклонить, второй, вернуть, собрать · А-2 — Компьютер

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Три находки на экране | ✅ прошёл | 0.2 с | [01-tri-nahodki-na-ekrane](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/01-tri-nahodki-na-ekrane.jpg) [01-tri-nahodki-na-ekrane-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/01-tri-nahodki-na-ekrane-ves.jpg) | мелочь RU → KZ · Промпт перевода · текстов 1 · Б. З. было Было так: обращение к внукам → стало Стало так: обращение к внукам обращение к внукам где: Промпт перевода → prompts/translate.<язык>.md · текст «Выдуманная глава» id c7a86051… Принять Отклонить Спросить второго носителя |
| 2 | А-2: лаборатория принимает, отклоняет, спрашивает второго | ✅ прошёл | 1.9 с | [02-a-2-laboratoriya-prinimaet-otklonyaet-sp](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/02-a-2-laboratoriya-prinimaet-otklonyaet-sp.jpg) [02-a-2-laboratoriya-prinimaet-otklonyaet-sp-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/02-a-2-laboratoriya-prinimaet-otklonyaet-sp-ves.jpg) | принять: Принято — войдёт в следующее предложение (PR) и в золотой набор eval. → accepted/accepted; отклонить: Отклонено — в предложения не попадёт. → dismissed/rejected; второй: Спросим второго носителя — слово войдёт в режим «слова» следующей ссылки. → new/second |
| 3 | «Вернуть к решению» | ✅ прошёл | 1.3 с | [03-vernut-k-resheniyu](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/03-vernut-k-resheniyu.jpg) [03-vernut-k-resheniyu-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/03-vernut-k-resheniyu-ves.jpg) | кнопок «Вернуть»: 2; вернуть: Находка снова ждёт решения. → new, new/second |
| 4 | «Собрать предложение … из N принятых» | ✅ прошёл | 2.6 с | [04-sobrat-predlozhenie-iz-n-prinyatyh](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/04-sobrat-predlozhenie-iz-n-prinyatyh.jpg) [04-sobrat-predlozhenie-iz-n-prinyatyh-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/04-sobrat-predlozhenie-iz-n-prinyatyh-ves.jpg) | Принято — войдёт в следующее предложение (PR) и в золотой набор eval.; ответ: Нет GITHUB_TOKEN — Actions → quality-propose вручную: pair ru-kk, ids c7a86051… |
| 5 | Решения в «Истории» | ✅ прошёл | 0.1 с | [05-resheniya-v-istorii](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/05-resheniya-v-istorii.jpg) | КНИГА СЕМЬИ · АДМИНКА Контур качества Пульт Носители Сейчас Банк Проверки Находки Изменения История Все пары RU → KR RU → KZ KZ → RU История Решённые предложения правок: что меняли, по каким отзывам, как изменились метрики eval пары. Открытые — во вкладке «Изменения». Пока ничего не решали — первые записи появятся после «Одобрить» или «Отклонить». |

### ✅ 10-76 Находки: принять, отклонить, второй, вернуть, собрать · А-2 — iPhone, вертикально

Роль: лаборатория · папка `iphone/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Три находки на экране | ✅ прошёл | 0.2 с | [01-tri-nahodki-na-ekrane](iphone/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/01-tri-nahodki-na-ekrane.jpg) [01-tri-nahodki-na-ekrane-ves](iphone/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/01-tri-nahodki-na-ekrane-ves.jpg) | мелочь RU → KZ · Промпт перевода · текстов 1 · Б. З. было Было так: обращение к внукам → стало Стало так: обращение к внукам обращение к внукам где: Промпт перевода → prompts/translate.<язык>.md · текст «Выдуманная глава» id 4c7f7398… Принять Отклонить Спросить второго носителя |
| 2 | А-2: лаборатория принимает, отклоняет, спрашивает второго | ✅ прошёл | 2.1 с | [02-a-2-laboratoriya-prinimaet-otklonyaet-sp](iphone/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/02-a-2-laboratoriya-prinimaet-otklonyaet-sp.jpg) [02-a-2-laboratoriya-prinimaet-otklonyaet-sp-ves](iphone/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/02-a-2-laboratoriya-prinimaet-otklonyaet-sp-ves.jpg) | принять: Принято — войдёт в следующее предложение (PR) и в золотой набор eval. → accepted/accepted; отклонить: Отклонено — в предложения не попадёт. → dismissed/rejected; второй: Спросим второго носителя — слово войдёт в режим «слова» следующей ссылки. → new/second |
| 3 | «Вернуть к решению» | ✅ прошёл | 1.4 с | [03-vernut-k-resheniyu](iphone/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/03-vernut-k-resheniyu.jpg) [03-vernut-k-resheniyu-ves](iphone/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/03-vernut-k-resheniyu-ves.jpg) | кнопок «Вернуть»: 2; вернуть: Находка снова ждёт решения. → new, new/second |
| 4 | «Собрать предложение … из N принятых» | ✅ прошёл | 2.6 с | [04-sobrat-predlozhenie-iz-n-prinyatyh](iphone/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/04-sobrat-predlozhenie-iz-n-prinyatyh.jpg) [04-sobrat-predlozhenie-iz-n-prinyatyh-ves](iphone/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/04-sobrat-predlozhenie-iz-n-prinyatyh-ves.jpg) | Принято — войдёт в следующее предложение (PR) и в золотой набор eval.; ответ: Нет GITHUB_TOKEN — Actions → quality-propose вручную: pair ru-kk, ids 4c7f7398… |
| 5 | Решения в «Истории» | ✅ прошёл | 0.1 с | [05-resheniya-v-istorii](iphone/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/05-resheniya-v-istorii.jpg) | КНИГА СЕМЬИ · АДМИНКА Контур качества Пульт Носители Сейчас Банк Проверки Находки Изменения История Все пары RU → KR RU → KZ KZ → RU История Решённые предложения правок: что меняли, по каким отзывам, как изменились метрики eval пары. Открытые — во вкладке «Изменения». Пока ничего не решали — первые записи появятся после «Одобрить» или «Отклонить». |

### ⏱ 10-77 Банк: личность, текст, архив, непонятный оригинал — Компьютер

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Банк открыт | ❌ упал | 479.4 с |  |  |
| 2 | «Добавить личность» | ❌ упал | 0.0 с |  |  |
| 3 | «Добавить текст» | ❌ упал | 0.0 с |  |  |
| 4 | «В архив» и «Вернуть из архива» | ❌ упал | 0.0 с |  |  |
| 5 | «Непонятен оригинал»: «Текст в архив» и «Оставить» | ⏱ не закончен | 0.0 с |  |  |

### ⏱ 10-77 Банк: личность, текст, архив, непонятный оригинал — Компьютер, попытка 2

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Банк открыт | ❌ упал | 479.2 с |  |  |
| 2 | «Добавить личность» | ❌ упал | 0.0 с |  |  |
| 3 | «Добавить текст» | ❌ упал | 0.0 с |  |  |
| 4 | «В архив» и «Вернуть из архива» | ❌ упал | 0.0 с |  |  |
| 5 | «Непонятен оригинал»: «Текст в архив» и «Оставить» | ⏱ не закончен | 0.0 с |  |  |

### ⏱ 10-77 Банк: личность, текст, архив, непонятный оригинал — iPhone, вертикально

Роль: лаборатория · папка `iphone/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Банк открыт | ❌ упал | 479.0 с |  |  |
| 2 | «Добавить личность» | ❌ упал | 0.0 с |  |  |
| 3 | «Добавить текст» | ❌ упал | 0.0 с |  |  |
| 4 | «В архив» и «Вернуть из архива» | ❌ упал | 0.0 с |  |  |
| 5 | «Непонятен оригинал»: «Текст в архив» и «Оставить» | ⏱ не закончен | 0.0 с |  |  |

### ⏱ 10-77 Банк: личность, текст, архив, непонятный оригинал — iPhone, вертикально, попытка 2

Роль: лаборатория · папка `iphone/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Банк открыт | ❌ упал | 478.9 с |  |  |
| 2 | «Добавить личность» | ❌ упал | 0.0 с |  |  |
| 3 | «Добавить текст» | ❌ упал | 0.0 с |  |  |
| 4 | «В архив» и «Вернуть из архива» | ⏱ не закончен | 0.0 с |  |  |

### ✅ 10-79 Проверки: выбор материала, срок, отзыв ссылки — Компьютер

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма: ноль текстов — кнопка неактивна | ✅ прошёл | 0.8 с | [01-forma-nol-tekstov-knopka-neaktivna](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/01-forma-nol-tekstov-knopka-neaktivna.jpg) [01-forma-nol-tekstov-knopka-neaktivna-ves](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/01-forma-nol-tekstov-knopka-neaktivna-ves.jpg) | кнопка при нуле: Создать ссылку · текстов: 0, активна: false |
| 2 | «Отметить видимые», «Снять все», «Только выделенные слова» | ✅ прошёл | 0.5 с | [02-otmetit-vidimye-snyat-vse-tol-ko-vydelen](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/02-otmetit-vidimye-snyat-vse-tol-ko-vydelen.jpg) [02-otmetit-vidimye-snyat-vse-tol-ko-vydelen-ves](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/02-otmetit-vidimye-snyat-vse-tol-ko-vydelen-ves.jpg) | отмечено: Отмечено 3 · ≈ 5–10 мин; снято: Отмечено 0 · ≈ 5–10 мин; слова: доступно 3 из 3 |
| 3 | Режим «Только выделенные слова» | ✅ прошёл | 0.0 с | [03-rezhim-tol-ko-vydelennye-slova](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/03-rezhim-tol-ko-vydelennye-slova.jpg) [03-rezhim-tol-ko-vydelennye-slova-ves](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/03-rezhim-tol-ko-vydelennye-slova-ves.jpg) |  |
| 4 | Срок и «Создать ссылку» | ✅ прошёл | 2.5 с |  | кнопки: Скопировать \| Ещё ссылку; QR: 1; у носителя: 200 |
| 5 | Страница носителя | ✅ прошёл | 0.0 с | [05-stranica-nositelya](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/05-stranica-nositelya.jpg) [05-stranica-nositelya-ves](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/05-stranica-nositelya-ves.jpg) | Б. Т. интерфейс kk ru-kk · текст id c893a4a4 открыта 0 из 2 24.12, 23:17 → 27.12, 23:17 Отозвать; отозвать: (плашки нет); отозвана; после отзыва: 200 КНИГА СЕМЬИ Аударманы тексеру Проверка перевода Сілтеменің мерзімі өтті немесе ол жабылды. Жіберген адамнан жаңа сілтеме сұраңыз. Ссылка истекла или отозвана. Попросите новую у того, кто её прислал. |
| 6 | Отозванная ссылка | ✅ прошёл | 0.0 с | [06-otozvannaya-ssylka](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/06-otozvannaya-ssylka.jpg) |  |

### ✅ 10-79 Проверки: выбор материала, срок, отзыв ссылки — iPhone, вертикально

Роль: лаборатория · папка `iphone/b33-a-kachestvo-10-79-proverki-vybor-materiala`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма: ноль текстов — кнопка неактивна | ✅ прошёл | 0.8 с | [01-forma-nol-tekstov-knopka-neaktivna](iphone/b33-a-kachestvo-10-79-proverki-vybor-materiala/01-forma-nol-tekstov-knopka-neaktivna.jpg) [01-forma-nol-tekstov-knopka-neaktivna-ves](iphone/b33-a-kachestvo-10-79-proverki-vybor-materiala/01-forma-nol-tekstov-knopka-neaktivna-ves.jpg) | кнопка при нуле: Создать ссылку · текстов: 0, активна: false |
| 2 | «Отметить видимые», «Снять все», «Только выделенные слова» | ✅ прошёл | 0.6 с | [02-otmetit-vidimye-snyat-vse-tol-ko-vydelen](iphone/b33-a-kachestvo-10-79-proverki-vybor-materiala/02-otmetit-vidimye-snyat-vse-tol-ko-vydelen.jpg) [02-otmetit-vidimye-snyat-vse-tol-ko-vydelen-ves](iphone/b33-a-kachestvo-10-79-proverki-vybor-materiala/02-otmetit-vidimye-snyat-vse-tol-ko-vydelen-ves.jpg) | отмечено: Отмечено 3 · ≈ 5–10 мин; снято: Отмечено 0 · ≈ 5–10 мин; слова: доступно 3 из 3 |
| 3 | Режим «Только выделенные слова» | ✅ прошёл | 0.0 с | [03-rezhim-tol-ko-vydelennye-slova](iphone/b33-a-kachestvo-10-79-proverki-vybor-materiala/03-rezhim-tol-ko-vydelennye-slova.jpg) [03-rezhim-tol-ko-vydelennye-slova-ves](iphone/b33-a-kachestvo-10-79-proverki-vybor-materiala/03-rezhim-tol-ko-vydelennye-slova-ves.jpg) |  |
| 4 | Срок и «Создать ссылку» | ✅ прошёл | 2.7 с |  | кнопки: Скопировать \| Ещё ссылку; QR: 1; у носителя: 200 |
| 5 | Страница носителя | ✅ прошёл | 0.0 с | [05-stranica-nositelya](iphone/b33-a-kachestvo-10-79-proverki-vybor-materiala/05-stranica-nositelya.jpg) [05-stranica-nositelya-ves](iphone/b33-a-kachestvo-10-79-proverki-vybor-materiala/05-stranica-nositelya-ves.jpg) | Б. Т. интерфейс kk ru-kk · текст id 39a7aefa открыта 0 из 2 24.12, 23:14 → 27.12, 23:14 Отозвать; отозвать: (плашки нет); отозвана; после отзыва: 200 КНИГА СЕМЬИ Аударманы тексеру Проверка перевода Сілтеменің мерзімі өтті немесе ол жабылды. Жіберген адамнан жаңа сілтеме сұраңыз. Ссылка истекла или отозвана. Попросите новую у того, кто её прислал. |
| 6 | Отозванная ссылка | ✅ прошёл | 0.0 с | [06-otozvannaya-ssylka](iphone/b33-a-kachestvo-10-79-proverki-vybor-materiala/06-otozvannaya-ssylka.jpg) |  |

### ⏱ 10-80 Находки: скрыть, вернуть, показать все · 10-81 — Компьютер

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Находки по компонентам | ✅ прошёл | 0.2 с | [01-nahodki-po-komponentam](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/01-nahodki-po-komponentam.jpg) [01-nahodki-po-komponentam-ves](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/01-nahodki-po-komponentam-ves.jpg) | Новых 5 · в предложениях 0 · скрытых 1 · на разбор за сутки $0 из $3.00; кнопки: Разобрать сейчас \| Предложить правку \| Скрыть \| Завести issue |
| 2 | «Скрыть» → «Показать все, со скрытыми» → «Вернуть» | ✅ прошёл | 2.7 с | [02-skryt-pokazat-vse-so-skrytymi-vernut](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/02-skryt-pokazat-vse-so-skrytymi-vernut.jpg) [02-skryt-pokazat-vse-so-skrytymi-vernut-ves](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/02-skryt-pokazat-vse-so-skrytymi-vernut-ves.jpg) | скрыть: Находка скрыта — в предложения не попадёт. → dismissed; видна после скрытия: 0; со скрытыми: 1; вернуть: Находка возвращена в новые. → new |
| 3 | «Разобрать сейчас» и «Завести issue» без ключа GitHub | ⏱ не закончен | 0.0 с |  | разбор: Новых отзывов нет — всё уже разобрано.; кнопок «Завести issue»: 1 |

### ⏱ 10-80 Находки: скрыть, вернуть, показать все · 10-81 — Компьютер, попытка 2

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Находки по компонентам | ✅ прошёл | 0.2 с | [01-nahodki-po-komponentam](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok-popytka-2/01-nahodki-po-komponentam.jpg) [01-nahodki-po-komponentam-ves](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok-popytka-2/01-nahodki-po-komponentam-ves.jpg) | Новых 8 · в предложениях 0 · скрытых 1 · на разбор за сутки $0 из $3.00 · последний разбор 24.12, 23:17 — нечего разбирать; кнопки: Разобрать сейчас \| Предложить правку \| Скрыть \| Завести issue |
| 2 | «Скрыть» → «Показать все, со скрытыми» → «Вернуть» | ❌ упал | 0.0 с | [02-skryt-pokazat-vse-so-skrytymi-vernut-upal](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok-popytka-2/02-skryt-pokazat-vse-so-skrytymi-vernut-upal.jpg) [02-skryt-pokazat-vse-so-skrytymi-vernut-upal-ves](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok-popytka-2/02-skryt-pokazat-vse-so-skrytymi-vernut-upal-ves.jpg) |  |
| 3 | «Разобрать сейчас» и «Завести issue» без ключа GitHub | ⏱ не закончен | 0.0 с |  | разбор: Новых отзывов нет — всё уже разобрано.; кнопок «Завести issue»: 1 |

### ❌ 10-80 Находки: скрыть, вернуть, показать все · 10-81 — iPhone, вертикально

Роль: лаборатория · папка `iphone/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Находки по компонентам | ✅ прошёл | 0.2 с | [01-nahodki-po-komponentam](iphone/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/01-nahodki-po-komponentam.jpg) [01-nahodki-po-komponentam-ves](iphone/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/01-nahodki-po-komponentam-ves.jpg) | Новых 5 · в предложениях 0 · скрытых 1 · на разбор за сутки $0 из $3.00; кнопки: Разобрать сейчас \| Предложить правку \| Скрыть \| Завести issue |
| 2 | «Скрыть» → «Показать все, со скрытыми» → «Вернуть» | ✅ прошёл | 2.6 с | [02-skryt-pokazat-vse-so-skrytymi-vernut](iphone/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/02-skryt-pokazat-vse-so-skrytymi-vernut.jpg) [02-skryt-pokazat-vse-so-skrytymi-vernut-ves](iphone/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/02-skryt-pokazat-vse-so-skrytymi-vernut-ves.jpg) | скрыть: Находка скрыта — в предложения не попадёт. → dismissed; видна после скрытия: 0; со скрытыми: 1; вернуть: Находка возвращена в новые. → new |
| 3 | «Разобрать сейчас» и «Завести issue» без ключа GitHub | ❌ упал | 20.6 с |  | разбор: Разобрано текстов: 2 из 2. Новых находок: 0, слито с прежними: 0.; кнопок «Завести issue»: 1 |
| 4 | 10-81: где видна «Принять озвучку» (не нажимаем) | ❌ упал | 0.0 с |  |  |

### ⏱ 10-80 Находки: скрыть, вернуть, показать все · 10-81 — iPhone, вертикально, попытка 2

Роль: лаборатория · папка `iphone/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Находки по компонентам | ✅ прошёл | 0.2 с | [01-nahodki-po-komponentam](iphone/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok-popytka-2/01-nahodki-po-komponentam.jpg) [01-nahodki-po-komponentam-ves](iphone/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok-popytka-2/01-nahodki-po-komponentam-ves.jpg) | Новых 8 · в предложениях 0 · скрытых 1 · на разбор за сутки $0 из $3.00 · последний разбор 24.12, 23:14 — готово, текстов 2; кнопки: Разобрать сейчас \| Предложить правку \| Скрыть \| Завести issue |
| 2 | «Скрыть» → «Показать все, со скрытыми» → «Вернуть» | ❌ упал | 0.0 с | [02-skryt-pokazat-vse-so-skrytymi-vernut-upal](iphone/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok-popytka-2/02-skryt-pokazat-vse-so-skrytymi-vernut-upal.jpg) [02-skryt-pokazat-vse-so-skrytymi-vernut-upal-ves](iphone/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok-popytka-2/02-skryt-pokazat-vse-so-skrytymi-vernut-upal-ves.jpg) |  |
| 3 | «Разобрать сейчас» и «Завести issue» без ключа GitHub | ⏱ не закончен | 0.0 с |  | разбор: Новых отзывов нет — всё уже разобрано.; кнопок «Завести issue»: 1 |

### ❌ 10-82 / 10-83 / 10-84 Изменения и История — Компьютер

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-84: пустая «История» | ✅ прошёл | 0.1 с | [01-10-84-pustaya-istoriya](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/01-10-84-pustaya-istoriya.jpg) | КНИГА СЕМЬИ · АДМИНКА Контур качества Пульт Носители Сейчас Банк Проверки Находки Изменения История Все пары RU → KR RU → KZ KZ → RU История Решённые предложения правок: что меняли, по каким отзывам, как изменились метрики eval пары. Открытые — во вкладке «Изменения». Пока ничего не решали — первые  |
| 2 | 10-82: «Одобрить» неактивна, причина рядом | ✅ прошёл | 0.3 с | [02-10-82-odobrit-neaktivna-prichina-ryadom](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/02-10-82-odobrit-neaktivna-prichina-ryadom.jpg) [02-10-82-odobrit-neaktivna-prichina-ryadom-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/02-10-82-odobrit-neaktivna-prichina-ryadom-ves.jpg) | Одобрить — слить PR: активна false; причина: Кнопка неактивна: PR ещё не открыт.; Одобрить PR #1 — слить в main: активна false; причина: Кнопка неактивна: Нет токена для слияния: QUALITY_MERGE_TOKEN в Vercel Env (инструкция — в issue про токен). |
| 3 | 10-83: без причины кнопки не работают, «Отмена» ничего не меняет | ✅ прошёл | 1.2 с | [03-10-83-bez-prichiny-knopki-ne-rabotayut-o](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/03-10-83-bez-prichiny-knopki-ne-rabotayut-o.jpg) [03-10-83-bez-prichiny-knopki-ne-rabotayut-o-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/03-10-83-bez-prichiny-knopki-ne-rabotayut-o-ves.jpg) | без причины: false / false; тексты: Отклонить предложение ba482358: правка неудачная → находки в новые \| Отклонить предложение ba482358: находки неверные → скрыть |
| 4 | Вопрос «Отклонить?» | ✅ прошёл | 0.0 с | [04-vopros-otklonit](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/04-vopros-otklonit.jpg) [04-vopros-otklonit-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/04-vopros-otklonit-ves.jpg) | после «Отмена»: proposed |
| 5 | 10-83: «находки неверные → скрыть» | ✅ прошёл | 0.5 с | [05-10-83-nahodki-nevernye-skryt](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/05-10-83-nahodki-nevernye-skryt.jpg) [05-10-83-nahodki-nevernye-skryt-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/05-10-83-nahodki-nevernye-skryt-ves.jpg) | Отклонено. Находки (1) скрыты. PR не было — закрывать нечего. → находка dismissed |
| 6 | 10-83: «правка неудачная → находки в новые» при открытом PR | ✅ прошёл | 1.2 с | [06-10-83-pravka-neudachnaya-nahodki-v-novye](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/06-10-83-pravka-neudachnaya-nahodki-v-novye.jpg) | Отклонено в базе. Находки (1) вернулись в новые — их можно предложить снова. PR #1 не закрыт: нет QUALITY_MERGE_TOKEN — закройте PR руками. → находка new |
| 7 | 10-84: «История», пара, «Было / стало подробно» | ❌ упал | 20.3 с | [07-10-84-istoriya-para-bylo-stalo-podrobno-upal](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/07-10-84-istoriya-para-bylo-stalo-podrobno-upal.jpg) [07-10-84-istoriya-para-bylo-stalo-podrobno-upal-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/07-10-84-istoriya-para-bylo-stalo-podrobno-upal-ves.jpg) | строк: 2; RU → KZ: одобрено 0, отклонено 2 |
| 8 | 10-84: чужая вкладка | ✅ прошёл | 0.1 с | [08-10-84-chuzhaya-vkladka](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/08-10-84-chuzhaya-vkladka.jpg) | вкладки: Пульт \| Носители \| Сейчас \| Банк \| Проверки \| Находки \| Изменения \| История \| Все пары \| RU → KR \| RU → KZ \| KZ → RU; 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 10-82 / 10-83 / 10-84 Изменения и История — Компьютер, попытка 2

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-84: пустая «История» | ✅ прошёл | 0.1 с | [01-10-84-pustaya-istoriya](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/01-10-84-pustaya-istoriya.jpg) | КНИГА СЕМЬИ · АДМИНКА Контур качества Пульт Носители Сейчас Банк Проверки Находки Изменения История Все пары RU → KR RU → KZ KZ → RU История Решённые предложения правок: что меняли, по каким отзывам, как изменились метрики eval пары. Открытые — во вкладке «Изменения». Пока ничего не решали — первые  |
| 2 | 10-82: «Одобрить» неактивна, причина рядом | ✅ прошёл | 0.2 с | [02-10-82-odobrit-neaktivna-prichina-ryadom](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/02-10-82-odobrit-neaktivna-prichina-ryadom.jpg) [02-10-82-odobrit-neaktivna-prichina-ryadom-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/02-10-82-odobrit-neaktivna-prichina-ryadom-ves.jpg) | Одобрить — слить PR: активна false; причина: Кнопка неактивна: PR ещё не открыт.; Одобрить PR #1 — слить в main: активна false; причина: Кнопка неактивна: Нет токена для слияния: QUALITY_MERGE_TOKEN в Vercel Env (инструкция — в issue про токен). |
| 3 | 10-83: без причины кнопки не работают, «Отмена» ничего не меняет | ✅ прошёл | 1.2 с | [03-10-83-bez-prichiny-knopki-ne-rabotayut-o](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/03-10-83-bez-prichiny-knopki-ne-rabotayut-o.jpg) [03-10-83-bez-prichiny-knopki-ne-rabotayut-o-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/03-10-83-bez-prichiny-knopki-ne-rabotayut-o-ves.jpg) | без причины: false / false; тексты: Отклонить предложение af142a00: правка неудачная → находки в новые \| Отклонить предложение af142a00: находки неверные → скрыть |
| 4 | Вопрос «Отклонить?» | ✅ прошёл | 0.0 с | [04-vopros-otklonit](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/04-vopros-otklonit.jpg) [04-vopros-otklonit-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/04-vopros-otklonit-ves.jpg) | после «Отмена»: proposed |
| 5 | 10-83: «находки неверные → скрыть» | ✅ прошёл | 0.5 с | [05-10-83-nahodki-nevernye-skryt](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/05-10-83-nahodki-nevernye-skryt.jpg) [05-10-83-nahodki-nevernye-skryt-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/05-10-83-nahodki-nevernye-skryt-ves.jpg) | Отклонено. Находки (1) скрыты. PR не было — закрывать нечего. → находка dismissed |
| 6 | 10-83: «правка неудачная → находки в новые» при открытом PR | ✅ прошёл | 1.2 с | [06-10-83-pravka-neudachnaya-nahodki-v-novye](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/06-10-83-pravka-neudachnaya-nahodki-v-novye.jpg) | Отклонено в базе. Находки (1) вернулись в новые — их можно предложить снова. PR #1 не закрыт: нет QUALITY_MERGE_TOKEN — закройте PR руками. → находка new |
| 7 | 10-84: «История», пара, «Было / стало подробно» | ❌ упал | 20.3 с | [07-10-84-istoriya-para-bylo-stalo-podrobno-upal](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/07-10-84-istoriya-para-bylo-stalo-podrobno-upal.jpg) [07-10-84-istoriya-para-bylo-stalo-podrobno-upal-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/07-10-84-istoriya-para-bylo-stalo-podrobno-upal-ves.jpg) | строк: 4; RU → KZ: одобрено 0, отклонено 4 |
| 8 | 10-84: чужая вкладка | ✅ прошёл | 0.1 с | [08-10-84-chuzhaya-vkladka](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/08-10-84-chuzhaya-vkladka.jpg) | вкладки: Пульт \| Носители \| Сейчас \| Банк \| Проверки \| Находки \| Изменения \| История \| Все пары \| RU → KR \| RU → KZ \| KZ → RU; 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 10-82 / 10-83 / 10-84 Изменения и История — iPhone, вертикально

Роль: лаборатория · папка `iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-84: пустая «История» | ✅ прошёл | 0.1 с | [01-10-84-pustaya-istoriya](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/01-10-84-pustaya-istoriya.jpg) | КНИГА СЕМЬИ · АДМИНКА Контур качества Пульт Носители Сейчас Банк Проверки Находки Изменения История Все пары RU → KR RU → KZ KZ → RU История Решённые предложения правок: что меняли, по каким отзывам, как изменились метрики eval пары. Открытые — во вкладке «Изменения». Пока ничего не решали — первые  |
| 2 | 10-82: «Одобрить» неактивна, причина рядом | ✅ прошёл | 0.3 с | [02-10-82-odobrit-neaktivna-prichina-ryadom](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/02-10-82-odobrit-neaktivna-prichina-ryadom.jpg) [02-10-82-odobrit-neaktivna-prichina-ryadom-ves](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/02-10-82-odobrit-neaktivna-prichina-ryadom-ves.jpg) | Одобрить — слить PR: активна false; причина: Кнопка неактивна: PR ещё не открыт.; Одобрить PR #1 — слить в main: активна false; причина: Кнопка неактивна: Нет токена для слияния: QUALITY_MERGE_TOKEN в Vercel Env (инструкция — в issue про токен). |
| 3 | 10-83: без причины кнопки не работают, «Отмена» ничего не меняет | ✅ прошёл | 1.3 с | [03-10-83-bez-prichiny-knopki-ne-rabotayut-o](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/03-10-83-bez-prichiny-knopki-ne-rabotayut-o.jpg) [03-10-83-bez-prichiny-knopki-ne-rabotayut-o-ves](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/03-10-83-bez-prichiny-knopki-ne-rabotayut-o-ves.jpg) | без причины: false / false; тексты: Отклонить предложение 20ae11a1: правка неудачная → находки в новые \| Отклонить предложение 20ae11a1: находки неверные → скрыть |
| 4 | Вопрос «Отклонить?» | ✅ прошёл | 0.0 с | [04-vopros-otklonit](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/04-vopros-otklonit.jpg) [04-vopros-otklonit-ves](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/04-vopros-otklonit-ves.jpg) | после «Отмена»: proposed |
| 5 | 10-83: «находки неверные → скрыть» | ✅ прошёл | 0.6 с | [05-10-83-nahodki-nevernye-skryt](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/05-10-83-nahodki-nevernye-skryt.jpg) [05-10-83-nahodki-nevernye-skryt-ves](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/05-10-83-nahodki-nevernye-skryt-ves.jpg) | Отклонено. Находки (1) скрыты. PR не было — закрывать нечего. → находка dismissed |
| 6 | 10-83: «правка неудачная → находки в новые» при открытом PR | ✅ прошёл | 1.3 с | [06-10-83-pravka-neudachnaya-nahodki-v-novye](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/06-10-83-pravka-neudachnaya-nahodki-v-novye.jpg) [06-10-83-pravka-neudachnaya-nahodki-v-novye-ves](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/06-10-83-pravka-neudachnaya-nahodki-v-novye-ves.jpg) | Отклонено в базе. Находки (1) вернулись в новые — их можно предложить снова. PR #1 не закрыт: нет QUALITY_MERGE_TOKEN — закройте PR руками. → находка new |
| 7 | 10-84: «История», пара, «Было / стало подробно» | ❌ упал | 20.4 с | [07-10-84-istoriya-para-bylo-stalo-podrobno-upal](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/07-10-84-istoriya-para-bylo-stalo-podrobno-upal.jpg) [07-10-84-istoriya-para-bylo-stalo-podrobno-upal-ves](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/07-10-84-istoriya-para-bylo-stalo-podrobno-upal-ves.jpg) | строк: 2; RU → KZ: одобрено 0, отклонено 2 |
| 8 | 10-84: чужая вкладка | ✅ прошёл | 0.1 с | [08-10-84-chuzhaya-vkladka](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/08-10-84-chuzhaya-vkladka.jpg) | вкладки: Пульт \| Носители \| Сейчас \| Банк \| Проверки \| Находки \| Изменения \| История \| Все пары \| RU → KR \| RU → KZ \| KZ → RU; 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 10-82 / 10-83 / 10-84 Изменения и История — iPhone, вертикально, попытка 2

Роль: лаборатория · папка `iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-84: пустая «История» | ✅ прошёл | 0.1 с | [01-10-84-pustaya-istoriya](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/01-10-84-pustaya-istoriya.jpg) | КНИГА СЕМЬИ · АДМИНКА Контур качества Пульт Носители Сейчас Банк Проверки Находки Изменения История Все пары RU → KR RU → KZ KZ → RU История Решённые предложения правок: что меняли, по каким отзывам, как изменились метрики eval пары. Открытые — во вкладке «Изменения». Пока ничего не решали — первые  |
| 2 | 10-82: «Одобрить» неактивна, причина рядом | ✅ прошёл | 0.2 с | [02-10-82-odobrit-neaktivna-prichina-ryadom](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/02-10-82-odobrit-neaktivna-prichina-ryadom.jpg) [02-10-82-odobrit-neaktivna-prichina-ryadom-ves](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/02-10-82-odobrit-neaktivna-prichina-ryadom-ves.jpg) | Одобрить — слить PR: активна false; причина: Кнопка неактивна: PR ещё не открыт.; Одобрить PR #1 — слить в main: активна false; причина: Кнопка неактивна: Нет токена для слияния: QUALITY_MERGE_TOKEN в Vercel Env (инструкция — в issue про токен). |
| 3 | 10-83: без причины кнопки не работают, «Отмена» ничего не меняет | ✅ прошёл | 1.3 с | [03-10-83-bez-prichiny-knopki-ne-rabotayut-o](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/03-10-83-bez-prichiny-knopki-ne-rabotayut-o.jpg) [03-10-83-bez-prichiny-knopki-ne-rabotayut-o-ves](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/03-10-83-bez-prichiny-knopki-ne-rabotayut-o-ves.jpg) | без причины: false / false; тексты: Отклонить предложение 78921a69: правка неудачная → находки в новые \| Отклонить предложение 78921a69: находки неверные → скрыть |
| 4 | Вопрос «Отклонить?» | ✅ прошёл | 0.0 с | [04-vopros-otklonit](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/04-vopros-otklonit.jpg) [04-vopros-otklonit-ves](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/04-vopros-otklonit-ves.jpg) | после «Отмена»: proposed |
| 5 | 10-83: «находки неверные → скрыть» | ✅ прошёл | 0.6 с | [05-10-83-nahodki-nevernye-skryt](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/05-10-83-nahodki-nevernye-skryt.jpg) [05-10-83-nahodki-nevernye-skryt-ves](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/05-10-83-nahodki-nevernye-skryt-ves.jpg) | Отклонено. Находки (1) скрыты. PR не было — закрывать нечего. → находка dismissed |
| 6 | 10-83: «правка неудачная → находки в новые» при открытом PR | ✅ прошёл | 1.4 с | [06-10-83-pravka-neudachnaya-nahodki-v-novye](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/06-10-83-pravka-neudachnaya-nahodki-v-novye.jpg) [06-10-83-pravka-neudachnaya-nahodki-v-novye-ves](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/06-10-83-pravka-neudachnaya-nahodki-v-novye-ves.jpg) | Отклонено в базе. Находки (1) вернулись в новые — их можно предложить снова. PR #1 не закрыт: нет QUALITY_MERGE_TOKEN — закройте PR руками. → находка new |
| 7 | 10-84: «История», пара, «Было / стало подробно» | ❌ упал | 20.4 с | [07-10-84-istoriya-para-bylo-stalo-podrobno-upal](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/07-10-84-istoriya-para-bylo-stalo-podrobno-upal.jpg) [07-10-84-istoriya-para-bylo-stalo-podrobno-upal-ves](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/07-10-84-istoriya-para-bylo-stalo-podrobno-upal-ves.jpg) | строк: 4; RU → KZ: одобрено 0, отклонено 4 |
| 8 | 10-84: чужая вкладка | ✅ прошёл | 0.1 с | [08-10-84-chuzhaya-vkladka](iphone/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i-popytka-2/08-10-84-chuzhaya-vkladka.jpg) | вкладки: Пульт \| Носители \| Сейчас \| Банк \| Проверки \| Находки \| Изменения \| История \| Все пары \| RU → KR \| RU → KZ \| KZ → RU; 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
