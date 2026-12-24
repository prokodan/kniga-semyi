# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51635922519
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Не дошло до снимков:** desktop-2 iphone-2
- **Сценарий × устройство:** 12, прошло 6, не прошло 6

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 10-33, 10-34 Возврат целиком и частью | desktop | 4. 10-34 Неверная сумма: текст | expect(received).toBe(expected) // Object.is equality Expected: 5000 Received: 14900 | desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/04-10-34-nevernaya-summa-tekst-upal.jpg |
| 10-33, 10-34 Возврат целиком и частью | desktop | 5. 10-34 Неверная сумма: весь остаток | locator.click: Test ended. Call log: - waiting for locator('[data-family="f1feedcf…"]').locator('[data-partial-refund="4"]').locator('summary')  | нет |
| 10-33, 10-34 Возврат целиком и частью | desktop | 6. 10-34 Неверная сумма: больше остатка | page.goto: Target page, context or browser has been closed | нет |
| 10-33, 10-34 Возврат целиком и частью | desktop | 7. 10-34 Неверная сумма: дробь | page.goto: Target page, context or browser has been closed | нет |
| 10-33, 10-34 Возврат целиком и частью | desktop | 8. 10-34 Подсказка браузера при сумме больше остатка | page.goto: Target page, context or browser has been closed | нет |
| 10-33, 10-34 Возврат целиком и частью | iphone | 4. 10-34 Неверная сумма: текст | expect(received).toBe(expected) // Object.is equality Expected: 5000 Received: 14900 | iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/04-10-34-nevernaya-summa-tekst-upal.jpg |
| 10-33, 10-34 Возврат целиком и частью | iphone | 5. 10-34 Неверная сумма: весь остаток | locator.click: Test ended. Call log: - waiting for locator('[data-family="fa02d6f5…"]').locator('[data-partial-refund="4"]').locator('summary')  | нет |
| 10-33, 10-34 Возврат целиком и частью | iphone | 6. 10-34 Неверная сумма: больше остатка | page.goto: Target page, context or browser has been closed | нет |
| 10-33, 10-34 Возврат целиком и частью | iphone | 7. 10-34 Неверная сумма: дробь | page.goto: Target page, context or browser has been closed | нет |
| 10-33, 10-34 Возврат целиком и частью | iphone | 8. 10-34 Подсказка браузера при сумме больше остатка | page.goto: Target page, context or browser has been closed | нет |
| 10-35 П-23 Вторая книга со скидкой: вычет | desktop | 2. П-23 Возврат из заявки | заявка ушла из очереди expect(locator).toHaveCount(expected) failed Locator:  locator('[data-refund-request="7"]') Expected: 0 Received: 1 Timeout:  3000ms | desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/02-p-23-vozvrat-iz-zayavki-upal.jpg |
| 10-35 П-23 Вторая книга со скидкой: вычет | desktop | 3. П-23 Возврат из заявки ещё раз | заявка ушла из очереди expect(locator).toHaveCount(expected) failed Locator:  locator('[data-refund-request="7"]') Expected: 0 Received: 1 Timeout:  3000ms | desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/03-p-23-vozvrat-iz-zayavki-esche-raz-upal.jpg |
| 10-35 П-23 Вторая книга со скидкой: вычет | iphone | 2. П-23 Возврат из заявки | заявка ушла из очереди expect(locator).toHaveCount(expected) failed Locator:  locator('[data-refund-request="7"]') Expected: 0 Received: 1 Timeout:  3000ms | iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/02-p-23-vozvrat-iz-zayavki-upal.jpg |
| 10-35 П-23 Вторая книга со скидкой: вычет | iphone | 3. П-23 Возврат из заявки ещё раз | заявка ушла из очереди expect(locator).toHaveCount(expected) failed Locator:  locator('[data-refund-request="7"]') Expected: 0 Received: 1 Timeout:  3000ms | iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/03-p-23-vozvrat-iz-zayavki-esche-raz-upal.jpg |
| 10-36, 10-37 Печать: отметки и возврат | desktop | 1. 10-36 Книга, зачтённая в печати | не закончен | нет |
| 10-36, 10-37 Печать: отметки и возврат | iphone | 1. 10-36 Книга, зачтённая в печати | не закончен | нет |

## Все шаги

