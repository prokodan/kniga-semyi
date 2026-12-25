# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51798358487
- **Место:** mock
- **Версия продукта:** 4bcd791
- **Сценарии с ветки:** z7/pr1-semya
- **Сценарий × устройство:** 20, прошло 18, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| #593: отклик сразу после ответа; живой синтез готовится 6 с (iPhone 390×844) — фраза-ожидание, затем синтез; браузер молчит | android | 6. Готовый тест упал | Test timeout of 480000ms exceeded. | android/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2/06-gotovyy-test-upal-upal.jpg |
| #593: отклик сразу после ответа; живой синтез готовится 6 с (iPhone 390×844) — фраза-ожидание, затем синтез; браузер молчит | desktop | 6. Готовый тест упал | Test timeout of 480000ms exceeded. | desktop/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2/06-gotovyy-test-upal-upal.jpg |

## Все шаги

### ✅ /admin/voice: без выбора моделей — основная база и диктор аудиокниги; путь синтеза, библиотека, произношение — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-g12-admin-voice-bez-vybora-modeley`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-admin-voice-bez-vybora-modeley/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice](android/b3-1-g12-admin-voice-bez-vybora-modeley/02-ekran-pered-goto-admin-voice.jpg) [02-ekran-pered-goto-admin-voice-ves](android/b3-1-g12-admin-voice-bez-vybora-modeley/02-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](android/b3-1-g12-admin-voice-bez-vybora-modeley/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](android/b3-1-g12-admin-voice-bez-vybora-modeley/03-konec-gotovogo-testa-ves.jpg) | прокрутка вбок на 15 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |

### ✅ /admin/voice: без выбора моделей — основная база и диктор аудиокниги; путь синтеза, библиотека, произношение — Компьютер

Роль: семья · папка `desktop/b3-1-g12-admin-voice-bez-vybora-modeley`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-admin-voice-bez-vybora-modeley/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice](desktop/b3-1-g12-admin-voice-bez-vybora-modeley/02-ekran-pered-goto-admin-voice.jpg) [02-ekran-pered-goto-admin-voice-ves](desktop/b3-1-g12-admin-voice-bez-vybora-modeley/02-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](desktop/b3-1-g12-admin-voice-bez-vybora-modeley/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](desktop/b3-1-g12-admin-voice-bez-vybora-modeley/03-konec-gotovogo-testa-ves.jpg) | прокрутка вбок на 14 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |

