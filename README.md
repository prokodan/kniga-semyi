# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51628573778
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 22, прошло 8, не прошло 14

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | desktop | 3. 7-05 «Россия»: закрыто с объяснением | locator.selectOption: Test timeout of 480000ms exceeded. Call log: - waiting for getByTestId('center-start-country').locator('select[name=country]')  | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | desktop | 4. 7-05 Страна не та, откуда зашёл: переспрос | page.goto: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | desktop | 5. 7-06 Пустые поля: отправка | locator.click: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | desktop | 6. 7-06 Неверный телефон | locator.evaluate: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | desktop | 7. 7-06 Пустое имя | locator.evaluate: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | desktop | 8. 7-06 Адрес сайта в названии | locator.evaluate: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | desktop | 9. Верная заявка ушла | locator.fill: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | desktop | 10. 7-07 Вторая заявка, пока первая на проверке | page.goto: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | iphone | 3. 7-05 «Россия»: закрыто с объяснением | locator.selectOption: Test timeout of 480000ms exceeded. Call log: - waiting for getByTestId('center-start-country').locator('select[name=country]')  | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | iphone | 4. 7-05 Страна не та, откуда зашёл: переспрос | page.goto: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | iphone | 5. 7-06 Пустые поля: отправка | locator.click: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | iphone | 6. 7-06 Неверный телефон | locator.evaluate: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | iphone | 7. 7-06 Пустое имя | locator.evaluate: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | iphone | 8. 7-06 Адрес сайта в названии | locator.evaluate: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | iphone | 9. Верная заявка ушла | locator.fill: Target page, context or browser has been closed | нет |
| 7-05…7-07 Заявка: страна, ошибки, вторая заявка | iphone | 10. 7-07 Вторая заявка, пока первая на проверке | page.goto: Target page, context or browser has been closed | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | desktop | 1. 10-61 Контакт скрыт, «Показать имя и телефон» | locator.click: Test ended. Call log: - waiting for locator('[data-org="cce705970999ac1afa5ab"]').getByRole('button', { name: /Показать имя/ })  | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | desktop | 3. 7-08 Отклонить с причиной | page.goto: Target page, context or browser has been closed | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | desktop | 4. 7-08 Кабинет: причина, «Написать нам», подать снова | page.goto: Target page, context or browser has been closed | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | desktop | 5. 7-08 Новая заявка после отказа | page.goto: Target page, context or browser has been closed | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | iphone | 1. 10-61 Контакт скрыт, «Показать имя и телефон» | locator.click: Test ended. Call log: - waiting for locator('[data-org="c62477a0fdf922898e88d"]').getByRole('button', { name: /Показать имя/ })  | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | iphone | 3. 7-08 Отклонить с причиной | page.goto: Target page, context or browser has been closed | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | iphone | 4. 7-08 Кабинет: причина, «Написать нам», подать снова | page.goto: Target page, context or browser has been closed | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | iphone | 5. 7-08 Новая заявка после отказа | page.goto: Target page, context or browser has been closed | нет |
| 7-12 Куда ведёт вход | desktop | — | упал до первого шага или между шагами | desktop/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2 |
| 7-12 Куда ведёт вход | iphone | — | упал до первого шага или между шагами | iphone/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2 |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | desktop | 8. 7-83 «Не пришёл» и «Записан» | centers.elders expect(received).toBe(expected) // Object.is equality Expected: "done" Received: undefined Call Log: | desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/08-7-83-ne-prishel-i-zapisan-upal.jpg |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | iphone | 8. 7-83 «Не пришёл» и «Записан» | centers.elders expect(received).toBe(expected) // Object.is equality Expected: "done" Received: undefined Call Log: | iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/08-7-83-ne-prishel-i-zapisan-upal.jpg |
| 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра | desktop | 4. 7-84 0 экземпляров: не принимают | locator.evaluate: Test timeout of 840000ms exceeded. Call log: - waiting for getByTestId('print-form')  | нет |
| 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра | desktop | 5. 7-84 21 экземпляр: не принимают | page.goto: Target page, context or browser has been closed | нет |
| 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра | desktop | 6. 7-84 без адреса: не принимают | page.goto: Target page, context or browser has been closed | нет |
| 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра | desktop | 7. 7-84 Заявка на 2 экземпляра | page.goto: Target page, context or browser has been closed | нет |
| 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра | desktop | 8. 7-86 «Отменить заявку», пока «Новая» | locator.click: Target page, context or browser has been closed | нет |
| 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра | iphone | 4. 7-84 0 экземпляров: не принимают | locator.evaluate: Test timeout of 840000ms exceeded. Call log: - waiting for getByTestId('print-form')  | нет |
| 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра | iphone | 5. 7-84 21 экземпляр: не принимают | page.goto: Target page, context or browser has been closed | нет |
| 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра | iphone | 6. 7-84 без адреса: не принимают | page.goto: Target page, context or browser has been closed | нет |
| 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра | iphone | 7. 7-84 Заявка на 2 экземпляра | page.goto: Target page, context or browser has been closed | нет |
| 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра | iphone | 8. 7-86 «Отменить заявку», пока «Новая» | locator.click: Target page, context or browser has been closed | нет |
| 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь | desktop | 3. 7-88 Код старше 10 минут не подходит | locator.fill: Test ended. Call log: - waiting for getByTestId('kiosk-connect-input')  | нет |
| 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь | iphone | 3. 7-88 Код старше 10 минут не подходит | locator.fill: Test ended. Call log: - waiting for getByTestId('kiosk-connect-input')  | нет |
| 7-91, 7-92, 7-93, 7-94, 7-33 Статистика, пример, архив, журнал | desktop | 8. 7-33 Журнал: 50 записей и «Показать раньше» | e2e: записи: Could not find the 'created_at' column of 'org_events' in the schema cache | desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-upal.jpg |
| 7-91, 7-92, 7-93, 7-94, 7-33 Статистика, пример, архив, журнал | desktop | 9. 7-33 «Показать раньше» | не закончен | нет |
| 7-91, 7-92, 7-93, 7-94, 7-33 Статистика, пример, архив, журнал | iphone | 8. 7-33 Журнал: 50 записей и «Показать раньше» | e2e: записи: Could not find the 'created_at' column of 'org_events' in the schema cache | iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-upal.jpg |
| 7-91, 7-92, 7-93, 7-94, 7-33 Статистика, пример, архив, журнал | iphone | 9. 7-33 «Показать раньше» | не закончен | нет |

## Все шаги

### ❌ 7-05…7-07 Заявка: страна, ошибки, вторая заявка — Компьютер

Роль: гость, руководитель · папка `desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход перед заявкой | ✅ прошёл | 0.2 с | [01-vhod-pered-zayavkoy](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/01-vhod-pered-zayavkoy.jpg) |  |
| 2 | 7-05 Выбор страны | ✅ прошёл | 0.1 с | [02-7-05-vybor-strany](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/02-7-05-vybor-strany.jpg) |  |
| 3 | 7-05 «Россия»: закрыто с объяснением | ❌ упал | 478.9 с |  |  |
| 4 | 7-05 Страна не та, откуда зашёл: переспрос | ❌ упал | 0.0 с |  |  |
| 5 | 7-06 Пустые поля: отправка | ❌ упал | 0.0 с |  |  |
| 6 | 7-06 Неверный телефон | ❌ упал | 0.0 с |  |  |
| 7 | 7-06 Пустое имя | ❌ упал | 0.0 с |  |  |
| 8 | 7-06 Адрес сайта в названии | ❌ упал | 0.0 с |  |  |
| 9 | Верная заявка ушла | ❌ упал | 0.0 с |  |  |
| 10 | 7-07 Вторая заявка, пока первая на проверке | ❌ упал | 0.0 с |  |  |

### ❌ 7-05…7-07 Заявка: страна, ошибки, вторая заявка — Компьютер, попытка 2

Роль: гость, руководитель · папка `desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход перед заявкой | ✅ прошёл | 0.2 с | [01-vhod-pered-zayavkoy](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib-popytka-2/01-vhod-pered-zayavkoy.jpg) |  |
| 2 | 7-05 Выбор страны | ✅ прошёл | 0.1 с | [02-7-05-vybor-strany](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib-popytka-2/02-7-05-vybor-strany.jpg) |  |
| 3 | 7-05 «Россия»: закрыто с объяснением | ❌ упал | 478.9 с |  |  |
| 4 | 7-05 Страна не та, откуда зашёл: переспрос | ❌ упал | 0.0 с |  |  |
| 5 | 7-06 Пустые поля: отправка | ❌ упал | 0.0 с |  |  |
| 6 | 7-06 Неверный телефон | ❌ упал | 0.0 с |  |  |
| 7 | 7-06 Пустое имя | ❌ упал | 0.0 с |  |  |
| 8 | 7-06 Адрес сайта в названии | ❌ упал | 0.0 с |  |  |
| 9 | Верная заявка ушла | ❌ упал | 0.0 с |  |  |
| 10 | 7-07 Вторая заявка, пока первая на проверке | ❌ упал | 0.0 с |  |  |

### ❌ 7-05…7-07 Заявка: страна, ошибки, вторая заявка — iPhone, вертикально