### ✅ 10-28 Фильтры списка семей — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-28-fil-try-spiska-semey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Все семьи | ✅ прошёл | 0.3 с | [01-vse-sem-i](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/01-vse-sem-i.jpg) [01-vse-sem-i-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/01-vse-sem-i-ves.jpg) |  |
| 2 | Фильтр «Сами (/start)» | ✅ прошёл | 0.7 с | [02-fil-tr-sami-start](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/02-fil-tr-sami-start.jpg) [02-fil-tr-sami-start-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/02-fil-tr-sami-start-ves.jpg) | адрес ?source=family; карточек 31, после обновления 31; Семей: 47 (сами 47 · киоск 0) · готовых глав: 7 С выбранным тарифом: 0 · сумма заказов: 0 ₸ (демо, денег нет) |
| 3 | Фильтр «Центры» | ✅ прошёл | 0.3 с | [03-fil-tr-centry](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/03-fil-tr-centry.jpg) [03-fil-tr-centry-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/03-fil-tr-centry-ves.jpg) | адрес ?source=kiosk; карточек 1, после обновления 1; Семей: 1 (сами 0 · киоск 1) · готовых глав: 14 С выбранным тарифом: 0 · сумма заказов: 0 ₸ (демо, денег нет) |
| 4 | Фильтр «Все» | ✅ прошёл | 0.6 с | [04-fil-tr-vse](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/04-fil-tr-vse.jpg) [04-fil-tr-vse-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/04-fil-tr-vse-ves.jpg) | адрес без фильтра; карточек 32, после обновления 32; Семей: 48 (сами 47 · киоск 1) · готовых глав: 21 С выбранным тарифом: 0 · сумма заказов: 0 ₸ (демо, денег нет) |
| 5 | «Скрыть демо» | ✅ прошёл | 0.3 с | [05-skryt-demo](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/05-skryt-demo.jpg) [05-skryt-demo-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/05-skryt-demo-ves.jpg) | имена демо на странице: 0 |
| 6 | «Показать ещё» и «Показать все» | ✅ прошёл | 0.5 с | [06-pokazat-esche-i-pokazat-vse](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/06-pokazat-esche-i-pokazat-vse.jpg) [06-pokazat-esche-i-pokazat-vse-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/06-pokazat-esche-i-pokazat-vse-ves.jpg) | Показано 30 из 46 Показать ещё 16 Показать все 46; 30 → 46 → 46 |
| 7 | Имён и ссылок в списке нет | ✅ прошёл | 0.1 с |  |  |

### ✅ 10-28 Фильтры списка семей — iPhone, вертикально