### ✅ #1709 книга готова: «Кого запишем следующим?», «Позже»; скидку обещаем только тому, кто её получит — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-g12-1709-kniga-gotova-kogo-zapishe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-f](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/03-ekran-pered-goto-f.jpg) [03-ekran-pered-goto-f-ves](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/03-ekran-pered-goto-f-ves.jpg) |  |
| 4 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/04-ekran-pered-goto-f.jpg) [04-ekran-pered-goto-f-ves](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/04-ekran-pered-goto-f-ves.jpg) |  |
| 5 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/05-ekran-pered-goto-f.jpg) [05-ekran-pered-goto-f-ves](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/05-ekran-pered-goto-f-ves.jpg) |  |
| 6 | Экран перед «goto» /start?country=KZ&from=… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-start-country-kz-from](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/06-ekran-pered-goto-start-country-kz-from.jpg) [06-ekran-pered-goto-start-country-kz-from-ves](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/06-ekran-pered-goto-start-country-kz-from-ves.jpg) |  |
| 7 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-f](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/07-ekran-pered-goto-f.jpg) [07-ekran-pered-goto-f-ves](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/07-ekran-pered-goto-f-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('next-book-later') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-next-book](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/08-ekran-pered-click-getbytestid-next-book.jpg) [08-ekran-pered-click-getbytestid-next-book-ves](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/08-ekran-pered-click-getbytestid-next-book-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](android/b3-1-g12-1709-kniga-gotova-kogo-zapishe/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #1709 книга готова: «Кого запишем следующим?», «Позже»; скидку обещаем только тому, кто её получит — Компьютер

Роль: семья · папка `desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-f](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/03-ekran-pered-goto-f.jpg) [03-ekran-pered-goto-f-ves](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/03-ekran-pered-goto-f-ves.jpg) |  |
| 4 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/04-ekran-pered-goto-f.jpg) [04-ekran-pered-goto-f-ves](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/04-ekran-pered-goto-f-ves.jpg) |  |
| 5 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/05-ekran-pered-goto-f.jpg) [05-ekran-pered-goto-f-ves](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/05-ekran-pered-goto-f-ves.jpg) |  |
| 6 | Экран перед «goto» /start?country=KZ&from=… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-start-country-kz-from](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/06-ekran-pered-goto-start-country-kz-from.jpg) [06-ekran-pered-goto-start-country-kz-from-ves](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/06-ekran-pered-goto-start-country-kz-from-ves.jpg) |  |
| 7 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-f](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/07-ekran-pered-goto-f.jpg) [07-ekran-pered-goto-f-ves](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/07-ekran-pered-goto-f-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('next-book-later') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-next-book](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/08-ekran-pered-click-getbytestid-next-book.jpg) [08-ekran-pered-click-getbytestid-next-book-ves](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/08-ekran-pered-click-getbytestid-next-book-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](desktop/b3-1-g12-1709-kniga-gotova-kogo-zapishe/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #556: «Продолжить запись» после оплаты — нажатие разблокирует звук, первый вопрос звучит сам, без «▶» — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-g12-556-prodolzhit-zapis-posle-opl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «goto» /checkout/…?from=record | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-checkout-from-record](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/05-ekran-pered-goto-checkout-from-record.jpg) [05-ekran-pered-goto-checkout-from-record-ves](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/05-ekran-pered-goto-checkout-from-record-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('link', { name: 'Продолжить запись' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-link-name-pr](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/07-ekran-pered-click-getbyrole-link-name-pr.jpg) |  |
| 8 | Экран перед «goto» /checkout/…?from=record | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-checkout-from-record](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/08-ekran-pered-goto-checkout-from-record.jpg) [08-ekran-pered-goto-checkout-from-record-ves](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/08-ekran-pered-goto-checkout-from-record-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('link', { name: 'Продолжить запись' }).first() | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-link-name-pr](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/09-ekran-pered-click-getbyrole-link-name-pr.jpg) [09-ekran-pered-click-getbyrole-link-name-pr-ves](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/09-ekran-pered-click-getbyrole-link-name-pr-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/10-konec-gotovogo-testa.jpg) [10-konec-gotovogo-testa-ves](android/b3-1-g12-556-prodolzhit-zapis-posle-opl/10-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #556: «Продолжить запись» после оплаты — нажатие разблокирует звук, первый вопрос звучит сам, без «▶» — Компьютер

Роль: семья · папка `desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «goto» /checkout/…?from=record | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-checkout-from-record](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/05-ekran-pered-goto-checkout-from-record.jpg) [05-ekran-pered-goto-checkout-from-record-ves](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/05-ekran-pered-goto-checkout-from-record-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('link', { name: 'Продолжить запись' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-link-name-pr](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/07-ekran-pered-click-getbyrole-link-name-pr.jpg) |  |
| 8 | Экран перед «goto» /checkout/…?from=record | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-checkout-from-record](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/08-ekran-pered-goto-checkout-from-record.jpg) [08-ekran-pered-goto-checkout-from-record-ves](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/08-ekran-pered-goto-checkout-from-record-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('link', { name: 'Продолжить запись' }).first() | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-link-name-pr](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/09-ekran-pered-click-getbyrole-link-name-pr.jpg) [09-ekran-pered-click-getbyrole-link-name-pr-ves](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/09-ekran-pered-click-getbyrole-link-name-pr-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/10-konec-gotovogo-testa.jpg) [10-konec-gotovogo-testa-ves](desktop/b3-1-g12-556-prodolzhit-zapis-posle-opl/10-konec-gotovogo-testa-ves.jpg) |  |

### ❌ #593: отклик сразу после ответа; живой синтез готовится 6 с (iPhone 390×844) — фраза-ожидание, затем синтез; браузер молчит — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-g12-593-otklik-srazu-posle-otveta`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-593-otklik-srazu-posle-otveta/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice](android/b3-1-g12-593-otklik-srazu-posle-otveta/02-ekran-pered-goto-admin-voice.jpg) [02-ekran-pered-goto-admin-voice-ves](android/b3-1-g12-593-otklik-srazu-posle-otveta/02-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 3 | Экран перед «click» getByText('Запасной способ: генерировать из этой вкладки') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytext-zapasnoy-spo](android/b3-1-g12-593-otklik-srazu-posle-otveta/03-ekran-pered-click-getbytext-zapasnoy-spo.jpg) [03-ekran-pered-click-getbytext-zapasnoy-spo-ves](android/b3-1-g12-593-otklik-srazu-posle-otveta/03-ekran-pered-click-getbytext-zapasnoy-spo-ves.jpg) | прокрутка вбок на 15 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 4 | Готовый тест упал | ❌ упал | 0.0 с |  | снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |

### ❌ #593: отклик сразу после ответа; живой синтез готовится 6 с (iPhone 390×844) — фраза-ожидание, затем синтез; браузер молчит — Телефон Android, вертикально, попытка 2

Роль: семья · папка `android/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice](android/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2/02-ekran-pered-goto-admin-voice.jpg) [02-ekran-pered-goto-admin-voice-ves](android/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2/02-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 3 | Экран перед «click» getByText('Запасной способ: генерировать из этой вкладки') | ✅ прошёл | 0.0 с |  | снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 4 | Экран перед «click» getByRole('button', { name: /Озвучить все фразы/ }) | ✅ прошёл | 0.0 с |  | снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 5 | Экран перед «goto» /start?country=KZ&pack=koryo | ✅ прошёл | 0.0 с |  | снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 6 | Готовый тест упал | ❌ упал | 0.0 с | [06-gotovyy-test-upal-upal](android/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2/06-gotovyy-test-upal-upal.jpg) [06-gotovyy-test-upal-upal-ves](android/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2/06-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ #593: отклик сразу после ответа; живой синтез готовится 6 с (iPhone 390×844) — фраза-ожидание, затем синтез; браузер молчит — Компьютер

Роль: семья · папка `desktop/b3-1-g12-593-otklik-srazu-posle-otveta`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-593-otklik-srazu-posle-otveta/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice](desktop/b3-1-g12-593-otklik-srazu-posle-otveta/02-ekran-pered-goto-admin-voice.jpg) [02-ekran-pered-goto-admin-voice-ves](desktop/b3-1-g12-593-otklik-srazu-posle-otveta/02-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 3 | Экран перед «click» getByText('Запасной способ: генерировать из этой вкладки') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytext-zapasnoy-spo](desktop/b3-1-g12-593-otklik-srazu-posle-otveta/03-ekran-pered-click-getbytext-zapasnoy-spo.jpg) [03-ekran-pered-click-getbytext-zapasnoy-spo-ves](desktop/b3-1-g12-593-otklik-srazu-posle-otveta/03-ekran-pered-click-getbytext-zapasnoy-spo-ves.jpg) | прокрутка вбок на 14 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |
| 4 | Готовый тест упал | ❌ упал | 0.0 с |  | снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |

### ❌ #593: отклик сразу после ответа; живой синтез готовится 6 с (iPhone 390×844) — фраза-ожидание, затем синтез; браузер молчит — Компьютер, попытка 2

Роль: семья · папка `desktop/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice](desktop/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2/02-ekran-pered-goto-admin-voice.jpg) [02-ekran-pered-goto-admin-voice-ves](desktop/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2/02-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 3 | Экран перед «click» getByText('Запасной способ: генерировать из этой вкладки') | ✅ прошёл | 0.0 с |  | снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 4 | Экран перед «click» getByRole('button', { name: /Озвучить все фразы/ }) | ✅ прошёл | 0.0 с |  | снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 5 | Экран перед «goto» /start?country=KZ&pack=koryo | ✅ прошёл | 0.0 с |  | снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 6 | Готовый тест упал | ❌ упал | 0.0 с | [06-gotovyy-test-upal-upal](desktop/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2/06-gotovyy-test-upal-upal.jpg) [06-gotovyy-test-upal-upal-ves](desktop/b3-1-g12-593-otklik-srazu-posle-otveta-popytka-2/06-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ #630 (б): расшифровка зависла — первые ≈ 10 с на экране ожидания индикатор, потом «Дальше, не ждать» — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-g12-630-b-rasshifrovka-zavisla-per`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](android/b3-1-g12-630-b-rasshifrovka-zavisla-per/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](android/b3-1-g12-630-b-rasshifrovka-zavisla-per/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](android/b3-1-g12-630-b-rasshifrovka-zavisla-per/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](android/b3-1-g12-630-b-rasshifrovka-zavisla-per/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-630-b-rasshifrovka-zavisla-per/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-g12-630-b-rasshifrovka-zavisla-per/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](android/b3-1-g12-630-b-rasshifrovka-zavisla-per/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](android/b3-1-g12-630-b-rasshifrovka-zavisla-per/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-630-b-rasshifrovka-zavisla-per/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-g12-630-b-rasshifrovka-zavisla-per/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](android/b3-1-g12-630-b-rasshifrovka-zavisla-per/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](android/b3-1-g12-630-b-rasshifrovka-zavisla-per/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #630 (б): расшифровка зависла — первые ≈ 10 с на экране ожидания индикатор, потом «Дальше, не ждать» — Компьютер

Роль: семья · папка `desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](desktop/b3-1-g12-630-b-rasshifrovka-zavisla-per/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ две вкладки с разными книгами пишут одновременно — каждая в свою — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-g12-dve-vkladki-s-raznymi-knigami`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-sta](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/02-ekran-pered-click-getbytestid-record-sta.jpg) [02-ekran-pered-click-getbytestid-record-sta-ves](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/02-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-record-don](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/03-ekran-pered-click-getbytestid-record-don.jpg) [03-ekran-pered-click-getbytestid-record-don-ves](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/03-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-record-don](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/04-ekran-pered-click-getbytestid-record-don.jpg) [04-ekran-pered-click-getbytestid-record-don-ves](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/04-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-record-sen](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/05-ekran-pered-click-getbytestid-record-sen.jpg) [05-ekran-pered-click-getbytestid-record-sen-ves](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/05-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-sen](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/06-ekran-pered-click-getbytestid-record-sen.jpg) [06-ekran-pered-click-getbytestid-record-sen-ves](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/06-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](android/b3-1-g12-dve-vkladki-s-raznymi-knigami/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ две вкладки с разными книгами пишут одновременно — каждая в свою — Компьютер

Роль: семья · папка `desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-sta](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/02-ekran-pered-click-getbytestid-record-sta.jpg) [02-ekran-pered-click-getbytestid-record-sta-ves](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/02-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-record-don](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/03-ekran-pered-click-getbytestid-record-don.jpg) [03-ekran-pered-click-getbytestid-record-don-ves](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/03-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-record-don](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/04-ekran-pered-click-getbytestid-record-don.jpg) [04-ekran-pered-click-getbytestid-record-don-ves](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/04-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-record-sen](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/05-ekran-pered-click-getbytestid-record-sen.jpg) [05-ekran-pered-click-getbytestid-record-sen-ves](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/05-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-sen](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/06-ekran-pered-click-getbytestid-record-sen.jpg) [06-ekran-pered-click-getbytestid-record-sen-ves](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/06-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](desktop/b3-1-g12-dve-vkladki-s-raznymi-knigami/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ две книги: карточки, полоска на каждом экране, переключение; рассказ — в ту книгу, что на экране — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-g12-dve-knigi-kartochki-poloska-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](android/b3-1-g12-dve-knigi-kartochki-poloska-na/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-dve-knigi-kartochki-poloska-na/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account](android/b3-1-g12-dve-knigi-kartochki-poloska-na/03-ekran-pered-goto-account.jpg) [03-ekran-pered-goto-account-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/03-ekran-pered-goto-account-ves.jpg) |  |
| 4 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f](android/b3-1-g12-dve-knigi-kartochki-poloska-na/04-ekran-pered-goto-f.jpg) [04-ekran-pered-goto-f-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/04-ekran-pered-goto-f-ves.jpg) |  |
| 5 | Экран перед «goto» /f/…/tree | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f-tree](android/b3-1-g12-dve-knigi-kartochki-poloska-na/05-ekran-pered-goto-f-tree.jpg) [05-ekran-pered-goto-f-tree-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/05-ekran-pered-goto-f-tree-ves.jpg) |  |
| 6 | Экран перед «goto» /f/…/names | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f-names](android/b3-1-g12-dve-knigi-kartochki-poloska-na/06-ekran-pered-goto-f-names.jpg) [06-ekran-pered-goto-f-names-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/06-ekran-pered-goto-f-names-ves.jpg) |  |
| 7 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-checkout](android/b3-1-g12-dve-knigi-kartochki-poloska-na/07-ekran-pered-goto-checkout.jpg) [07-ekran-pered-goto-checkout-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/07-ekran-pered-goto-checkout-ves.jpg) |  |
| 8 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-checkout-plan](android/b3-1-g12-dve-knigi-kartochki-poloska-na/08-ekran-pered-goto-checkout-plan.jpg) [08-ekran-pered-goto-checkout-plan-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/08-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 9 | Экран перед «goto» /extras/… | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-extras](android/b3-1-g12-dve-knigi-kartochki-poloska-na/09-ekran-pered-goto-extras.jpg) [09-ekran-pered-goto-extras-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/09-ekran-pered-goto-extras-ves.jpg) |  |
| 10 | Экран перед «goto» /book/… | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-book](android/b3-1-g12-dve-knigi-kartochki-poloska-na/10-ekran-pered-goto-book.jpg) |  |
| 11 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-record](android/b3-1-g12-dve-knigi-kartochki-poloska-na/11-ekran-pered-goto-record.jpg) |  |
| 12 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-f](android/b3-1-g12-dve-knigi-kartochki-poloska-na/12-ekran-pered-goto-f.jpg) [12-ekran-pered-goto-f-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/12-ekran-pered-goto-f-ves.jpg) |  |
| 13 | Экран перед «click» getByTestId('book-bar-open') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-book-bar-o](android/b3-1-g12-dve-knigi-kartochki-poloska-na/13-ekran-pered-click-getbytestid-book-bar-o.jpg) [13-ekran-pered-click-getbytestid-book-bar-o-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/13-ekran-pered-click-getbytestid-book-bar-o-ves.jpg) |  |
| 14 | Экран перед «click» getByTestId('book-sheet').getByTestId('book-sheet-go') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-book-sheet](android/b3-1-g12-dve-knigi-kartochki-poloska-na/14-ekran-pered-click-getbytestid-book-sheet.jpg) [14-ekran-pered-click-getbytestid-book-sheet-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/14-ekran-pered-click-getbytestid-book-sheet-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](android/b3-1-g12-dve-knigi-kartochki-poloska-na/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](android/b3-1-g12-dve-knigi-kartochki-poloska-na/15-konec-gotovogo-testa-ves.jpg) |  |

### ✅ две книги: карточки, полоска на каждом экране, переключение; рассказ — в ту книгу, что на экране — Компьютер

Роль: семья · папка `desktop/b3-1-g12-dve-knigi-kartochki-poloska-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/03-ekran-pered-goto-account.jpg) [03-ekran-pered-goto-account-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/03-ekran-pered-goto-account-ves.jpg) |  |
| 4 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/04-ekran-pered-goto-f.jpg) [04-ekran-pered-goto-f-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/04-ekran-pered-goto-f-ves.jpg) |  |
| 5 | Экран перед «goto» /f/…/tree | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f-tree](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/05-ekran-pered-goto-f-tree.jpg) [05-ekran-pered-goto-f-tree-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/05-ekran-pered-goto-f-tree-ves.jpg) |  |
| 6 | Экран перед «goto» /f/…/names | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f-names](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/06-ekran-pered-goto-f-names.jpg) [06-ekran-pered-goto-f-names-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/06-ekran-pered-goto-f-names-ves.jpg) |  |
| 7 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-checkout](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/07-ekran-pered-goto-checkout.jpg) [07-ekran-pered-goto-checkout-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/07-ekran-pered-goto-checkout-ves.jpg) |  |
| 8 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-checkout-plan](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/08-ekran-pered-goto-checkout-plan.jpg) [08-ekran-pered-goto-checkout-plan-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/08-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 9 | Экран перед «goto» /extras/… | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-extras](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/09-ekran-pered-goto-extras.jpg) [09-ekran-pered-goto-extras-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/09-ekran-pered-goto-extras-ves.jpg) |  |
| 10 | Экран перед «goto» /book/… | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-book](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/10-ekran-pered-goto-book.jpg) |  |
| 11 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-record](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/11-ekran-pered-goto-record.jpg) |  |
| 12 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-f](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/12-ekran-pered-goto-f.jpg) [12-ekran-pered-goto-f-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/12-ekran-pered-goto-f-ves.jpg) |  |
| 13 | Экран перед «click» getByTestId('book-bar-open') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-book-bar-o](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/13-ekran-pered-click-getbytestid-book-bar-o.jpg) [13-ekran-pered-click-getbytestid-book-bar-o-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/13-ekran-pered-click-getbytestid-book-bar-o-ves.jpg) |  |
| 14 | Экран перед «click» getByTestId('book-sheet').getByTestId('book-sheet-go') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-book-sheet](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/14-ekran-pered-click-getbytestid-book-sheet.jpg) [14-ekran-pered-click-getbytestid-book-sheet-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/14-ekran-pered-click-getbytestid-book-sheet-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](desktop/b3-1-g12-dve-knigi-kartochki-poloska-na/15-konec-gotovogo-testa-ves.jpg) |  |