Роль: гость, руководитель · папка `iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход перед заявкой | ✅ прошёл | 0.8 с | [01-vhod-pered-zayavkoy](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/01-vhod-pered-zayavkoy.jpg) |  |
| 2 | 7-05 Выбор страны | ✅ прошёл | 0.2 с | [02-7-05-vybor-strany](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/02-7-05-vybor-strany.jpg) |  |
| 3 | 7-05 «Россия»: закрыто с объяснением | ❌ упал | 477.4 с |  |  |
| 4 | 7-05 Страна не та, откуда зашёл: переспрос | ❌ упал | 0.0 с |  |  |
| 5 | 7-06 Пустые поля: отправка | ❌ упал | 0.0 с |  |  |
| 6 | 7-06 Неверный телефон | ❌ упал | 0.0 с |  |  |
| 7 | 7-06 Пустое имя | ❌ упал | 0.0 с |  |  |
| 8 | 7-06 Адрес сайта в названии | ❌ упал | 0.0 с |  |  |
| 9 | Верная заявка ушла | ❌ упал | 0.0 с |  |  |
| 10 | 7-07 Вторая заявка, пока первая на проверке | ❌ упал | 0.0 с |  |  |

### ❌ 7-05…7-07 Заявка: страна, ошибки, вторая заявка — iPhone, вертикально, попытка 2

Роль: гость, руководитель · папка `iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход перед заявкой | ✅ прошёл | 0.3 с | [01-vhod-pered-zayavkoy](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib-popytka-2/01-vhod-pered-zayavkoy.jpg) |  |
| 2 | 7-05 Выбор страны | ✅ прошёл | 0.1 с | [02-7-05-vybor-strany](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib-popytka-2/02-7-05-vybor-strany.jpg) |  |
| 3 | 7-05 «Россия»: закрыто с объяснением | ❌ упал | 478.5 с |  |  |
| 4 | 7-05 Страна не та, откуда зашёл: переспрос | ❌ упал | 0.0 с |  |  |
| 5 | 7-06 Пустые поля: отправка | ❌ упал | 0.0 с |  |  |
| 6 | 7-06 Неверный телефон | ❌ упал | 0.0 с |  |  |
| 7 | 7-06 Пустое имя | ❌ упал | 0.0 с |  |  |
| 8 | 7-06 Адрес сайта в названии | ❌ упал | 0.0 с |  |  |
| 9 | Верная заявка ушла | ❌ упал | 0.0 с |  |  |
| 10 | 7-07 Вторая заявка, пока первая на проверке | ❌ упал | 0.0 с |  |  |

### ⏱ 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов — Компьютер

Роль: руководитель, оператор · папка `desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-61 Контакт скрыт, «Показать имя и телефон» | ❌ упал | 718.2 с |  |  |
| 2 | Заявка до показа контакта | ✅ прошёл | 0.0 с | [02-zayavka-do-pokaza-kontakta](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/02-zayavka-do-pokaza-kontakta.jpg) |  |
| 3 | 7-08 Отклонить с причиной | ❌ упал | 0.0 с |  |  |
| 4 | 7-08 Кабинет: причина, «Написать нам», подать снова | ❌ упал | 0.0 с |  |  |
| 5 | 7-08 Новая заявка после отказа | ❌ упал | 0.0 с |  |  |

### ⏱ 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов — Компьютер, попытка 2

Роль: руководитель, оператор · папка `desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-61 Контакт скрыт, «Показать имя и телефон» | ❌ упал | 718.4 с |  |  |
| 2 | Заявка до показа контакта | ✅ прошёл | 0.0 с | [02-zayavka-do-pokaza-kontakta](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/02-zayavka-do-pokaza-kontakta.jpg) [02-zayavka-do-pokaza-kontakta-ves](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/02-zayavka-do-pokaza-kontakta-ves.jpg) |  |
| 3 | 7-08 Отклонить с причиной | ❌ упал | 0.0 с |  |  |
| 4 | 7-08 Кабинет: причина, «Написать нам», подать снова | ❌ упал | 0.0 с |  |  |
| 5 | 7-08 Новая заявка после отказа | ❌ упал | 0.0 с |  |  |

### ❌ 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов — iPhone, вертикально

Роль: руководитель, оператор · папка `iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-61 Контакт скрыт, «Показать имя и телефон» | ❌ упал | 717.5 с |  |  |
| 2 | Заявка до показа контакта | ✅ прошёл | 0.0 с | [02-zayavka-do-pokaza-kontakta](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/02-zayavka-do-pokaza-kontakta.jpg) [02-zayavka-do-pokaza-kontakta-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/02-zayavka-do-pokaza-kontakta-ves.jpg) |  |
| 3 | 7-08 Отклонить с причиной | ❌ упал | 0.0 с |  |  |
| 4 | 7-08 Кабинет: причина, «Написать нам», подать снова | ❌ упал | 0.0 с |  |  |
| 5 | 7-08 Новая заявка после отказа | ❌ упал | 0.0 с |  |  |

### ❌ 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов — iPhone, вертикально, попытка 2

Роль: руководитель, оператор · папка `iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-61 Контакт скрыт, «Показать имя и телефон» | ❌ упал | 717.5 с |  |  |
| 2 | Заявка до показа контакта | ✅ прошёл | 0.0 с | [02-zayavka-do-pokaza-kontakta](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/02-zayavka-do-pokaza-kontakta.jpg) [02-zayavka-do-pokaza-kontakta-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/02-zayavka-do-pokaza-kontakta-ves.jpg) |  |
| 3 | 7-08 Отклонить с причиной | ❌ упал | 0.0 с |  |  |
| 4 | 7-08 Кабинет: причина, «Написать нам», подать снова | ❌ упал | 0.0 с |  |  |
| 5 | 7-08 Новая заявка после отказа | ❌ упал | 0.0 с |  |  |

### ❌ 7-12 Куда ведёт вход — Компьютер

Роль: владелец, руководитель · папка `desktop/b33-c-zayavka-7-12-kuda-vedet-vhod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без центра | ✅ прошёл | 1.1 с | [01-bez-centra](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra.jpg) [01-bez-centra-ves](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra-ves.jpg) | после входа: /account |

### ⏱ 7-12 Куда ведёт вход — Компьютер, попытка 2

Роль: владелец, руководитель · папка `desktop/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без центра | ✅ прошёл | 1.1 с | [01-bez-centra](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/01-bez-centra.jpg) [01-bez-centra-ves](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/01-bez-centra-ves.jpg) | после входа: /account |

### ❌ 7-12 Куда ведёт вход — iPhone, вертикально

Роль: владелец, руководитель · папка `iphone/b33-c-zayavka-7-12-kuda-vedet-vhod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без центра | ✅ прошёл | 1.3 с | [01-bez-centra](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra.jpg) [01-bez-centra-ves](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra-ves.jpg) | после входа: /account |

### ⏱ 7-12 Куда ведёт вход — iPhone, вертикально, попытка 2

Роль: владелец, руководитель · папка `iphone/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без центра | ✅ прошёл | 1.4 с | [01-bez-centra](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/01-bez-centra.jpg) [01-bez-centra-ves](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/01-bez-centra-ves.jpg) | после входа: /account |

### ✅ 7-31, 7-32 Оформление и логотип — Компьютер