Роль: PIN-админки · папка `iphone/b33-a-semyi-10-28-fil-try-spiska-semey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Все семьи | ✅ прошёл | 0.6 с | [01-vse-sem-i](iphone/b33-a-semyi-10-28-fil-try-spiska-semey/01-vse-sem-i.jpg) [01-vse-sem-i-ves](iphone/b33-a-semyi-10-28-fil-try-spiska-semey/01-vse-sem-i-ves.jpg) |  |
| 2 | Фильтр «Сами (/start)» | ✅ прошёл | 0.9 с | [02-fil-tr-sami-start](iphone/b33-a-semyi-10-28-fil-try-spiska-semey/02-fil-tr-sami-start.jpg) [02-fil-tr-sami-start-ves](iphone/b33-a-semyi-10-28-fil-try-spiska-semey/02-fil-tr-sami-start-ves.jpg) | адрес ?source=family; карточек 31, после обновления 31; Семей: 47 (сами 47 · киоск 0) · готовых глав: 7 С выбранным тарифом: 0 · сумма заказов: 0 ₸ (демо, денег нет) |
| 3 | Фильтр «Центры» | ✅ прошёл | 0.5 с | [03-fil-tr-centry](iphone/b33-a-semyi-10-28-fil-try-spiska-semey/03-fil-tr-centry.jpg) [03-fil-tr-centry-ves](iphone/b33-a-semyi-10-28-fil-try-spiska-semey/03-fil-tr-centry-ves.jpg) | адрес ?source=kiosk; карточек 1, после обновления 1; Семей: 1 (сами 0 · киоск 1) · готовых глав: 14 С выбранным тарифом: 0 · сумма заказов: 0 ₸ (демо, денег нет) |
| 4 | Фильтр «Все» | ✅ прошёл | 0.9 с | [04-fil-tr-vse](iphone/b33-a-semyi-10-28-fil-try-spiska-semey/04-fil-tr-vse.jpg) [04-fil-tr-vse-ves](iphone/b33-a-semyi-10-28-fil-try-spiska-semey/04-fil-tr-vse-ves.jpg) | адрес без фильтра; карточек 32, после обновления 32; Семей: 48 (сами 47 · киоск 1) · готовых глав: 21 С выбранным тарифом: 0 · сумма заказов: 0 ₸ (демо, денег нет) |
| 5 | «Скрыть демо» | ✅ прошёл | 0.3 с | [05-skryt-demo](iphone/b33-a-semyi-10-28-fil-try-spiska-semey/05-skryt-demo.jpg) [05-skryt-demo-ves](iphone/b33-a-semyi-10-28-fil-try-spiska-semey/05-skryt-demo-ves.jpg) | имена демо на странице: 0 |
| 6 | «Показать ещё» и «Показать все» | ✅ прошёл | 0.4 с | [06-pokazat-esche-i-pokazat-vse](iphone/b33-a-semyi-10-28-fil-try-spiska-semey/06-pokazat-esche-i-pokazat-vse.jpg) [06-pokazat-esche-i-pokazat-vse-ves](iphone/b33-a-semyi-10-28-fil-try-spiska-semey/06-pokazat-esche-i-pokazat-vse-ves.jpg) | Показано 30 из 46 Показать ещё 16 Показать все 46; 30 → 46 → 46 |
| 7 | Имён и ссылок в списке нет | ✅ прошёл | 0.1 с |  |  |

### ✅ 10-30 Данные семьи на 15 минут — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без причины не открывается | ✅ прошёл | 0.5 с | [01-bez-prichiny-ne-otkryvaetsya](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/01-bez-prichiny-ne-otkryvaetsya.jpg) [01-bez-prichiny-ne-otkryvaetsya-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/01-bez-prichiny-ne-otkryvaetsya-ves.jpg) |  |
| 2 | С причиной: имя и ссылки | ✅ прошёл | 0.5 с | [02-s-prichinoy-imya-i-ssylki](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/02-s-prichinoy-imya-i-ssylki.jpg) [02-s-prichinoy-imya-i-ssylki-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/02-s-prichinoy-imya-i-ssylki-ves.jpg) | Данные семьи fam-4m5uzv открыты на 15 мин · запись в журнале доступа · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID); ссылки карточки: Семья и главы, Книга, Словарь имён |
| 3 | Ссылка Семья и главы | ✅ прошёл | 1.1 с | [03-ssylka-sem-ya-i-glavy](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/03-ssylka-sem-ya-i-glavy.jpg) [03-ssylka-sem-ya-i-glavy-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/03-ssylka-sem-ya-i-glavy-ves.jpg) | Б Книга: Б3-3 Вымышленная Мария ▾ Войти Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. У |
| 4 | Ссылка ^Книга | ✅ прошёл | 1.0 с | [04-ssylka-kniga](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/04-ssylka-kniga.jpg) | Б Книга: Б3-3 Вымышленная Мария ▾ Войти ← Б3-3 Раскрытие desktop 51635922519 КНИГА СЕМЬИ Б3-3 Вымышленная Мария Б3-3 Раскрытие desktop 51635922519 Готово для кн |
| 5 | Ссылка Словарь имён | ✅ прошёл | 1.0 с | [05-ssylka-slovar-imen](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/05-ssylka-slovar-imen.jpg) | Б Книга: Б3-3 Вымышленная Мария ▾ ← Б3-3 Раскрытие desktop 51635922519 КНИГА СЕМЬИ Словарь имён Все люди, места и особые слова из глав — в одном месте. Исправьт |
| 6 | «Скрыть сейчас» | ✅ прошёл | 1.7 с | [06-skryt-seychas](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/06-skryt-seychas.jpg) [06-skryt-seychas-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/06-skryt-seychas-ves.jpg) |  |
| 7 | Семья видит просмотр в журнале | ✅ прошёл | 0.3 с | [07-sem-ya-vidit-prosmotr-v-zhurnale](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/07-sem-ya-vidit-prosmotr-v-zhurnale.jpg) [07-sem-ya-vidit-prosmotr-v-zhurnale-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/07-sem-ya-vidit-prosmotr-v-zhurnale-ves.jpg) | журнал: operator:read, operator:reveal, family:claim |

### ✅ 10-30 Данные семьи на 15 минут — iPhone, вертикально

Роль: PIN-админки · папка `iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без причины не открывается | ✅ прошёл | 1.2 с | [01-bez-prichiny-ne-otkryvaetsya](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/01-bez-prichiny-ne-otkryvaetsya.jpg) [01-bez-prichiny-ne-otkryvaetsya-ves](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/01-bez-prichiny-ne-otkryvaetsya-ves.jpg) |  |
| 2 | С причиной: имя и ссылки | ✅ прошёл | 0.9 с | [02-s-prichinoy-imya-i-ssylki](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/02-s-prichinoy-imya-i-ssylki.jpg) [02-s-prichinoy-imya-i-ssylki-ves](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/02-s-prichinoy-imya-i-ssylki-ves.jpg) | Данные семьи fam-8q6fnb открыты на 15 мин · запись в журнале доступа · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID); ссылки карточки: Семья и главы, Книга, Словарь имён |
| 3 | Ссылка Семья и главы | ✅ прошёл | 1.6 с | [03-ssylka-sem-ya-i-glavy](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/03-ssylka-sem-ya-i-glavy.jpg) [03-ssylka-sem-ya-i-glavy-ves](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/03-ssylka-sem-ya-i-glavy-ves.jpg) | Б Книга: Б3-3 Вымышленная Мария ▾ Войти Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. У |
| 4 | Ссылка ^Книга | ✅ прошёл | 1.7 с | [04-ssylka-kniga](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/04-ssylka-kniga.jpg) [04-ssylka-kniga-ves](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/04-ssylka-kniga-ves.jpg) | Б Книга: Б3-3 Вымышленная Мария ▾ Войти ← Б3-3 Раскрытие iphone 51635922519 КНИГА СЕМЬИ Б3-3 Вымышленная Мария Б3-3 Раскрытие iphone 51635922519 Готово для книг |
| 5 | Ссылка Словарь имён | ✅ прошёл | 1.4 с | [05-ssylka-slovar-imen](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/05-ssylka-slovar-imen.jpg) [05-ssylka-slovar-imen-ves](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/05-ssylka-slovar-imen-ves.jpg) | Б Книга: Б3-3 Вымышленная Мария ▾ ← Б3-3 Раскрытие iphone 51635922519 КНИГА СЕМЬИ Словарь имён Все люди, места и особые слова из глав — в одном месте. Исправьте |
| 6 | «Скрыть сейчас» | ✅ прошёл | 2.0 с | [06-skryt-seychas](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/06-skryt-seychas.jpg) [06-skryt-seychas-ves](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/06-skryt-seychas-ves.jpg) |  |
| 7 | Семья видит просмотр в журнале | ✅ прошёл | 0.3 с | [07-sem-ya-vidit-prosmotr-v-zhurnale](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/07-sem-ya-vidit-prosmotr-v-zhurnale.jpg) [07-sem-ya-vidit-prosmotr-v-zhurnale-ves](iphone/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/07-sem-ya-vidit-prosmotr-v-zhurnale-ves.jpg) | журнал: operator:read, operator:reveal, family:claim |

