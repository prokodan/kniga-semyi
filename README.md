# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51665166078
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 12, прошло 6, не прошло 6

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 10-07 Лаборатория: меню и нажатия в карточке семьи | android | 4. Возврат | expect(received).toBe(expected) // Object.is equality Expected: "<скрыто>" Received: null | android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/04-vozvrat-upal.jpg |
| 10-07 Лаборатория: меню и нажатия в карточке семьи | android | 5. Перевыпуск ссылки | expect(received).toBe(expected) // Object.is equality Expected: "<скрыто>" Received: null | android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/05-perevypusk-ssylki-upal.jpg |
| 10-07 Лаборатория: меню и нажатия в карточке семьи | android | 6. Удаление | page.waitForResponse: Timeout 20000ms exceeded while waiting for event "response" | android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/06-udalenie-upal.jpg |
| 10-07 Лаборатория: меню и нажатия в карточке семьи | desktop | 4. Возврат | expect(received).toBe(expected) // Object.is equality Expected: "<скрыто>" Received: null | desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/04-vozvrat-upal.jpg |
| 10-07 Лаборатория: меню и нажатия в карточке семьи | desktop | 5. Перевыпуск ссылки | expect(received).toBe(expected) // Object.is equality Expected: "<скрыто>" Received: null | desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/05-perevypusk-ssylki-upal.jpg |
| 10-07 Лаборатория: меню и нажатия в карточке семьи | desktop | 6. Удаление | page.waitForResponse: Timeout 20000ms exceeded while waiting for event "response" | desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/06-udalenie-upal.jpg |
| 10-07 Лаборатория: меню и нажатия в карточке семьи | iphone | 4. Возврат | expect(received).toBe(expected) // Object.is equality Expected: "<скрыто>" Received: null | iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/04-vozvrat-upal.jpg |
| 10-07 Лаборатория: меню и нажатия в карточке семьи | iphone | 5. Перевыпуск ссылки | expect(received).toBe(expected) // Object.is equality Expected: "<скрыто>" Received: null | iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/05-perevypusk-ssylki-upal.jpg |
| 10-07 Лаборатория: меню и нажатия в карточке семьи | iphone | 6. Удаление | page.waitForResponse: Timeout 20000ms exceeded while waiting for event "response" | iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/06-udalenie-upal.jpg |
| 7-56 Ссылка АКНЦ: вопросы и сумма со скидкой | android | 1. Анкета по ссылке центра | locator.innerText: Test timeout of 480000ms exceeded. Call log: - waiting for getByTestId('start-summary')  | нет |
| 7-56 Ссылка АКНЦ: вопросы и сумма со скидкой | desktop | 1. Анкета по ссылке центра | locator.innerText: Test timeout of 480000ms exceeded. Call log: - waiting for getByTestId('start-summary')  | нет |
| 7-56 Ссылка АКНЦ: вопросы и сумма со скидкой | iphone | 1. Анкета по ссылке центра | locator.innerText: Test timeout of 480000ms exceeded. Call log: - waiting for getByTestId('start-summary')  | нет |

## Все шаги

### ❌ 10-07 Лаборатория: меню и нажатия в карточке семьи — Телефон Android, вертикально