Роль: руководитель · папка `desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-31 Экран оформления | ✅ прошёл | 0.1 с | [01-7-31-ekran-oformleniya](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/01-7-31-ekran-oformleniya.jpg) [01-7-31-ekran-oformleniya-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/01-7-31-ekran-oformleniya-ves.jpg) |  |
| 2 | 7-31 Цвет, языки, наборы, приветствие: предпросмотр | ✅ прошёл | 0.2 с | [02-7-31-cvet-yazyki-nabory-privetstvie-pred](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/02-7-31-cvet-yazyki-nabory-privetstvie-pred.jpg) [02-7-31-cvet-yazyki-nabory-privetstvie-pred-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/02-7-31-cvet-yazyki-nabory-privetstvie-pred-ves.jpg) | наборы: Корё-сарам, Казахские, Украинские, Турецкие |
| 3 | 7-31 «Сохранить» и вид на планшете | ✅ прошёл | 0.7 с | [03-7-31-sohranit-i-vid-na-planshete](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/03-7-31-sohranit-i-vid-na-planshete.jpg) [03-7-31-sohranit-i-vid-na-planshete-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/03-7-31-sohranit-i-vid-na-planshete-ves.jpg) | ответ ?r=saved |
| 4 | Планшет в новом оформлении | ✅ прошёл | 0.0 с | [04-planshet-v-novom-oformlenii](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/04-planshet-v-novom-oformlenii.jpg) |  |
| 5 | 7-31 Без единого языка сохранить нельзя | ✅ прошёл | 0.5 с | [05-7-31-bez-edinogo-yazyka-sohranit-nel-zya](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/05-7-31-bez-edinogo-yazyka-sohranit-nel-zya.jpg) [05-7-31-bez-edinogo-yazyka-sohranit-nel-zya-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/05-7-31-bez-edinogo-yazyka-sohranit-nel-zya-ves.jpg) | ошибка: «Отметьте хотя бы один язык.»; приветствие в поле: «Здравствуйте! Рады вам в нашем центре» |
| 6 | 7-32 PNG принят | ✅ прошёл | 3.9 с | [06-7-32-png-prinyat](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/06-7-32-png-prinyat.jpg) [06-7-32-png-prinyat-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/06-7-32-png-prinyat-ves.jpg) | logo.png, 2 КБ: без ошибки; логотип в предпросмотре: 1 |
| 7 | 8-31 Логотип на планшете | ✅ прошёл | 0.0 с | [07-8-31-logotip-na-planshete](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/07-8-31-logotip-na-planshete.jpg) |  |
| 8 | 7-32 JPEG принят | ✅ прошёл | 3.5 с | [08-7-32-jpeg-prinyat](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/08-7-32-jpeg-prinyat.jpg) [08-7-32-jpeg-prinyat-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/08-7-32-jpeg-prinyat-ves.jpg) | logo.jpg, 1 КБ: без ошибки; логотип в предпросмотре: 1 |
| 9 | 7-32 SVG отклонён | ✅ прошёл | 3.5 с | [09-7-32-svg-otklonen](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/09-7-32-svg-otklonen.jpg) [09-7-32-svg-otklonen-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/09-7-32-svg-otklonen-ves.jpg) | logo.svg, 0 КБ: ошибка «Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем.»; логотип в предпросмотре: 1 |
| 10 | 7-32 Файл больше 1 МБ отклонён | ✅ прошёл | 0.7 с | [10-7-32-fayl-bol-she-1-mb-otklonen](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/10-7-32-fayl-bol-she-1-mb-otklonen.jpg) [10-7-32-fayl-bol-she-1-mb-otklonen-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/10-7-32-fayl-bol-she-1-mb-otklonen-ves.jpg) | кнопка неактивна; big.png, 1439 КБ: ошибка «Файл больше 1 МБ. Уменьшите картинку и загрузите ещё раз.»; логотип в предпросмотре: 1 |
| 11 | 7-32 «Убрать» логотип | ✅ прошёл | 1.1 с | [11-7-32-ubrat-logotip](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/11-7-32-ubrat-logotip.jpg) [11-7-32-ubrat-logotip-ves](desktop/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/11-7-32-ubrat-logotip-ves.jpg) |  |

### ✅ 7-31, 7-32 Оформление и логотип — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-31 Экран оформления | ✅ прошёл | 0.4 с | [01-7-31-ekran-oformleniya](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/01-7-31-ekran-oformleniya.jpg) [01-7-31-ekran-oformleniya-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/01-7-31-ekran-oformleniya-ves.jpg) |  |
| 2 | 7-31 Цвет, языки, наборы, приветствие: предпросмотр | ✅ прошёл | 0.4 с | [02-7-31-cvet-yazyki-nabory-privetstvie-pred](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/02-7-31-cvet-yazyki-nabory-privetstvie-pred.jpg) [02-7-31-cvet-yazyki-nabory-privetstvie-pred-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/02-7-31-cvet-yazyki-nabory-privetstvie-pred-ves.jpg) | наборы: Корё-сарам, Казахские, Украинские, Турецкие |
| 3 | 7-31 «Сохранить» и вид на планшете | ✅ прошёл | 1.5 с | [03-7-31-sohranit-i-vid-na-planshete](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/03-7-31-sohranit-i-vid-na-planshete.jpg) [03-7-31-sohranit-i-vid-na-planshete-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/03-7-31-sohranit-i-vid-na-planshete-ves.jpg) | ответ ?r=saved |
| 4 | Планшет в новом оформлении | ✅ прошёл | 0.0 с | [04-planshet-v-novom-oformlenii](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/04-planshet-v-novom-oformlenii.jpg) [04-planshet-v-novom-oformlenii-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/04-planshet-v-novom-oformlenii-ves.jpg) |  |
| 5 | 7-31 Без единого языка сохранить нельзя | ✅ прошёл | 1.1 с | [05-7-31-bez-edinogo-yazyka-sohranit-nel-zya](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/05-7-31-bez-edinogo-yazyka-sohranit-nel-zya.jpg) [05-7-31-bez-edinogo-yazyka-sohranit-nel-zya-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/05-7-31-bez-edinogo-yazyka-sohranit-nel-zya-ves.jpg) | ошибка: «Отметьте хотя бы один язык.»; приветствие в поле: «Здравствуйте! Рады вам в нашем центре» |
| 6 | 7-32 PNG принят | ✅ прошёл | 4.6 с | [06-7-32-png-prinyat](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/06-7-32-png-prinyat.jpg) [06-7-32-png-prinyat-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/06-7-32-png-prinyat-ves.jpg) | logo.png, 2 КБ: без ошибки; логотип в предпросмотре: 1 |
| 7 | 8-31 Логотип на планшете | ✅ прошёл | 0.0 с | [07-8-31-logotip-na-planshete](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/07-8-31-logotip-na-planshete.jpg) [07-8-31-logotip-na-planshete-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/07-8-31-logotip-na-planshete-ves.jpg) |  |
| 8 | 7-32 JPEG принят | ✅ прошёл | 4.0 с | [08-7-32-jpeg-prinyat](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/08-7-32-jpeg-prinyat.jpg) [08-7-32-jpeg-prinyat-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/08-7-32-jpeg-prinyat-ves.jpg) | logo.jpg, 1 КБ: без ошибки; логотип в предпросмотре: 1 |
| 9 | 7-32 SVG отклонён | ✅ прошёл | 3.8 с | [09-7-32-svg-otklonen](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/09-7-32-svg-otklonen.jpg) [09-7-32-svg-otklonen-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/09-7-32-svg-otklonen-ves.jpg) | logo.svg, 0 КБ: ошибка «Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем.»; логотип в предпросмотре: 1 |
| 10 | 7-32 Файл больше 1 МБ отклонён | ✅ прошёл | 1.7 с | [10-7-32-fayl-bol-she-1-mb-otklonen](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/10-7-32-fayl-bol-she-1-mb-otklonen.jpg) [10-7-32-fayl-bol-she-1-mb-otklonen-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/10-7-32-fayl-bol-she-1-mb-otklonen-ves.jpg) | кнопка неактивна; big.png, 1439 КБ: ошибка «Файл больше 1 МБ. Уменьшите картинку и загрузите ещё раз.»; логотип в предпросмотре: 1 |
| 11 | 7-32 «Убрать» логотип | ✅ прошёл | 1.6 с | [11-7-32-ubrat-logotip](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/11-7-32-ubrat-logotip.jpg) [11-7-32-ubrat-logotip-ves](iphone/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/11-7-32-ubrat-logotip-ves.jpg) |  |

### ✅ 7-78 Вторая книга: причины отказа — Компьютер

Роль: руководитель · папка `desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В книге ещё нет людей | ✅ прошёл | 0.1 с | [01-v-knige-esche-net-lyudey](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/01-v-knige-esche-net-lyudey.jpg) |  |
| 2 | Без отметки о согласии не идёт | ✅ прошёл | 1.2 с | [02-bez-otmetki-o-soglasii-ne-idet](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/02-bez-otmetki-o-soglasii-ne-idet.jpg) [02-bez-otmetki-o-soglasii-ne-idet-ves](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/02-bez-otmetki-o-soglasii-ne-idet-ves.jpg) |  |
| 3 | С отметкой: человек ждёт | ✅ прошёл | 0.2 с | [03-s-otmetkoy-chelovek-zhdet](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/03-s-otmetkoy-chelovek-zhdet.jpg) |  |
| 4 | Человек уже ждёт: второй записи нет | ✅ прошёл | 0.1 с | [04-chelovek-uzhe-zhdet-vtoroy-zapisi-net](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/04-chelovek-uzhe-zhdet-vtoroy-zapisi-net.jpg) | состояние человека: waiting; Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Уже в списке на запись |
| 5 | Человек уже с книгой | ✅ прошёл | 0.1 с | [05-chelovek-uzhe-s-knigoy](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/05-chelovek-uzhe-s-knigoy.jpg) | состояние человека: book; Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Уже есть книга № 4 |
| 6 | Первая книга закрыта для сотрудников | ✅ прошёл | 0.1 с | [06-pervaya-kniga-zakryta-dlya-sotrudnikov](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/06-pervaya-kniga-zakryta-dlya-sotrudnikov.jpg) | 200; Центр: Б3-3 Вторая desktop 51628573778 · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Запертый Рассказчик не разрешил сотрудникам читать книгу, поэтому древо закрыто. Человека можно записать обычным способом, на пла |
| 7 | Первая книга уже у семьи | ✅ прошёл | 0.1 с | [07-pervaya-kniga-uzhe-u-sem-i](desktop/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/07-pervaya-kniga-uzhe-u-sem-i.jpg) | 200; Центр: Б3-3 Вторая desktop 51628573778 · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Отданный Книга уже у семьи, поэтому её древо центру закрыто. Новые книги семья начинает сама. |

### ✅ 7-78 Вторая книга: причины отказа — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В книге ещё нет людей | ✅ прошёл | 0.2 с | [01-v-knige-esche-net-lyudey](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/01-v-knige-esche-net-lyudey.jpg) |  |
| 2 | Без отметки о согласии не идёт | ✅ прошёл | 1.3 с | [02-bez-otmetki-o-soglasii-ne-idet](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/02-bez-otmetki-o-soglasii-ne-idet.jpg) [02-bez-otmetki-o-soglasii-ne-idet-ves](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/02-bez-otmetki-o-soglasii-ne-idet-ves.jpg) |  |
| 3 | С отметкой: человек ждёт | ✅ прошёл | 0.3 с | [03-s-otmetkoy-chelovek-zhdet](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/03-s-otmetkoy-chelovek-zhdet.jpg) [03-s-otmetkoy-chelovek-zhdet-ves](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/03-s-otmetkoy-chelovek-zhdet-ves.jpg) |  |
| 4 | Человек уже ждёт: второй записи нет | ✅ прошёл | 0.2 с | [04-chelovek-uzhe-zhdet-vtoroy-zapisi-net](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/04-chelovek-uzhe-zhdet-vtoroy-zapisi-net.jpg) | состояние человека: waiting; Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Уже в списке на запись |
| 5 | Человек уже с книгой | ✅ прошёл | 0.2 с | [05-chelovek-uzhe-s-knigoy](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/05-chelovek-uzhe-s-knigoy.jpg) | состояние человека: book; Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Уже есть книга № 4 |
| 6 | Первая книга закрыта для сотрудников | ✅ прошёл | 0.1 с | [06-pervaya-kniga-zakryta-dlya-sotrudnikov](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/06-pervaya-kniga-zakryta-dlya-sotrudnikov.jpg) | 200; Центр: Б3-3 Вторая iphone 51628573778 · Руководитель O Разделы: Книги ▾ Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Запертый Рассказчик не разрешил сотрудникам читать книгу, поэтому древо закрыто. Человека можно записать обычным способом, на планшете. |
| 7 | Первая книга уже у семьи | ✅ прошёл | 0.1 с | [07-pervaya-kniga-uzhe-u-sem-i](iphone/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/07-pervaya-kniga-uzhe-u-sem-i.jpg) | 200; Центр: Б3-3 Вторая iphone 51628573778 · Руководитель O Разделы: Книги ▾ Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Отданный Книга уже у семьи, поэтому её древо центру закрыто. Новые книги семья начинает сама. |