### ✅ 10-31, 10-32 Заявка из кабинета, вторая попытка, удалённая книга — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Владелец просит вернуть деньги | ✅ прошёл | 0.5 с | [01-vladelec-prosit-vernut-den-gi](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/01-vladelec-prosit-vernut-den-gi.jpg) [01-vladelec-prosit-vernut-den-gi-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/01-vladelec-prosit-vernut-den-gi-ves.jpg) |  |
| 2 | Заявка в очереди | ✅ прошёл | 0.2 с | [02-zayavka-v-ocheredi](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/02-zayavka-v-ocheredi.jpg) [02-zayavka-v-ocheredi-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/02-zayavka-v-ocheredi-ves.jpg) |  |
| 3 | 10-31 «Вернуть и снять права» | ✅ прошёл | 0.6 с | [03-10-31-vernut-i-snyat-prava](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/03-10-31-vernut-i-snyat-prava.jpg) [03-10-31-vernut-i-snyat-prava-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/03-10-31-vernut-i-snyat-prava-ves.jpg) | Заказ № 1: возврат проведён, права сняты; № 1 refunded 14900/14900; права: прав нет |
| 4 | 10-31 Повторное нажатие в старой вкладке | ✅ прошёл | 0.6 с | [04-10-31-povtornoe-nazhatie-v-staroy-vkladk](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/04-10-31-povtornoe-nazhatie-v-staroy-vkladk.jpg) [04-10-31-povtornoe-nazhatie-v-staroy-vkladk-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/04-10-31-povtornoe-nazhatie-v-staroy-vkladk-ves.jpg) | Заказ № 1: возврат проведён, права сняты; № 1 refunded 14900/14900; права: прав нет |
| 5 | 10-31 Кабинет семьи после возврата | ✅ прошёл | 0.1 с | [05-10-31-kabinet-sem-i-posle-vozvrata](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/05-10-31-kabinet-sem-i-posle-vozvrata.jpg) [05-10-31-kabinet-sem-i-posle-vozvrata-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/05-10-31-kabinet-sem-i-posle-vozvrata-ves.jpg) | Заказ № 1 деньги возвращены Цифровая · Стандарт 14 900 ₸ · 24 декабря 2026 г. Демо-чек |
| 6 | 10-32 Книгу удалили, прошло 7 дней | ✅ прошёл | 0.6 с | [06-10-32-knigu-udalili-proshlo-7-dney](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/06-10-32-knigu-udalili-proshlo-7-dney.jpg) [06-10-32-knigu-udalili-proshlo-7-dney-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/06-10-32-knigu-udalili-proshlo-7-dney-ves.jpg) | задание: {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0}; Заказ № 2 · книга удалена — вернуть по № заказа · 14 900 ₸ (демо) · заявка 24.12, 23:14 · передумали Правило (черновик, юрист): 14 дней полностью, если книга не собрана; печать — до передачи в типографию. Вернуть и снять права |
| 7 | 10-32 Возврат по номеру заказа | ✅ прошёл | 0.5 с | [07-10-32-vozvrat-po-nomeru-zakaza](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/07-10-32-vozvrat-po-nomeru-zakaza.jpg) [07-10-32-vozvrat-po-nomeru-zakaza-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/07-10-32-vozvrat-po-nomeru-zakaza-ves.jpg) | Заказ № 2: возврат проведён, права сняты; refunded 14900/14900 |

### ✅ 10-31, 10-32 Заявка из кабинета, вторая попытка, удалённая книга — iPhone, вертикально