### ✅ длинная запись: после 5:00 запись продолжается — два куска, расшифровка склеена, плашка и цвет таймера — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [09-ekran-pered-reload-object-object](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/09-ekran-pered-reload-object-object.jpg) [09-ekran-pered-reload-object-object-ves](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/09-ekran-pered-reload-object-object-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Конец готового теста | ✅ прошёл | 0.0 с | [11-konec-gotovogo-testa](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/11-konec-gotovogo-testa.jpg) [11-konec-gotovogo-testa-ves](android/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/11-konec-gotovogo-testa-ves.jpg) |  |

### ✅ длинная запись: после 5:00 запись продолжается — два куска, расшифровка склеена, плашка и цвет таймера — Компьютер

Роль: семья · папка `desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [09-ekran-pered-reload-object-object](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/09-ekran-pered-reload-object-object.jpg) [09-ekran-pered-reload-object-object-ves](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/09-ekran-pered-reload-object-object-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Конец готового теста | ✅ прошёл | 0.0 с | [11-konec-gotovogo-testa](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/11-konec-gotovogo-testa.jpg) [11-konec-gotovogo-testa-ves](desktop/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/11-konec-gotovogo-testa-ves.jpg) |  |

### ✅ флаг выключен семье («!books_nav») — ни полоски, ни вопроса; не вошли — лист зовёт войти — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-g12-flag-vyklyuchen-sem-e-books-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('book-bar-open') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-book-bar-o](android/b3-1-g12-flag-vyklyuchen-sem-e-books-na/01-ekran-pered-click-getbytestid-book-bar-o.jpg) [01-ekran-pered-click-getbytestid-book-bar-o-ves](android/b3-1-g12-flag-vyklyuchen-sem-e-books-na/01-ekran-pered-click-getbytestid-book-bar-o-ves.jpg) |  |
| 2 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-f](android/b3-1-g12-flag-vyklyuchen-sem-e-books-na/02-ekran-pered-goto-f.jpg) [02-ekran-pered-goto-f-ves](android/b3-1-g12-flag-vyklyuchen-sem-e-books-na/02-ekran-pered-goto-f-ves.jpg) |  |
| 3 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-record](android/b3-1-g12-flag-vyklyuchen-sem-e-books-na/03-ekran-pered-goto-record.jpg) [03-ekran-pered-goto-record-ves](android/b3-1-g12-flag-vyklyuchen-sem-e-books-na/03-ekran-pered-goto-record-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](android/b3-1-g12-flag-vyklyuchen-sem-e-books-na/04-konec-gotovogo-testa.jpg) |  |

### ✅ флаг выключен семье («!books_nav») — ни полоски, ни вопроса; не вошли — лист зовёт войти — Компьютер

Роль: семья · папка `desktop/b3-1-g12-flag-vyklyuchen-sem-e-books-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('book-bar-open') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-book-bar-o](desktop/b3-1-g12-flag-vyklyuchen-sem-e-books-na/01-ekran-pered-click-getbytestid-book-bar-o.jpg) [01-ekran-pered-click-getbytestid-book-bar-o-ves](desktop/b3-1-g12-flag-vyklyuchen-sem-e-books-na/01-ekran-pered-click-getbytestid-book-bar-o-ves.jpg) |  |
| 2 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-f](desktop/b3-1-g12-flag-vyklyuchen-sem-e-books-na/02-ekran-pered-goto-f.jpg) [02-ekran-pered-goto-f-ves](desktop/b3-1-g12-flag-vyklyuchen-sem-e-books-na/02-ekran-pered-goto-f-ves.jpg) |  |
| 3 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-record](desktop/b3-1-g12-flag-vyklyuchen-sem-e-books-na/03-ekran-pered-goto-record.jpg) [03-ekran-pered-goto-record-ves](desktop/b3-1-g12-flag-vyklyuchen-sem-e-books-na/03-ekran-pered-goto-record-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](desktop/b3-1-g12-flag-vyklyuchen-sem-e-books-na/04-konec-gotovogo-testa.jpg) |  |