### ❌ 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы — Компьютер

Роль: руководитель, сотрудник, система · папка `desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/01-pustoy-spisok.jpg) [01-pustoy-spisok-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/01-pustoy-spisok-ves.jpg) |  |
| 2 | 7-82 Без отметки о согласии | ✅ прошёл | 0.4 с | [02-7-82-bez-otmetki-o-soglasii](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/02-7-82-bez-otmetki-o-soglasii.jpg) [02-7-82-bez-otmetki-o-soglasii-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/02-7-82-bez-otmetki-o-soglasii-ves.jpg) | заметка need_yes: «Спросите человека и поставьте галочку: без неё имя и телефон не записываем.»; имя осталось в поле: false |
| 3 | 7-82 Неверный телефон | ✅ прошёл | 0.3 с | [03-7-82-nevernyy-telefon](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/03-7-82-nevernyy-telefon.jpg) [03-7-82-nevernyy-telefon-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/03-7-82-nevernyy-telefon-ves.jpg) | заметка bad_phone: «Проверьте телефон: в нём должно быть от 5 до 15 цифр.»; имя осталось в поле: false |
| 4 | 7-82 Прошедший день | ✅ прошёл | 0.4 с | [04-7-82-proshedshiy-den](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/04-7-82-proshedshiy-den.jpg) [04-7-82-proshedshiy-den-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/04-7-82-proshedshiy-den-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: false |
| 5 | 7-82 Верная запись | ✅ прошёл | 0.4 с | [05-7-82-vernaya-zapis](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/05-7-82-vernaya-zapis.jpg) [05-7-82-vernaya-zapis-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/05-7-82-vernaya-zapis-ves.jpg) | заметка added: «Записали.»; имя осталось в поле: false; Пример Гостев Ждём 24 декабря +7 700 111 22 33 Удалим 24 марта Перенести Удалить |
| 6 | 7-82 Планшет видит только имя | ✅ прошёл | 0.2 с | [06-7-82-planshet-vidit-tol-ko-imya](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/06-7-82-planshet-vidit-tol-ko-imya.jpg) |  |
| 7 | 7-83 «Перенести» на другой день | ✅ прошёл | 0.6 с | [07-7-83-perenesti-na-drugoy-den](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/07-7-83-perenesti-na-drugoy-den.jpg) [07-7-83-perenesti-na-drugoy-den-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/07-7-83-perenesti-na-drugoy-den-ves.jpg) | на планшете сегодня: 0 |
| 8 | 7-83 «Не пришёл» и «Записан» | ❌ упал | 88.8 с | [08-7-83-ne-prishel-i-zapisan-upal](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/08-7-83-ne-prishel-i-zapisan-upal.jpg) [08-7-83-ne-prishel-i-zapisan-upal-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/08-7-83-ne-prishel-i-zapisan-upal-ves.jpg) | заметка added: «Записали.»; имя осталось в поле: false; книга ждавшего: 201 |
| 9 | 7-83 «Удалить» → «Да, удалить» | ✅ прошёл | 0.5 с | [09-7-83-udalit-da-udalit](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/09-7-83-udalit-da-udalit.jpg) [09-7-83-udalit-da-udalit-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/09-7-83-udalit-da-udalit-ves.jpg) |  |
| 10 | Вопрос перед удалением | ✅ прошёл | 0.0 с | [10-vopros-pered-udaleniem](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/10-vopros-pered-udaleniem.jpg) [10-vopros-pered-udaleniem-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/10-vopros-pered-udaleniem-ves.jpg) |  |

### ❌ 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы — Компьютер, попытка 2

Роль: руководитель, сотрудник, система · папка `desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/01-pustoy-spisok.jpg) [01-pustoy-spisok-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/01-pustoy-spisok-ves.jpg) |  |
| 2 | 7-82 Без отметки о согласии | ✅ прошёл | 0.3 с | [02-7-82-bez-otmetki-o-soglasii](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/02-7-82-bez-otmetki-o-soglasii.jpg) [02-7-82-bez-otmetki-o-soglasii-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/02-7-82-bez-otmetki-o-soglasii-ves.jpg) | заметка need_yes: «Спросите человека и поставьте галочку: без неё имя и телефон не записываем.»; имя осталось в поле: false |
| 3 | 7-82 Неверный телефон | ✅ прошёл | 0.3 с | [03-7-82-nevernyy-telefon](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/03-7-82-nevernyy-telefon.jpg) [03-7-82-nevernyy-telefon-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/03-7-82-nevernyy-telefon-ves.jpg) | заметка bad_phone: «Проверьте телефон: в нём должно быть от 5 до 15 цифр.»; имя осталось в поле: false |
| 4 | 7-82 Прошедший день | ✅ прошёл | 0.3 с | [04-7-82-proshedshiy-den](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/04-7-82-proshedshiy-den.jpg) [04-7-82-proshedshiy-den-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/04-7-82-proshedshiy-den-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: false |
| 5 | 7-82 Верная запись | ✅ прошёл | 0.3 с | [05-7-82-vernaya-zapis](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis.jpg) [05-7-82-vernaya-zapis-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-ves.jpg) | заметка added: «Записали.»; имя осталось в поле: false; Пример Гостев Ждём 24 декабря +7 700 111 22 33 Удалим 24 марта Перенести Удалить |
| 6 | 7-82 Планшет видит только имя | ✅ прошёл | 0.3 с | [06-7-82-planshet-vidit-tol-ko-imya](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/06-7-82-planshet-vidit-tol-ko-imya.jpg) |  |
| 7 | 7-83 «Перенести» на другой день | ✅ прошёл | 0.6 с | [07-7-83-perenesti-na-drugoy-den](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/07-7-83-perenesti-na-drugoy-den.jpg) [07-7-83-perenesti-na-drugoy-den-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/07-7-83-perenesti-na-drugoy-den-ves.jpg) | на планшете сегодня: 0 |
| 8 | 7-83 «Не пришёл» и «Записан» | ❌ упал | 88.9 с | [08-7-83-ne-prishel-i-zapisan-upal](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/08-7-83-ne-prishel-i-zapisan-upal.jpg) [08-7-83-ne-prishel-i-zapisan-upal-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/08-7-83-ne-prishel-i-zapisan-upal-ves.jpg) | заметка added: «Записали.»; имя осталось в поле: false; книга ждавшего: 201 |
| 9 | 7-83 «Удалить» → «Да, удалить» | ✅ прошёл | 0.7 с | [09-7-83-udalit-da-udalit](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/09-7-83-udalit-da-udalit.jpg) [09-7-83-udalit-da-udalit-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/09-7-83-udalit-da-udalit-ves.jpg) |  |
| 10 | Вопрос перед удалением | ✅ прошёл | 0.0 с | [10-vopros-pered-udaleniem](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/10-vopros-pered-udaleniem.jpg) [10-vopros-pered-udaleniem-ves](desktop/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/10-vopros-pered-udaleniem-ves.jpg) |  |

### ❌ 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы — iPhone, вертикально

Роль: руководитель, сотрудник, система · папка `iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/01-pustoy-spisok.jpg) [01-pustoy-spisok-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/01-pustoy-spisok-ves.jpg) |  |
| 2 | 7-82 Без отметки о согласии | ✅ прошёл | 0.4 с | [02-7-82-bez-otmetki-o-soglasii](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/02-7-82-bez-otmetki-o-soglasii.jpg) [02-7-82-bez-otmetki-o-soglasii-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/02-7-82-bez-otmetki-o-soglasii-ves.jpg) | заметка need_yes: «Спросите человека и поставьте галочку: без неё имя и телефон не записываем.»; имя осталось в поле: false |
| 3 | 7-82 Неверный телефон | ✅ прошёл | 0.4 с | [03-7-82-nevernyy-telefon](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/03-7-82-nevernyy-telefon.jpg) [03-7-82-nevernyy-telefon-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/03-7-82-nevernyy-telefon-ves.jpg) | заметка bad_phone: «Проверьте телефон: в нём должно быть от 5 до 15 цифр.»; имя осталось в поле: false |
| 4 | 7-82 Прошедший день | ✅ прошёл | 0.5 с | [04-7-82-proshedshiy-den](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/04-7-82-proshedshiy-den.jpg) [04-7-82-proshedshiy-den-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/04-7-82-proshedshiy-den-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: false |
| 5 | 7-82 Верная запись | ✅ прошёл | 0.4 с | [05-7-82-vernaya-zapis](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/05-7-82-vernaya-zapis.jpg) [05-7-82-vernaya-zapis-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/05-7-82-vernaya-zapis-ves.jpg) | заметка added: «Записали.»; имя осталось в поле: false; Пример Гостев Ждём 24 декабря +7 700 111 22 33 Удалим 24 марта Перенести Удалить |
| 6 | 7-82 Планшет видит только имя | ✅ прошёл | 0.3 с | [06-7-82-planshet-vidit-tol-ko-imya](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/06-7-82-planshet-vidit-tol-ko-imya.jpg) [06-7-82-planshet-vidit-tol-ko-imya-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/06-7-82-planshet-vidit-tol-ko-imya-ves.jpg) |  |
| 7 | 7-83 «Перенести» на другой день | ✅ прошёл | 0.9 с | [07-7-83-perenesti-na-drugoy-den](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/07-7-83-perenesti-na-drugoy-den.jpg) [07-7-83-perenesti-na-drugoy-den-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/07-7-83-perenesti-na-drugoy-den-ves.jpg) | на планшете сегодня: 0 |
| 8 | 7-83 «Не пришёл» и «Записан» | ❌ упал | 89.3 с | [08-7-83-ne-prishel-i-zapisan-upal](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/08-7-83-ne-prishel-i-zapisan-upal.jpg) [08-7-83-ne-prishel-i-zapisan-upal-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/08-7-83-ne-prishel-i-zapisan-upal-ves.jpg) | заметка added: «Записали.»; имя осталось в поле: false; книга ждавшего: 201 |
| 9 | 7-83 «Удалить» → «Да, удалить» | ✅ прошёл | 0.6 с | [09-7-83-udalit-da-udalit](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/09-7-83-udalit-da-udalit.jpg) [09-7-83-udalit-da-udalit-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/09-7-83-udalit-da-udalit-ves.jpg) |  |
| 10 | Вопрос перед удалением | ✅ прошёл | 0.0 с | [10-vopros-pered-udaleniem](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/10-vopros-pered-udaleniem.jpg) [10-vopros-pered-udaleniem-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/10-vopros-pered-udaleniem-ves.jpg) |  |

### ❌ 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы — iPhone, вертикально, попытка 2

Роль: руководитель, сотрудник, система · папка `iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/01-pustoy-spisok.jpg) [01-pustoy-spisok-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/01-pustoy-spisok-ves.jpg) |  |
| 2 | 7-82 Без отметки о согласии | ✅ прошёл | 0.4 с | [02-7-82-bez-otmetki-o-soglasii](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/02-7-82-bez-otmetki-o-soglasii.jpg) [02-7-82-bez-otmetki-o-soglasii-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/02-7-82-bez-otmetki-o-soglasii-ves.jpg) | заметка need_yes: «Спросите человека и поставьте галочку: без неё имя и телефон не записываем.»; имя осталось в поле: false |
| 3 | 7-82 Неверный телефон | ✅ прошёл | 0.4 с | [03-7-82-nevernyy-telefon](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/03-7-82-nevernyy-telefon.jpg) [03-7-82-nevernyy-telefon-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/03-7-82-nevernyy-telefon-ves.jpg) | заметка bad_phone: «Проверьте телефон: в нём должно быть от 5 до 15 цифр.»; имя осталось в поле: false |
| 4 | 7-82 Прошедший день | ✅ прошёл | 0.3 с | [04-7-82-proshedshiy-den](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/04-7-82-proshedshiy-den.jpg) [04-7-82-proshedshiy-den-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/04-7-82-proshedshiy-den-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: false |
| 5 | 7-82 Верная запись | ✅ прошёл | 0.4 с | [05-7-82-vernaya-zapis](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis.jpg) [05-7-82-vernaya-zapis-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-ves.jpg) | заметка added: «Записали.»; имя осталось в поле: false; Пример Гостев Ждём 24 декабря +7 700 111 22 33 Удалим 24 марта Перенести Удалить |
| 6 | 7-82 Планшет видит только имя | ✅ прошёл | 0.2 с | [06-7-82-planshet-vidit-tol-ko-imya](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/06-7-82-planshet-vidit-tol-ko-imya.jpg) [06-7-82-planshet-vidit-tol-ko-imya-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/06-7-82-planshet-vidit-tol-ko-imya-ves.jpg) |  |
| 7 | 7-83 «Перенести» на другой день | ✅ прошёл | 0.8 с | [07-7-83-perenesti-na-drugoy-den](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/07-7-83-perenesti-na-drugoy-den.jpg) [07-7-83-perenesti-na-drugoy-den-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/07-7-83-perenesti-na-drugoy-den-ves.jpg) | на планшете сегодня: 0 |
| 8 | 7-83 «Не пришёл» и «Записан» | ❌ упал | 89.1 с | [08-7-83-ne-prishel-i-zapisan-upal](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/08-7-83-ne-prishel-i-zapisan-upal.jpg) [08-7-83-ne-prishel-i-zapisan-upal-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/08-7-83-ne-prishel-i-zapisan-upal-ves.jpg) | заметка added: «Записали.»; имя осталось в поле: false; книга ждавшего: 201 |
| 9 | 7-83 «Удалить» → «Да, удалить» | ✅ прошёл | 0.5 с | [09-7-83-udalit-da-udalit](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/09-7-83-udalit-da-udalit.jpg) [09-7-83-udalit-da-udalit-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/09-7-83-udalit-da-udalit-ves.jpg) |  |
| 10 | Вопрос перед удалением | ✅ прошёл | 0.0 с | [10-vopros-pered-udaleniem](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/10-vopros-pered-udaleniem.jpg) [10-vopros-pered-udaleniem-ves](iphone/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/10-vopros-pered-udaleniem-ves.jpg) |  |

### ❌ 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра — Компьютер

Роль: руководитель, оператор · папка `desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заявок ещё нет | ✅ прошёл | 0.1 с | [01-zayavok-esche-net](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/01-zayavok-esche-net.jpg) |  |
| 2 | Готовых книг нет | ✅ прошёл | 0.0 с | [02-gotovyh-knig-net](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/02-gotovyh-knig-net.jpg) |  |
| 3 | Печати на балансе нет | ✅ прошёл | 0.0 с | [03-pechati-na-balanse-net](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/03-pechati-na-balanse-net.jpg) |  |
| 4 | 7-84 0 экземпляров: не принимают | ❌ упал | 838.1 с |  |  |
| 5 | 7-84 21 экземпляр: не принимают | ❌ упал | 0.0 с |  |  |
| 6 | 7-84 без адреса: не принимают | ❌ упал | 0.0 с |  |  |
| 7 | 7-84 Заявка на 2 экземпляра | ❌ упал | 0.0 с |  |  |
| 8 | 7-86 «Отменить заявку», пока «Новая» | ❌ упал | 0.0 с |  |  |

### ❌ 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра — Компьютер, попытка 2

Роль: руководитель, оператор · папка `desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заявок ещё нет | ✅ прошёл | 0.1 с | [01-zayavok-esche-net](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe-popytka-2/01-zayavok-esche-net.jpg) |  |
| 2 | Готовых книг нет | ✅ прошёл | 0.0 с | [02-gotovyh-knig-net](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe-popytka-2/02-gotovyh-knig-net.jpg) |  |
| 3 | Печати на балансе нет | ✅ прошёл | 0.0 с | [03-pechati-na-balanse-net](desktop/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe-popytka-2/03-pechati-na-balanse-net.jpg) |  |
| 4 | 7-84 0 экземпляров: не принимают | ❌ упал | 838.1 с |  |  |
| 5 | 7-84 21 экземпляр: не принимают | ❌ упал | 0.0 с |  |  |
| 6 | 7-84 без адреса: не принимают | ❌ упал | 0.0 с |  |  |
| 7 | 7-84 Заявка на 2 экземпляра | ❌ упал | 0.0 с |  |  |
| 8 | 7-86 «Отменить заявку», пока «Новая» | ❌ упал | 0.0 с |  |  |

### ❌ 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра — iPhone, вертикально

Роль: руководитель, оператор · папка `iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заявок ещё нет | ✅ прошёл | 0.1 с | [01-zayavok-esche-net](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/01-zayavok-esche-net.jpg) |  |
| 2 | Готовых книг нет | ✅ прошёл | 0.1 с | [02-gotovyh-knig-net](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/02-gotovyh-knig-net.jpg) |  |
| 3 | Печати на балансе нет | ✅ прошёл | 0.1 с | [03-pechati-na-balanse-net](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/03-pechati-na-balanse-net.jpg) |  |
| 4 | 7-84 0 экземпляров: не принимают | ❌ упал | 837.6 с |  |  |
| 5 | 7-84 21 экземпляр: не принимают | ❌ упал | 0.0 с |  |  |
| 6 | 7-84 без адреса: не принимают | ❌ упал | 0.0 с |  |  |
| 7 | 7-84 Заявка на 2 экземпляра | ❌ упал | 0.0 с |  |  |
| 8 | 7-86 «Отменить заявку», пока «Новая» | ❌ упал | 0.0 с |  |  |

### ❌ 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра — iPhone, вертикально, попытка 2

Роль: руководитель, оператор · папка `iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заявок ещё нет | ✅ прошёл | 0.1 с | [01-zayavok-esche-net](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe-popytka-2/01-zayavok-esche-net.jpg) |  |
| 2 | Готовых книг нет | ✅ прошёл | 0.1 с | [02-gotovyh-knig-net](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe-popytka-2/02-gotovyh-knig-net.jpg) |  |
| 3 | Печати на балансе нет | ✅ прошёл | 0.1 с | [03-pechati-na-balanse-net](iphone/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe-popytka-2/03-pechati-na-balanse-net.jpg) |  |
| 4 | 7-84 0 экземпляров: не принимают | ❌ упал | 837.3 с |  |  |
| 5 | 7-84 21 экземпляр: не принимают | ❌ упал | 0.0 с |  |  |
| 6 | 7-84 без адреса: не принимают | ❌ упал | 0.0 с |  |  |
| 7 | 7-84 Заявка на 2 экземпляра | ❌ упал | 0.0 с |  |  |
| 8 | 7-86 «Отменить заявку», пока «Новая» | ❌ упал | 0.0 с |  |  |

### ✅ 7-87, 7-102, 10-74 Помощь — Компьютер

Роль: руководитель, сотрудник, оператор · папка `desktop/b33-c-prochee-7-87-7-102-10-74-pomosch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Помощь: пустой список | ✅ прошёл | 0.1 с | [01-pomosch-pustoy-spisok](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/01-pomosch-pustoy-spisok.jpg) |  |
| 2 | 7-87 Вопрос отправлен | ✅ прошёл | 0.3 с | [02-7-87-vopros-otpravlen](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/02-7-87-vopros-otpravlen.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 3 | 10-74 Список обращений | ✅ прошёл | 0.0 с | [03-10-74-spisok-obrascheniy](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/03-10-74-spisok-obrascheniy.jpg) |  |
| 4 | 10-74 «Отправить ответ» | ✅ прошёл | 0.3 с | [04-10-74-otpravit-otvet](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/04-10-74-otpravit-otvet.jpg) | письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail |
| 5 | 7-87 Ответ виден, «Дописать» | ✅ прошёл | 1.0 с | [05-7-87-otvet-viden-dopisat](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/05-7-87-otvet-viden-dopisat.jpg) [05-7-87-otvet-viden-dopisat-ves](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/05-7-87-otvet-viden-dopisat-ves.jpg) |  |
| 6 | Ответ команды | ✅ прошёл | 0.0 с | [06-otvet-komandy](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/06-otvet-komandy.jpg) | статус после «Дописать»: new |
| 7 | 7-87 «Вопрос решён, закрыть» | ✅ прошёл | 0.2 с | [07-7-87-vopros-reshen-zakryt](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/07-7-87-vopros-reshen-zakryt.jpg) | статус: new |
| 8 | 10-74 Просрочено и «Закрыть без ответа» | ✅ прошёл | 1.7 с | [08-10-74-prosrocheno-i-zakryt-bez-otveta](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/08-10-74-prosrocheno-i-zakryt-bez-otveta.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Обращения центров ← Пульт Центры Заявки Счета Печать Обращения Ждут ответа Центру обещан ответ за один рабочий день, пн–пт. № 2 · Б3-3 Помощь desktop 51628573778 Киоск Ждёт ответа ответить до пт, 25 декабря Отвеченные и закрытые № 1 · Б3-3 Помощь desktop 51628573778 Оплата Закрыто |
| 9 | Просроченное обращение | ✅ прошёл | 0.0 с | [09-prosrochennoe-obraschenie](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/09-prosrochennoe-obraschenie.jpg) |  |
| 10 | Обращение: «Закрыть без ответа» | ✅ прошёл | 0.0 с | [10-obraschenie-zakryt-bez-otveta](desktop/b33-c-prochee-7-87-7-102-10-74-pomosch/10-obraschenie-zakryt-bez-otveta.jpg) |  |

### ✅ 7-87, 7-102, 10-74 Помощь — iPhone, вертикально

Роль: руководитель, сотрудник, оператор · папка `iphone/b33-c-prochee-7-87-7-102-10-74-pomosch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Помощь: пустой список | ✅ прошёл | 0.2 с | [01-pomosch-pustoy-spisok](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/01-pomosch-pustoy-spisok.jpg) [01-pomosch-pustoy-spisok-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/01-pomosch-pustoy-spisok-ves.jpg) |  |
| 2 | 7-87 Вопрос отправлен | ✅ прошёл | 0.4 с | [02-7-87-vopros-otpravlen](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/02-7-87-vopros-otpravlen.jpg) [02-7-87-vopros-otpravlen-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/02-7-87-vopros-otpravlen-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 3 | 10-74 Список обращений | ✅ прошёл | 0.1 с | [03-10-74-spisok-obrascheniy](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/03-10-74-spisok-obrascheniy.jpg) |  |
| 4 | 10-74 «Отправить ответ» | ✅ прошёл | 0.4 с | [04-10-74-otpravit-otvet](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/04-10-74-otpravit-otvet.jpg) [04-10-74-otpravit-otvet-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/04-10-74-otpravit-otvet-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail |
| 5 | 7-87 Ответ виден, «Дописать» | ✅ прошёл | 1.1 с | [05-7-87-otvet-viden-dopisat](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/05-7-87-otvet-viden-dopisat.jpg) [05-7-87-otvet-viden-dopisat-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/05-7-87-otvet-viden-dopisat-ves.jpg) |  |
| 6 | Ответ команды | ✅ прошёл | 0.0 с | [06-otvet-komandy](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/06-otvet-komandy.jpg) [06-otvet-komandy-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/06-otvet-komandy-ves.jpg) | статус после «Дописать»: new |
| 7 | 7-87 «Вопрос решён, закрыть» | ✅ прошёл | 0.2 с | [07-7-87-vopros-reshen-zakryt](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/07-7-87-vopros-reshen-zakryt.jpg) [07-7-87-vopros-reshen-zakryt-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/07-7-87-vopros-reshen-zakryt-ves.jpg) | статус: new |
| 8 | 10-74 Просрочено и «Закрыть без ответа» | ✅ прошёл | 1.9 с | [08-10-74-prosrocheno-i-zakryt-bez-otveta](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/08-10-74-prosrocheno-i-zakryt-bez-otveta.jpg) [08-10-74-prosrocheno-i-zakryt-bez-otveta-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/08-10-74-prosrocheno-i-zakryt-bez-otveta-ves.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Обращения центров ← Пульт Центры Заявки Счета Печать Обращения Ждут ответа Центру обещан ответ за один рабочий день, пн–пт. № 2 · Б3-3 Помощь iphone 51628573778 Киоск Ждёт ответа ответить до пт, 25 декабря Отвеченные и закрытые № 1 · Б3-3 Помощь iphone 51628573778 Оплата Закрыто |
| 9 | Просроченное обращение | ✅ прошёл | 0.0 с | [09-prosrochennoe-obraschenie](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/09-prosrochennoe-obraschenie.jpg) [09-prosrochennoe-obraschenie-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/09-prosrochennoe-obraschenie-ves.jpg) |  |
| 10 | Обращение: «Закрыть без ответа» | ✅ прошёл | 0.0 с | [10-obraschenie-zakryt-bez-otveta](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/10-obraschenie-zakryt-bez-otveta.jpg) [10-obraschenie-zakryt-bez-otveta-ves](iphone/b33-c-prochee-7-87-7-102-10-74-pomosch/10-obraschenie-zakryt-bez-otveta-ves.jpg) |  |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ❌ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — Компьютер

Роль: руководитель, сотрудник, система · папка `desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ❌ упал | 718.7 с |  |  |

### ❌ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — Компьютер, попытка 2

Роль: руководитель, сотрудник, система · папка `desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/01-7-88-planshetov-net.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](desktop/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/02-7-88-dobavit-planshet-kod.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ❌ упал | 718.6 с |  |  |

### ❌ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — iPhone, вертикально

Роль: руководитель, сотрудник, система · папка `iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net.jpg) [01-7-88-planshetov-net-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net-ves.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod.jpg) [02-7-88-dobavit-planshet-kod-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod-ves.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ❌ упал | 718.5 с |  |  |

### ❌ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — iPhone, вертикально, попытка 2

Роль: руководитель, сотрудник, система · папка `iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/01-7-88-planshetov-net.jpg) [01-7-88-planshetov-net-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/01-7-88-planshetov-net-ves.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/02-7-88-dobavit-planshet-kod.jpg) [02-7-88-dobavit-planshet-kod-ves](iphone/b33-c-prochee-7-88-7-89-7-106-planshety-volo-popytka-2/02-7-88-dobavit-planshet-kod-ves.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ❌ упал | 718.3 с |  |  |

### ✅ 7-90, 10-64, 10-66, 7-15 АКНЦ: общий код, волонтёры, перевод на баланс — Компьютер

Роль: PIN-центр, суперадмин · папка `desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-90 АКНЦ по PIN: «Волонтёры киоска» | ✅ прошёл | 1.2 с | [01-7-90-aknc-po-pin-volontery-kioska](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/01-7-90-aknc-po-pin-volontery-kioska.jpg) |  |
| 2 | 7-90 Добавить имя сразу, не дожидаясь загрузки | ✅ прошёл | 0.4 с | [02-7-90-dobavit-imya-srazu-ne-dozhidayas-za](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/02-7-90-dobavit-imya-srazu-ne-dozhidayas-za.jpg) |  |
| 3 | 7-90 Имя на киоске, выключенного нет | ✅ прошёл | 7.2 с | [03-7-90-imya-na-kioske-vyklyuchennogo-net](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/03-7-90-imya-na-kioske-vyklyuchennogo-net.jpg) |  |
| 4 | Киоск АКНЦ: список волонтёров | ✅ прошёл | 0.0 с | [04-kiosk-aknc-spisok-volonterov](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/04-kiosk-aknc-spisok-volonterov.jpg) | есть имя: false; после выключения имя на киоске: false |
| 5 | 10-65 Карточка АКНЦ в админке | ✅ прошёл | 0.0 с | [05-10-65-kartochka-aknc-v-adminke](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/05-10-65-kartochka-aknc-v-adminke.jpg) [05-10-65-kartochka-aknc-v-adminke-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/05-10-65-kartochka-aknc-v-adminke-ves.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА АКНЦ ← Пульт Центры Заявки Счета Печать Обращения Работает Книг 0 Передано семьям 0 Баланс Без баланса Руководителей 0 Сотрудников 0 Планшетов 0 Кабинет центра Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале. Зачем Выберите причину обращение центра сбой или инцидент запрос по закону настройка центра Номер обращения, если есть Открыть кабинет центра Руководителя ещё нет. Первого приглашает суперадмин со свежим кодом: в кабинете «Настройки» → «Сотрудники». Баланс Сейчас книги для АКНЦ бесплатны. Перевести на баланс может суперадмин со свежим кодом, один раз. Перевести АКНЦ на баланс Общий PIN Прежний вход АКНЦ по общему коду — в кабинет и на планшет. Ссылки, QR и книги от него не зависят. Сейчас включён. Выключить можно, когда есть чем войти: хотя бы один руководитель с почтой и один подключённый планшет. Закрыт |
| 6 | 10-66 Без руководителя и планшета общий PIN не выключить | ✅ прошёл | 0.0 с | [06-10-66-bez-rukovoditelya-i-plansheta-obsc](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/06-10-66-bez-rukovoditelya-i-plansheta-obsc.jpg) [06-10-66-bez-rukovoditelya-i-plansheta-obsc-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/06-10-66-bez-rukovoditelya-i-plansheta-obsc-ves.jpg) | кнопка есть: 0; КНИГА СЕМЬИ · СУПЕРАДМИНКА АКНЦ ← Пульт Центры Заявки Счета Печать Обращения Работает Книг 0 Передано семьям 0 Баланс Без баланса Руководителей 0 Сотрудников 0 Планшетов 0 Кабинет центра Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале. Зачем Выбери |
| 7 | 10-66 С руководителем и планшетом: выключить | ✅ прошёл | 2.3 с | [07-10-66-s-rukovoditelem-i-planshetom-vykly](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/07-10-66-s-rukovoditelem-i-planshetom-vykly.jpg) [07-10-66-s-rukovoditelem-i-planshetom-vykly-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/07-10-66-s-rukovoditelem-i-planshetom-vykly-ves.jpg) | ответ: ?ok=Общий+PIN+выключен.+Вход+—+почтой+и+подключённым+планшетом.; pin_login=false |
| 8 | Личный вход руководителя АКНЦ работает | ✅ прошёл | 0.0 с | [08-lichnyy-vhod-rukovoditelya-aknc-rabotaet](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/08-lichnyy-vhod-rukovoditelya-aknc-rabotaet.jpg) | Центр: АКНЦ · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Сводка Записать новую книгу Запись идёт на планшете. Платить не нужно. Кн |
| 9 | 7-15 Общий код отключён: адрес АКНЦ | ✅ прошёл | 1.5 с | [09-7-15-obschiy-kod-otklyuchen-adres-aknc](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/09-7-15-obschiy-kod-otklyuchen-adres-aknc.jpg) [09-7-15-obschiy-kod-otklyuchen-adres-aknc-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/09-7-15-obschiy-kod-otklyuchen-adres-aknc-ves.jpg) | адрес /center; форма PIN: 0 |
| 10 | Адрес АКНЦ без общего кода | ✅ прошёл | 0.0 с | [10-adres-aknc-bez-obschego-koda](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/10-adres-aknc-bez-obschego-koda.jpg) |  |
| 11 | Старая вкладка по PIN после отключения | ✅ прошёл | 0.0 с | [11-staraya-vkladka-po-pin-posle-otklyucheni](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/11-staraya-vkladka-po-pin-posle-otklyucheni.jpg) | /center: Кабинет центра Войдите по почте, на которую пришло приглашение центра. Ваша почта Получить код; киоск: поле PIN волонтёра 0 |
| 12 | Киоск без общего кода | ✅ прошёл | 0.0 с | [12-kiosk-bez-obschego-koda](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/12-kiosk-bez-obschego-koda.jpg) |  |
| 13 | 10-66 «Включить общий PIN» | ✅ прошёл | 1.2 с | [13-10-66-vklyuchit-obschiy-pin](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/13-10-66-vklyuchit-obschiy-pin.jpg) [13-10-66-vklyuchit-obschiy-pin-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/13-10-66-vklyuchit-obschiy-pin-ves.jpg) |  |
| 14 | 10-64 «Перевести АКНЦ на баланс» | ✅ прошёл | 1.2 с | [14-10-64-perevesti-aknc-na-balans](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/14-10-64-perevesti-aknc-na-balans.jpg) [14-10-64-perevesti-aknc-na-balans-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/14-10-64-perevesti-aknc-na-balans-ves.jpg) |  |
| 15 | Вопрос «Да, перевести и добавить 10 книг» | ✅ прошёл | 0.0 с | [15-vopros-da-perevesti-i-dobavit-10-knig](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/15-vopros-da-perevesti-i-dobavit-10-knig.jpg) [15-vopros-da-perevesti-i-dobavit-10-knig-ves](desktop/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/15-vopros-da-perevesti-i-dobavit-10-knig-ves.jpg) | баланс: 0/0, billing=free; повтор со старой вкладки: 10/0;  |

### ✅ 7-90, 10-64, 10-66, 7-15 АКНЦ: общий код, волонтёры, перевод на баланс — iPhone, вертикально

Роль: PIN-центр, суперадмин · папка `iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-90 АКНЦ по PIN: «Волонтёры киоска» | ✅ прошёл | 2.3 с | [01-7-90-aknc-po-pin-volontery-kioska](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/01-7-90-aknc-po-pin-volontery-kioska.jpg) [01-7-90-aknc-po-pin-volontery-kioska-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/01-7-90-aknc-po-pin-volontery-kioska-ves.jpg) |  |
| 2 | 7-90 Добавить имя сразу, не дожидаясь загрузки | ✅ прошёл | 0.5 с | [02-7-90-dobavit-imya-srazu-ne-dozhidayas-za](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/02-7-90-dobavit-imya-srazu-ne-dozhidayas-za.jpg) |  |
| 3 | 7-90 Имя на киоске, выключенного нет | ✅ прошёл | 8.5 с | [03-7-90-imya-na-kioske-vyklyuchennogo-net](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/03-7-90-imya-na-kioske-vyklyuchennogo-net.jpg) |  |
| 4 | Киоск АКНЦ: список волонтёров | ✅ прошёл | 0.0 с | [04-kiosk-aknc-spisok-volonterov](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/04-kiosk-aknc-spisok-volonterov.jpg) [04-kiosk-aknc-spisok-volonterov-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/04-kiosk-aknc-spisok-volonterov-ves.jpg) | есть имя: false; после выключения имя на киоске: false |
| 5 | 10-65 Карточка АКНЦ в админке | ✅ прошёл | 0.1 с | [05-10-65-kartochka-aknc-v-adminke](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/05-10-65-kartochka-aknc-v-adminke.jpg) [05-10-65-kartochka-aknc-v-adminke-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/05-10-65-kartochka-aknc-v-adminke-ves.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА АКНЦ ← Пульт Центры Заявки Счета Печать Обращения Работает Книг 0 Передано семьям 0 Баланс Без баланса Руководителей 0 Сотрудников 0 Планшетов 0 Кабинет центра Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале. Зачем Номер обращения, если есть Открыть кабинет центра Руководителя ещё нет. Первого приглашает суперадмин со свежим кодом: в кабинете «Настройки» → «Сотрудники». Баланс Сейчас книги для АКНЦ бесплатны. Перевести на баланс может суперадмин со свежим кодом, один раз. Перевести АКНЦ на баланс Общий PIN Прежний вход АКНЦ по общему коду — в кабинет и на планшет. Ссылки, QR и книги от него не зависят. Сейчас включён. Выключить можно, когда есть чем войти: хотя бы один руководитель с почтой и один подключённый планшет. Закрытие центра Книги семей не пропадут: сначала их передают семьям. Последствия — на следую |
| 6 | 10-66 Без руководителя и планшета общий PIN не выключить | ✅ прошёл | 0.0 с | [06-10-66-bez-rukovoditelya-i-plansheta-obsc](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/06-10-66-bez-rukovoditelya-i-plansheta-obsc.jpg) [06-10-66-bez-rukovoditelya-i-plansheta-obsc-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/06-10-66-bez-rukovoditelya-i-plansheta-obsc-ves.jpg) | кнопка есть: 0; КНИГА СЕМЬИ · СУПЕРАДМИНКА АКНЦ ← Пульт Центры Заявки Счета Печать Обращения Работает Книг 0 Передано семьям 0 Баланс Без баланса Руководителей 0 Сотрудников 0 Планшетов 0 Кабинет центра Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале. Зачем Номер  |
| 7 | 10-66 С руководителем и планшетом: выключить | ✅ прошёл | 3.2 с | [07-10-66-s-rukovoditelem-i-planshetom-vykly](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/07-10-66-s-rukovoditelem-i-planshetom-vykly.jpg) [07-10-66-s-rukovoditelem-i-planshetom-vykly-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/07-10-66-s-rukovoditelem-i-planshetom-vykly-ves.jpg) | ответ: ?ok=Общий+PIN+выключен.+Вход+—+почтой+и+подключённым+планшетом.; pin_login=false |
| 8 | Личный вход руководителя АКНЦ работает | ✅ прошёл | 0.1 с | [08-lichnyy-vhod-rukovoditelya-aknc-rabotaet](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/08-lichnyy-vhod-rukovoditelya-aknc-rabotaet.jpg) [08-lichnyy-vhod-rukovoditelya-aknc-rabotaet-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/08-lichnyy-vhod-rukovoditelya-aknc-rabotaet-ves.jpg) | Центр: АКНЦ · Руководитель O Разделы: Сводка ▾ Сводка Записать новую книгу Запись идёт на планшете. Платить не нужно. Книги центра Записано 1 Готово 1 Передано 0 На балансе Без баланса Что ждёт вас Се |
| 9 | 7-15 Общий код отключён: адрес АКНЦ | ✅ прошёл | 2.9 с | [09-7-15-obschiy-kod-otklyuchen-adres-aknc](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/09-7-15-obschiy-kod-otklyuchen-adres-aknc.jpg) [09-7-15-obschiy-kod-otklyuchen-adres-aknc-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/09-7-15-obschiy-kod-otklyuchen-adres-aknc-ves.jpg) | адрес /center; форма PIN: 0 |
| 10 | Адрес АКНЦ без общего кода | ✅ прошёл | 0.0 с | [10-adres-aknc-bez-obschego-koda](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/10-adres-aknc-bez-obschego-koda.jpg) |  |
| 11 | Старая вкладка по PIN после отключения | ✅ прошёл | 0.0 с | [11-staraya-vkladka-po-pin-posle-otklyucheni](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/11-staraya-vkladka-po-pin-posle-otklyucheni.jpg) | /center: Кабинет центра Войдите по почте, на которую пришло приглашение центра. Ваша почта Получить код; киоск: поле PIN волонтёра 0 |
| 12 | Киоск без общего кода | ✅ прошёл | 0.0 с | [12-kiosk-bez-obschego-koda](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/12-kiosk-bez-obschego-koda.jpg) |  |
| 13 | 10-66 «Включить общий PIN» | ✅ прошёл | 1.6 с | [13-10-66-vklyuchit-obschiy-pin](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/13-10-66-vklyuchit-obschiy-pin.jpg) [13-10-66-vklyuchit-obschiy-pin-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/13-10-66-vklyuchit-obschiy-pin-ves.jpg) |  |
| 14 | 10-64 «Перевести АКНЦ на баланс» | ✅ прошёл | 3.9 с | [14-10-64-perevesti-aknc-na-balans](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/14-10-64-perevesti-aknc-na-balans.jpg) [14-10-64-perevesti-aknc-na-balans-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/14-10-64-perevesti-aknc-na-balans-ves.jpg) |  |
| 15 | Вопрос «Да, перевести и добавить 10 книг» | ✅ прошёл | 0.0 с | [15-vopros-da-perevesti-i-dobavit-10-knig](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/15-vopros-da-perevesti-i-dobavit-10-knig.jpg) [15-vopros-da-perevesti-i-dobavit-10-knig-ves](iphone/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/15-vopros-da-perevesti-i-dobavit-10-knig-ves.jpg) | баланс: 0/0, billing=balance; повтор со старой вкладки: 10/0;  |

### ⏱ 7-91, 7-92, 7-93, 7-94, 7-33 Статистика, пример, архив, журнал — Компьютер

Роль: руководитель, сотрудник · папка `desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-91 Статистика | ✅ прошёл | 0.1 с | [01-7-91-statistika](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/01-7-91-statistika.jpg) [01-7-91-statistika-ves](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/01-7-91-statistika-ves.jpg) | recorded=3, ready=3, handed=1, gifts=0 |
| 2 | 7-91 Другой год | ✅ прошёл | 0.0 с | [02-7-91-drugoy-god](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/02-7-91-drugoy-god.jpg) [02-7-91-drugoy-god-ves](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/02-7-91-drugoy-god-ves.jpg) | годы: 2026 год, 2025 год; Весь 2026 год Записано 2 Готово 3 Передано 1 Подарки 0 Декабрь Записано 2 Готово 3 Передано 1 Подарки 0 Ноябрь В этом месяце ничего не было Октябрь В этом месяце ничего не было Сентябрь В этом месяце ничего не было Август В этом месяце ничего не было Июль В этом месяце ничего не было Июнь В этом месяце ничего не было Май В этом месяце ничего не был |
| 3 | 7-91 «Скачать таблицу»: без имён, кириллица | ✅ прошёл | 0.0 с |  | тип text/csv; charset=utf-8, первые байты efbbbf, начало:  Месяц;Записано;Готово;Передано;Подарки;Начато по подаркам январь 2025 г.;0;0;0;0;0 февраль 2025 г.;0;0;0;0;0 март 2025 г.;0;0;0;0;0 апрель 2025 г.;0;0;0;0;0 май 2025 г.;0;0;0;0;0 июнь 2025 г.;0 |
| 4 | 7-92 Пример после подтверждения | ✅ прошёл | 0.1 с | [04-7-92-primer-posle-podtverzhdeniya](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/04-7-92-primer-posle-podtverzhdeniya.jpg) [04-7-92-primer-posle-podtverzhdeniya-ves](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/04-7-92-primer-posle-podtverzhdeniya-ves.jpg) |  |
| 5 | 7-93 Архив руководителя | ✅ прошёл | 0.4 с | [05-7-93-arhiv-rukovoditelya](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/05-7-93-arhiv-rukovoditelya.jpg) [05-7-93-arhiv-rukovoditelya-ves](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/05-7-93-arhiv-rukovoditelya-ves.jpg) | Архив центра «Б3-3 Числа desktop 51628573778» Книги и главы рассказчиков, записанных в центре, которые дали согласие на хранение в архиве: текст RU · KR и живой голос. АРХИВ ЦЕНТРА «Б3-3 ЧИСЛА DESKTOP 51628573778» · 기록 보관소 Пример Архивный Книга семьи · Пример Архивный Открыть книгу книга ещё не собрана · книга 2.0: 8 рассказами ГЛАВА 1. КОРНИ · 뿌리 рассказами ГЛАВА 2. ДЕТСТВО · 어린 시절 рассказами ГЛАВА 3. ЮНОСТЬ И УЧЁБА · 청춘과 배움 рассказами ГЛАВА 4. РАБОТА И ДЕЛО · 일과 보람 рассказами ГЛАВА 5. ЛЮБОВЬ И |
| 6 | 7-94 «Семьи» по старому адресу: руководитель | ✅ прошёл | 0.1 с |  | 200 → /center/books |
| 7 | 7-94 «Семьи» по старому адресу: сотрудник | ✅ прошёл | 0.1 с |  | 200 → /center/books |
| 8 | 7-33 Журнал: 50 записей и «Показать раньше» | ❌ упал | 0.0 с | [08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-upal](desktop/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-upal.jpg) |  |
| 9 | 7-33 «Показать раньше» | ⏱ не закончен | 0.0 с |  |  |

### ⏱ 7-91, 7-92, 7-93, 7-94, 7-33 Статистика, пример, архив, журнал — iPhone, вертикально

Роль: руководитель, сотрудник · папка `iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-91 Статистика | ✅ прошёл | 0.1 с | [01-7-91-statistika](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/01-7-91-statistika.jpg) [01-7-91-statistika-ves](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/01-7-91-statistika-ves.jpg) | recorded=3, ready=3, handed=1, gifts=0 |
| 2 | 7-91 Другой год | ✅ прошёл | 0.0 с | [02-7-91-drugoy-god](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/02-7-91-drugoy-god.jpg) [02-7-91-drugoy-god-ves](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/02-7-91-drugoy-god-ves.jpg) | годы: 2026 год, 2025 год; Весь 2026 год Записано 2 Готово 3 Передано 1 Подарки 0 Декабрь Записано 2 Готово 3 Передано 1 Подарки 0 Ноябрь В этом месяце ничего не было Октябрь В этом месяце ничего не было Сентябрь В этом месяце ничего не было Август В этом месяце ничего не было Июль В этом месяце ничего не было Июнь В этом месяце ничего не было Май В этом месяце ничего не был |
| 3 | 7-91 «Скачать таблицу»: без имён, кириллица | ✅ прошёл | 0.0 с |  | тип text/csv; charset=utf-8, первые байты efbbbf, начало:  Месяц;Записано;Готово;Передано;Подарки;Начато по подаркам январь 2025 г.;0;0;0;0;0 февраль 2025 г.;0;0;0;0;0 март 2025 г.;0;0;0;0;0 апрель 2025 г.;0;0;0;0;0 май 2025 г.;0;0;0;0;0 июнь 2025 г.;0 |
| 4 | 7-92 Пример после подтверждения | ✅ прошёл | 0.1 с | [04-7-92-primer-posle-podtverzhdeniya](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/04-7-92-primer-posle-podtverzhdeniya.jpg) [04-7-92-primer-posle-podtverzhdeniya-ves](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/04-7-92-primer-posle-podtverzhdeniya-ves.jpg) |  |
| 5 | 7-93 Архив руководителя | ✅ прошёл | 0.4 с | [05-7-93-arhiv-rukovoditelya](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/05-7-93-arhiv-rukovoditelya.jpg) [05-7-93-arhiv-rukovoditelya-ves](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/05-7-93-arhiv-rukovoditelya-ves.jpg) | Архив центра «Б3-3 Числа iphone 51628573778» Книги и главы рассказчиков, записанных в центре, которые дали согласие на хранение в архиве: текст RU · KR и живой голос. АРХИВ ЦЕНТРА «Б3-3 ЧИСЛА IPHONE 51628573778» · 기록 보관소 Пример Архивный Книга семьи · Пример Архивный Открыть книгу книга ещё не собрана · книга 2.0: 8 рассказами ГЛАВА 1. КОРНИ · 뿌리 рассказами ГЛАВА 2. ДЕТСТВО · 어린 시절 рассказами ГЛАВА 3. ЮНОСТЬ И УЧЁБА · 청춘과 배움 рассказами ГЛАВА 4. РАБОТА И ДЕЛО · 일과 보람 рассказами ГЛАВА 5. ЛЮБОВЬ И С |
| 6 | 7-94 «Семьи» по старому адресу: руководитель | ✅ прошёл | 0.1 с |  | 200 → /center/books |
| 7 | 7-94 «Семьи» по старому адресу: сотрудник | ✅ прошёл | 0.1 с |  | 200 → /center/books |
| 8 | 7-33 Журнал: 50 записей и «Показать раньше» | ❌ упал | 0.0 с | [08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-upal](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-upal.jpg) [08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-upal-ves](iphone/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-upal-ves.jpg) |  |
| 9 | 7-33 «Показать раньше» | ⏱ не закончен | 0.0 с |  |  |