Роль: владелец, PIN-админки · папка `iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Владелец просит вернуть деньги | ✅ прошёл | 0.5 с | [01-vladelec-prosit-vernut-den-gi](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/01-vladelec-prosit-vernut-den-gi.jpg) [01-vladelec-prosit-vernut-den-gi-ves](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/01-vladelec-prosit-vernut-den-gi-ves.jpg) |  |
| 2 | Заявка в очереди | ✅ прошёл | 0.6 с | [02-zayavka-v-ocheredi](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/02-zayavka-v-ocheredi.jpg) [02-zayavka-v-ocheredi-ves](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/02-zayavka-v-ocheredi-ves.jpg) |  |
| 3 | 10-31 «Вернуть и снять права» | ✅ прошёл | 0.6 с | [03-10-31-vernut-i-snyat-prava](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/03-10-31-vernut-i-snyat-prava.jpg) [03-10-31-vernut-i-snyat-prava-ves](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/03-10-31-vernut-i-snyat-prava-ves.jpg) | Заказ № 1: возврат проведён, права сняты; № 1 refunded 14900/14900; права: прав нет |
| 4 | 10-31 Повторное нажатие в старой вкладке | ✅ прошёл | 0.6 с | [04-10-31-povtornoe-nazhatie-v-staroy-vkladk](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/04-10-31-povtornoe-nazhatie-v-staroy-vkladk.jpg) [04-10-31-povtornoe-nazhatie-v-staroy-vkladk-ves](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/04-10-31-povtornoe-nazhatie-v-staroy-vkladk-ves.jpg) | Заказ № 1: возврат проведён, права сняты; № 1 refunded 14900/14900; права: прав нет |
| 5 | 10-31 Кабинет семьи после возврата | ✅ прошёл | 0.2 с | [05-10-31-kabinet-sem-i-posle-vozvrata](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/05-10-31-kabinet-sem-i-posle-vozvrata.jpg) [05-10-31-kabinet-sem-i-posle-vozvrata-ves](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/05-10-31-kabinet-sem-i-posle-vozvrata-ves.jpg) | Заказ № 1 деньги возвращены Цифровая · Стандарт 14 900 ₸ · 24 декабря 2026 г. Демо-чек |
| 6 | 10-32 Книгу удалили, прошло 7 дней | ✅ прошёл | 0.9 с | [06-10-32-knigu-udalili-proshlo-7-dney](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/06-10-32-knigu-udalili-proshlo-7-dney.jpg) [06-10-32-knigu-udalili-proshlo-7-dney-ves](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/06-10-32-knigu-udalili-proshlo-7-dney-ves.jpg) | задание: {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0}; Заказ № 2 · книга удалена — вернуть по № заказа · 14 900 ₸ (демо) · заявка 24.12, 23:13 · передумали Правило (черновик, юрист): 14 дней полностью, если книга не собрана; печать — до передачи в типографию. Вернуть и снять права |
| 7 | 10-32 Возврат по номеру заказа | ✅ прошёл | 0.5 с | [07-10-32-vozvrat-po-nomeru-zakaza](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/07-10-32-vozvrat-po-nomeru-zakaza.jpg) [07-10-32-vozvrat-po-nomeru-zakaza-ves](iphone/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/07-10-32-vozvrat-po-nomeru-zakaza-ves.jpg) | Заказ № 2: возврат проведён, права сняты; refunded 14900/14900 |

### ❌ 10-33, 10-34 Возврат целиком и частью — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-34 Часть: 5 000 ₸ | ✅ прошёл | 1.6 с | [01-10-34-chast-5-000](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/01-10-34-chast-5-000.jpg) [01-10-34-chast-5-000-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/01-10-34-chast-5-000-ves.jpg) | Заказ № 3: возвращено 5000 ₸ из 14900 ₸, права остаются; № 3 partially_refunded 5000/14900; права: book.standard |
| 2 | 10-34 Неверная сумма: ноль | ✅ прошёл | 1.6 с | [02-10-34-nevernaya-summa-nol](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/02-10-34-nevernaya-summa-nol.jpg) [02-10-34-nevernaya-summa-nol-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/02-10-34-nevernaya-summa-nol-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 3 partially_refunded 5000/14900; права: book.standard |
| 3 | 10-34 Неверная сумма: минус | ✅ прошёл | 1.5 с | [03-10-34-nevernaya-summa-minus](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/03-10-34-nevernaya-summa-minus.jpg) [03-10-34-nevernaya-summa-minus-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/03-10-34-nevernaya-summa-minus-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 3 partially_refunded 5000/14900; права: book.standard |
| 4 | 10-34 Неверная сумма: текст | ❌ упал | 1.7 с | [04-10-34-nevernaya-summa-tekst-upal](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/04-10-34-nevernaya-summa-tekst-upal.jpg) [04-10-34-nevernaya-summa-tekst-upal-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/04-10-34-nevernaya-summa-tekst-upal-ves.jpg) | Заказ № 3: возврат проведён, права сняты; № 3 refunded 14900/14900; права: прав нет |
| 5 | 10-34 Неверная сумма: весь остаток | ❌ упал | 708.6 с |  |  |
| 6 | 10-34 Неверная сумма: больше остатка | ❌ упал | 0.0 с |  |  |
| 7 | 10-34 Неверная сумма: дробь | ❌ упал | 0.0 с |  |  |
| 8 | 10-34 Подсказка браузера при сумме больше остатка | ❌ упал | 0.0 с |  |  |

### ❌ 10-33, 10-34 Возврат целиком и частью — Компьютер, попытка 2

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-34 Часть: 5 000 ₸ | ✅ прошёл | 1.7 с | [01-10-34-chast-5-000](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/01-10-34-chast-5-000.jpg) [01-10-34-chast-5-000-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/01-10-34-chast-5-000-ves.jpg) | Заказ № 4: возвращено 5000 ₸ из 14900 ₸, права остаются; № 4 partially_refunded 5000/14900; права: book.standard |
| 2 | 10-34 Неверная сумма: ноль | ✅ прошёл | 1.7 с | [02-10-34-nevernaya-summa-nol](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/02-10-34-nevernaya-summa-nol.jpg) [02-10-34-nevernaya-summa-nol-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/02-10-34-nevernaya-summa-nol-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 4 partially_refunded 5000/14900; права: book.standard |
| 3 | 10-34 Неверная сумма: минус | ✅ прошёл | 1.6 с | [03-10-34-nevernaya-summa-minus](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/03-10-34-nevernaya-summa-minus.jpg) [03-10-34-nevernaya-summa-minus-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/03-10-34-nevernaya-summa-minus-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 4 partially_refunded 5000/14900; права: book.standard |
| 4 | 10-34 Неверная сумма: текст | ❌ упал | 1.6 с | [04-10-34-nevernaya-summa-tekst-upal](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/04-10-34-nevernaya-summa-tekst-upal.jpg) [04-10-34-nevernaya-summa-tekst-upal-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/04-10-34-nevernaya-summa-tekst-upal-ves.jpg) | Заказ № 4: возврат проведён, права сняты; № 4 refunded 14900/14900; права: прав нет |
| 5 | 10-34 Неверная сумма: весь остаток | ❌ упал | 708.1 с |  |  |
| 6 | 10-34 Неверная сумма: больше остатка | ❌ упал | 0.0 с |  |  |
| 7 | 10-34 Неверная сумма: дробь | ❌ упал | 0.0 с |  |  |
| 8 | 10-34 Подсказка браузера при сумме больше остатка | ❌ упал | 0.0 с |  |  |

### ❌ 10-33, 10-34 Возврат целиком и частью — iPhone, вертикально

Роль: PIN-админки · папка `iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-34 Часть: 5 000 ₸ | ✅ прошёл | 2.2 с | [01-10-34-chast-5-000](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/01-10-34-chast-5-000.jpg) [01-10-34-chast-5-000-ves](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/01-10-34-chast-5-000-ves.jpg) | Заказ № 3: возвращено 5000 ₸ из 14900 ₸, права остаются; № 3 partially_refunded 5000/14900; права: book.standard |
| 2 | 10-34 Неверная сумма: ноль | ✅ прошёл | 2.4 с | [02-10-34-nevernaya-summa-nol](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/02-10-34-nevernaya-summa-nol.jpg) [02-10-34-nevernaya-summa-nol-ves](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/02-10-34-nevernaya-summa-nol-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 3 partially_refunded 5000/14900; права: book.standard |
| 3 | 10-34 Неверная сумма: минус | ✅ прошёл | 2.4 с | [03-10-34-nevernaya-summa-minus](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/03-10-34-nevernaya-summa-minus.jpg) [03-10-34-nevernaya-summa-minus-ves](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/03-10-34-nevernaya-summa-minus-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 3 partially_refunded 5000/14900; права: book.standard |
| 4 | 10-34 Неверная сумма: текст | ❌ упал | 2.3 с | [04-10-34-nevernaya-summa-tekst-upal](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/04-10-34-nevernaya-summa-tekst-upal.jpg) [04-10-34-nevernaya-summa-tekst-upal-ves](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/04-10-34-nevernaya-summa-tekst-upal-ves.jpg) | Заказ № 3: возврат проведён, права сняты; № 3 refunded 14900/14900; права: прав нет |
| 5 | 10-34 Неверная сумма: весь остаток | ❌ упал | 703.8 с |  |  |
| 6 | 10-34 Неверная сумма: больше остатка | ❌ упал | 0.0 с |  |  |
| 7 | 10-34 Неверная сумма: дробь | ❌ упал | 0.0 с |  |  |
| 8 | 10-34 Подсказка браузера при сумме больше остатка | ❌ упал | 0.0 с |  |  |

### ❌ 10-33, 10-34 Возврат целиком и частью — iPhone, вертикально, попытка 2

Роль: PIN-админки · папка `iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-34 Часть: 5 000 ₸ | ✅ прошёл | 2.2 с | [01-10-34-chast-5-000](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/01-10-34-chast-5-000.jpg) [01-10-34-chast-5-000-ves](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/01-10-34-chast-5-000-ves.jpg) | Заказ № 4: возвращено 5000 ₸ из 14900 ₸, права остаются; № 4 partially_refunded 5000/14900; права: book.standard |
| 2 | 10-34 Неверная сумма: ноль | ✅ прошёл | 2.4 с | [02-10-34-nevernaya-summa-nol](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/02-10-34-nevernaya-summa-nol.jpg) [02-10-34-nevernaya-summa-nol-ves](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/02-10-34-nevernaya-summa-nol-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 4 partially_refunded 5000/14900; права: book.standard |
| 3 | 10-34 Неверная сумма: минус | ✅ прошёл | 2.5 с | [03-10-34-nevernaya-summa-minus](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/03-10-34-nevernaya-summa-minus.jpg) [03-10-34-nevernaya-summa-minus-ves](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/03-10-34-nevernaya-summa-minus-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 4 partially_refunded 5000/14900; права: book.standard |
| 4 | 10-34 Неверная сумма: текст | ❌ упал | 2.3 с | [04-10-34-nevernaya-summa-tekst-upal](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/04-10-34-nevernaya-summa-tekst-upal.jpg) [04-10-34-nevernaya-summa-tekst-upal-ves](iphone/b33-a-semyi-10-33-10-34-vozvrat-celikom-i-popytka-2/04-10-34-nevernaya-summa-tekst-upal-ves.jpg) | Заказ № 4: возврат проведён, права сняты; № 4 refunded 14900/14900; права: прав нет |
| 5 | 10-34 Неверная сумма: весь остаток | ❌ упал | 703.5 с |  |  |
| 6 | 10-34 Неверная сумма: больше остатка | ❌ упал | 0.0 с |  |  |
| 7 | 10-34 Неверная сумма: дробь | ❌ упал | 0.0 с |  |  |
| 8 | 10-34 Подсказка браузера при сумме больше остатка | ❌ упал | 0.0 с |  |  |

### ❌ 10-35 П-23 Вторая книга со скидкой: вычет — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вторая книга за 11 920 ₸ | ✅ прошёл | 0.8 с | [01-vtoraya-kniga-za-11-920](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/01-vtoraya-kniga-za-11-920.jpg) [01-vtoraya-kniga-za-11-920-ves](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/01-vtoraya-kniga-za-11-920-ves.jpg) | № 6 paid 0/11920; права: book.standard |
| 2 | П-23 Возврат из заявки | ❌ упал | 4.5 с | [02-p-23-vozvrat-iz-zayavki-upal](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/02-p-23-vozvrat-iz-zayavki-upal.jpg) [02-p-23-vozvrat-iz-zayavki-upal-ves](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/02-p-23-vozvrat-iz-zayavki-upal-ves.jpg) | галочек вычета в форме заявки: 0; Заказ № 5 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 6). Согласны — отметьте «Вычет проверил» и нажмите ещё раз. \| Вернуть и снять права; № 5 paid 0/14900; права: book.standard |
| 3 | П-23 Возврат из заявки ещё раз | ❌ упал | 4.5 с | [03-p-23-vozvrat-iz-zayavki-esche-raz-upal](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/03-p-23-vozvrat-iz-zayavki-esche-raz-upal.jpg) [03-p-23-vozvrat-iz-zayavki-esche-raz-upal-ves](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/03-p-23-vozvrat-iz-zayavki-esche-raz-upal-ves.jpg) | галочек вычета в форме заявки: 0; Заказ № 5 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 6). Согласны — отметьте «Вычет проверил» и нажмите ещё раз. \| Вернуть и снять права; № 5 paid 0/14900; права: book.standard |
| 4 | 10-35 Из карточки без галочки | ✅ прошёл | 1.6 с | [04-10-35-iz-kartochki-bez-galochki](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/04-10-35-iz-kartochki-bez-galochki.jpg) [04-10-35-iz-kartochki-bez-galochki-ves](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/04-10-35-iz-kartochki-bez-galochki-ves.jpg) | Заказ № 5 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 6). Согласны — отметьте «Вычет проверил» и нажмите ещё раз. \| Вернуть и снять права |
| 5 | 10-35 Из карточки с галочкой | ✅ прошёл | 1.9 с | [05-10-35-iz-kartochki-s-galochkoy](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/05-10-35-iz-kartochki-s-galochkoy.jpg) [05-10-35-iz-kartochki-s-galochkoy-ves](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/05-10-35-iz-kartochki-s-galochkoy-ves.jpg) | Заказ № 5: возвращено 11920 ₸ из 14900 ₸, удержана скидка второй книги, права сняты; первая: № 5 refunded 11920/14900; права: прав нет; вторая: № 6 paid 0/11920; права: book.standard |

### ❌ 10-35 П-23 Вторая книга со скидкой: вычет — Компьютер, попытка 2

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вторая книга за 11 920 ₸ | ✅ прошёл | 0.8 с | [01-vtoraya-kniga-za-11-920](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/01-vtoraya-kniga-za-11-920.jpg) [01-vtoraya-kniga-za-11-920-ves](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/01-vtoraya-kniga-za-11-920-ves.jpg) | № 8 paid 0/11920; права: book.standard |
| 2 | П-23 Возврат из заявки | ❌ упал | 4.5 с | [02-p-23-vozvrat-iz-zayavki-upal](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/02-p-23-vozvrat-iz-zayavki-upal.jpg) [02-p-23-vozvrat-iz-zayavki-upal-ves](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/02-p-23-vozvrat-iz-zayavki-upal-ves.jpg) | галочек вычета в форме заявки: 0; Заказ № 7 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 8). Согласны — отметьте «Вычет проверил» и нажмите ещё раз. \| Вернуть и снять права; № 7 paid 0/14900; права: book.standard |
| 3 | П-23 Возврат из заявки ещё раз | ❌ упал | 4.5 с | [03-p-23-vozvrat-iz-zayavki-esche-raz-upal](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/03-p-23-vozvrat-iz-zayavki-esche-raz-upal.jpg) [03-p-23-vozvrat-iz-zayavki-esche-raz-upal-ves](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/03-p-23-vozvrat-iz-zayavki-esche-raz-upal-ves.jpg) | галочек вычета в форме заявки: 0; Заказ № 7 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 8). Согласны — отметьте «Вычет проверил» и нажмите ещё раз. \| Вернуть и снять права; № 7 paid 0/14900; права: book.standard |
| 4 | 10-35 Из карточки без галочки | ✅ прошёл | 1.7 с | [04-10-35-iz-kartochki-bez-galochki](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/04-10-35-iz-kartochki-bez-galochki.jpg) [04-10-35-iz-kartochki-bez-galochki-ves](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/04-10-35-iz-kartochki-bez-galochki-ves.jpg) | Заказ № 7 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 8). Согласны — отметьте «Вычет проверил» и нажмите ещё раз. \| Вернуть и снять права |
| 5 | 10-35 Из карточки с галочкой | ✅ прошёл | 1.8 с | [05-10-35-iz-kartochki-s-galochkoy](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/05-10-35-iz-kartochki-s-galochkoy.jpg) [05-10-35-iz-kartochki-s-galochkoy-ves](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/05-10-35-iz-kartochki-s-galochkoy-ves.jpg) | Заказ № 7: возвращено 11920 ₸ из 14900 ₸, удержана скидка второй книги, права сняты; первая: № 7 refunded 11920/14900; права: прав нет; вторая: № 8 paid 0/11920; права: book.standard |

### ❌ 10-35 П-23 Вторая книга со скидкой: вычет — iPhone, вертикально

Роль: владелец, PIN-админки · папка `iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вторая книга за 11 920 ₸ | ✅ прошёл | 0.9 с | [01-vtoraya-kniga-za-11-920](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/01-vtoraya-kniga-za-11-920.jpg) [01-vtoraya-kniga-za-11-920-ves](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/01-vtoraya-kniga-za-11-920-ves.jpg) | № 6 paid 0/11920; права: book.standard |
| 2 | П-23 Возврат из заявки | ❌ упал | 4.9 с | [02-p-23-vozvrat-iz-zayavki-upal](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/02-p-23-vozvrat-iz-zayavki-upal.jpg) [02-p-23-vozvrat-iz-zayavki-upal-ves](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/02-p-23-vozvrat-iz-zayavki-upal-ves.jpg) | галочек вычета в форме заявки: 0; Заказ № 5 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 6). Согласны — отметьте «Вычет проверил» и нажмите ещё раз. \| Вернуть и снять права; № 5 paid 0/14900; права: book.standard |
| 3 | П-23 Возврат из заявки ещё раз | ❌ упал | 4.9 с | [03-p-23-vozvrat-iz-zayavki-esche-raz-upal](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/03-p-23-vozvrat-iz-zayavki-esche-raz-upal.jpg) [03-p-23-vozvrat-iz-zayavki-esche-raz-upal-ves](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/03-p-23-vozvrat-iz-zayavki-esche-raz-upal-ves.jpg) | галочек вычета в форме заявки: 0; Заказ № 5 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 6). Согласны — отметьте «Вычет проверил» и нажмите ещё раз. \| Вернуть и снять права; № 5 paid 0/14900; права: book.standard |
| 4 | 10-35 Из карточки без галочки | ✅ прошёл | 1.5 с | [04-10-35-iz-kartochki-bez-galochki](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/04-10-35-iz-kartochki-bez-galochki.jpg) [04-10-35-iz-kartochki-bez-galochki-ves](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/04-10-35-iz-kartochki-bez-galochki-ves.jpg) | Заказ № 5 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 6). Согласны — отметьте «Вычет проверил» и нажмите ещё раз. \| Вернуть и снять права |
| 5 | 10-35 Из карточки с галочкой | ✅ прошёл | 2.3 с | [05-10-35-iz-kartochki-s-galochkoy](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/05-10-35-iz-kartochki-s-galochkoy.jpg) [05-10-35-iz-kartochki-s-galochkoy-ves](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/05-10-35-iz-kartochki-s-galochkoy-ves.jpg) | Заказ № 5: возвращено 11920 ₸ из 14900 ₸, удержана скидка второй книги, права сняты; первая: № 5 refunded 11920/14900; права: прав нет; вторая: № 6 paid 0/11920; права: book.standard |

