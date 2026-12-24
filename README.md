# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51641948084
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 9, прошло 3, не прошло 6

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | android | 1. 10-61 Контакт скрыт, «Показать имя и телефон» | expect(locator).not.toContainText(expected) failed Locator: locator('[data-org="ce9b7aeede7cedb256a56"]') Expected substring: not "Контактов" Timeout: 20000ms Error: element(s) not found Call log: | android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal.jpg |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | android | 2. 7-08 Отклонить с причиной | locator.click: Test ended. Call log: - waiting for locator('[data-org="ce9b7aeede7cedb256a56"]').locator('details').filter({ hasText: 'Отклонить' }).last().locator('summary')  | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | android | 3. 7-08 Кабинет: причина, «Написать нам», подать снова | page.goto: Target page, context or browser has been closed | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | android | 4. 7-08 Новая заявка после отказа | page.goto: Target page, context or browser has been closed | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | desktop | 1. 10-61 Контакт скрыт, «Показать имя и телефон» | expect(locator).not.toContainText(expected) failed Locator: locator('[data-org="c6b0da10044329c1089d5"]') Expected substring: not "Контактов" Timeout: 20000ms Error: element(s) not found Call log: | desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal.jpg |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | desktop | 2. 7-08 Отклонить с причиной | locator.click: Test ended. Call log: - waiting for locator('[data-org="c6b0da10044329c1089d5"]').locator('details').filter({ hasText: 'Отклонить' }).last().locator('summary')  | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | desktop | 3. 7-08 Кабинет: причина, «Написать нам», подать снова | page.goto: Target page, context or browser has been closed | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | desktop | 4. 7-08 Новая заявка после отказа | page.goto: Target page, context or browser has been closed | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | iphone | 1. 10-61 Контакт скрыт, «Показать имя и телефон» | expect(locator).not.toContainText(expected) failed Locator: locator('[data-org="c16a80e374deb57b19a98"]') Expected substring: not "Контактов" Timeout: 20000ms Error: element(s) not found Call log: | iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal.jpg |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | iphone | 2. 7-08 Отклонить с причиной | locator.click: Test ended. Call log: - waiting for locator('[data-org="c16a80e374deb57b19a98"]').locator('details').filter({ hasText: 'Отклонить' }).last().locator('summary')  | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | iphone | 3. 7-08 Кабинет: причина, «Написать нам», подать снова | page.goto: Target page, context or browser has been closed | нет |
| 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов | iphone | 4. 7-08 Новая заявка после отказа | page.goto: Target page, context or browser has been closed | нет |
| 7-12 Куда ведёт вход | android | 3. Центр и свои книги | не закончен | нет |
| 7-12 Куда ведёт вход | desktop | 3. Центр и свои книги | не закончен | нет |
| 7-12 Куда ведёт вход | iphone | 3. Центр и свои книги | browserContext.clearCookies: Test ended. Browser logs: <launching> /ms-playwright/webkit-2388/pw_run.sh --inspector-pipe --headless --no-startup-window <launched> pid=1393 [pid=1393][err] [pid=1393][err] ** (MiniBrowser:1399): CRITICAL **: 18:51:24.113: WebKitWebView is-controlled-by-automation set  | нет |

## Все шаги

### ✅ 7-05…7-07 Заявка: страна, ошибки, вторая заявка — Телефон Android, вертикально