Роль: лаборатория · папка `android/b33-a-dop-10-07-laboratoriya-menyu-i-naz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню лаборатории | ✅ прошёл | 0.0 с | [01-menyu-laboratorii](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/01-menyu-laboratorii.jpg) [01-menyu-laboratorii-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/01-menyu-laboratorii-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: лаборатория Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, сказку, историю киоска и книгу; ссылки и QR остаются прежними. Фикстура для превью (staging) и тестов — в проде её нет (2B). Из терминала: npm run seed:fixture на локальной базе, из GitHub: Actions → seed-fixture (staging). Семья: есть Готовых глав: 7 из 7, с голосом: 0 Книга: готова, 24 стр. История киоска: есть Сбросить фикстуру Ссылки фикстуры Открывать с телефона. Токен семьи фиксированный. Семья Ким — кабинет семьи Запись следующего ответа (интервью) Глава «Откуда мы» RU \| KR + QR Голос по QR (без токена) Словарь имён семьи Книга — экран Книга — PDF Сказка для внуков Допы Оплата (демо) История с киоска АКНЦ — глава Киоск «Ли Нина» — кабинет семьи Киоск «Ли Нина» — книга, экран Киоск «Ли Ни |
| 2 | /admin/access | ✅ прошёл | 0.1 с | [02-admin-access](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/02-admin-access.jpg) [02-admin-access-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/02-admin-access-ves.jpg) | /admin: КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: лаборатория Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, ска |
| 3 | Карточка семьи | ✅ прошёл | 0.2 с | [03-kartochka-sem-i](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/03-kartochka-sem-i.jpg) [03-kartochka-sem-i-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/03-kartochka-sem-i-ves.jpg) | /admin/families: 1 карточка; разделы: Вернуть заказ № 1 \| Вернуть часть заказа № 1 \| Показать данные семьи \| Перевыпустить ссылку \| Удалить по обращению \| Флаги семьи · включено 5 из 36 |
| 4 | Возврат | ❌ упал | 1.5 с | [04-vozvrat-upal](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/04-vozvrat-upal.jpg) [04-vozvrat-upal-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/04-vozvrat-upal-ves.jpg) | ответ: Сессия истекла — введите PIN ещё раз в /admin.; адрес /admin/families |
| 5 | Перевыпуск ссылки | ❌ упал | 3.5 с | [05-perevypusk-ssylki-upal](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/05-perevypusk-ssylki-upal.jpg) [05-perevypusk-ssylki-upal-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/05-perevypusk-ssylki-upal-ves.jpg) | ответ: щение семьи сбой или инцидент запрос по закону исправление данных Номер обращения или issue (необязательно; без имён и контактов) У вашей роли нет прав перевыпускать ссылки семей. Перевыпустить ссылку; адрес /admin/families |
| 6 | Удаление | ❌ упал | 20.4 с | [06-udalenie-upal](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/06-udalenie-upal.jpg) [06-udalenie-upal-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/06-udalenie-upal-ves.jpg) |  |
| 7 | Книга открывается как раньше | ✅ прошёл | 0.1 с | [07-kniga-otkryvaetsya-kak-ran-she](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/07-kniga-otkryvaetsya-kak-ran-she.jpg) [07-kniga-otkryvaetsya-kak-ran-she-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz/07-kniga-otkryvaetsya-kak-ran-she-ves.jpg) |  |

### ❌ 10-07 Лаборатория: меню и нажатия в карточке семьи — Телефон Android, вертикально, попытка 2

Роль: лаборатория · папка `android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню лаборатории | ✅ прошёл | 0.0 с | [01-menyu-laboratorii](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/01-menyu-laboratorii.jpg) [01-menyu-laboratorii-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/01-menyu-laboratorii-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: лаборатория Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, сказку, историю киоска и книгу; ссылки и QR остаются прежними. Фикстура для превью (staging) и тестов — в проде её нет (2B). Из терминала: npm run seed:fixture на локальной базе, из GitHub: Actions → seed-fixture (staging). Семья: есть Готовых глав: 7 из 7, с голосом: 0 Книга: готова, 24 стр. История киоска: есть Сбросить фикстуру Ссылки фикстуры Открывать с телефона. Токен семьи фиксированный. Семья Ким — кабинет семьи Запись следующего ответа (интервью) Глава «Откуда мы» RU \| KR + QR Голос по QR (без токена) Словарь имён семьи Книга — экран Книга — PDF Сказка для внуков Допы Оплата (демо) История с киоска АКНЦ — глава Киоск «Ли Нина» — кабинет семьи Киоск «Ли Нина» — книга, экран Киоск «Ли Ни |
| 2 | /admin/access | ✅ прошёл | 0.1 с | [02-admin-access](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/02-admin-access.jpg) [02-admin-access-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/02-admin-access-ves.jpg) | /admin: КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: лаборатория Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, ска |
| 3 | Карточка семьи | ✅ прошёл | 0.1 с | [03-kartochka-sem-i](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/03-kartochka-sem-i.jpg) [03-kartochka-sem-i-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/03-kartochka-sem-i-ves.jpg) | /admin/families: 1 карточка; разделы: Вернуть заказ № 2 \| Вернуть часть заказа № 2 \| Показать данные семьи \| Перевыпустить ссылку \| Удалить по обращению \| Флаги семьи · включено 5 из 36 |
| 4 | Возврат | ❌ упал | 1.4 с | [04-vozvrat-upal](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/04-vozvrat-upal.jpg) [04-vozvrat-upal-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/04-vozvrat-upal-ves.jpg) | ответ: Сессия истекла — введите PIN ещё раз в /admin.; адрес /admin/families |
| 5 | Перевыпуск ссылки | ❌ упал | 3.4 с | [05-perevypusk-ssylki-upal](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/05-perevypusk-ssylki-upal.jpg) [05-perevypusk-ssylki-upal-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/05-perevypusk-ssylki-upal-ves.jpg) | ответ: щение семьи сбой или инцидент запрос по закону исправление данных Номер обращения или issue (необязательно; без имён и контактов) У вашей роли нет прав перевыпускать ссылки семей. Перевыпустить ссылку; адрес /admin/families |
| 6 | Удаление | ❌ упал | 20.5 с | [06-udalenie-upal](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/06-udalenie-upal.jpg) [06-udalenie-upal-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/06-udalenie-upal-ves.jpg) |  |
| 7 | Книга открывается как раньше | ✅ прошёл | 0.1 с | [07-kniga-otkryvaetsya-kak-ran-she](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/07-kniga-otkryvaetsya-kak-ran-she.jpg) [07-kniga-otkryvaetsya-kak-ran-she-ves](android/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/07-kniga-otkryvaetsya-kak-ran-she-ves.jpg) |  |

### ❌ 10-07 Лаборатория: меню и нажатия в карточке семьи — Компьютер

Роль: лаборатория · папка `desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню лаборатории | ✅ прошёл | 0.0 с | [01-menyu-laboratorii](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/01-menyu-laboratorii.jpg) [01-menyu-laboratorii-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/01-menyu-laboratorii-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: лаборатория Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, сказку, историю киоска и книгу; ссылки и QR остаются прежними. Фикстура для превью (staging) и тестов — в проде её нет (2B). Из терминала: npm run seed:fixture на локальной базе, из GitHub: Actions → seed-fixture (staging). Семья: есть Готовых глав: 7 из 7, с голосом: 0 Книга: готова, 24 стр. История киоска: есть Сбросить фикстуру Ссылки фикстуры Открывать с телефона. Токен семьи фиксированный. Семья Ким — кабинет семьи Запись следующего ответа (интервью) Глава «Откуда мы» RU \| KR + QR Голос по QR (без токена) Словарь имён семьи Книга — экран Книга — PDF Сказка для внуков Допы Оплата (демо) История с киоска АКНЦ — глава Киоск «Ли Нина» — кабинет семьи Киоск «Ли Нина» — книга, экран Киоск «Ли Ни |
| 2 | /admin/access | ✅ прошёл | 0.1 с | [02-admin-access](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/02-admin-access.jpg) [02-admin-access-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/02-admin-access-ves.jpg) | /admin: КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: лаборатория Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, ска |
| 3 | Карточка семьи | ✅ прошёл | 0.2 с | [03-kartochka-sem-i](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/03-kartochka-sem-i.jpg) [03-kartochka-sem-i-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/03-kartochka-sem-i-ves.jpg) | /admin/families: 1 карточка; разделы: Вернуть заказ № 1 \| Вернуть часть заказа № 1 \| Показать данные семьи \| Перевыпустить ссылку \| Удалить по обращению \| Флаги семьи · включено 5 из 36 |
| 4 | Возврат | ❌ упал | 1.5 с | [04-vozvrat-upal](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/04-vozvrat-upal.jpg) [04-vozvrat-upal-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/04-vozvrat-upal-ves.jpg) | ответ: Сессия истекла — введите PIN ещё раз в /admin.; адрес /admin/families |
| 5 | Перевыпуск ссылки | ❌ упал | 3.5 с | [05-perevypusk-ssylki-upal](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/05-perevypusk-ssylki-upal.jpg) [05-perevypusk-ssylki-upal-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/05-perevypusk-ssylki-upal-ves.jpg) | ответ: щение семьи сбой или инцидент запрос по закону исправление данных Номер обращения или issue (необязательно; без имён и контактов) У вашей роли нет прав перевыпускать ссылки семей. Перевыпустить ссылку; адрес /admin/families |
| 6 | Удаление | ❌ упал | 20.4 с | [06-udalenie-upal](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/06-udalenie-upal.jpg) [06-udalenie-upal-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/06-udalenie-upal-ves.jpg) |  |
| 7 | Книга открывается как раньше | ✅ прошёл | 0.1 с | [07-kniga-otkryvaetsya-kak-ran-she](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/07-kniga-otkryvaetsya-kak-ran-she.jpg) [07-kniga-otkryvaetsya-kak-ran-she-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/07-kniga-otkryvaetsya-kak-ran-she-ves.jpg) |  |

### ❌ 10-07 Лаборатория: меню и нажатия в карточке семьи — Компьютер, попытка 2

Роль: лаборатория · папка `desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню лаборатории | ✅ прошёл | 0.0 с | [01-menyu-laboratorii](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/01-menyu-laboratorii.jpg) [01-menyu-laboratorii-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/01-menyu-laboratorii-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: лаборатория Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, сказку, историю киоска и книгу; ссылки и QR остаются прежними. Фикстура для превью (staging) и тестов — в проде её нет (2B). Из терминала: npm run seed:fixture на локальной базе, из GitHub: Actions → seed-fixture (staging). Семья: есть Готовых глав: 7 из 7, с голосом: 0 Книга: готова, 24 стр. История киоска: есть Сбросить фикстуру Ссылки фикстуры Открывать с телефона. Токен семьи фиксированный. Семья Ким — кабинет семьи Запись следующего ответа (интервью) Глава «Откуда мы» RU \| KR + QR Голос по QR (без токена) Словарь имён семьи Книга — экран Книга — PDF Сказка для внуков Допы Оплата (демо) История с киоска АКНЦ — глава Киоск «Ли Нина» — кабинет семьи Киоск «Ли Нина» — книга, экран Киоск «Ли Ни |
| 2 | /admin/access | ✅ прошёл | 0.1 с | [02-admin-access](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/02-admin-access.jpg) [02-admin-access-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/02-admin-access-ves.jpg) | /admin: КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: лаборатория Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, ска |
| 3 | Карточка семьи | ✅ прошёл | 0.2 с | [03-kartochka-sem-i](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/03-kartochka-sem-i.jpg) [03-kartochka-sem-i-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/03-kartochka-sem-i-ves.jpg) | /admin/families: 1 карточка; разделы: Вернуть заказ № 2 \| Вернуть часть заказа № 2 \| Показать данные семьи \| Перевыпустить ссылку \| Удалить по обращению \| Флаги семьи · включено 5 из 36 |
| 4 | Возврат | ❌ упал | 1.4 с | [04-vozvrat-upal](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/04-vozvrat-upal.jpg) [04-vozvrat-upal-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/04-vozvrat-upal-ves.jpg) | ответ: Сессия истекла — введите PIN ещё раз в /admin.; адрес /admin/families |
| 5 | Перевыпуск ссылки | ❌ упал | 3.4 с | [05-perevypusk-ssylki-upal](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/05-perevypusk-ssylki-upal.jpg) [05-perevypusk-ssylki-upal-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/05-perevypusk-ssylki-upal-ves.jpg) | ответ: щение семьи сбой или инцидент запрос по закону исправление данных Номер обращения или issue (необязательно; без имён и контактов) У вашей роли нет прав перевыпускать ссылки семей. Перевыпустить ссылку; адрес /admin/families |
| 6 | Удаление | ❌ упал | 20.4 с | [06-udalenie-upal](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/06-udalenie-upal.jpg) [06-udalenie-upal-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/06-udalenie-upal-ves.jpg) |  |
| 7 | Книга открывается как раньше | ✅ прошёл | 0.1 с | [07-kniga-otkryvaetsya-kak-ran-she](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/07-kniga-otkryvaetsya-kak-ran-she.jpg) [07-kniga-otkryvaetsya-kak-ran-she-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/07-kniga-otkryvaetsya-kak-ran-she-ves.jpg) |  |

### ❌ 10-07 Лаборатория: меню и нажатия в карточке семьи — iPhone, вертикально

Роль: лаборатория · папка `iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню лаборатории | ✅ прошёл | 0.1 с | [01-menyu-laboratorii](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/01-menyu-laboratorii.jpg) [01-menyu-laboratorii-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/01-menyu-laboratorii-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: лаборатория Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, сказку, историю киоска и книгу; ссылки и QR остаются прежними. Фикстура для превью (staging) и тестов — в проде её нет (2B). Из терминала: npm run seed:fixture на локальной базе, из GitHub: Actions → seed-fixture (staging). Семья: есть Готовых глав: 7 из 7, с голосом: 0 Книга: готова, 24 стр. История киоска: есть Сбросить фикстуру Ссылки фикстуры Открывать с телефона. Токен семьи фиксированный. Семья Ким — кабинет семьи Запись следующего ответа (интервью) Глава «Откуда мы» RU \| KR + QR Голос по QR (без токена) Словарь имён семьи Книга — экран Книга — PDF Сказка для внуков Допы Оплата (демо) История с киоска АКНЦ — глава Киоск «Ли Нина» — кабинет семьи Киоск «Ли Нина» — книга, экран Киоск «Ли Ни |
| 2 | /admin/access | ✅ прошёл | 0.2 с | [02-admin-access](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/02-admin-access.jpg) [02-admin-access-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/02-admin-access-ves.jpg) | /admin: КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: лаборатория Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, ска |
| 3 | Карточка семьи | ✅ прошёл | 0.4 с | [03-kartochka-sem-i](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/03-kartochka-sem-i.jpg) [03-kartochka-sem-i-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/03-kartochka-sem-i-ves.jpg) | /admin/families: 1 карточка; разделы: Вернуть заказ № 1 \| Вернуть часть заказа № 1 \| Показать данные семьи \| Перевыпустить ссылку \| Удалить по обращению \| Флаги семьи · включено 5 из 36 |
| 4 | Возврат | ❌ упал | 1.7 с | [04-vozvrat-upal](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/04-vozvrat-upal.jpg) [04-vozvrat-upal-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/04-vozvrat-upal-ves.jpg) | ответ: Сессия истекла — введите PIN ещё раз в /admin.; адрес /admin/families |
| 5 | Перевыпуск ссылки | ❌ упал | 3.7 с | [05-perevypusk-ssylki-upal](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/05-perevypusk-ssylki-upal.jpg) [05-perevypusk-ssylki-upal-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/05-perevypusk-ssylki-upal-ves.jpg) | ответ: га — сразу в бот. Для утечки ссылки или по просьбе семьи. Причина Номер обращения или issue (необязательно; без имён и контактов) У вашей роли нет прав перевыпускать ссылки семей. Перевыпустить ссылку; адрес /admin/families |
| 6 | Удаление | ❌ упал | 20.4 с | [06-udalenie-upal](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/06-udalenie-upal.jpg) [06-udalenie-upal-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/06-udalenie-upal-ves.jpg) |  |
| 7 | Книга открывается как раньше | ✅ прошёл | 0.3 с | [07-kniga-otkryvaetsya-kak-ran-she](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/07-kniga-otkryvaetsya-kak-ran-she.jpg) [07-kniga-otkryvaetsya-kak-ran-she-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz/07-kniga-otkryvaetsya-kak-ran-she-ves.jpg) |  |

### ❌ 10-07 Лаборатория: меню и нажатия в карточке семьи — iPhone, вертикально, попытка 2

Роль: лаборатория · папка `iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню лаборатории | ✅ прошёл | 0.1 с | [01-menyu-laboratorii](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/01-menyu-laboratorii.jpg) [01-menyu-laboratorii-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/01-menyu-laboratorii-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: лаборатория Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, сказку, историю киоска и книгу; ссылки и QR остаются прежними. Фикстура для превью (staging) и тестов — в проде её нет (2B). Из терминала: npm run seed:fixture на локальной базе, из GitHub: Actions → seed-fixture (staging). Семья: есть Готовых глав: 7 из 7, с голосом: 0 Книга: готова, 24 стр. История киоска: есть Сбросить фикстуру Ссылки фикстуры Открывать с телефона. Токен семьи фиксированный. Семья Ким — кабинет семьи Запись следующего ответа (интервью) Глава «Откуда мы» RU \| KR + QR Голос по QR (без токена) Словарь имён семьи Книга — экран Книга — PDF Сказка для внуков Допы Оплата (демо) История с киоска АКНЦ — глава Киоск «Ли Нина» — кабинет семьи Киоск «Ли Нина» — книга, экран Киоск «Ли Ни |
| 2 | /admin/access | ✅ прошёл | 0.1 с | [02-admin-access](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/02-admin-access.jpg) [02-admin-access-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/02-admin-access-ves.jpg) | /admin: КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: лаборатория Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, ска |
| 3 | Карточка семьи | ✅ прошёл | 0.4 с | [03-kartochka-sem-i](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/03-kartochka-sem-i.jpg) [03-kartochka-sem-i-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/03-kartochka-sem-i-ves.jpg) | /admin/families: 1 карточка; разделы: Вернуть заказ № 2 \| Вернуть часть заказа № 2 \| Показать данные семьи \| Перевыпустить ссылку \| Удалить по обращению \| Флаги семьи · включено 5 из 36 |
| 4 | Возврат | ❌ упал | 1.6 с | [04-vozvrat-upal](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/04-vozvrat-upal.jpg) [04-vozvrat-upal-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/04-vozvrat-upal-ves.jpg) | ответ: Сессия истекла — введите PIN ещё раз в /admin.; адрес /admin/families |
| 5 | Перевыпуск ссылки | ❌ упал | 3.5 с | [05-perevypusk-ssylki-upal](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/05-perevypusk-ssylki-upal.jpg) [05-perevypusk-ssylki-upal-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/05-perevypusk-ssylki-upal-ves.jpg) | ответ: га — сразу в бот. Для утечки ссылки или по просьбе семьи. Причина Номер обращения или issue (необязательно; без имён и контактов) У вашей роли нет прав перевыпускать ссылки семей. Перевыпустить ссылку; адрес /admin/families |
| 6 | Удаление | ❌ упал | 20.5 с | [06-udalenie-upal](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/06-udalenie-upal.jpg) [06-udalenie-upal-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/06-udalenie-upal-ves.jpg) |  |
| 7 | Книга открывается как раньше | ✅ прошёл | 0.3 с | [07-kniga-otkryvaetsya-kak-ran-she](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/07-kniga-otkryvaetsya-kak-ran-she.jpg) [07-kniga-otkryvaetsya-kak-ran-she-ves](iphone/b33-a-dop-10-07-laboratoriya-menyu-i-naz-popytka-2/07-kniga-otkryvaetsya-kak-ran-she-ves.jpg) |  |

### ❌ 7-56 Ссылка АКНЦ: вопросы и сумма со скидкой — Телефон Android, вертикально

Роль: ссылка · папка `android/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Анкета по ссылке центра | ❌ упал | 480.0 с |  |  |

### ❌ 7-56 Ссылка АКНЦ: вопросы и сумма со скидкой — Телефон Android, вертикально, попытка 2

Роль: ссылка · папка `android/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Анкета по ссылке центра | ❌ упал | 480.0 с |  |  |

### ❌ 7-56 Ссылка АКНЦ: вопросы и сумма со скидкой — Компьютер

Роль: ссылка · папка `desktop/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Анкета по ссылке центра | ❌ упал | 480.0 с |  |  |

### ❌ 7-56 Ссылка АКНЦ: вопросы и сумма со скидкой — Компьютер, попытка 2

Роль: ссылка · папка `desktop/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Анкета по ссылке центра | ❌ упал | 480.0 с |  |  |

### ❌ 7-56 Ссылка АКНЦ: вопросы и сумма со скидкой — iPhone, вертикально

Роль: ссылка · папка `iphone/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Анкета по ссылке центра | ❌ упал | 479.8 с |  |  |

### ❌ 7-56 Ссылка АКНЦ: вопросы и сумма со скидкой — iPhone, вертикально, попытка 2

Роль: ссылка · папка `iphone/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Анкета по ссылке центра | ❌ упал | 479.8 с |  |  |

### ✅ А-4 Оператор и просьба из Рода: куда идти дальше — Телефон Android, вертикально

Роль: оператор · папка `android/b33-a-dop-a-4-operator-i-pros-ba-iz-roda`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Просьба ждёт оператора | ✅ прошёл | 0.1 с | [01-pros-ba-zhdet-operatora](android/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/01-pros-ba-zhdet-operatora.jpg) | КНИГА СЕМЬИ · АДМИНКА Просьбы «уберите меня» ← Пульт Человек скрыт от родни сразу, в момент просьбы. Кто просил, мы не храним: если он написал нам сам, его контакт — в том письме. Пока просьба не закрыта, владелец не может снова показать человека родне. № a4e903f5 · книга 116512e4 · eu · 13.12, 01:57 Владелец не ответил за неделю Свяжитесь с владельцем: данные семьи открываются с причиной, в «Журнале доступа». Ответить просившему: осталось дней — 18 Ответили просившему Закрыть просьбу |
| 2 | По ссылке в карточку семьи | ✅ прошёл | 1.8 с | [02-po-ssylke-v-kartochku-sem-i](android/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/02-po-ssylke-v-kartochku-sem-i.jpg) [02-po-ssylke-v-kartochku-sem-i-ves](android/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/02-po-ssylke-v-kartochku-sem-i-ves.jpg) | разделы карточки: Показать данные семьи \| Перевыпустить ссылку \| Удалить по обращению \| Флаги семьи · включено 5 из 36 |
| 3 | «Доступ к семье» | ✅ прошёл | 0.1 с | [03-dostup-k-sem-e](android/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/03-dostup-k-sem-e.jpg) [03-dostup-k-sem-e-ves](android/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/03-dostup-k-sem-e-ves.jpg) | адрес /admin: КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: поддержка Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, сказку, историю киоска и книгу; ссылки и QR остаются прежними. Фикстура для превью (staging) и тестов — в |

### ✅ А-4 Оператор и просьба из Рода: куда идти дальше — Компьютер

Роль: оператор · папка `desktop/b33-a-dop-a-4-operator-i-pros-ba-iz-roda`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Просьба ждёт оператора | ✅ прошёл | 0.1 с | [01-pros-ba-zhdet-operatora](desktop/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/01-pros-ba-zhdet-operatora.jpg) | КНИГА СЕМЬИ · АДМИНКА Просьбы «уберите меня» ← Пульт Человек скрыт от родни сразу, в момент просьбы. Кто просил, мы не храним: если он написал нам сам, его контакт — в том письме. Пока просьба не закрыта, владелец не может снова показать человека родне. № 8795953c · книга 831de818 · eu · 13.12, 01:57 Владелец не ответил за неделю Свяжитесь с владельцем: данные семьи открываются с причиной, в «Журнале доступа». Ответить просившему: осталось дней — 18 Ответили просившему Закрыть просьбу |
| 2 | По ссылке в карточку семьи | ✅ прошёл | 1.8 с | [02-po-ssylke-v-kartochku-sem-i](desktop/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/02-po-ssylke-v-kartochku-sem-i.jpg) [02-po-ssylke-v-kartochku-sem-i-ves](desktop/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/02-po-ssylke-v-kartochku-sem-i-ves.jpg) | разделы карточки: Показать данные семьи \| Перевыпустить ссылку \| Удалить по обращению \| Флаги семьи · включено 5 из 36 |
| 3 | «Доступ к семье» | ✅ прошёл | 0.1 с | [03-dostup-k-sem-e](desktop/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/03-dostup-k-sem-e.jpg) [03-dostup-k-sem-e-ves](desktop/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/03-dostup-k-sem-e-ves.jpg) | адрес /admin: КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: поддержка Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, сказку, историю киоска и книгу; ссылки и QR остаются прежними. Фикстура для превью (staging) и тестов — в |

### ✅ А-4 Оператор и просьба из Рода: куда идти дальше — iPhone, вертикально

Роль: оператор · папка `iphone/b33-a-dop-a-4-operator-i-pros-ba-iz-roda`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Просьба ждёт оператора | ✅ прошёл | 0.2 с | [01-pros-ba-zhdet-operatora](iphone/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/01-pros-ba-zhdet-operatora.jpg) | КНИГА СЕМЬИ · АДМИНКА Просьбы «уберите меня» ← Пульт Человек скрыт от родни сразу, в момент просьбы. Кто просил, мы не храним: если он написал нам сам, его контакт — в том письме. Пока просьба не закрыта, владелец не может снова показать человека родне. № 90506545 · книга 74d130fd · eu · 13.12, 01:58 Владелец не ответил за неделю Свяжитесь с владельцем: данные семьи открываются с причиной, в «Журнале доступа». Ответить просившему: осталось дней — 18 Ответили просившему Закрыть просьбу |
| 2 | По ссылке в карточку семьи | ✅ прошёл | 1.9 с | [02-po-ssylke-v-kartochku-sem-i](iphone/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/02-po-ssylke-v-kartochku-sem-i.jpg) [02-po-ssylke-v-kartochku-sem-i-ves](iphone/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/02-po-ssylke-v-kartochku-sem-i-ves.jpg) | разделы карточки: Показать данные семьи \| Перевыпустить ссылку \| Удалить по обращению \| Флаги семьи · включено 5 из 36 |
| 3 | «Доступ к семье» | ✅ прошёл | 0.2 с | [03-dostup-k-sem-e](iphone/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/03-dostup-k-sem-e.jpg) [03-dostup-k-sem-e-ves](iphone/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/03-dostup-k-sem-e-ves.jpg) | адрес /admin: КНИГА СЕМЬИ · АДМИНКА Пульт питча Выйти Вы вошли кодом на почту · роль: поддержка Фикстура: семья Ким Вымышленный рассказчик Ким Чер Су — подписан как пример. Сброс пересоздаёт главы, уточнения, сказку, историю киоска и книгу; ссылки и QR остаются прежними. Фикстура для превью (staging) и тестов — в |

### ✅ А-5 Печать семьи, нажатая в «Центры — Печать» — Телефон Android, вертикально

Роль: оператор · папка `android/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Раздел «Печать» центров | ✅ прошёл | 0.0 с | [01-razdel-pechat-centrov](android/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/01-razdel-pechat-centrov.jpg) |  |
| 2 | «Передано в типографию»: где оказались | ✅ прошёл | 1.3 с | [02-peredano-v-tipografiyu-gde-okazalis](android/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/02-peredano-v-tipografiyu-gde-okazalis.jpg) [02-peredano-v-tipografiyu-gde-okazalis-ves](android/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/02-peredano-v-tipografiyu-gde-okazalis-ves.jpg) | Заказ № 4: печать — передана в типографию; адрес: /admin/families |
| 3 | «Отправлено семье»: где оказались | ✅ прошёл | 1.3 с | [03-otpravleno-sem-e-gde-okazalis](android/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/03-otpravleno-sem-e-gde-okazalis.jpg) [03-otpravleno-sem-e-gde-okazalis-ves](android/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/03-otpravleno-sem-e-gde-okazalis-ves.jpg) | Заказ № 4: печать — отправлена вам; адрес: /admin/families |

### ✅ А-5 Печать семьи, нажатая в «Центры — Печать» — Компьютер

Роль: оператор · папка `desktop/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Раздел «Печать» центров | ✅ прошёл | 0.0 с | [01-razdel-pechat-centrov](desktop/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/01-razdel-pechat-centrov.jpg) |  |
| 2 | «Передано в типографию»: где оказались | ✅ прошёл | 1.3 с | [02-peredano-v-tipografiyu-gde-okazalis](desktop/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/02-peredano-v-tipografiyu-gde-okazalis.jpg) [02-peredano-v-tipografiyu-gde-okazalis-ves](desktop/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/02-peredano-v-tipografiyu-gde-okazalis-ves.jpg) | Заказ № 4: печать — передана в типографию; адрес: /admin/families |
| 3 | «Отправлено семье»: где оказались | ✅ прошёл | 1.3 с | [03-otpravleno-sem-e-gde-okazalis](desktop/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/03-otpravleno-sem-e-gde-okazalis.jpg) [03-otpravleno-sem-e-gde-okazalis-ves](desktop/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/03-otpravleno-sem-e-gde-okazalis-ves.jpg) | Заказ № 4: печать — отправлена вам; адрес: /admin/families |

### ✅ А-5 Печать семьи, нажатая в «Центры — Печать» — iPhone, вертикально

Роль: оператор · папка `iphone/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Раздел «Печать» центров | ✅ прошёл | 0.1 с | [01-razdel-pechat-centrov](iphone/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/01-razdel-pechat-centrov.jpg) [01-razdel-pechat-centrov-ves](iphone/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/01-razdel-pechat-centrov-ves.jpg) |  |
| 2 | «Передано в типографию»: где оказались | ✅ прошёл | 1.3 с | [02-peredano-v-tipografiyu-gde-okazalis](iphone/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/02-peredano-v-tipografiyu-gde-okazalis.jpg) [02-peredano-v-tipografiyu-gde-okazalis-ves](iphone/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/02-peredano-v-tipografiyu-gde-okazalis-ves.jpg) | Заказ № 4: печать — передана в типографию; адрес: /admin/families |
| 3 | «Отправлено семье»: где оказались | ✅ прошёл | 1.3 с | [03-otpravleno-sem-e-gde-okazalis](iphone/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/03-otpravleno-sem-e-gde-okazalis.jpg) [03-otpravleno-sem-e-gde-okazalis-ves](iphone/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/03-otpravleno-sem-e-gde-okazalis-ves.jpg) | Заказ № 4: печать — отправлена вам; адрес: /admin/families |