### ❌ 10-35 П-23 Вторая книга со скидкой: вычет — iPhone, вертикально, попытка 2

Роль: владелец, PIN-админки · папка `iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вторая книга за 11 920 ₸ | ✅ прошёл | 0.8 с | [01-vtoraya-kniga-za-11-920](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/01-vtoraya-kniga-za-11-920.jpg) [01-vtoraya-kniga-za-11-920-ves](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/01-vtoraya-kniga-za-11-920-ves.jpg) | № 8 paid 0/11920; права: book.standard |
| 2 | П-23 Возврат из заявки | ❌ упал | 4.9 с | [02-p-23-vozvrat-iz-zayavki-upal](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/02-p-23-vozvrat-iz-zayavki-upal.jpg) [02-p-23-vozvrat-iz-zayavki-upal-ves](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/02-p-23-vozvrat-iz-zayavki-upal-ves.jpg) | галочек вычета в форме заявки: 0; Заказ № 7 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 8). Согласны — отметьте «Вычет проверил» и нажмите ещё раз. \| Вернуть и снять права; № 7 paid 0/14900; права: book.standard |
| 3 | П-23 Возврат из заявки ещё раз | ❌ упал | 4.9 с | [03-p-23-vozvrat-iz-zayavki-esche-raz-upal](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/03-p-23-vozvrat-iz-zayavki-esche-raz-upal.jpg) [03-p-23-vozvrat-iz-zayavki-esche-raz-upal-ves](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/03-p-23-vozvrat-iz-zayavki-esche-raz-upal-ves.jpg) | галочек вычета в форме заявки: 0; Заказ № 7 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 8). Согласны — отметьте «Вычет проверил» и нажмите ещё раз. \| Вернуть и снять права; № 7 paid 0/14900; права: book.standard |
| 4 | 10-35 Из карточки без галочки | ✅ прошёл | 2.0 с | [04-10-35-iz-kartochki-bez-galochki](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/04-10-35-iz-kartochki-bez-galochki.jpg) [04-10-35-iz-kartochki-bez-galochki-ves](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/04-10-35-iz-kartochki-bez-galochki-ves.jpg) | Заказ № 7 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 8). Согласны — отметьте «Вычет проверил» и нажмите ещё раз. \| Вернуть и снять права |
| 5 | 10-35 Из карточки с галочкой | ✅ прошёл | 2.3 с | [05-10-35-iz-kartochki-s-galochkoy](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/05-10-35-iz-kartochki-s-galochkoy.jpg) [05-10-35-iz-kartochki-s-galochkoy-ves](iphone/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk-popytka-2/05-10-35-iz-kartochki-s-galochkoy-ves.jpg) | Заказ № 7: возвращено 11920 ₸ из 14900 ₸, удержана скидка второй книги, права сняты; первая: № 7 refunded 11920/14900; права: прав нет; вторая: № 8 paid 0/11920; права: book.standard |

### ⏱ 10-36, 10-37 Печать: отметки и возврат — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-36 Книга, зачтённая в печати | ⏱ не закончен | 0.0 с |  |  |

### ⏱ 10-36, 10-37 Печать: отметки и возврат — iPhone, вертикально

Роль: владелец, PIN-админки · папка `iphone/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-36 Книга, зачтённая в печати | ⏱ не закончен | 0.0 с |  |  |