### ✅ черновик одной книги не предлагается в другой и уходит в свою — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-g12-chernovik-odnoy-knigi-ne-predl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-don](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/02-ekran-pered-click-getbytestid-record-don.jpg) [02-ekran-pered-click-getbytestid-record-don-ves](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/02-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 3 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-record](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/03-ekran-pered-goto-record.jpg) [03-ekran-pered-goto-record-ves](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/03-ekran-pered-goto-record-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('record-ask-yes') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-record-ask](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/04-ekran-pered-click-getbytestid-record-ask.jpg) [04-ekran-pered-click-getbytestid-record-ask-ves](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/04-ekran-pered-click-getbytestid-record-ask-ves.jpg) |  |
| 5 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-record](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/05-ekran-pered-goto-record.jpg) [05-ekran-pered-goto-record-ves](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/05-ekran-pered-goto-record-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-sen](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/06-ekran-pered-click-getbytestid-record-sen.jpg) [06-ekran-pered-click-getbytestid-record-sen-ves](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/06-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](android/b3-1-g12-chernovik-odnoy-knigi-ne-predl/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ черновик одной книги не предлагается в другой и уходит в свою — Компьютер

Роль: семья · папка `desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-don](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/02-ekran-pered-click-getbytestid-record-don.jpg) [02-ekran-pered-click-getbytestid-record-don-ves](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/02-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 3 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-record](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/03-ekran-pered-goto-record.jpg) [03-ekran-pered-goto-record-ves](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/03-ekran-pered-goto-record-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('record-ask-yes') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-record-ask](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/04-ekran-pered-click-getbytestid-record-ask.jpg) [04-ekran-pered-click-getbytestid-record-ask-ves](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/04-ekran-pered-click-getbytestid-record-ask-ves.jpg) |  |
| 5 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-record](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/05-ekran-pered-goto-record.jpg) [05-ekran-pered-goto-record-ves](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/05-ekran-pered-goto-record-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-sen](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/06-ekran-pered-click-getbytestid-record-sen.jpg) [06-ekran-pered-click-getbytestid-record-sen-ves](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/06-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](desktop/b3-1-g12-chernovik-odnoy-knigi-ne-predl/07-konec-gotovogo-testa-ves.jpg) |  |