Роль: гость, руководитель · папка `android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход перед заявкой | ✅ прошёл | 0.7 с | [01-vhod-pered-zayavkoy](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/01-vhod-pered-zayavkoy.jpg) |  |
| 2 | 7-05 Выбор страны | ✅ прошёл | 0.1 с | [02-7-05-vybor-strany](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/02-7-05-vybor-strany.jpg) |  |
| 3 | 7-05 «Россия»: закрыто с объяснением | ✅ прошёл | 0.2 с | [03-7-05-rossiya-zakryto-s-ob-yasneniem](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/03-7-05-rossiya-zakryto-s-ob-yasneniem.jpg) | Пока не можем подключить центры в России: сначала разместим данные в стране. Центр не создан, никакие данные о нём не сохранены. Выбрать другую страну На главную |
| 4 | 7-05 Страна не та, откуда зашёл: переспрос | ✅ прошёл | 0.4 с | [04-7-05-strana-ne-ta-otkuda-zashel-perespro](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/04-7-05-strana-ne-ta-otkuda-zashel-perespro.jpg) [04-7-05-strana-ne-ta-otkuda-zashel-perespro-ves](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/04-7-05-strana-ne-ta-otkuda-zashel-perespro-ves.jpg) | переспросили: false; Страна: Казахстан Изменить Название центра Его увидят семьи и сотрудники. Потом можно изменить. Что это за центр Культурный центр Община Музей Другое Город Контактное лицо: имя и фамилия Телефон Позвоним, только если останутся вопросы. Имя и телефон видит только наша команда. Отправить на проверку Ответим на почту. Пока можно настроить оформление и |
| 5 | 7-06 Пустые поля: отправка | ✅ прошёл | 0.1 с | [05-7-06-pustye-polya-otpravka](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/05-7-06-pustye-polya-otpravka.jpg) [05-7-06-pustye-polya-otpravka-ves](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/05-7-06-pustye-polya-otpravka-ves.jpg) | браузер подсветил: name, city, contact, phone |
| 6 | 7-06 Неверный телефон | ✅ прошёл | 0.1 с | [06-7-06-nevernyy-telefon](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/06-7-06-nevernyy-telefon.jpg) [06-7-06-nevernyy-telefon-ves](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/06-7-06-nevernyy-telefon-ves.jpg) | ошибка: «Проверьте телефон: цифры и код страны, например +7 700 000 00 00.»; город в поле: «Алматы», имя: «Пример Контактов» |
| 7 | 7-06 Пустое имя | ✅ прошёл | 0.1 с | [07-7-06-pustoe-imya](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/07-7-06-pustoe-imya.jpg) [07-7-06-pustoe-imya-ves](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/07-7-06-pustoe-imya-ves.jpg) | ошибка: «Напишите, с кем нам связаться.»; город в поле: «Алматы», имя: «» |
| 8 | 7-06 Адрес сайта в названии | ✅ прошёл | 0.1 с | [08-7-06-adres-sayta-v-nazvanii](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/08-7-06-adres-sayta-v-nazvanii.jpg) [08-7-06-adres-sayta-v-nazvanii-ves](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/08-7-06-adres-sayta-v-nazvanii-ves.jpg) | ошибка: «Напишите название центра, до 120 знаков и без ссылок.»; город в поле: «Алматы», имя: «Пример Контактов» |
| 9 | Верная заявка ушла | ✅ прошёл | 0.2 с | [09-vernaya-zayavka-ushla](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/09-vernaya-zayavka-ushla.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 10 | 7-07 Вторая заявка, пока первая на проверке | ✅ прошёл | 0.6 с | [10-7-07-vtoraya-zayavka-poka-pervaya-na-pro](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/10-7-07-vtoraya-zayavka-poka-pervaya-na-pro.jpg) |  |
| 11 | «Заявка уже у нас» | ✅ прошёл | 0.0 с | [11-zayavka-uzhe-u-nas](android/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/11-zayavka-uzhe-u-nas.jpg) |  |

### ✅ 7-05…7-07 Заявка: страна, ошибки, вторая заявка — Компьютер

Роль: гость, руководитель · папка `desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход перед заявкой | ✅ прошёл | 0.4 с | [01-vhod-pered-zayavkoy](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/01-vhod-pered-zayavkoy.jpg) |  |
| 2 | 7-05 Выбор страны | ✅ прошёл | 0.1 с | [02-7-05-vybor-strany](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/02-7-05-vybor-strany.jpg) |  |
| 3 | 7-05 «Россия»: закрыто с объяснением | ✅ прошёл | 0.1 с | [03-7-05-rossiya-zakryto-s-ob-yasneniem](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/03-7-05-rossiya-zakryto-s-ob-yasneniem.jpg) | Пока не можем подключить центры в России: сначала разместим данные в стране. Центр не создан, никакие данные о нём не сохранены. Выбрать другую страну На главную |
| 4 | 7-05 Страна не та, откуда зашёл: переспрос | ✅ прошёл | 0.4 с | [04-7-05-strana-ne-ta-otkuda-zashel-perespro](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/04-7-05-strana-ne-ta-otkuda-zashel-perespro.jpg) [04-7-05-strana-ne-ta-otkuda-zashel-perespro-ves](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/04-7-05-strana-ne-ta-otkuda-zashel-perespro-ves.jpg) | переспросили: false; Страна: Казахстан Изменить Название центра Его увидят семьи и сотрудники. Потом можно изменить. Что это за центр Культурный центр Община Музей Другое Город Контактное лицо: имя и фамилия Телефон Позвоним, только если останутся вопросы. Имя и телефон видит только наша команда. Отправить на проверку Ответим на почту. Пока можно настроить оформление и |
| 5 | 7-06 Пустые поля: отправка | ✅ прошёл | 0.1 с | [05-7-06-pustye-polya-otpravka](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/05-7-06-pustye-polya-otpravka.jpg) [05-7-06-pustye-polya-otpravka-ves](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/05-7-06-pustye-polya-otpravka-ves.jpg) | браузер подсветил: name, city, contact, phone |
| 6 | 7-06 Неверный телефон | ✅ прошёл | 0.1 с | [06-7-06-nevernyy-telefon](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/06-7-06-nevernyy-telefon.jpg) [06-7-06-nevernyy-telefon-ves](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/06-7-06-nevernyy-telefon-ves.jpg) | ошибка: «Проверьте телефон: цифры и код страны, например +7 700 000 00 00.»; город в поле: «Алматы», имя: «Пример Контактов» |
| 7 | 7-06 Пустое имя | ✅ прошёл | 0.1 с | [07-7-06-pustoe-imya](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/07-7-06-pustoe-imya.jpg) [07-7-06-pustoe-imya-ves](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/07-7-06-pustoe-imya-ves.jpg) | ошибка: «Напишите, с кем нам связаться.»; город в поле: «Алматы», имя: «» |
| 8 | 7-06 Адрес сайта в названии | ✅ прошёл | 0.1 с | [08-7-06-adres-sayta-v-nazvanii](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/08-7-06-adres-sayta-v-nazvanii.jpg) [08-7-06-adres-sayta-v-nazvanii-ves](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/08-7-06-adres-sayta-v-nazvanii-ves.jpg) | ошибка: «Напишите название центра, до 120 знаков и без ссылок.»; город в поле: «Алматы», имя: «Пример Контактов» |
| 9 | Верная заявка ушла | ✅ прошёл | 0.1 с | [09-vernaya-zayavka-ushla](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/09-vernaya-zayavka-ushla.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 10 | 7-07 Вторая заявка, пока первая на проверке | ✅ прошёл | 0.5 с | [10-7-07-vtoraya-zayavka-poka-pervaya-na-pro](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/10-7-07-vtoraya-zayavka-poka-pervaya-na-pro.jpg) |  |
| 11 | «Заявка уже у нас» | ✅ прошёл | 0.0 с | [11-zayavka-uzhe-u-nas](desktop/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/11-zayavka-uzhe-u-nas.jpg) |  |

### ✅ 7-05…7-07 Заявка: страна, ошибки, вторая заявка — iPhone, вертикально

Роль: гость, руководитель · папка `iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход перед заявкой | ✅ прошёл | 0.5 с | [01-vhod-pered-zayavkoy](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/01-vhod-pered-zayavkoy.jpg) |  |
| 2 | 7-05 Выбор страны | ✅ прошёл | 0.1 с | [02-7-05-vybor-strany](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/02-7-05-vybor-strany.jpg) |  |
| 3 | 7-05 «Россия»: закрыто с объяснением | ✅ прошёл | 0.3 с | [03-7-05-rossiya-zakryto-s-ob-yasneniem](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/03-7-05-rossiya-zakryto-s-ob-yasneniem.jpg) | Пока не можем подключить центры в России: сначала разместим данные в стране. Центр не создан, никакие данные о нём не сохранены. Выбрать другую страну На главную |
| 4 | 7-05 Страна не та, откуда зашёл: переспрос | ✅ прошёл | 0.6 с | [04-7-05-strana-ne-ta-otkuda-zashel-perespro](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/04-7-05-strana-ne-ta-otkuda-zashel-perespro.jpg) [04-7-05-strana-ne-ta-otkuda-zashel-perespro-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/04-7-05-strana-ne-ta-otkuda-zashel-perespro-ves.jpg) | переспросили: false; Страна: Казахстан Изменить Название центра Его увидят семьи и сотрудники. Потом можно изменить. Что это за центр Город Контактное лицо: имя и фамилия Телефон Позвоним, только если останутся вопросы. Имя и телефон видит только наша команда. Отправить на проверку Ответим на почту. Пока можно настроить оформление и посмотреть пример. Платить не нужно. |
| 5 | 7-06 Пустые поля: отправка | ✅ прошёл | 0.1 с | [05-7-06-pustye-polya-otpravka](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/05-7-06-pustye-polya-otpravka.jpg) [05-7-06-pustye-polya-otpravka-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/05-7-06-pustye-polya-otpravka-ves.jpg) | браузер подсветил: name, city, contact, phone |
| 6 | 7-06 Неверный телефон | ✅ прошёл | 1.0 с | [06-7-06-nevernyy-telefon](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/06-7-06-nevernyy-telefon.jpg) [06-7-06-nevernyy-telefon-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/06-7-06-nevernyy-telefon-ves.jpg) | ошибка: «Проверьте телефон: цифры и код страны, например +7 700 000 00 00.»; город в поле: «Алматы», имя: «Пример Контактов» |
| 7 | 7-06 Пустое имя | ✅ прошёл | 0.1 с | [07-7-06-pustoe-imya](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/07-7-06-pustoe-imya.jpg) [07-7-06-pustoe-imya-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/07-7-06-pustoe-imya-ves.jpg) | ошибка: «Напишите, с кем нам связаться.»; город в поле: «Алматы», имя: «» |
| 8 | 7-06 Адрес сайта в названии | ✅ прошёл | 0.1 с | [08-7-06-adres-sayta-v-nazvanii](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/08-7-06-adres-sayta-v-nazvanii.jpg) [08-7-06-adres-sayta-v-nazvanii-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/08-7-06-adres-sayta-v-nazvanii-ves.jpg) | ошибка: «Напишите название центра, до 120 знаков и без ссылок.»; город в поле: «Алматы», имя: «Пример Контактов» |
| 9 | Верная заявка ушла | ✅ прошёл | 0.2 с | [09-vernaya-zayavka-ushla](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/09-vernaya-zayavka-ushla.jpg) [09-vernaya-zayavka-ushla-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/09-vernaya-zayavka-ushla-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 10 | 7-07 Вторая заявка, пока первая на проверке | ✅ прошёл | 0.5 с | [10-7-07-vtoraya-zayavka-poka-pervaya-na-pro](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/10-7-07-vtoraya-zayavka-poka-pervaya-na-pro.jpg) [10-7-07-vtoraya-zayavka-poka-pervaya-na-pro-ves](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/10-7-07-vtoraya-zayavka-poka-pervaya-na-pro-ves.jpg) |  |
| 11 | «Заявка уже у нас» | ✅ прошёл | 0.0 с | [11-zayavka-uzhe-u-nas](iphone/b33-c-zayavka-7-05-7-07-zayavka-strana-oshib/11-zayavka-uzhe-u-nas.jpg) |  |

### ❌ 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов — Телефон Android, вертикально

Роль: руководитель, оператор · папка `android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-61 Контакт скрыт, «Показать имя и телефон» | ✅ прошёл | 2.3 с | [01-10-61-kontakt-skryt-pokazat-imya-i-telef](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/01-10-61-kontakt-skryt-pokazat-imya-i-telef.jpg) |  |
| 2 | Заявка до показа контакта | ✅ прошёл | 0.0 с | [02-zayavka-do-pokaza-kontakta](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/02-zayavka-do-pokaza-kontakta.jpg) | записей в журнале центра: 1 |
| 3 | 7-08 Отклонить с причиной | ✅ прошёл | 2.4 с | [03-7-08-otklonit-s-prichinoy](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/03-7-08-otklonit-s-prichinoy.jpg) [03-7-08-otklonit-s-prichinoy-ves](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/03-7-08-otklonit-s-prichinoy-ves.jpg) |  |
| 4 | 7-08 Кабинет: причина, «Написать нам», подать снова | ✅ прошёл | 0.1 с | [04-7-08-kabinet-prichina-napisat-nam-podat](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/04-7-08-kabinet-prichina-napisat-nam-podat.jpg) | Сводка Не подтверждён Мы не подтвердили центр Причина: Проверка: не нашли адрес центра Написать нам Книги центра Записано 0 Готово 0 Передано 0 На балансе 0; письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail; «Написать нам»: /center/help |
| 5 | 7-08 Новая заявка после отказа | ✅ прошёл | 0.7 с | [05-7-08-novaya-zayavka-posle-otkaza](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/05-7-08-novaya-zayavka-posle-otkaza.jpg) |  |
| 6 | 7-09 Разделы до подтверждения | ✅ прошёл | 1.7 с | [06-7-09-razdely-do-podtverzhdeniya](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/06-7-09-razdely-do-podtverzhdeniya.jpg) | /center/tablets: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/settings/people: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/books: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/links: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/balance: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/print: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/elders: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/volunteers: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/help: 200, форм 1, «Откроется после подтверждения»: false; /center/settings/brand: 200, форм 2, «Откроется после подтверждения»: false; /center/example: 200, форм 0, «Откроется после подтверждения»: false; /center/stats: 200 → /center, форм 0, «Откроется после подтверждения»: true |
| 7 | 10-61 «Подтвердить»: письмо и кабинет | ✅ прошёл | 2.1 с | [07-10-61-podtverdit-pis-mo-i-kabinet](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/07-10-61-podtverdit-pis-mo-i-kabinet.jpg) [07-10-61-podtverdit-pis-mo-i-kabinet-ves](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/07-10-61-podtverdit-pis-mo-i-kabinet-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 8 | 7-30 Пять первых шагов | ✅ прошёл | 0.2 с | [08-7-30-pyat-pervyh-shagov](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/08-7-30-pyat-pervyh-shagov.jpg) [08-7-30-pyat-pervyh-shagov-ves](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/08-7-30-pyat-pervyh-shagov-ves.jpg) | Первые шаги Пять коротких шагов до первой книги. Прерваться можно на любом: готовое сохранится. Готово 0 из 5 1 Название и логотип Ещё не сделано Проверьте название и загрузите логотип. Нет логотипа — шаг можно пропустить. Начать шаг Пропустить Это бесплатно. Вернуться к шагу можно в любой день. 2 Языки Ещё не сделано На каких языках планшет встретит гостей. Там же — приветствие и цвет. 3 Сотрудники Ещё не сделано Пригласите по почте тех, кто будет помогать гостям. Работаете одни — пропустите. 4 Планшет Ещё не сделано Откройте сайт на планшете и введите код из кабинета. Хватит одной минуты. 5 Первая книга Ещё не сделано Книг на балансе нет. Начатые можно дописать, новые пока начать нельзя.; look: todo, пропустить можно: 1; langs: todo, пропустить можно: 0; people: todo, пропустить можно: 0; tablet: todo, пропустить можно: 0; book: todo, пропустить можно: 0 |
| 9 | 7-30 Шаг оформления пройден, сотрудники пропущены | ❌ упал | 20.4 с | [09-7-30-shag-oformleniya-proyden-sotrudniki-upal](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/09-7-30-shag-oformleniya-proyden-sotrudniki-upal.jpg) [09-7-30-shag-oformleniya-proyden-sotrudniki-upal-ves](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/09-7-30-shag-oformleniya-proyden-sotrudniki-upal-ves.jpg) |  |
| 10 | 7-30 «Центр готов к работе» | ❌ упал | 20.3 с | [10-7-30-centr-gotov-k-rabote-upal](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/10-7-30-centr-gotov-k-rabote-upal.jpg) [10-7-30-centr-gotov-k-rabote-upal-ves](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/10-7-30-centr-gotov-k-rabote-upal-ves.jpg) | Первые шаги Пять коротких шагов до первой книги. Прерваться можно на любом: готовое сохранится. Готово 3 из 5 1 Название и логотип Ещё не сделано Проверьте название и загрузите логотип. Нет логотипа — шаг можно пропустить. Начать шаг Пропустить Это бесплатно. Вернуться к шагу можно в любой день. ✓ Языки Готово Изменить 3 Сотрудники Ещё не сделано Пригласите по почте тех, кто будет помогать гостям. Работаете одни — пропустите. ✓ Планшет Готово Изменить ✓ Первая книга Готово Изменить |

### ⏱ 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов — Телефон Android, вертикально, попытка 2

Роль: руководитель, оператор · папка `android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-61 Контакт скрыт, «Показать имя и телефон» | ❌ упал | 20.0 с | [01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal.jpg) [01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal-ves](android/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal-ves.jpg) |  |
| 2 | 7-08 Отклонить с причиной | ❌ упал | 697.8 с |  |  |
| 3 | 7-08 Кабинет: причина, «Написать нам», подать снова | ❌ упал | 0.0 с |  |  |
| 4 | 7-08 Новая заявка после отказа | ❌ упал | 0.0 с |  |  |

### ❌ 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов — Компьютер

Роль: руководитель, оператор · папка `desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-61 Контакт скрыт, «Показать имя и телефон» | ✅ прошёл | 2.2 с | [01-10-61-kontakt-skryt-pokazat-imya-i-telef](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/01-10-61-kontakt-skryt-pokazat-imya-i-telef.jpg) |  |
| 2 | Заявка до показа контакта | ✅ прошёл | 0.0 с | [02-zayavka-do-pokaza-kontakta](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/02-zayavka-do-pokaza-kontakta.jpg) | записей в журнале центра: 1 |
| 3 | 7-08 Отклонить с причиной | ✅ прошёл | 2.2 с | [03-7-08-otklonit-s-prichinoy](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/03-7-08-otklonit-s-prichinoy.jpg) |  |
| 4 | 7-08 Кабинет: причина, «Написать нам», подать снова | ✅ прошёл | 0.1 с | [04-7-08-kabinet-prichina-napisat-nam-podat](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/04-7-08-kabinet-prichina-napisat-nam-podat.jpg) | Сводка Не подтверждён Мы не подтвердили центр Причина: Проверка: не нашли адрес центра Написать нам Книги центра Записано 0 Готово 0 Передано 0 На балансе 0; письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail; «Написать нам»: /center/help |
| 5 | 7-08 Новая заявка после отказа | ✅ прошёл | 0.7 с | [05-7-08-novaya-zayavka-posle-otkaza](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/05-7-08-novaya-zayavka-posle-otkaza.jpg) |  |
| 6 | 7-09 Разделы до подтверждения | ✅ прошёл | 1.3 с | [06-7-09-razdely-do-podtverzhdeniya](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/06-7-09-razdely-do-podtverzhdeniya.jpg) | /center/tablets: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/settings/people: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/books: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/links: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/balance: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/print: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/elders: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/volunteers: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/help: 200, форм 1, «Откроется после подтверждения»: false; /center/settings/brand: 200, форм 2, «Откроется после подтверждения»: false; /center/example: 200, форм 0, «Откроется после подтверждения»: false; /center/stats: 200 → /center, форм 0, «Откроется после подтверждения»: true |
| 7 | 10-61 «Подтвердить»: письмо и кабинет | ✅ прошёл | 2.1 с | [07-10-61-podtverdit-pis-mo-i-kabinet](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/07-10-61-podtverdit-pis-mo-i-kabinet.jpg) | письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 8 | 7-30 Пять первых шагов | ✅ прошёл | 0.1 с | [08-7-30-pyat-pervyh-shagov](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/08-7-30-pyat-pervyh-shagov.jpg) [08-7-30-pyat-pervyh-shagov-ves](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/08-7-30-pyat-pervyh-shagov-ves.jpg) | Первые шаги Пять коротких шагов до первой книги. Прерваться можно на любом: готовое сохранится. Готово 0 из 5 1 Название и логотип Ещё не сделано Проверьте название и загрузите логотип. Нет логотипа — шаг можно пропустить. Начать шаг Пропустить Это бесплатно. Вернуться к шагу можно в любой день. 2 Языки Ещё не сделано На каких языках планшет встретит гостей. Там же — приветствие и цвет. 3 Сотрудники Ещё не сделано Пригласите по почте тех, кто будет помогать гостям. Работаете одни — пропустите. 4 Планшет Ещё не сделано Откройте сайт на планшете и введите код из кабинета. Хватит одной минуты. 5 Первая книга Ещё не сделано Книг на балансе нет. Начатые можно дописать, новые пока начать нельзя.; look: todo, пропустить можно: 1; langs: todo, пропустить можно: 0; people: todo, пропустить можно: 0; tablet: todo, пропустить можно: 0; book: todo, пропустить можно: 0 |
| 9 | 7-30 Шаг оформления пройден, сотрудники пропущены | ❌ упал | 20.3 с | [09-7-30-shag-oformleniya-proyden-sotrudniki-upal](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/09-7-30-shag-oformleniya-proyden-sotrudniki-upal.jpg) [09-7-30-shag-oformleniya-proyden-sotrudniki-upal-ves](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/09-7-30-shag-oformleniya-proyden-sotrudniki-upal-ves.jpg) |  |
| 10 | 7-30 «Центр готов к работе» | ❌ упал | 20.2 с | [10-7-30-centr-gotov-k-rabote-upal](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/10-7-30-centr-gotov-k-rabote-upal.jpg) [10-7-30-centr-gotov-k-rabote-upal-ves](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/10-7-30-centr-gotov-k-rabote-upal-ves.jpg) | Первые шаги Пять коротких шагов до первой книги. Прерваться можно на любом: готовое сохранится. Готово 3 из 5 1 Название и логотип Ещё не сделано Проверьте название и загрузите логотип. Нет логотипа — шаг можно пропустить. Начать шаг Пропустить Это бесплатно. Вернуться к шагу можно в любой день. ✓ Языки Готово Изменить 3 Сотрудники Ещё не сделано Пригласите по почте тех, кто будет помогать гостям. Работаете одни — пропустите. ✓ Планшет Готово Изменить ✓ Первая книга Готово Изменить |

### ⏱ 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов — Компьютер, попытка 2

Роль: руководитель, оператор · папка `desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-61 Контакт скрыт, «Показать имя и телефон» | ❌ упал | 20.0 с | [01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal.jpg) [01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal-ves](desktop/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal-ves.jpg) |  |
| 2 | 7-08 Отклонить с причиной | ❌ упал | 698.1 с |  |  |
| 3 | 7-08 Кабинет: причина, «Написать нам», подать снова | ❌ упал | 0.0 с |  |  |
| 4 | 7-08 Новая заявка после отказа | ❌ упал | 0.0 с |  |  |

### ❌ 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов — iPhone, вертикально

Роль: руководитель, оператор · папка `iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-61 Контакт скрыт, «Показать имя и телефон» | ✅ прошёл | 2.3 с | [01-10-61-kontakt-skryt-pokazat-imya-i-telef](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/01-10-61-kontakt-skryt-pokazat-imya-i-telef.jpg) [01-10-61-kontakt-skryt-pokazat-imya-i-telef-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/01-10-61-kontakt-skryt-pokazat-imya-i-telef-ves.jpg) |  |
| 2 | Заявка до показа контакта | ✅ прошёл | 0.0 с | [02-zayavka-do-pokaza-kontakta](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/02-zayavka-do-pokaza-kontakta.jpg) [02-zayavka-do-pokaza-kontakta-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/02-zayavka-do-pokaza-kontakta-ves.jpg) | записей в журнале центра: 1 |
| 3 | 7-08 Отклонить с причиной | ✅ прошёл | 2.3 с | [03-7-08-otklonit-s-prichinoy](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/03-7-08-otklonit-s-prichinoy.jpg) [03-7-08-otklonit-s-prichinoy-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/03-7-08-otklonit-s-prichinoy-ves.jpg) |  |
| 4 | 7-08 Кабинет: причина, «Написать нам», подать снова | ✅ прошёл | 0.1 с | [04-7-08-kabinet-prichina-napisat-nam-podat](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/04-7-08-kabinet-prichina-napisat-nam-podat.jpg) [04-7-08-kabinet-prichina-napisat-nam-podat-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/04-7-08-kabinet-prichina-napisat-nam-podat-ves.jpg) | Сводка Не подтверждён Мы не подтвердили центр Причина: Проверка: не нашли адрес центра Написать нам Книги центра Записано 0 Готово 0 Передано 0 На балансе 0; письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail; «Написать нам»: /center/help |
| 5 | 7-08 Новая заявка после отказа | ✅ прошёл | 0.8 с | [05-7-08-novaya-zayavka-posle-otkaza](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/05-7-08-novaya-zayavka-posle-otkaza.jpg) [05-7-08-novaya-zayavka-posle-otkaza-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/05-7-08-novaya-zayavka-posle-otkaza-ves.jpg) |  |
| 6 | 7-09 Разделы до подтверждения | ✅ прошёл | 2.4 с | [06-7-09-razdely-do-podtverzhdeniya](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/06-7-09-razdely-do-podtverzhdeniya.jpg) [06-7-09-razdely-do-podtverzhdeniya-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/06-7-09-razdely-do-podtverzhdeniya-ves.jpg) | /center/tablets: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/settings/people: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/books: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/links: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/balance: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/print: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/elders: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/volunteers: 200 → /center, форм 0, «Откроется после подтверждения»: true; /center/help: 200, форм 1, «Откроется после подтверждения»: false; /center/settings/brand: 200, форм 2, «Откроется после подтверждения»: false; /center/example: 200, форм 0, «Откроется после подтверждения»: false; /center/stats: 200 → /center, форм 0, «Откроется после подтверждения»: true |
| 7 | 10-61 «Подтвердить»: письмо и кабинет | ✅ прошёл | 2.1 с | [07-10-61-podtverdit-pis-mo-i-kabinet](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/07-10-61-podtverdit-pis-mo-i-kabinet.jpg) [07-10-61-podtverdit-pis-mo-i-kabinet-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/07-10-61-podtverdit-pis-mo-i-kabinet-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 8 | 7-30 Пять первых шагов | ✅ прошёл | 0.2 с | [08-7-30-pyat-pervyh-shagov](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/08-7-30-pyat-pervyh-shagov.jpg) [08-7-30-pyat-pervyh-shagov-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/08-7-30-pyat-pervyh-shagov-ves.jpg) | Первые шаги Пять коротких шагов до первой книги. Прерваться можно на любом: готовое сохранится. Готово 0 из 5 1 Название и логотип Ещё не сделано Проверьте название и загрузите логотип. Нет логотипа — шаг можно пропустить. Начать шаг Пропустить Это бесплатно. Вернуться к шагу можно в любой день. 2 Языки Ещё не сделано На каких языках планшет встретит гостей. Там же — приветствие и цвет. 3 Сотрудники Ещё не сделано Пригласите по почте тех, кто будет помогать гостям. Работаете одни — пропустите. 4 Планшет Ещё не сделано Откройте сайт на планшете и введите код из кабинета. Хватит одной минуты. 5 Первая книга Ещё не сделано Книг на балансе нет. Начатые можно дописать, новые пока начать нельзя.; look: todo, пропустить можно: 1; langs: todo, пропустить можно: 0; people: todo, пропустить можно: 0; tablet: todo, пропустить можно: 0; book: todo, пропустить можно: 0 |
| 9 | 7-30 Шаг оформления пройден, сотрудники пропущены | ❌ упал | 20.4 с | [09-7-30-shag-oformleniya-proyden-sotrudniki-upal](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/09-7-30-shag-oformleniya-proyden-sotrudniki-upal.jpg) [09-7-30-shag-oformleniya-proyden-sotrudniki-upal-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/09-7-30-shag-oformleniya-proyden-sotrudniki-upal-ves.jpg) |  |
| 10 | 7-30 «Центр готов к работе» | ❌ упал | 20.4 с | [10-7-30-centr-gotov-k-rabote-upal](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/10-7-30-centr-gotov-k-rabote-upal.jpg) [10-7-30-centr-gotov-k-rabote-upal-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili/10-7-30-centr-gotov-k-rabote-upal-ves.jpg) | Первые шаги Пять коротких шагов до первой книги. Прерваться можно на любом: готовое сохранится. Готово 3 из 5 1 Название и логотип Ещё не сделано Проверьте название и загрузите логотип. Нет логотипа — шаг можно пропустить. Начать шаг Пропустить Это бесплатно. Вернуться к шагу можно в любой день. ✓ Языки Готово Изменить 3 Сотрудники Ещё не сделано Пригласите по почте тех, кто будет помогать гостям. Работаете одни — пропустите. ✓ Планшет Готово Изменить ✓ Первая книга Готово Изменить |

### ❌ 7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов — iPhone, вертикально, попытка 2

Роль: руководитель, оператор · папка `iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-61 Контакт скрыт, «Показать имя и телефон» | ❌ упал | 20.0 с | [01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal.jpg) [01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal-ves](iphone/b33-c-zayavka-7-08-7-97-10-61-7-30-otklonili-popytka-2/01-10-61-kontakt-skryt-pokazat-imya-i-telef-upal-ves.jpg) |  |
| 2 | 7-08 Отклонить с причиной | ❌ упал | 697.6 с |  |  |
| 3 | 7-08 Кабинет: причина, «Написать нам», подать снова | ❌ упал | 0.0 с |  |  |
| 4 | 7-08 Новая заявка после отказа | ❌ упал | 0.0 с |  |  |

### ⏱ 7-12 Куда ведёт вход — Телефон Android, вертикально

Роль: владелец, руководитель · папка `android/b33-c-zayavka-7-12-kuda-vedet-vhod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без центра | ✅ прошёл | 2.3 с | [01-bez-centra](android/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra.jpg) [01-bez-centra-ves](android/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra-ves.jpg) | после входа: /account |
| 2 | Один центр, своих книг нет | ✅ прошёл | 2.5 с | [02-odin-centr-svoih-knig-net](android/b33-c-zayavka-7-12-kuda-vedet-vhod/02-odin-centr-svoih-knig-net.jpg) | /account: /account; после входа: /center |
| 3 | Центр и свои книги | ⏱ не закончен | 0.0 с |  |  |

### ⏱ 7-12 Куда ведёт вход — Телефон Android, вертикально, попытка 2

Роль: владелец, руководитель · папка `android/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без центра | ✅ прошёл | 2.3 с | [01-bez-centra](android/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/01-bez-centra.jpg) [01-bez-centra-ves](android/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/01-bez-centra-ves.jpg) | после входа: /account |
| 2 | Один центр, своих книг нет | ✅ прошёл | 2.4 с | [02-odin-centr-svoih-knig-net](android/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/02-odin-centr-svoih-knig-net.jpg) | /account: /account; после входа: /center |
| 3 | Центр и свои книги | ⏱ не закончен | 0.0 с |  |  |

### ⏱ 7-12 Куда ведёт вход — Компьютер

Роль: владелец, руководитель · папка `desktop/b33-c-zayavka-7-12-kuda-vedet-vhod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без центра | ✅ прошёл | 2.1 с | [01-bez-centra](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra.jpg) [01-bez-centra-ves](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra-ves.jpg) | после входа: /account |
| 2 | Один центр, своих книг нет | ✅ прошёл | 2.4 с | [02-odin-centr-svoih-knig-net](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod/02-odin-centr-svoih-knig-net.jpg) | /account: /account; после входа: /center |
| 3 | Центр и свои книги | ⏱ не закончен | 0.0 с |  |  |

### ⏱ 7-12 Куда ведёт вход — Компьютер, попытка 2

Роль: владелец, руководитель · папка `desktop/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без центра | ✅ прошёл | 2.3 с | [01-bez-centra](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/01-bez-centra.jpg) [01-bez-centra-ves](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/01-bez-centra-ves.jpg) | после входа: /account |
| 2 | Один центр, своих книг нет | ✅ прошёл | 2.3 с | [02-odin-centr-svoih-knig-net](desktop/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/02-odin-centr-svoih-knig-net.jpg) | /account: /account; после входа: /center |
| 3 | Центр и свои книги | ⏱ не закончен | 0.0 с |  |  |

### ❌ 7-12 Куда ведёт вход — iPhone, вертикально

Роль: владелец, руководитель · папка `iphone/b33-c-zayavka-7-12-kuda-vedet-vhod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без центра | ✅ прошёл | 2.2 с | [01-bez-centra](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra.jpg) [01-bez-centra-ves](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod/01-bez-centra-ves.jpg) | после входа: /account |
| 2 | Один центр, своих книг нет | ✅ прошёл | 2.5 с | [02-odin-centr-svoih-knig-net](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod/02-odin-centr-svoih-knig-net.jpg) [02-odin-centr-svoih-knig-net-ves](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod/02-odin-centr-svoih-knig-net-ves.jpg) | /account: /account; после входа: /center |
| 3 | Центр и свои книги | ❌ упал | 473.3 с |  |  |

### ❌ 7-12 Куда ведёт вход — iPhone, вертикально, попытка 2

Роль: владелец, руководитель · папка `iphone/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без центра | ✅ прошёл | 2.3 с | [01-bez-centra](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/01-bez-centra.jpg) [01-bez-centra-ves](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/01-bez-centra-ves.jpg) | после входа: /account |
| 2 | Один центр, своих книг нет | ✅ прошёл | 2.5 с | [02-odin-centr-svoih-knig-net](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/02-odin-centr-svoih-knig-net.jpg) [02-odin-centr-svoih-knig-net-ves](iphone/b33-c-zayavka-7-12-kuda-vedet-vhod-popytka-2/02-odin-centr-svoih-knig-net-ves.jpg) | /account: /account; после входа: /center |
| 3 | Центр и свои книги | ❌ упал | 473.5 с |  |  |
