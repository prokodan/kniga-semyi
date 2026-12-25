# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51806950468
- **Место:** mock
- **Версия продукта:** 6a34421
- **Сценарии с ветки:** pr2/progon-rodnya
- **Сценарий × устройство:** 52, прошло 48, не прошло 4

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Древо: правки людей | android | 21. 3-17 Читатель у пустого древа: без «вручную» | expect(locator).toBeVisible() failed Locator: getByText('Древо появится, когда соберётся первая глава.', { exact: true }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b32-drevo-drevo-pravki-lyudey-popytka-2/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg |
| Древо: правки людей | desktop | 21. 3-17 Читатель у пустого древа: без «вручную» | expect(locator).toBeVisible() failed Locator: getByText('Древо появится, когда соберётся первая глава.', { exact: true }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg |
| Древо: правки людей | ipad | 21. 3-17 Читатель у пустого древа: без «вручную» | expect(locator).toBeVisible() failed Locator: getByText('Древо появится, когда соберётся первая глава.', { exact: true }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg |
| Древо: правки людей | iphone | 21. 3-17 Читатель у пустого древа: без «вручную» | expect(locator).toBeVisible() failed Locator: getByText('Древо появится, когда соберётся первая глава.', { exact: true }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg |

## Все шаги

### ✅ Безопасность: сессии и смена почты — Телефон Android, вертикально

Роль: владелец · папка `android/b32-akkaunt-bezopasnost-sessii-i-smena-poc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.4 с |  |  |
| 2 | 9-19 «Мои сессии»: два устройства | ✅ прошёл | 0.1 с | [02-9-19-moi-sessii-dva-ustroystva](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva.jpg) [02-9-19-moi-sessii-dva-ustroystva-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva-ves.jpg) |  |
| 3 | 9-19 Другое устройство закрыто: там просят вход | ✅ прошёл | 0.2 с | [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy.jpg) [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves.jpg) |  |
| 4 | 9-19 «Выйти везде», «Отмена»: ничего не изменилось | ✅ прошёл | 0.0 с | [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen.jpg) [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves.jpg) |  |
| 5 | 9-19 «Отмена» | ✅ прошёл | 0.1 с | [05-9-19-otmena](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena.jpg) [05-9-19-otmena-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena-ves.jpg) |  |
| 6 | 9-21 Своя же почта: понятный отказ | ✅ прошёл | 1.9 с | [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz.jpg) [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves.jpg) | Это уже почта вашего аккаунта. Введите другой адрес. |
| 7 | 9-21 Почта чужого аккаунта: отказ, почта прежняя | ✅ прошёл | 2.0 с | [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch.jpg) [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves.jpg) |  |
| 8 | 9-21 Почта прежняя | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-20 «Сменить почту»: коды на оба адреса | ✅ прошёл | 0.4 с | [09-9-20-smenit-pochtu-kody-na-oba-adresa](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa.jpg) [09-9-20-smenit-pochtu-kody-na-oba-adresa-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa-ves.jpg) |  |
| 10 | 9-21 Неверный код: понятный отказ | ✅ прошёл | 0.1 с | [10-9-21-nevernyy-kod-ponyatnyy-otkaz](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz.jpg) [10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves.jpg) |  |
| 11 | 9-21 «Не менять» | ✅ прошёл | 0.4 с | [11-9-21-ne-menyat](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat.jpg) [11-9-21-ne-menyat-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ Безопасность: сессии и смена почты — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.5 с |  |  |
| 2 | 9-19 «Мои сессии»: два устройства | ✅ прошёл | 0.1 с | [02-9-19-moi-sessii-dva-ustroystva](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva.jpg) [02-9-19-moi-sessii-dva-ustroystva-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva-ves.jpg) |  |
| 3 | 9-19 Другое устройство закрыто: там просят вход | ✅ прошёл | 0.1 с | [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy.jpg) [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves.jpg) |  |
| 4 | 9-19 «Выйти везде», «Отмена»: ничего не изменилось | ✅ прошёл | 0.0 с | [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen.jpg) [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves.jpg) |  |
| 5 | 9-19 «Отмена» | ✅ прошёл | 0.1 с | [05-9-19-otmena](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena.jpg) [05-9-19-otmena-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena-ves.jpg) |  |
| 6 | 9-21 Своя же почта: понятный отказ | ✅ прошёл | 1.9 с | [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz.jpg) [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves.jpg) | Это уже почта вашего аккаунта. Введите другой адрес. |
| 7 | 9-21 Почта чужого аккаунта: отказ, почта прежняя | ✅ прошёл | 2.0 с | [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch.jpg) [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves.jpg) |  |
| 8 | 9-21 Почта прежняя | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-20 «Сменить почту»: коды на оба адреса | ✅ прошёл | 0.4 с | [09-9-20-smenit-pochtu-kody-na-oba-adresa](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa.jpg) [09-9-20-smenit-pochtu-kody-na-oba-adresa-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa-ves.jpg) |  |
| 10 | 9-21 Неверный код: понятный отказ | ✅ прошёл | 0.1 с | [10-9-21-nevernyy-kod-ponyatnyy-otkaz](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz.jpg) [10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves.jpg) |  |
| 11 | 9-21 «Не менять» | ✅ прошёл | 0.3 с | [11-9-21-ne-menyat](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat.jpg) [11-9-21-ne-menyat-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ Безопасность: сессии и смена почты — iPad, вертикально

Роль: владелец · папка `ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-19 «Мои сессии»: два устройства | ✅ прошёл | 0.1 с | [02-9-19-moi-sessii-dva-ustroystva](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva.jpg) [02-9-19-moi-sessii-dva-ustroystva-ves](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva-ves.jpg) |  |
| 3 | 9-19 Другое устройство закрыто: там просят вход | ✅ прошёл | 0.2 с | [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy.jpg) [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves.jpg) |  |
| 4 | 9-19 «Выйти везде», «Отмена»: ничего не изменилось | ✅ прошёл | 0.0 с | [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen.jpg) [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves.jpg) |  |
| 5 | 9-19 «Отмена» | ✅ прошёл | 0.1 с | [05-9-19-otmena](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena.jpg) [05-9-19-otmena-ves](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena-ves.jpg) |  |
| 6 | 9-21 Своя же почта: понятный отказ | ✅ прошёл | 1.8 с | [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz.jpg) [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves.jpg) | Это уже почта вашего аккаунта. Введите другой адрес. |
| 7 | 9-21 Почта чужого аккаунта: отказ, почта прежняя | ✅ прошёл | 2.2 с | [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch.jpg) [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves.jpg) |  |
| 8 | 9-21 Почта прежняя | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-20 «Сменить почту»: коды на оба адреса | ✅ прошёл | 0.5 с | [09-9-20-smenit-pochtu-kody-na-oba-adresa](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa.jpg) [09-9-20-smenit-pochtu-kody-na-oba-adresa-ves](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa-ves.jpg) |  |
| 10 | 9-21 Неверный код: понятный отказ | ✅ прошёл | 0.1 с | [10-9-21-nevernyy-kod-ponyatnyy-otkaz](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz.jpg) [10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves.jpg) |  |
| 11 | 9-21 «Не менять» | ✅ прошёл | 0.4 с | [11-9-21-ne-menyat](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat.jpg) [11-9-21-ne-menyat-ves](ipad/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ Безопасность: сессии и смена почты — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.1 с |  |  |
| 2 | 9-19 «Мои сессии»: два устройства | ✅ прошёл | 0.2 с | [02-9-19-moi-sessii-dva-ustroystva](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva.jpg) [02-9-19-moi-sessii-dva-ustroystva-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva-ves.jpg) |  |
| 3 | 9-19 Другое устройство закрыто: там просят вход | ✅ прошёл | 0.2 с | [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy.jpg) [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves.jpg) |  |
| 4 | 9-19 «Выйти везде», «Отмена»: ничего не изменилось | ✅ прошёл | 0.0 с | [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen.jpg) [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves.jpg) |  |
| 5 | 9-19 «Отмена» | ✅ прошёл | 0.1 с | [05-9-19-otmena](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena.jpg) [05-9-19-otmena-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena-ves.jpg) |  |
| 6 | 9-21 Своя же почта: понятный отказ | ✅ прошёл | 1.9 с | [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz.jpg) [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves.jpg) | Это уже почта вашего аккаунта. Введите другой адрес. |
| 7 | 9-21 Почта чужого аккаунта: отказ, почта прежняя | ✅ прошёл | 2.0 с | [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch.jpg) [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves.jpg) |  |
| 8 | 9-21 Почта прежняя | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-20 «Сменить почту»: коды на оба адреса | ✅ прошёл | 0.4 с | [09-9-20-smenit-pochtu-kody-na-oba-adresa](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa.jpg) [09-9-20-smenit-pochtu-kody-na-oba-adresa-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa-ves.jpg) |  |
| 10 | 9-21 Неверный код: понятный отказ | ✅ прошёл | 0.1 с | [10-9-21-nevernyy-kod-ponyatnyy-otkaz](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz.jpg) [10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves.jpg) |  |
| 11 | 9-21 «Не менять» | ✅ прошёл | 0.4 с | [11-9-21-ne-menyat](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat.jpg) [11-9-21-ne-menyat-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ Вход: коды, попытки, лимит — Телефон Android, вертикально

Роль: гость · папка `android/b32-akkaunt-vhod-kody-popytki-limit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-01 Кабинет без входа ведёт на «Вход» | ✅ прошёл | 0.5 с | [01-9-01-kabinet-bez-vhoda-vedet-na-vhod](android/b32-akkaunt-vhod-kody-popytki-limit/01-9-01-kabinet-bez-vhoda-vedet-na-vhod.jpg) |  |
| 2 | 9-01 Почта, «Получить код»: шесть цифр | ✅ прошёл | 0.1 с | [02-9-01-pochta-poluchit-kod-shest-cifr](android/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr.jpg) [02-9-01-pochta-poluchit-kod-shest-cifr-ves](android/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr-ves.jpg) |  |
| 3 | 9-01 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.1 с | [03-9-01-nevernyy-kod-ostalos-popytok-4](android/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4.jpg) [03-9-01-nevernyy-kod-ostalos-popytok-4-ves](android/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 4 | 9-03 Пять неверных: «Попытки закончились» | ✅ прошёл | 0.3 с | [04-9-03-pyat-nevernyh-popytki-zakonchilis](android/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis.jpg) [04-9-03-pyat-nevernyh-popytki-zakonchilis-ves](android/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis-ves.jpg) |  |
| 5 | 9-03 «Отправить код ещё раз»: пришёл новый | ✅ прошёл | 58.7 с | [05-9-03-otpravit-kod-esche-raz-prishel-novy](android/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy.jpg) [05-9-03-otpravit-kod-esche-raz-prishel-novy-ves](android/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy-ves.jpg) |  |
| 6 | 9-03 Прежний код погас | ✅ прошёл | 0.0 с | [06-9-03-prezhniy-kod-pogas](android/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas.jpg) [06-9-03-prezhniy-kod-pogas-ves](android/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas-ves.jpg) |  |
| 7 | 9-03 11-53 Код старше 10 минут: «Код устарел» | ✅ прошёл | 0.1 с | [07-9-03-11-53-kod-starshe-10-minut-kod-usta](android/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta.jpg) [07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves](android/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves.jpg) |  |
| 8 | 9-03 «Другая почта» возвращает к почте | ✅ прошёл | 0.0 с | [08-9-03-drugaya-pochta-vozvraschaet-k-pocht](android/b32-akkaunt-vhod-kody-popytki-limit/08-9-03-drugaya-pochta-vozvraschaet-k-pocht.jpg) |  |
| 9 | 9-01 Верный код: вошли в кабинет | ✅ прошёл | 0.9 с | [09-9-01-vernyy-kod-voshli-v-kabinet](android/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet.jpg) [09-9-01-vernyy-kod-voshli-v-kabinet-ves](android/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet-ves.jpg) |  |
| 10 | 9-10 Без центра и без книг: «Мои книги» | ✅ прошёл | 0.1 с | [10-9-10-bez-centra-i-bez-knig-moi-knigi](android/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi.jpg) [10-9-10-bez-centra-i-bez-knig-moi-knigi-ves](android/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi-ves.jpg) |  |
| 11 | 9-04 Знакомая и незнакомая почта: ответ одинаковый | ✅ прошёл | 0.6 с | [11-9-04-znakomaya-i-neznakomaya-pochta-otve](android/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve.jpg) [11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves](android/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves.jpg) |  |
| 12 | 9-03 Больше пяти писем за час: понятный отказ | ✅ прошёл | 2.4 с |  | строка лимита: id,scope,key_hash,created_at; Слишком часто. Попробуйте через 60 мин. |
| 13 | 9-03 Как выглядит отказ по лимиту | ✅ прошёл | 0.0 с | [13-9-03-kak-vyglyadit-otkaz-po-limitu](android/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu.jpg) |  |
| 14 | 9-08 Google не настроен: кнопки «Войти через Google» нет | ✅ прошёл | 0.2 с |  |  |
| 15 | 11-35 Двойное нажатие «Получить код»: код один | ✅ прошёл | 1.4 с | [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod](android/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod.jpg) [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves](android/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ Вход: коды, попытки, лимит — Компьютер

Роль: гость · папка `desktop/b32-akkaunt-vhod-kody-popytki-limit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-01 Кабинет без входа ведёт на «Вход» | ✅ прошёл | 0.5 с | [01-9-01-kabinet-bez-vhoda-vedet-na-vhod](desktop/b32-akkaunt-vhod-kody-popytki-limit/01-9-01-kabinet-bez-vhoda-vedet-na-vhod.jpg) |  |
| 2 | 9-01 Почта, «Получить код»: шесть цифр | ✅ прошёл | 0.1 с | [02-9-01-pochta-poluchit-kod-shest-cifr](desktop/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr.jpg) |  |
| 3 | 9-01 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.1 с | [03-9-01-nevernyy-kod-ostalos-popytok-4](desktop/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4.jpg) [03-9-01-nevernyy-kod-ostalos-popytok-4-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 4 | 9-03 Пять неверных: «Попытки закончились» | ✅ прошёл | 0.3 с | [04-9-03-pyat-nevernyh-popytki-zakonchilis](desktop/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis.jpg) [04-9-03-pyat-nevernyh-popytki-zakonchilis-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis-ves.jpg) |  |
| 5 | 9-03 «Отправить код ещё раз»: пришёл новый | ✅ прошёл | 58.8 с | [05-9-03-otpravit-kod-esche-raz-prishel-novy](desktop/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy.jpg) |  |
| 6 | 9-03 Прежний код погас | ✅ прошёл | 0.0 с | [06-9-03-prezhniy-kod-pogas](desktop/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas.jpg) [06-9-03-prezhniy-kod-pogas-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas-ves.jpg) |  |
| 7 | 9-03 11-53 Код старше 10 минут: «Код устарел» | ✅ прошёл | 0.1 с | [07-9-03-11-53-kod-starshe-10-minut-kod-usta](desktop/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta.jpg) [07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves.jpg) |  |
| 8 | 9-03 «Другая почта» возвращает к почте | ✅ прошёл | 0.0 с | [08-9-03-drugaya-pochta-vozvraschaet-k-pocht](desktop/b32-akkaunt-vhod-kody-popytki-limit/08-9-03-drugaya-pochta-vozvraschaet-k-pocht.jpg) |  |
| 9 | 9-01 Верный код: вошли в кабинет | ✅ прошёл | 1.0 с | [09-9-01-vernyy-kod-voshli-v-kabinet](desktop/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet.jpg) [09-9-01-vernyy-kod-voshli-v-kabinet-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet-ves.jpg) |  |
| 10 | 9-10 Без центра и без книг: «Мои книги» | ✅ прошёл | 0.1 с | [10-9-10-bez-centra-i-bez-knig-moi-knigi](desktop/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi.jpg) [10-9-10-bez-centra-i-bez-knig-moi-knigi-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi-ves.jpg) |  |
| 11 | 9-04 Знакомая и незнакомая почта: ответ одинаковый | ✅ прошёл | 0.6 с | [11-9-04-znakomaya-i-neznakomaya-pochta-otve](desktop/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve.jpg) [11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves.jpg) |  |
| 12 | 9-03 Больше пяти писем за час: понятный отказ | ✅ прошёл | 2.3 с |  | строка лимита: id,scope,key_hash,created_at; Слишком часто. Попробуйте через 60 мин. |
| 13 | 9-03 Как выглядит отказ по лимиту | ✅ прошёл | 0.0 с | [13-9-03-kak-vyglyadit-otkaz-po-limitu](desktop/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu.jpg) |  |
| 14 | 9-08 Google не настроен: кнопки «Войти через Google» нет | ✅ прошёл | 0.1 с |  |  |
| 15 | 11-35 Двойное нажатие «Получить код»: код один | ✅ прошёл | 1.5 с | [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod](desktop/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod.jpg) [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ Вход: коды, попытки, лимит — iPad, вертикально

Роль: гость · папка `ipad/b32-akkaunt-vhod-kody-popytki-limit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-01 Кабинет без входа ведёт на «Вход» | ✅ прошёл | 0.7 с | [01-9-01-kabinet-bez-vhoda-vedet-na-vhod](ipad/b32-akkaunt-vhod-kody-popytki-limit/01-9-01-kabinet-bez-vhoda-vedet-na-vhod.jpg) |  |
| 2 | 9-01 Почта, «Получить код»: шесть цифр | ✅ прошёл | 0.2 с | [02-9-01-pochta-poluchit-kod-shest-cifr](ipad/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr.jpg) |  |
| 3 | 9-01 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.3 с | [03-9-01-nevernyy-kod-ostalos-popytok-4](ipad/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4.jpg) |  |
| 4 | 9-03 Пять неверных: «Попытки закончились» | ✅ прошёл | 0.5 с | [04-9-03-pyat-nevernyh-popytki-zakonchilis](ipad/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis.jpg) |  |
| 5 | 9-03 «Отправить код ещё раз»: пришёл новый | ✅ прошёл | 58.6 с | [05-9-03-otpravit-kod-esche-raz-prishel-novy](ipad/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy.jpg) |  |
| 6 | 9-03 Прежний код погас | ✅ прошёл | 0.0 с | [06-9-03-prezhniy-kod-pogas](ipad/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas.jpg) |  |
| 7 | 9-03 11-53 Код старше 10 минут: «Код устарел» | ✅ прошёл | 0.1 с | [07-9-03-11-53-kod-starshe-10-minut-kod-usta](ipad/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta.jpg) |  |
| 8 | 9-03 «Другая почта» возвращает к почте | ✅ прошёл | 0.1 с | [08-9-03-drugaya-pochta-vozvraschaet-k-pocht](ipad/b32-akkaunt-vhod-kody-popytki-limit/08-9-03-drugaya-pochta-vozvraschaet-k-pocht.jpg) |  |
| 9 | 9-01 Верный код: вошли в кабинет | ✅ прошёл | 1.0 с | [09-9-01-vernyy-kod-voshli-v-kabinet](ipad/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet.jpg) [09-9-01-vernyy-kod-voshli-v-kabinet-ves](ipad/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet-ves.jpg) |  |
| 10 | 9-10 Без центра и без книг: «Мои книги» | ✅ прошёл | 0.2 с | [10-9-10-bez-centra-i-bez-knig-moi-knigi](ipad/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi.jpg) [10-9-10-bez-centra-i-bez-knig-moi-knigi-ves](ipad/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi-ves.jpg) |  |
| 11 | 9-04 Знакомая и незнакомая почта: ответ одинаковый | ✅ прошёл | 1.3 с | [11-9-04-znakomaya-i-neznakomaya-pochta-otve](ipad/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve.jpg) [11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves](ipad/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves.jpg) |  |
| 12 | 9-03 Больше пяти писем за час: понятный отказ | ✅ прошёл | 2.7 с |  | строка лимита: id,scope,key_hash,created_at; Слишком часто. Попробуйте через 60 мин. |
| 13 | 9-03 Как выглядит отказ по лимиту | ✅ прошёл | 0.0 с | [13-9-03-kak-vyglyadit-otkaz-po-limitu](ipad/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu.jpg) |  |
| 14 | 9-08 Google не настроен: кнопки «Войти через Google» нет | ✅ прошёл | 0.4 с |  |  |
| 15 | 11-35 Двойное нажатие «Получить код»: код один | ✅ прошёл | 2.1 с | [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod](ipad/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod.jpg) [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves](ipad/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ Вход: коды, попытки, лимит — iPhone, вертикально

Роль: гость · папка `iphone/b32-akkaunt-vhod-kody-popytki-limit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-01 Кабинет без входа ведёт на «Вход» | ✅ прошёл | 0.8 с | [01-9-01-kabinet-bez-vhoda-vedet-na-vhod](iphone/b32-akkaunt-vhod-kody-popytki-limit/01-9-01-kabinet-bez-vhoda-vedet-na-vhod.jpg) |  |
| 2 | 9-01 Почта, «Получить код»: шесть цифр | ✅ прошёл | 0.2 с | [02-9-01-pochta-poluchit-kod-shest-cifr](iphone/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr.jpg) [02-9-01-pochta-poluchit-kod-shest-cifr-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr-ves.jpg) |  |
| 3 | 9-01 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.1 с | [03-9-01-nevernyy-kod-ostalos-popytok-4](iphone/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4.jpg) [03-9-01-nevernyy-kod-ostalos-popytok-4-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 4 | 9-03 Пять неверных: «Попытки закончились» | ✅ прошёл | 0.5 с | [04-9-03-pyat-nevernyh-popytki-zakonchilis](iphone/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis.jpg) [04-9-03-pyat-nevernyh-popytki-zakonchilis-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis-ves.jpg) |  |
| 5 | 9-03 «Отправить код ещё раз»: пришёл новый | ✅ прошёл | 58.5 с | [05-9-03-otpravit-kod-esche-raz-prishel-novy](iphone/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy.jpg) [05-9-03-otpravit-kod-esche-raz-prishel-novy-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy-ves.jpg) |  |
| 6 | 9-03 Прежний код погас | ✅ прошёл | 0.1 с | [06-9-03-prezhniy-kod-pogas](iphone/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas.jpg) [06-9-03-prezhniy-kod-pogas-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas-ves.jpg) |  |
| 7 | 9-03 11-53 Код старше 10 минут: «Код устарел» | ✅ прошёл | 0.1 с | [07-9-03-11-53-kod-starshe-10-minut-kod-usta](iphone/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta.jpg) [07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves.jpg) |  |
| 8 | 9-03 «Другая почта» возвращает к почте | ✅ прошёл | 0.1 с | [08-9-03-drugaya-pochta-vozvraschaet-k-pocht](iphone/b32-akkaunt-vhod-kody-popytki-limit/08-9-03-drugaya-pochta-vozvraschaet-k-pocht.jpg) |  |
| 9 | 9-01 Верный код: вошли в кабинет | ✅ прошёл | 1.1 с | [09-9-01-vernyy-kod-voshli-v-kabinet](iphone/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet.jpg) [09-9-01-vernyy-kod-voshli-v-kabinet-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet-ves.jpg) |  |
| 10 | 9-10 Без центра и без книг: «Мои книги» | ✅ прошёл | 0.4 с | [10-9-10-bez-centra-i-bez-knig-moi-knigi](iphone/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi.jpg) [10-9-10-bez-centra-i-bez-knig-moi-knigi-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi-ves.jpg) |  |
| 11 | 9-04 Знакомая и незнакомая почта: ответ одинаковый | ✅ прошёл | 3.0 с | [11-9-04-znakomaya-i-neznakomaya-pochta-otve](iphone/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve.jpg) [11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves.jpg) |  |
| 12 | 9-03 Больше пяти писем за час: понятный отказ | ✅ прошёл | 3.0 с |  | строка лимита: id,scope,key_hash,created_at; Слишком часто. Попробуйте через 60 мин. |
| 13 | 9-03 Как выглядит отказ по лимиту | ✅ прошёл | 0.0 с | [13-9-03-kak-vyglyadit-otkaz-po-limitu](iphone/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu.jpg) [13-9-03-kak-vyglyadit-otkaz-po-limitu-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu-ves.jpg) |  |
| 14 | 9-08 Google не настроен: кнопки «Войти через Google» нет | ✅ прошёл | 0.7 с |  |  |
| 15 | 11-35 Двойное нажатие «Получить код»: код один | ✅ прошёл | 2.1 с | [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod](iphone/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod.jpg) [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ Древо: из рассказов — главы, «Ещё в рассказах», родство — Телефон Android, вертикально

Роль: владелец · папка `android/b32-drevo-drevo-iz-rasskazov-glavy-esche`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 0.5 с |  |  |
| 2 | 3-N01 Чужие муж и жена: не на древе, ждут в «Ещё в рассказах» | ✅ прошёл | 0.2 с | [02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z.jpg) [02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z-ves](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z-ves.jpg) |  |
| 3 | 3-29 Составное родство на древе | ✅ прошёл | 0.1 с | [03-3-29-sostavnoe-rodstvo-na-dreve](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-sostavnoe-rodstvo-na-dreve.jpg) [03-3-29-sostavnoe-rodstvo-na-dreve-ves](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-sostavnoe-rodstvo-na-dreve-ves.jpg) | Айша: А Айша ПЛЕМЯННИЦА; Рустам: Р Рустам ВНУЧАТЫЙ ПЛЕМЯННИК; Эдуард: Э Эдуард БРАТ СУПРУГА; ниже: раздела «Ещё в рассказах» нет |
| 4 | 3-29 Списком: кто кем приходится | ✅ прошёл | 0.0 с | [04-3-29-spiskom-kto-kem-prihoditsya](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-29-spiskom-kto-kem-prihoditsya.jpg) [04-3-29-spiskom-kto-kem-prihoditsya-ves](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-29-spiskom-kto-kem-prihoditsya-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 Э Эдуард брат супруга ДЕТИ Б Белова Юлия племянница · 1965 А Айша племянница О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 ВНУКИ Р Рустам внучатый племянник М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |
| 5 | 3-23 Человек из «Ещё в рассказах»: «Поставить на древо» | ✅ прошёл | 0.1 с | [05-3-23-chelovek-iz-esche-v-rasskazah-posta](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-chelovek-iz-esche-v-rasskazah-posta.jpg) [05-3-23-chelovek-iz-esche-v-rasskazah-posta-ves](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-chelovek-iz-esche-v-rasskazah-posta-ves.jpg) | роль: мама |
| 6 | 3-23 «Поставить» | ✅ прошёл | 0.1 с | [06-3-23-postavit](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit.jpg) [06-3-23-postavit-ves](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit-ves.jpg) |  |
| 7 | 3-23 «Поставить на место» у стоящего | ✅ прошёл | 0.9 с | [07-3-23-postavit-na-mesto-u-stoyaschego](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-23-postavit-na-mesto-u-stoyaschego.jpg) [07-3-23-postavit-na-mesto-u-stoyaschego-ves](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-23-postavit-na-mesto-u-stoyaschego-ves.jpg) |  |
| 8 | 3-28 «Вспоминают в главах»: глава и человек в ней | ✅ прошёл | 0.8 с | [08-3-28-vspominayut-v-glavah-glava-i-chelov](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-vspominayut-v-glavah-glava-i-chelov.jpg) [08-3-28-vspominayut-v-glavah-glava-i-chelov-ves](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-vspominayut-v-glavah-glava-i-chelov-ves.jpg) |  |
| 9 | 3-28 «Записать историю …»: старт с именем | ✅ прошёл | 21.8 с | [09-3-28-zapisat-istoriyu-start-s-imenem](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/09-3-28-zapisat-istoriyu-start-s-imenem.jpg) | кнопка: Записать историю жены →; имя в старте: поле ещё не показано |
| 10 | 3-31 Порядок в ряду постоянный | ✅ прошёл | 0.3 с | [10-3-31-poryadok-v-ryadu-postoyannyy](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-3-31-poryadok-v-ryadu-postoyannyy.jpg) [10-3-31-poryadok-v-ryadu-postoyannyy-ves](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-3-31-poryadok-v-ryadu-postoyannyy-ves.jpg) |  |
| 11 | 3-31 3-32 PDF с древом | ✅ прошёл | 0.3 с | [11-pdf-str-01](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-01.jpg) [11-pdf-str-02](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-02.jpg) [11-pdf-str-03](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-03.jpg) [11-pdf-str-04](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-04.jpg) [11-pdf-str-05](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-05.jpg) [11-pdf-str-06](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-06.jpg) [11-pdf-str-07](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-07.jpg) | PDF: страниц 7 |
| 12 | 3-30 kin_phrases и tree_order выключены | ✅ прошёл | 0.3 с | [12-3-30-kin-phrases-i-tree-order-vyklyuchen](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/12-3-30-kin-phrases-i-tree-order-vyklyuchen.jpg) [12-3-30-kin-phrases-i-tree-order-vyklyuchen-ves](android/b32-drevo-drevo-iz-rasskazov-glavy-esche/12-3-30-kin-phrases-i-tree-order-vyklyuchen-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат Э Эдуард брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 ДЕТИ Б Белова Юлия племянница · 1965 А Айша дочь О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 А Архип дочь ВНУКИ Р Рустам внук М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |

### ✅ Древо: из рассказов — главы, «Ещё в рассказах», родство — Компьютер

Роль: владелец · папка `desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 0.7 с |  |  |
| 2 | 3-N01 Чужие муж и жена: не на древе, ждут в «Ещё в рассказах» | ✅ прошёл | 0.2 с | [02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z.jpg) [02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z-ves](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z-ves.jpg) |  |
| 3 | 3-29 Составное родство на древе | ✅ прошёл | 0.2 с | [03-3-29-sostavnoe-rodstvo-na-dreve](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-sostavnoe-rodstvo-na-dreve.jpg) [03-3-29-sostavnoe-rodstvo-na-dreve-ves](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-sostavnoe-rodstvo-na-dreve-ves.jpg) | Айша: А Айша ПЛЕМЯННИЦА; Рустам: Р Рустам ВНУЧАТЫЙ ПЛЕМЯННИК; Эдуард: Э Эдуард БРАТ СУПРУГА; ниже: раздела «Ещё в рассказах» нет |
| 4 | 3-29 Списком: кто кем приходится | ✅ прошёл | 0.0 с | [04-3-29-spiskom-kto-kem-prihoditsya](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-29-spiskom-kto-kem-prihoditsya.jpg) [04-3-29-spiskom-kto-kem-prihoditsya-ves](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-29-spiskom-kto-kem-prihoditsya-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 Э Эдуард брат супруга ДЕТИ Б Белова Юлия племянница · 1965 А Айша племянница О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 ВНУКИ Р Рустам внучатый племянник М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |
| 5 | 3-23 Человек из «Ещё в рассказах»: «Поставить на древо» | ✅ прошёл | 0.1 с | [05-3-23-chelovek-iz-esche-v-rasskazah-posta](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-chelovek-iz-esche-v-rasskazah-posta.jpg) [05-3-23-chelovek-iz-esche-v-rasskazah-posta-ves](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-chelovek-iz-esche-v-rasskazah-posta-ves.jpg) | роль: мама |
| 6 | 3-23 «Поставить» | ✅ прошёл | 0.1 с | [06-3-23-postavit](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit.jpg) [06-3-23-postavit-ves](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit-ves.jpg) |  |
| 7 | 3-23 «Поставить на место» у стоящего | ✅ прошёл | 0.9 с | [07-3-23-postavit-na-mesto-u-stoyaschego](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-23-postavit-na-mesto-u-stoyaschego.jpg) [07-3-23-postavit-na-mesto-u-stoyaschego-ves](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-23-postavit-na-mesto-u-stoyaschego-ves.jpg) |  |
| 8 | 3-28 «Вспоминают в главах»: глава и человек в ней | ✅ прошёл | 0.8 с | [08-3-28-vspominayut-v-glavah-glava-i-chelov](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-vspominayut-v-glavah-glava-i-chelov.jpg) [08-3-28-vspominayut-v-glavah-glava-i-chelov-ves](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-vspominayut-v-glavah-glava-i-chelov-ves.jpg) |  |
| 9 | 3-28 «Записать историю …»: старт с именем | ✅ прошёл | 21.9 с | [09-3-28-zapisat-istoriyu-start-s-imenem](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/09-3-28-zapisat-istoriyu-start-s-imenem.jpg) | кнопка: Записать историю жены →; имя в старте: поле ещё не показано |
| 10 | 3-31 Порядок в ряду постоянный | ✅ прошёл | 0.4 с | [10-3-31-poryadok-v-ryadu-postoyannyy](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-3-31-poryadok-v-ryadu-postoyannyy.jpg) [10-3-31-poryadok-v-ryadu-postoyannyy-ves](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-3-31-poryadok-v-ryadu-postoyannyy-ves.jpg) |  |
| 11 | 3-31 3-32 PDF с древом | ✅ прошёл | 0.2 с | [11-pdf-str-01](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-01.jpg) [11-pdf-str-02](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-02.jpg) [11-pdf-str-03](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-03.jpg) [11-pdf-str-04](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-04.jpg) [11-pdf-str-05](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-05.jpg) [11-pdf-str-06](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-06.jpg) [11-pdf-str-07](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-07.jpg) | PDF: страниц 7 |
| 12 | 3-30 kin_phrases и tree_order выключены | ✅ прошёл | 0.4 с | [12-3-30-kin-phrases-i-tree-order-vyklyuchen](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/12-3-30-kin-phrases-i-tree-order-vyklyuchen.jpg) [12-3-30-kin-phrases-i-tree-order-vyklyuchen-ves](desktop/b32-drevo-drevo-iz-rasskazov-glavy-esche/12-3-30-kin-phrases-i-tree-order-vyklyuchen-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат Э Эдуард брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 ДЕТИ Б Белова Юлия племянница · 1965 А Айша дочь О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 А Архип дочь ВНУКИ Р Рустам внук М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |

### ✅ Древо: из рассказов — главы, «Ещё в рассказах», родство — iPad, вертикально

Роль: владелец · папка `ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 1.3 с |  |  |
| 2 | 3-N01 Чужие муж и жена: не на древе, ждут в «Ещё в рассказах» | ✅ прошёл | 0.5 с | [02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z.jpg) [02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z-ves](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z-ves.jpg) |  |
| 3 | 3-29 Составное родство на древе | ✅ прошёл | 0.3 с | [03-3-29-sostavnoe-rodstvo-na-dreve](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-sostavnoe-rodstvo-na-dreve.jpg) [03-3-29-sostavnoe-rodstvo-na-dreve-ves](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-sostavnoe-rodstvo-na-dreve-ves.jpg) | Айша: А Айша ПЛЕМЯННИЦА; Рустам: Р Рустам ВНУЧАТЫЙ ПЛЕМЯННИК; Эдуард: Э Эдуард БРАТ СУПРУГА; ниже: раздела «Ещё в рассказах» нет |
| 4 | 3-29 Списком: кто кем приходится | ✅ прошёл | 0.1 с | [04-3-29-spiskom-kto-kem-prihoditsya](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-29-spiskom-kto-kem-prihoditsya.jpg) [04-3-29-spiskom-kto-kem-prihoditsya-ves](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-29-spiskom-kto-kem-prihoditsya-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 Э Эдуард брат супруга ДЕТИ Б Белова Юлия племянница · 1965 А Айша племянница О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 ВНУКИ Р Рустам внучатый племянник М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |
| 5 | 3-23 Человек из «Ещё в рассказах»: «Поставить на древо» | ✅ прошёл | 0.4 с | [05-3-23-chelovek-iz-esche-v-rasskazah-posta](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-chelovek-iz-esche-v-rasskazah-posta.jpg) [05-3-23-chelovek-iz-esche-v-rasskazah-posta-ves](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-chelovek-iz-esche-v-rasskazah-posta-ves.jpg) | роль: мама |
| 6 | 3-23 «Поставить» | ✅ прошёл | 0.3 с | [06-3-23-postavit](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit.jpg) [06-3-23-postavit-ves](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit-ves.jpg) |  |
| 7 | 3-23 «Поставить на место» у стоящего | ✅ прошёл | 1.0 с | [07-3-23-postavit-na-mesto-u-stoyaschego](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-23-postavit-na-mesto-u-stoyaschego.jpg) [07-3-23-postavit-na-mesto-u-stoyaschego-ves](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-23-postavit-na-mesto-u-stoyaschego-ves.jpg) |  |
| 8 | 3-28 «Вспоминают в главах»: глава и человек в ней | ✅ прошёл | 0.8 с | [08-3-28-vspominayut-v-glavah-glava-i-chelov](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-vspominayut-v-glavah-glava-i-chelov.jpg) [08-3-28-vspominayut-v-glavah-glava-i-chelov-ves](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-vspominayut-v-glavah-glava-i-chelov-ves.jpg) |  |
| 9 | 3-28 «Записать историю …»: старт с именем | ✅ прошёл | 22.1 с | [09-3-28-zapisat-istoriyu-start-s-imenem](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/09-3-28-zapisat-istoriyu-start-s-imenem.jpg) | кнопка: Записать историю жены →; имя в старте: поле ещё не показано |
| 10 | 3-31 Порядок в ряду постоянный | ✅ прошёл | 1.0 с | [10-3-31-poryadok-v-ryadu-postoyannyy](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-3-31-poryadok-v-ryadu-postoyannyy.jpg) [10-3-31-poryadok-v-ryadu-postoyannyy-ves](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-3-31-poryadok-v-ryadu-postoyannyy-ves.jpg) |  |
| 11 | 3-31 3-32 PDF с древом | ✅ прошёл | 0.2 с | [11-pdf-str-01](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-01.jpg) [11-pdf-str-02](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-02.jpg) [11-pdf-str-03](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-03.jpg) [11-pdf-str-04](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-04.jpg) [11-pdf-str-05](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-05.jpg) [11-pdf-str-06](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-06.jpg) [11-pdf-str-07](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-07.jpg) | PDF: страниц 7 |
| 12 | 3-30 kin_phrases и tree_order выключены | ✅ прошёл | 0.4 с | [12-3-30-kin-phrases-i-tree-order-vyklyuchen](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/12-3-30-kin-phrases-i-tree-order-vyklyuchen.jpg) [12-3-30-kin-phrases-i-tree-order-vyklyuchen-ves](ipad/b32-drevo-drevo-iz-rasskazov-glavy-esche/12-3-30-kin-phrases-i-tree-order-vyklyuchen-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат Э Эдуард брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 ДЕТИ Б Белова Юлия племянница · 1965 А Айша дочь О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 А Архип дочь ВНУКИ Р Рустам внук М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |

### ✅ Древо: из рассказов — главы, «Ещё в рассказах», родство — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 1.3 с |  |  |
| 2 | 3-N01 Чужие муж и жена: не на древе, ждут в «Ещё в рассказах» | ✅ прошёл | 0.4 с | [02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z.jpg) [02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z-ves.jpg) |  |
| 3 | 3-29 Составное родство на древе | ✅ прошёл | 0.3 с | [03-3-29-sostavnoe-rodstvo-na-dreve](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-sostavnoe-rodstvo-na-dreve.jpg) [03-3-29-sostavnoe-rodstvo-na-dreve-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-sostavnoe-rodstvo-na-dreve-ves.jpg) | Айша: А Айша ПЛЕМЯННИЦА; Рустам: Р Рустам ВНУЧАТЫЙ ПЛЕМЯННИК; Эдуард: Э Эдуард БРАТ СУПРУГА; ниже: раздела «Ещё в рассказах» нет |
| 4 | 3-29 Списком: кто кем приходится | ✅ прошёл | 0.1 с | [04-3-29-spiskom-kto-kem-prihoditsya](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-29-spiskom-kto-kem-prihoditsya.jpg) [04-3-29-spiskom-kto-kem-prihoditsya-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-29-spiskom-kto-kem-prihoditsya-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 Э Эдуард брат супруга ДЕТИ Б Белова Юлия племянница · 1965 А Айша племянница О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 ВНУКИ Р Рустам внучатый племянник М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |
| 5 | 3-23 Человек из «Ещё в рассказах»: «Поставить на древо» | ✅ прошёл | 0.6 с | [05-3-23-chelovek-iz-esche-v-rasskazah-posta](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-chelovek-iz-esche-v-rasskazah-posta.jpg) [05-3-23-chelovek-iz-esche-v-rasskazah-posta-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-chelovek-iz-esche-v-rasskazah-posta-ves.jpg) | роль: мама |
| 6 | 3-23 «Поставить» | ✅ прошёл | 0.4 с | [06-3-23-postavit](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit.jpg) [06-3-23-postavit-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit-ves.jpg) |  |
| 7 | 3-23 «Поставить на место» у стоящего | ✅ прошёл | 1.0 с | [07-3-23-postavit-na-mesto-u-stoyaschego](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-23-postavit-na-mesto-u-stoyaschego.jpg) [07-3-23-postavit-na-mesto-u-stoyaschego-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-23-postavit-na-mesto-u-stoyaschego-ves.jpg) |  |
| 8 | 3-28 «Вспоминают в главах»: глава и человек в ней | ✅ прошёл | 0.9 с | [08-3-28-vspominayut-v-glavah-glava-i-chelov](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-vspominayut-v-glavah-glava-i-chelov.jpg) [08-3-28-vspominayut-v-glavah-glava-i-chelov-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-vspominayut-v-glavah-glava-i-chelov-ves.jpg) |  |
| 9 | 3-28 «Записать историю …»: старт с именем | ✅ прошёл | 21.9 с | [09-3-28-zapisat-istoriyu-start-s-imenem](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/09-3-28-zapisat-istoriyu-start-s-imenem.jpg) [09-3-28-zapisat-istoriyu-start-s-imenem-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/09-3-28-zapisat-istoriyu-start-s-imenem-ves.jpg) | кнопка: Записать историю жены →; имя в старте: поле ещё не показано |
| 10 | 3-31 Порядок в ряду постоянный | ✅ прошёл | 0.9 с | [10-3-31-poryadok-v-ryadu-postoyannyy](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-3-31-poryadok-v-ryadu-postoyannyy.jpg) [10-3-31-poryadok-v-ryadu-postoyannyy-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-3-31-poryadok-v-ryadu-postoyannyy-ves.jpg) |  |
| 11 | 3-31 3-32 PDF с древом | ✅ прошёл | 0.4 с | [11-pdf-str-01](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-01.jpg) [11-pdf-str-02](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-02.jpg) [11-pdf-str-03](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-03.jpg) [11-pdf-str-04](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-04.jpg) [11-pdf-str-05](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-05.jpg) [11-pdf-str-06](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-06.jpg) [11-pdf-str-07](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-pdf-str-07.jpg) | PDF: страниц 7 |
| 12 | 3-30 kin_phrases и tree_order выключены | ✅ прошёл | 0.3 с | [12-3-30-kin-phrases-i-tree-order-vyklyuchen](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/12-3-30-kin-phrases-i-tree-order-vyklyuchen.jpg) [12-3-30-kin-phrases-i-tree-order-vyklyuchen-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/12-3-30-kin-phrases-i-tree-order-vyklyuchen-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат Э Эдуард брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 ДЕТИ Б Белова Юлия племянница · 1965 А Айша дочь О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 А Архип дочь ВНУКИ Р Рустам внук М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |

### ❌ Древо: правки людей — Телефон Android, вертикально

Роль: владелец · папка `android/b32-drevo-drevo-pravki-lyudey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга бабушки с людьми | ✅ прошёл | 0.5 с |  |  |
| 2 | 3-20 Карточка человека | ✅ прошёл | 0.8 с | [02-3-20-kartochka-cheloveka](android/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka.jpg) [02-3-20-kartochka-cheloveka-ves](android/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka-ves.jpg) |  |
| 3 | 3-20 «Исправить»: поля, «Отмена» ничего не меняет | ✅ прошёл | 0.4 с | [03-3-20-ispravit-polya-otmena-nichego-ne-me](android/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me.jpg) [03-3-20-ispravit-polya-otmena-nichego-ne-me-ves](android/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me-ves.jpg) |  |
| 4 | 3-20 Заполнить все поля | ✅ прошёл | 0.1 с | [04-3-20-zapolnit-vse-polya](android/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya.jpg) [04-3-20-zapolnit-vse-polya-ves](android/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya-ves.jpg) | поля «По-корейски» нет: в книге не выбран корейский |
| 5 | 3-20 «Сохранить»: видно на карточке и древе | ✅ прошёл | 0.1 с | [05-3-20-sohranit-vidno-na-kartochke-i-dreve](android/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve.jpg) [05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves](android/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves.jpg) |  |
| 6 | 3-21 Год 1700 | ✅ прошёл | 2.8 с | [06-3-21-god-1700](android/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700.jpg) [06-3-21-god-1700-ves](android/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700-ves.jpg) | на экране: ; лист открыт: true |
| 7 | 3-21 Умер раньше, чем родился | ✅ прошёл | 2.9 с | [07-3-21-umer-ran-she-chem-rodilsya](android/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya.jpg) [07-3-21-umer-ran-she-chem-rodilsya-ves](android/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya-ves.jpg) | на экране: ; лист открыт: true |
| 8 | 3-21 Пустое имя | ✅ прошёл | 2.9 с | [08-3-21-pustoe-imya](android/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya.jpg) [08-3-21-pustoe-imya-ves](android/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya-ves.jpg) | на экране: ; лист открыт: true |
| 9 | 3-21 Место длиннее 80 знаков | ✅ прошёл | 2.9 с | [09-3-21-mesto-dlinnee-80-znakov](android/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov.jpg) [09-3-21-mesto-dlinnee-80-znakov-ves](android/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov-ves.jpg) | в поле знаков: 80; на экране: ✓ Сохранили |
| 10 | 3-24 «Добавить» спит, пока нет имени, роли и «для кого» | ✅ прошёл | 0.4 с | [10-3-24-dobavit-spit-poka-net-imeni-roli-i](android/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i.jpg) [10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves](android/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves.jpg) |  |
| 11 | 3-24 Добавить сына: на древе, поля пусты | ✅ прошёл | 0.1 с | [11-3-24-dobavit-syna-na-dreve-polya-pusty](android/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty.jpg) [11-3-24-dobavit-syna-na-dreve-polya-pusty-ves](android/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty-ves.jpg) |  |
| 12 | 3-24 Такой уже есть: отказ | ✅ прошёл | 2.1 с | [12-3-24-takoy-uzhe-est-otkaz](android/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz.jpg) [12-3-24-takoy-uzhe-est-otkaz-ves](android/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz-ves.jpg) | на экране: «Мельник Остап» уже есть — найдите на древе или в «Ещё в рассказах» и нажмите «Поставить на место» |
| 13 | 3-22 «Это тот же человек…»: выбрать второго | ✅ прошёл | 0.8 с | [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo](android/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo.jpg) [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves](android/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves.jpg) |  |
| 14 | 3-22 «Объединить» → «Да, это один человек» | ✅ прошёл | 0.4 с | [14-3-22-ob-edinit-da-eto-odin-chelovek](android/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek.jpg) [14-3-22-ob-edinit-da-eto-odin-chelovek-ves](android/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek-ves.jpg) |  |
| 15 | 3-25 Добавить фото | ✅ прошёл | 0.9 с | [15-3-25-dobavit-foto](android/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto.jpg) [15-3-25-dobavit-foto-ves](android/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto-ves.jpg) |  |
| 16 | 3-25 «Другое фото» и «Убрать фото» на карточке | ✅ прошёл | 1.3 с | [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch](android/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch.jpg) [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves](android/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves.jpg) |  |
| 17 | 3-25 Файл не картинка: понятный отказ | ✅ прошёл | 2.0 с | [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz](android/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz.jpg) [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves](android/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves.jpg) |  |
| 18 | 3-25 «Убрать фото» | ✅ прошёл | 0.1 с | [18-3-25-ubrat-foto](android/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto.jpg) [18-3-25-ubrat-foto-ves](android/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto-ves.jpg) |  |
| 19 | 3-27 Читатель открывает карточку на древе | ✅ прошёл | 1.8 с | [19-3-27-chitatel-otkryvaet-kartochku-na-dre](android/b32-drevo-drevo-pravki-lyudey/19-3-27-chitatel-otkryvaet-kartochku-na-dre.jpg) |  |
| 20 | 3-27 Только смотреть | ✅ прошёл | 0.0 с | [20-3-27-tol-ko-smotret](android/b32-drevo-drevo-pravki-lyudey/20-3-27-tol-ko-smotret.jpg) |  |
| 21 | 3-17 Читатель у пустого древа: без «вручную» | ❌ упал | 20.5 с | [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal](android/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg) [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves](android/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves.jpg) |  |

### ❌ Древо: правки людей — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-drevo-drevo-pravki-lyudey-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга бабушки с людьми | ✅ прошёл | 0.6 с |  |  |
| 2 | 3-20 Карточка человека | ✅ прошёл | 0.8 с | [02-3-20-kartochka-cheloveka](android/b32-drevo-drevo-pravki-lyudey-popytka-2/02-3-20-kartochka-cheloveka.jpg) [02-3-20-kartochka-cheloveka-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/02-3-20-kartochka-cheloveka-ves.jpg) |  |
| 3 | 3-20 «Исправить»: поля, «Отмена» ничего не меняет | ✅ прошёл | 0.4 с | [03-3-20-ispravit-polya-otmena-nichego-ne-me](android/b32-drevo-drevo-pravki-lyudey-popytka-2/03-3-20-ispravit-polya-otmena-nichego-ne-me.jpg) [03-3-20-ispravit-polya-otmena-nichego-ne-me-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/03-3-20-ispravit-polya-otmena-nichego-ne-me-ves.jpg) |  |
| 4 | 3-20 Заполнить все поля | ✅ прошёл | 0.1 с | [04-3-20-zapolnit-vse-polya](android/b32-drevo-drevo-pravki-lyudey-popytka-2/04-3-20-zapolnit-vse-polya.jpg) [04-3-20-zapolnit-vse-polya-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/04-3-20-zapolnit-vse-polya-ves.jpg) | поля «По-корейски» нет: в книге не выбран корейский |
| 5 | 3-20 «Сохранить»: видно на карточке и древе | ✅ прошёл | 0.1 с | [05-3-20-sohranit-vidno-na-kartochke-i-dreve](android/b32-drevo-drevo-pravki-lyudey-popytka-2/05-3-20-sohranit-vidno-na-kartochke-i-dreve.jpg) [05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves.jpg) |  |
| 6 | 3-21 Год 1700 | ✅ прошёл | 2.8 с | [06-3-21-god-1700](android/b32-drevo-drevo-pravki-lyudey-popytka-2/06-3-21-god-1700.jpg) [06-3-21-god-1700-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/06-3-21-god-1700-ves.jpg) | на экране: ; лист открыт: true |
| 7 | 3-21 Умер раньше, чем родился | ✅ прошёл | 2.9 с | [07-3-21-umer-ran-she-chem-rodilsya](android/b32-drevo-drevo-pravki-lyudey-popytka-2/07-3-21-umer-ran-she-chem-rodilsya.jpg) [07-3-21-umer-ran-she-chem-rodilsya-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/07-3-21-umer-ran-she-chem-rodilsya-ves.jpg) | на экране: ; лист открыт: true |
| 8 | 3-21 Пустое имя | ✅ прошёл | 2.9 с | [08-3-21-pustoe-imya](android/b32-drevo-drevo-pravki-lyudey-popytka-2/08-3-21-pustoe-imya.jpg) [08-3-21-pustoe-imya-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/08-3-21-pustoe-imya-ves.jpg) | на экране: ; лист открыт: true |
| 9 | 3-21 Место длиннее 80 знаков | ✅ прошёл | 2.9 с | [09-3-21-mesto-dlinnee-80-znakov](android/b32-drevo-drevo-pravki-lyudey-popytka-2/09-3-21-mesto-dlinnee-80-znakov.jpg) [09-3-21-mesto-dlinnee-80-znakov-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/09-3-21-mesto-dlinnee-80-znakov-ves.jpg) | в поле знаков: 80; на экране: ✓ Сохранили |
| 10 | 3-24 «Добавить» спит, пока нет имени, роли и «для кого» | ✅ прошёл | 0.3 с | [10-3-24-dobavit-spit-poka-net-imeni-roli-i](android/b32-drevo-drevo-pravki-lyudey-popytka-2/10-3-24-dobavit-spit-poka-net-imeni-roli-i.jpg) [10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves.jpg) |  |
| 11 | 3-24 Добавить сына: на древе, поля пусты | ✅ прошёл | 0.1 с | [11-3-24-dobavit-syna-na-dreve-polya-pusty](android/b32-drevo-drevo-pravki-lyudey-popytka-2/11-3-24-dobavit-syna-na-dreve-polya-pusty.jpg) [11-3-24-dobavit-syna-na-dreve-polya-pusty-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/11-3-24-dobavit-syna-na-dreve-polya-pusty-ves.jpg) |  |
| 12 | 3-24 Такой уже есть: отказ | ✅ прошёл | 2.1 с | [12-3-24-takoy-uzhe-est-otkaz](android/b32-drevo-drevo-pravki-lyudey-popytka-2/12-3-24-takoy-uzhe-est-otkaz.jpg) [12-3-24-takoy-uzhe-est-otkaz-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/12-3-24-takoy-uzhe-est-otkaz-ves.jpg) | на экране: «Мельник Остап» уже есть — найдите на древе или в «Ещё в рассказах» и нажмите «Поставить на место» |
| 13 | 3-22 «Это тот же человек…»: выбрать второго | ✅ прошёл | 0.8 с | [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo](android/b32-drevo-drevo-pravki-lyudey-popytka-2/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo.jpg) [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves.jpg) |  |
| 14 | 3-22 «Объединить» → «Да, это один человек» | ✅ прошёл | 0.4 с | [14-3-22-ob-edinit-da-eto-odin-chelovek](android/b32-drevo-drevo-pravki-lyudey-popytka-2/14-3-22-ob-edinit-da-eto-odin-chelovek.jpg) [14-3-22-ob-edinit-da-eto-odin-chelovek-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/14-3-22-ob-edinit-da-eto-odin-chelovek-ves.jpg) |  |
| 15 | 3-25 Добавить фото | ✅ прошёл | 0.9 с | [15-3-25-dobavit-foto](android/b32-drevo-drevo-pravki-lyudey-popytka-2/15-3-25-dobavit-foto.jpg) [15-3-25-dobavit-foto-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/15-3-25-dobavit-foto-ves.jpg) |  |
| 16 | 3-25 «Другое фото» и «Убрать фото» на карточке | ✅ прошёл | 1.3 с | [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch](android/b32-drevo-drevo-pravki-lyudey-popytka-2/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch.jpg) [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves.jpg) |  |
| 17 | 3-25 Файл не картинка: понятный отказ | ✅ прошёл | 2.0 с | [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz](android/b32-drevo-drevo-pravki-lyudey-popytka-2/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz.jpg) [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves.jpg) |  |
| 18 | 3-25 «Убрать фото» | ✅ прошёл | 0.1 с | [18-3-25-ubrat-foto](android/b32-drevo-drevo-pravki-lyudey-popytka-2/18-3-25-ubrat-foto.jpg) [18-3-25-ubrat-foto-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/18-3-25-ubrat-foto-ves.jpg) |  |
| 19 | 3-27 Читатель открывает карточку на древе | ✅ прошёл | 1.7 с | [19-3-27-chitatel-otkryvaet-kartochku-na-dre](android/b32-drevo-drevo-pravki-lyudey-popytka-2/19-3-27-chitatel-otkryvaet-kartochku-na-dre.jpg) |  |
| 20 | 3-27 Только смотреть | ✅ прошёл | 0.0 с | [20-3-27-tol-ko-smotret](android/b32-drevo-drevo-pravki-lyudey-popytka-2/20-3-27-tol-ko-smotret.jpg) |  |
| 21 | 3-17 Читатель у пустого древа: без «вручную» | ❌ упал | 20.5 с | [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal](android/b32-drevo-drevo-pravki-lyudey-popytka-2/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg) [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves](android/b32-drevo-drevo-pravki-lyudey-popytka-2/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves.jpg) |  |

### ❌ Древо: правки людей — Компьютер

Роль: владелец · папка `desktop/b32-drevo-drevo-pravki-lyudey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга бабушки с людьми | ✅ прошёл | 0.5 с |  |  |
| 2 | 3-20 Карточка человека | ✅ прошёл | 0.8 с | [02-3-20-kartochka-cheloveka](desktop/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka.jpg) [02-3-20-kartochka-cheloveka-ves](desktop/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka-ves.jpg) |  |
| 3 | 3-20 «Исправить»: поля, «Отмена» ничего не меняет | ✅ прошёл | 0.4 с | [03-3-20-ispravit-polya-otmena-nichego-ne-me](desktop/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me.jpg) [03-3-20-ispravit-polya-otmena-nichego-ne-me-ves](desktop/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me-ves.jpg) |  |
| 4 | 3-20 Заполнить все поля | ✅ прошёл | 0.1 с | [04-3-20-zapolnit-vse-polya](desktop/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya.jpg) [04-3-20-zapolnit-vse-polya-ves](desktop/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya-ves.jpg) | поля «По-корейски» нет: в книге не выбран корейский |
| 5 | 3-20 «Сохранить»: видно на карточке и древе | ✅ прошёл | 0.1 с | [05-3-20-sohranit-vidno-na-kartochke-i-dreve](desktop/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve.jpg) [05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves](desktop/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves.jpg) |  |
| 6 | 3-21 Год 1700 | ✅ прошёл | 2.8 с | [06-3-21-god-1700](desktop/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700.jpg) [06-3-21-god-1700-ves](desktop/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700-ves.jpg) | на экране: ; лист открыт: true |
| 7 | 3-21 Умер раньше, чем родился | ✅ прошёл | 2.9 с | [07-3-21-umer-ran-she-chem-rodilsya](desktop/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya.jpg) [07-3-21-umer-ran-she-chem-rodilsya-ves](desktop/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya-ves.jpg) | на экране: ; лист открыт: true |
| 8 | 3-21 Пустое имя | ✅ прошёл | 2.9 с | [08-3-21-pustoe-imya](desktop/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya.jpg) [08-3-21-pustoe-imya-ves](desktop/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya-ves.jpg) | на экране: ; лист открыт: true |
| 9 | 3-21 Место длиннее 80 знаков | ✅ прошёл | 3.0 с | [09-3-21-mesto-dlinnee-80-znakov](desktop/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov.jpg) [09-3-21-mesto-dlinnee-80-znakov-ves](desktop/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov-ves.jpg) | в поле знаков: 80; на экране: ✓ Сохранили |
| 10 | 3-24 «Добавить» спит, пока нет имени, роли и «для кого» | ✅ прошёл | 0.3 с | [10-3-24-dobavit-spit-poka-net-imeni-roli-i](desktop/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i.jpg) [10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves](desktop/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves.jpg) |  |
| 11 | 3-24 Добавить сына: на древе, поля пусты | ✅ прошёл | 0.1 с | [11-3-24-dobavit-syna-na-dreve-polya-pusty](desktop/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty.jpg) [11-3-24-dobavit-syna-na-dreve-polya-pusty-ves](desktop/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty-ves.jpg) |  |
| 12 | 3-24 Такой уже есть: отказ | ✅ прошёл | 2.1 с | [12-3-24-takoy-uzhe-est-otkaz](desktop/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz.jpg) [12-3-24-takoy-uzhe-est-otkaz-ves](desktop/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz-ves.jpg) | на экране: «Мельник Остап» уже есть — найдите на древе или в «Ещё в рассказах» и нажмите «Поставить на место» |
| 13 | 3-22 «Это тот же человек…»: выбрать второго | ✅ прошёл | 0.8 с | [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo](desktop/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo.jpg) [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves](desktop/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves.jpg) |  |
| 14 | 3-22 «Объединить» → «Да, это один человек» | ✅ прошёл | 0.4 с | [14-3-22-ob-edinit-da-eto-odin-chelovek](desktop/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek.jpg) [14-3-22-ob-edinit-da-eto-odin-chelovek-ves](desktop/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek-ves.jpg) |  |
| 15 | 3-25 Добавить фото | ✅ прошёл | 0.8 с | [15-3-25-dobavit-foto](desktop/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto.jpg) [15-3-25-dobavit-foto-ves](desktop/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto-ves.jpg) |  |
| 16 | 3-25 «Другое фото» и «Убрать фото» на карточке | ✅ прошёл | 1.3 с | [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch](desktop/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch.jpg) [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves](desktop/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves.jpg) |  |
| 17 | 3-25 Файл не картинка: понятный отказ | ✅ прошёл | 2.0 с | [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz](desktop/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz.jpg) [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves](desktop/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves.jpg) |  |
| 18 | 3-25 «Убрать фото» | ✅ прошёл | 0.1 с | [18-3-25-ubrat-foto](desktop/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto.jpg) [18-3-25-ubrat-foto-ves](desktop/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto-ves.jpg) |  |
| 19 | 3-27 Читатель открывает карточку на древе | ✅ прошёл | 1.7 с | [19-3-27-chitatel-otkryvaet-kartochku-na-dre](desktop/b32-drevo-drevo-pravki-lyudey/19-3-27-chitatel-otkryvaet-kartochku-na-dre.jpg) |  |
| 20 | 3-27 Только смотреть | ✅ прошёл | 0.0 с | [20-3-27-tol-ko-smotret](desktop/b32-drevo-drevo-pravki-lyudey/20-3-27-tol-ko-smotret.jpg) |  |
| 21 | 3-17 Читатель у пустого древа: без «вручную» | ❌ упал | 20.5 с | [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal](desktop/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg) [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves](desktop/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves.jpg) |  |

### ❌ Древо: правки людей — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-drevo-drevo-pravki-lyudey-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга бабушки с людьми | ✅ прошёл | 0.7 с |  |  |
| 2 | 3-20 Карточка человека | ✅ прошёл | 0.8 с | [02-3-20-kartochka-cheloveka](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/02-3-20-kartochka-cheloveka.jpg) [02-3-20-kartochka-cheloveka-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/02-3-20-kartochka-cheloveka-ves.jpg) |  |
| 3 | 3-20 «Исправить»: поля, «Отмена» ничего не меняет | ✅ прошёл | 0.4 с | [03-3-20-ispravit-polya-otmena-nichego-ne-me](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/03-3-20-ispravit-polya-otmena-nichego-ne-me.jpg) [03-3-20-ispravit-polya-otmena-nichego-ne-me-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/03-3-20-ispravit-polya-otmena-nichego-ne-me-ves.jpg) |  |
| 4 | 3-20 Заполнить все поля | ✅ прошёл | 0.1 с | [04-3-20-zapolnit-vse-polya](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/04-3-20-zapolnit-vse-polya.jpg) [04-3-20-zapolnit-vse-polya-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/04-3-20-zapolnit-vse-polya-ves.jpg) | поля «По-корейски» нет: в книге не выбран корейский |
| 5 | 3-20 «Сохранить»: видно на карточке и древе | ✅ прошёл | 0.1 с | [05-3-20-sohranit-vidno-na-kartochke-i-dreve](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/05-3-20-sohranit-vidno-na-kartochke-i-dreve.jpg) [05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves.jpg) |  |
| 6 | 3-21 Год 1700 | ✅ прошёл | 2.9 с | [06-3-21-god-1700](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/06-3-21-god-1700.jpg) [06-3-21-god-1700-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/06-3-21-god-1700-ves.jpg) | на экране: ; лист открыт: true |
| 7 | 3-21 Умер раньше, чем родился | ✅ прошёл | 2.8 с | [07-3-21-umer-ran-she-chem-rodilsya](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/07-3-21-umer-ran-she-chem-rodilsya.jpg) [07-3-21-umer-ran-she-chem-rodilsya-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/07-3-21-umer-ran-she-chem-rodilsya-ves.jpg) | на экране: ; лист открыт: true |
| 8 | 3-21 Пустое имя | ✅ прошёл | 2.8 с | [08-3-21-pustoe-imya](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/08-3-21-pustoe-imya.jpg) [08-3-21-pustoe-imya-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/08-3-21-pustoe-imya-ves.jpg) | на экране: ; лист открыт: true |
| 9 | 3-21 Место длиннее 80 знаков | ✅ прошёл | 2.9 с | [09-3-21-mesto-dlinnee-80-znakov](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/09-3-21-mesto-dlinnee-80-znakov.jpg) [09-3-21-mesto-dlinnee-80-znakov-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/09-3-21-mesto-dlinnee-80-znakov-ves.jpg) | в поле знаков: 80; на экране: ✓ Сохранили |
| 10 | 3-24 «Добавить» спит, пока нет имени, роли и «для кого» | ✅ прошёл | 0.3 с | [10-3-24-dobavit-spit-poka-net-imeni-roli-i](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/10-3-24-dobavit-spit-poka-net-imeni-roli-i.jpg) [10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves.jpg) |  |
| 11 | 3-24 Добавить сына: на древе, поля пусты | ✅ прошёл | 0.1 с | [11-3-24-dobavit-syna-na-dreve-polya-pusty](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/11-3-24-dobavit-syna-na-dreve-polya-pusty.jpg) [11-3-24-dobavit-syna-na-dreve-polya-pusty-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/11-3-24-dobavit-syna-na-dreve-polya-pusty-ves.jpg) |  |
| 12 | 3-24 Такой уже есть: отказ | ✅ прошёл | 2.1 с | [12-3-24-takoy-uzhe-est-otkaz](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/12-3-24-takoy-uzhe-est-otkaz.jpg) [12-3-24-takoy-uzhe-est-otkaz-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/12-3-24-takoy-uzhe-est-otkaz-ves.jpg) | на экране: «Мельник Остап» уже есть — найдите на древе или в «Ещё в рассказах» и нажмите «Поставить на место» |
| 13 | 3-22 «Это тот же человек…»: выбрать второго | ✅ прошёл | 0.8 с | [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo.jpg) [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves.jpg) |  |
| 14 | 3-22 «Объединить» → «Да, это один человек» | ✅ прошёл | 0.4 с | [14-3-22-ob-edinit-da-eto-odin-chelovek](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/14-3-22-ob-edinit-da-eto-odin-chelovek.jpg) [14-3-22-ob-edinit-da-eto-odin-chelovek-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/14-3-22-ob-edinit-da-eto-odin-chelovek-ves.jpg) |  |
| 15 | 3-25 Добавить фото | ✅ прошёл | 0.9 с | [15-3-25-dobavit-foto](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/15-3-25-dobavit-foto.jpg) [15-3-25-dobavit-foto-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/15-3-25-dobavit-foto-ves.jpg) |  |
| 16 | 3-25 «Другое фото» и «Убрать фото» на карточке | ✅ прошёл | 1.3 с | [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch.jpg) [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves.jpg) |  |
| 17 | 3-25 Файл не картинка: понятный отказ | ✅ прошёл | 2.0 с | [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz.jpg) [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves.jpg) |  |
| 18 | 3-25 «Убрать фото» | ✅ прошёл | 0.1 с | [18-3-25-ubrat-foto](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/18-3-25-ubrat-foto.jpg) [18-3-25-ubrat-foto-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/18-3-25-ubrat-foto-ves.jpg) |  |
| 19 | 3-27 Читатель открывает карточку на древе | ✅ прошёл | 1.7 с | [19-3-27-chitatel-otkryvaet-kartochku-na-dre](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/19-3-27-chitatel-otkryvaet-kartochku-na-dre.jpg) |  |
| 20 | 3-27 Только смотреть | ✅ прошёл | 0.0 с | [20-3-27-tol-ko-smotret](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/20-3-27-tol-ko-smotret.jpg) |  |
| 21 | 3-17 Читатель у пустого древа: без «вручную» | ❌ упал | 20.6 с | [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg) [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves](desktop/b32-drevo-drevo-pravki-lyudey-popytka-2/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves.jpg) |  |

### ❌ Древо: правки людей — iPad, вертикально

Роль: владелец · папка `ipad/b32-drevo-drevo-pravki-lyudey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга бабушки с людьми | ✅ прошёл | 1.4 с |  |  |
| 2 | 3-20 Карточка человека | ✅ прошёл | 1.0 с | [02-3-20-kartochka-cheloveka](ipad/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka.jpg) [02-3-20-kartochka-cheloveka-ves](ipad/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka-ves.jpg) |  |
| 3 | 3-20 «Исправить»: поля, «Отмена» ничего не меняет | ✅ прошёл | 0.5 с | [03-3-20-ispravit-polya-otmena-nichego-ne-me](ipad/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me.jpg) [03-3-20-ispravit-polya-otmena-nichego-ne-me-ves](ipad/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me-ves.jpg) |  |
| 4 | 3-20 Заполнить все поля | ✅ прошёл | 0.2 с | [04-3-20-zapolnit-vse-polya](ipad/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya.jpg) [04-3-20-zapolnit-vse-polya-ves](ipad/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya-ves.jpg) | поля «По-корейски» нет: в книге не выбран корейский |
| 5 | 3-20 «Сохранить»: видно на карточке и древе | ✅ прошёл | 0.4 с | [05-3-20-sohranit-vidno-na-kartochke-i-dreve](ipad/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve.jpg) [05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves](ipad/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves.jpg) |  |
| 6 | 3-21 Год 1700 | ✅ прошёл | 3.1 с | [06-3-21-god-1700](ipad/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700.jpg) [06-3-21-god-1700-ves](ipad/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700-ves.jpg) | на экране: ; лист открыт: true |
| 7 | 3-21 Умер раньше, чем родился | ✅ прошёл | 3.1 с | [07-3-21-umer-ran-she-chem-rodilsya](ipad/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya.jpg) [07-3-21-umer-ran-she-chem-rodilsya-ves](ipad/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya-ves.jpg) | на экране: ; лист открыт: true |
| 8 | 3-21 Пустое имя | ✅ прошёл | 2.9 с | [08-3-21-pustoe-imya](ipad/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya.jpg) [08-3-21-pustoe-imya-ves](ipad/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya-ves.jpg) | на экране: ; лист открыт: true |
| 9 | 3-21 Место длиннее 80 знаков | ✅ прошёл | 2.9 с | [09-3-21-mesto-dlinnee-80-znakov](ipad/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov.jpg) [09-3-21-mesto-dlinnee-80-znakov-ves](ipad/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov-ves.jpg) | в поле знаков: 80; на экране: ✓ Сохранили |
| 10 | 3-24 «Добавить» спит, пока нет имени, роли и «для кого» | ✅ прошёл | 0.3 с | [10-3-24-dobavit-spit-poka-net-imeni-roli-i](ipad/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i.jpg) [10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves](ipad/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves.jpg) |  |
| 11 | 3-24 Добавить сына: на древе, поля пусты | ✅ прошёл | 0.2 с | [11-3-24-dobavit-syna-na-dreve-polya-pusty](ipad/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty.jpg) [11-3-24-dobavit-syna-na-dreve-polya-pusty-ves](ipad/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty-ves.jpg) |  |
| 12 | 3-24 Такой уже есть: отказ | ✅ прошёл | 2.1 с | [12-3-24-takoy-uzhe-est-otkaz](ipad/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz.jpg) [12-3-24-takoy-uzhe-est-otkaz-ves](ipad/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz-ves.jpg) | на экране: «Мельник Остап» уже есть — найдите на древе или в «Ещё в рассказах» и нажмите «Поставить на место» |
| 13 | 3-22 «Это тот же человек…»: выбрать второго | ✅ прошёл | 0.8 с | [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo](ipad/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo.jpg) [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves](ipad/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves.jpg) |  |
| 14 | 3-22 «Объединить» → «Да, это один человек» | ✅ прошёл | 0.4 с | [14-3-22-ob-edinit-da-eto-odin-chelovek](ipad/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek.jpg) [14-3-22-ob-edinit-da-eto-odin-chelovek-ves](ipad/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek-ves.jpg) |  |
| 15 | 3-25 Добавить фото | ✅ прошёл | 0.9 с | [15-3-25-dobavit-foto](ipad/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto.jpg) [15-3-25-dobavit-foto-ves](ipad/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto-ves.jpg) |  |
| 16 | 3-25 «Другое фото» и «Убрать фото» на карточке | ✅ прошёл | 1.3 с | [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch](ipad/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch.jpg) [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves](ipad/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves.jpg) |  |
| 17 | 3-25 Файл не картинка: понятный отказ | ✅ прошёл | 2.0 с | [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz](ipad/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz.jpg) [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves](ipad/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves.jpg) |  |
| 18 | 3-25 «Убрать фото» | ✅ прошёл | 0.3 с | [18-3-25-ubrat-foto](ipad/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto.jpg) [18-3-25-ubrat-foto-ves](ipad/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto-ves.jpg) |  |
| 19 | 3-27 Читатель открывает карточку на древе | ✅ прошёл | 2.0 с | [19-3-27-chitatel-otkryvaet-kartochku-na-dre](ipad/b32-drevo-drevo-pravki-lyudey/19-3-27-chitatel-otkryvaet-kartochku-na-dre.jpg) |  |
| 20 | 3-27 Только смотреть | ✅ прошёл | 0.0 с | [20-3-27-tol-ko-smotret](ipad/b32-drevo-drevo-pravki-lyudey/20-3-27-tol-ko-smotret.jpg) |  |
| 21 | 3-17 Читатель у пустого древа: без «вручную» | ❌ упал | 21.6 с | [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal](ipad/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg) |  |

### ❌ Древо: правки людей — iPad, вертикально, попытка 2

Роль: владелец · папка `ipad/b32-drevo-drevo-pravki-lyudey-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга бабушки с людьми | ✅ прошёл | 1.0 с |  |  |
| 2 | 3-20 Карточка человека | ✅ прошёл | 0.8 с | [02-3-20-kartochka-cheloveka](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/02-3-20-kartochka-cheloveka.jpg) [02-3-20-kartochka-cheloveka-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/02-3-20-kartochka-cheloveka-ves.jpg) |  |
| 3 | 3-20 «Исправить»: поля, «Отмена» ничего не меняет | ✅ прошёл | 0.5 с | [03-3-20-ispravit-polya-otmena-nichego-ne-me](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/03-3-20-ispravit-polya-otmena-nichego-ne-me.jpg) [03-3-20-ispravit-polya-otmena-nichego-ne-me-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/03-3-20-ispravit-polya-otmena-nichego-ne-me-ves.jpg) |  |
| 4 | 3-20 Заполнить все поля | ✅ прошёл | 0.1 с | [04-3-20-zapolnit-vse-polya](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/04-3-20-zapolnit-vse-polya.jpg) [04-3-20-zapolnit-vse-polya-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/04-3-20-zapolnit-vse-polya-ves.jpg) | поля «По-корейски» нет: в книге не выбран корейский |
| 5 | 3-20 «Сохранить»: видно на карточке и древе | ✅ прошёл | 0.3 с | [05-3-20-sohranit-vidno-na-kartochke-i-dreve](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/05-3-20-sohranit-vidno-na-kartochke-i-dreve.jpg) [05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves.jpg) |  |
| 6 | 3-21 Год 1700 | ✅ прошёл | 2.9 с | [06-3-21-god-1700](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/06-3-21-god-1700.jpg) [06-3-21-god-1700-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/06-3-21-god-1700-ves.jpg) | на экране: ; лист открыт: true |
| 7 | 3-21 Умер раньше, чем родился | ✅ прошёл | 2.9 с | [07-3-21-umer-ran-she-chem-rodilsya](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/07-3-21-umer-ran-she-chem-rodilsya.jpg) [07-3-21-umer-ran-she-chem-rodilsya-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/07-3-21-umer-ran-she-chem-rodilsya-ves.jpg) | на экране: ; лист открыт: true |
| 8 | 3-21 Пустое имя | ✅ прошёл | 2.9 с | [08-3-21-pustoe-imya](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/08-3-21-pustoe-imya.jpg) [08-3-21-pustoe-imya-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/08-3-21-pustoe-imya-ves.jpg) | на экране: ; лист открыт: true |
| 9 | 3-21 Место длиннее 80 знаков | ✅ прошёл | 2.9 с | [09-3-21-mesto-dlinnee-80-znakov](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/09-3-21-mesto-dlinnee-80-znakov.jpg) [09-3-21-mesto-dlinnee-80-znakov-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/09-3-21-mesto-dlinnee-80-znakov-ves.jpg) | в поле знаков: 80; на экране: ✓ Сохранили |
| 10 | 3-24 «Добавить» спит, пока нет имени, роли и «для кого» | ✅ прошёл | 0.3 с | [10-3-24-dobavit-spit-poka-net-imeni-roli-i](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/10-3-24-dobavit-spit-poka-net-imeni-roli-i.jpg) [10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves.jpg) |  |
| 11 | 3-24 Добавить сына: на древе, поля пусты | ✅ прошёл | 0.2 с | [11-3-24-dobavit-syna-na-dreve-polya-pusty](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/11-3-24-dobavit-syna-na-dreve-polya-pusty.jpg) [11-3-24-dobavit-syna-na-dreve-polya-pusty-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/11-3-24-dobavit-syna-na-dreve-polya-pusty-ves.jpg) |  |
| 12 | 3-24 Такой уже есть: отказ | ✅ прошёл | 2.1 с | [12-3-24-takoy-uzhe-est-otkaz](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/12-3-24-takoy-uzhe-est-otkaz.jpg) [12-3-24-takoy-uzhe-est-otkaz-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/12-3-24-takoy-uzhe-est-otkaz-ves.jpg) | на экране: «Мельник Остап» уже есть — найдите на древе или в «Ещё в рассказах» и нажмите «Поставить на место» |
| 13 | 3-22 «Это тот же человек…»: выбрать второго | ✅ прошёл | 0.8 с | [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo.jpg) [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves.jpg) |  |
| 14 | 3-22 «Объединить» → «Да, это один человек» | ✅ прошёл | 0.5 с | [14-3-22-ob-edinit-da-eto-odin-chelovek](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/14-3-22-ob-edinit-da-eto-odin-chelovek.jpg) [14-3-22-ob-edinit-da-eto-odin-chelovek-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/14-3-22-ob-edinit-da-eto-odin-chelovek-ves.jpg) |  |
| 15 | 3-25 Добавить фото | ✅ прошёл | 0.9 с | [15-3-25-dobavit-foto](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/15-3-25-dobavit-foto.jpg) [15-3-25-dobavit-foto-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/15-3-25-dobavit-foto-ves.jpg) |  |
| 16 | 3-25 «Другое фото» и «Убрать фото» на карточке | ✅ прошёл | 1.3 с | [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch.jpg) [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves.jpg) |  |
| 17 | 3-25 Файл не картинка: понятный отказ | ✅ прошёл | 2.0 с | [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz.jpg) [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves.jpg) |  |
| 18 | 3-25 «Убрать фото» | ✅ прошёл | 0.2 с | [18-3-25-ubrat-foto](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/18-3-25-ubrat-foto.jpg) [18-3-25-ubrat-foto-ves](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/18-3-25-ubrat-foto-ves.jpg) |  |
| 19 | 3-27 Читатель открывает карточку на древе | ✅ прошёл | 1.8 с | [19-3-27-chitatel-otkryvaet-kartochku-na-dre](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/19-3-27-chitatel-otkryvaet-kartochku-na-dre.jpg) |  |
| 20 | 3-27 Только смотреть | ✅ прошёл | 0.0 с | [20-3-27-tol-ko-smotret](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/20-3-27-tol-ko-smotret.jpg) |  |
| 21 | 3-17 Читатель у пустого древа: без «вручную» | ❌ упал | 21.1 с | [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal](ipad/b32-drevo-drevo-pravki-lyudey-popytka-2/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg) |  |

### ❌ Древо: правки людей — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-drevo-pravki-lyudey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга бабушки с людьми | ✅ прошёл | 1.3 с |  |  |
| 2 | 3-20 Карточка человека | ✅ прошёл | 1.0 с | [02-3-20-kartochka-cheloveka](iphone/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka.jpg) [02-3-20-kartochka-cheloveka-ves](iphone/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka-ves.jpg) |  |
| 3 | 3-20 «Исправить»: поля, «Отмена» ничего не меняет | ✅ прошёл | 0.6 с | [03-3-20-ispravit-polya-otmena-nichego-ne-me](iphone/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me.jpg) [03-3-20-ispravit-polya-otmena-nichego-ne-me-ves](iphone/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me-ves.jpg) |  |
| 4 | 3-20 Заполнить все поля | ✅ прошёл | 0.3 с | [04-3-20-zapolnit-vse-polya](iphone/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya.jpg) [04-3-20-zapolnit-vse-polya-ves](iphone/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya-ves.jpg) | поля «По-корейски» нет: в книге не выбран корейский |
| 5 | 3-20 «Сохранить»: видно на карточке и древе | ✅ прошёл | 0.3 с | [05-3-20-sohranit-vidno-na-kartochke-i-dreve](iphone/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve.jpg) [05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves](iphone/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves.jpg) |  |
| 6 | 3-21 Год 1700 | ✅ прошёл | 3.2 с | [06-3-21-god-1700](iphone/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700.jpg) [06-3-21-god-1700-ves](iphone/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700-ves.jpg) | на экране: ; лист открыт: true |
| 7 | 3-21 Умер раньше, чем родился | ✅ прошёл | 3.2 с | [07-3-21-umer-ran-she-chem-rodilsya](iphone/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya.jpg) [07-3-21-umer-ran-she-chem-rodilsya-ves](iphone/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya-ves.jpg) | на экране: ; лист открыт: true |
| 8 | 3-21 Пустое имя | ✅ прошёл | 3.2 с | [08-3-21-pustoe-imya](iphone/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya.jpg) [08-3-21-pustoe-imya-ves](iphone/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya-ves.jpg) | на экране: ; лист открыт: true |
| 9 | 3-21 Место длиннее 80 знаков | ✅ прошёл | 3.0 с | [09-3-21-mesto-dlinnee-80-znakov](iphone/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov.jpg) [09-3-21-mesto-dlinnee-80-znakov-ves](iphone/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov-ves.jpg) | в поле знаков: 80; на экране: ✓ Сохранили |
| 10 | 3-24 «Добавить» спит, пока нет имени, роли и «для кого» | ✅ прошёл | 0.3 с | [10-3-24-dobavit-spit-poka-net-imeni-roli-i](iphone/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i.jpg) [10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves](iphone/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves.jpg) |  |
| 11 | 3-24 Добавить сына: на древе, поля пусты | ✅ прошёл | 0.2 с | [11-3-24-dobavit-syna-na-dreve-polya-pusty](iphone/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty.jpg) [11-3-24-dobavit-syna-na-dreve-polya-pusty-ves](iphone/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty-ves.jpg) |  |
| 12 | 3-24 Такой уже есть: отказ | ✅ прошёл | 2.1 с | [12-3-24-takoy-uzhe-est-otkaz](iphone/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz.jpg) [12-3-24-takoy-uzhe-est-otkaz-ves](iphone/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz-ves.jpg) | на экране: «Мельник Остап» уже есть — найдите на древе или в «Ещё в рассказах» и нажмите «Поставить на место» |
| 13 | 3-22 «Это тот же человек…»: выбрать второго | ✅ прошёл | 0.8 с | [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo](iphone/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo.jpg) [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves](iphone/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves.jpg) |  |
| 14 | 3-22 «Объединить» → «Да, это один человек» | ✅ прошёл | 0.5 с | [14-3-22-ob-edinit-da-eto-odin-chelovek](iphone/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek.jpg) [14-3-22-ob-edinit-da-eto-odin-chelovek-ves](iphone/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek-ves.jpg) |  |
| 15 | 3-25 Добавить фото | ✅ прошёл | 0.9 с | [15-3-25-dobavit-foto](iphone/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto.jpg) [15-3-25-dobavit-foto-ves](iphone/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto-ves.jpg) |  |
| 16 | 3-25 «Другое фото» и «Убрать фото» на карточке | ✅ прошёл | 1.3 с | [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch](iphone/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch.jpg) [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves](iphone/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves.jpg) |  |
| 17 | 3-25 Файл не картинка: понятный отказ | ✅ прошёл | 2.0 с | [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz](iphone/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz.jpg) [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves](iphone/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves.jpg) |  |
| 18 | 3-25 «Убрать фото» | ✅ прошёл | 0.2 с | [18-3-25-ubrat-foto](iphone/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto.jpg) [18-3-25-ubrat-foto-ves](iphone/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto-ves.jpg) |  |
| 19 | 3-27 Читатель открывает карточку на древе | ✅ прошёл | 1.9 с | [19-3-27-chitatel-otkryvaet-kartochku-na-dre](iphone/b32-drevo-drevo-pravki-lyudey/19-3-27-chitatel-otkryvaet-kartochku-na-dre.jpg) [19-3-27-chitatel-otkryvaet-kartochku-na-dre-ves](iphone/b32-drevo-drevo-pravki-lyudey/19-3-27-chitatel-otkryvaet-kartochku-na-dre-ves.jpg) |  |
| 20 | 3-27 Только смотреть | ✅ прошёл | 0.0 с | [20-3-27-tol-ko-smotret](iphone/b32-drevo-drevo-pravki-lyudey/20-3-27-tol-ko-smotret.jpg) [20-3-27-tol-ko-smotret-ves](iphone/b32-drevo-drevo-pravki-lyudey/20-3-27-tol-ko-smotret-ves.jpg) |  |
| 21 | 3-17 Читатель у пустого древа: без «вручную» | ❌ упал | 21.3 с | [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal](iphone/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg) [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves](iphone/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves.jpg) |  |

### ❌ Древо: правки людей — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-drevo-drevo-pravki-lyudey-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга бабушки с людьми | ✅ прошёл | 1.3 с |  |  |
| 2 | 3-20 Карточка человека | ✅ прошёл | 0.9 с | [02-3-20-kartochka-cheloveka](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/02-3-20-kartochka-cheloveka.jpg) [02-3-20-kartochka-cheloveka-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/02-3-20-kartochka-cheloveka-ves.jpg) |  |
| 3 | 3-20 «Исправить»: поля, «Отмена» ничего не меняет | ✅ прошёл | 0.5 с | [03-3-20-ispravit-polya-otmena-nichego-ne-me](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/03-3-20-ispravit-polya-otmena-nichego-ne-me.jpg) [03-3-20-ispravit-polya-otmena-nichego-ne-me-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/03-3-20-ispravit-polya-otmena-nichego-ne-me-ves.jpg) |  |
| 4 | 3-20 Заполнить все поля | ✅ прошёл | 0.2 с | [04-3-20-zapolnit-vse-polya](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/04-3-20-zapolnit-vse-polya.jpg) [04-3-20-zapolnit-vse-polya-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/04-3-20-zapolnit-vse-polya-ves.jpg) | поля «По-корейски» нет: в книге не выбран корейский |
| 5 | 3-20 «Сохранить»: видно на карточке и древе | ✅ прошёл | 0.3 с | [05-3-20-sohranit-vidno-na-kartochke-i-dreve](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/05-3-20-sohranit-vidno-na-kartochke-i-dreve.jpg) [05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves.jpg) |  |
| 6 | 3-21 Год 1700 | ✅ прошёл | 3.0 с | [06-3-21-god-1700](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/06-3-21-god-1700.jpg) [06-3-21-god-1700-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/06-3-21-god-1700-ves.jpg) | на экране: ; лист открыт: true |
| 7 | 3-21 Умер раньше, чем родился | ✅ прошёл | 3.0 с | [07-3-21-umer-ran-she-chem-rodilsya](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/07-3-21-umer-ran-she-chem-rodilsya.jpg) [07-3-21-umer-ran-she-chem-rodilsya-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/07-3-21-umer-ran-she-chem-rodilsya-ves.jpg) | на экране: ; лист открыт: true |
| 8 | 3-21 Пустое имя | ✅ прошёл | 3.0 с | [08-3-21-pustoe-imya](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/08-3-21-pustoe-imya.jpg) [08-3-21-pustoe-imya-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/08-3-21-pustoe-imya-ves.jpg) | на экране: ; лист открыт: true |
| 9 | 3-21 Место длиннее 80 знаков | ✅ прошёл | 3.0 с | [09-3-21-mesto-dlinnee-80-znakov](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/09-3-21-mesto-dlinnee-80-znakov.jpg) [09-3-21-mesto-dlinnee-80-znakov-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/09-3-21-mesto-dlinnee-80-znakov-ves.jpg) | в поле знаков: 80; на экране: ✓ Сохранили |
| 10 | 3-24 «Добавить» спит, пока нет имени, роли и «для кого» | ✅ прошёл | 0.3 с | [10-3-24-dobavit-spit-poka-net-imeni-roli-i](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/10-3-24-dobavit-spit-poka-net-imeni-roli-i.jpg) [10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves.jpg) |  |
| 11 | 3-24 Добавить сына: на древе, поля пусты | ✅ прошёл | 0.2 с | [11-3-24-dobavit-syna-na-dreve-polya-pusty](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/11-3-24-dobavit-syna-na-dreve-polya-pusty.jpg) [11-3-24-dobavit-syna-na-dreve-polya-pusty-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/11-3-24-dobavit-syna-na-dreve-polya-pusty-ves.jpg) |  |
| 12 | 3-24 Такой уже есть: отказ | ✅ прошёл | 2.1 с | [12-3-24-takoy-uzhe-est-otkaz](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/12-3-24-takoy-uzhe-est-otkaz.jpg) [12-3-24-takoy-uzhe-est-otkaz-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/12-3-24-takoy-uzhe-est-otkaz-ves.jpg) | на экране: «Мельник Остап» уже есть — найдите на древе или в «Ещё в рассказах» и нажмите «Поставить на место» |
| 13 | 3-22 «Это тот же человек…»: выбрать второго | ✅ прошёл | 0.8 с | [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo.jpg) [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves.jpg) |  |
| 14 | 3-22 «Объединить» → «Да, это один человек» | ✅ прошёл | 0.6 с | [14-3-22-ob-edinit-da-eto-odin-chelovek](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/14-3-22-ob-edinit-da-eto-odin-chelovek.jpg) [14-3-22-ob-edinit-da-eto-odin-chelovek-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/14-3-22-ob-edinit-da-eto-odin-chelovek-ves.jpg) |  |
| 15 | 3-25 Добавить фото | ✅ прошёл | 0.8 с | [15-3-25-dobavit-foto](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/15-3-25-dobavit-foto.jpg) [15-3-25-dobavit-foto-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/15-3-25-dobavit-foto-ves.jpg) |  |
| 16 | 3-25 «Другое фото» и «Убрать фото» на карточке | ✅ прошёл | 1.3 с | [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch.jpg) [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves.jpg) |  |
| 17 | 3-25 Файл не картинка: понятный отказ | ✅ прошёл | 2.0 с | [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz.jpg) [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves.jpg) |  |
| 18 | 3-25 «Убрать фото» | ✅ прошёл | 0.2 с | [18-3-25-ubrat-foto](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/18-3-25-ubrat-foto.jpg) [18-3-25-ubrat-foto-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/18-3-25-ubrat-foto-ves.jpg) |  |
| 19 | 3-27 Читатель открывает карточку на древе | ✅ прошёл | 1.9 с | [19-3-27-chitatel-otkryvaet-kartochku-na-dre](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/19-3-27-chitatel-otkryvaet-kartochku-na-dre.jpg) [19-3-27-chitatel-otkryvaet-kartochku-na-dre-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/19-3-27-chitatel-otkryvaet-kartochku-na-dre-ves.jpg) |  |
| 20 | 3-27 Только смотреть | ✅ прошёл | 0.0 с | [20-3-27-tol-ko-smotret](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/20-3-27-tol-ko-smotret.jpg) [20-3-27-tol-ko-smotret-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/20-3-27-tol-ko-smotret-ves.jpg) |  |
| 21 | 3-17 Читатель у пустого древа: без «вручную» | ❌ упал | 21.3 с | [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg) [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves](iphone/b32-drevo-drevo-pravki-lyudey-popytka-2/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves.jpg) |  |

### ✅ Древо: пустое и первая глава — Телефон Android, вертикально

Роль: рассказчик · папка `android/b32-drevo-drevo-pustoe-i-pervaya-glava`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга | ✅ прошёл | 0.5 с |  |  |
| 2 | 3-17 Древо без глав | ✅ прошёл | 0.1 с | [02-3-17-drevo-bez-glav](android/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav.jpg) [02-3-17-drevo-bez-glav-ves](android/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav-ves.jpg) | сказано про первую главу: 0; карточек на древе: 1 |
| 3 | 3-16 Записать первую главу | ✅ прошёл | 1.7 с | [03-3-16-zapisat-pervuyu-glavu](android/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu.jpg) [03-3-16-zapisat-pervuyu-glavu-ves](android/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu-ves.jpg) |  |
| 4 | 3-16 Люди из главы на древе | ✅ прошёл | 0.3 с | [04-3-16-lyudi-iz-glavy-na-dreve](android/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve.jpg) [04-3-16-lyudi-iz-glavy-na-dreve-ves](android/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve-ves.jpg) | на древе: П ПР-Родня и аккаунт Вымышленная Мария 📖 КНИГА · А Аппади ПАПА · О Омани МАМА |

### ✅ Древо: пустое и первая глава — Компьютер

Роль: рассказчик · папка `desktop/b32-drevo-drevo-pustoe-i-pervaya-glava`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга | ✅ прошёл | 0.5 с |  |  |
| 2 | 3-17 Древо без глав | ✅ прошёл | 0.1 с | [02-3-17-drevo-bez-glav](desktop/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav.jpg) [02-3-17-drevo-bez-glav-ves](desktop/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav-ves.jpg) | сказано про первую главу: 0; карточек на древе: 1 |
| 3 | 3-16 Записать первую главу | ✅ прошёл | 1.6 с | [03-3-16-zapisat-pervuyu-glavu](desktop/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu.jpg) [03-3-16-zapisat-pervuyu-glavu-ves](desktop/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu-ves.jpg) |  |
| 4 | 3-16 Люди из главы на древе | ✅ прошёл | 0.3 с | [04-3-16-lyudi-iz-glavy-na-dreve](desktop/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve.jpg) [04-3-16-lyudi-iz-glavy-na-dreve-ves](desktop/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve-ves.jpg) | на древе: П ПР-Родня и аккаунт Вымышленная Мария 📖 КНИГА · А Аппади ПАПА · О Омани МАМА |

### ✅ Древо: пустое и первая глава — iPad, вертикально

Роль: рассказчик · папка `ipad/b32-drevo-drevo-pustoe-i-pervaya-glava`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга | ✅ прошёл | 0.8 с |  |  |
| 2 | 3-17 Древо без глав | ✅ прошёл | 0.2 с | [02-3-17-drevo-bez-glav](ipad/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav.jpg) [02-3-17-drevo-bez-glav-ves](ipad/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav-ves.jpg) | сказано про первую главу: 0; карточек на древе: 1 |
| 3 | 3-16 Записать первую главу | ✅ прошёл | 2.6 с | [03-3-16-zapisat-pervuyu-glavu](ipad/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu.jpg) [03-3-16-zapisat-pervuyu-glavu-ves](ipad/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu-ves.jpg) |  |
| 4 | 3-16 Люди из главы на древе | ✅ прошёл | 0.7 с | [04-3-16-lyudi-iz-glavy-na-dreve](ipad/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve.jpg) [04-3-16-lyudi-iz-glavy-na-dreve-ves](ipad/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve-ves.jpg) | на древе: П ПР-Родня и аккаунт Вымышленная Мария 📖 КНИГА · А Аппади ПАПА · О Омани МАМА |

### ✅ Древо: пустое и первая глава — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-drevo-drevo-pustoe-i-pervaya-glava`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга | ✅ прошёл | 1.1 с |  |  |
| 2 | 3-17 Древо без глав | ✅ прошёл | 0.5 с | [02-3-17-drevo-bez-glav](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav.jpg) [02-3-17-drevo-bez-glav-ves](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav-ves.jpg) | сказано про первую главу: 0; карточек на древе: 1 |
| 3 | 3-16 Записать первую главу | ✅ прошёл | 3.4 с | [03-3-16-zapisat-pervuyu-glavu](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu.jpg) [03-3-16-zapisat-pervuyu-glavu-ves](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu-ves.jpg) |  |
| 4 | 3-16 Люди из главы на древе | ✅ прошёл | 0.8 с | [04-3-16-lyudi-iz-glavy-na-dreve](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve.jpg) [04-3-16-lyudi-iz-glavy-na-dreve-ves](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve-ves.jpg) | на древе: П ПР-Родня и аккаунт Вымышленная Мария 📖 КНИГА · А Аппади ПАПА · О Омани МАМА |

### ✅ Древо: смотреть и двигать — Телефон Android, вертикально

Роль: владелец · папка `android/b32-drevo-drevo-smotret-i-dvigat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Большая семья, 40 человек | ✅ прошёл | 0.5 с |  |  |
| 2 | 3-18 Древо открылось | ✅ прошёл | 0.1 с | [02-3-18-drevo-otkrylos](android/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos.jpg) [02-3-18-drevo-otkrylos-ves](android/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos-ves.jpg) |  |
| 3 | 3-18 «Всё древо» | ✅ прошёл | 0.0 с | [03-3-18-vse-drevo](android/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo.jpg) [03-3-18-vse-drevo-ves](android/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo-ves.jpg) | кнопки ниже 48 px (33): «Цой Валентин Владиславович, рассказчик, » 39, «Цой Владислав Константинович, папа, 1931» 39, «Ахметжанова Айгерим Серикбаевна, мама, 1» 39, «Ким Елизавета Александровна, жена, 1960» 39, «Цой Анастасия Валентиновна, дочь, 1982» 39 |
| 4 | 3-18 «Крупнее» дважды | ✅ прошёл | 0.1 с | [04-3-18-krupnee-dvazhdy](android/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy.jpg) [04-3-18-krupnee-dvazhdy-ves](android/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 18, «Показать ещё 1: семья Цой Игорь Владисла» 18, «Показать ещё 3: семья Цой Александра Кон» 18, «Показать ещё 1: семья Цой Борис Констант» 18, «Показать ещё 3: семья Ахметжанов Ерлан С» 18 |
| 5 | 3-18 Двигать пальцем | ✅ прошёл | 0.1 с | [05-3-18-dvigat-pal-cem](android/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem.jpg) [05-3-18-dvigat-pal-cem-ves](android/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 18, «Показать ещё 1: семья Цой Игорь Владисла» 18, «Показать ещё 3: семья Цой Александра Кон» 18, «Показать ещё 1: семья Цой Борис Констант» 18, «Показать ещё 3: семья Ахметжанов Ерлан С» 18 |
| 6 | 3-18 «Мельче» | ✅ прошёл | 0.0 с | [06-3-18-mel-che](android/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che.jpg) [06-3-18-mel-che-ves](android/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 14, «Показать ещё 1: семья Цой Игорь Владисла» 14, «Показать ещё 3: семья Цой Александра Кон» 14, «Показать ещё 1: семья Цой Борис Констант» 14, «Показать ещё 3: семья Ахметжанов Ерлан С» 14 |
| 7 | 3-18 «К рассказчику»: рассказчик в окне | ✅ прошёл | 0.6 с | [07-3-18-k-rasskazchiku-rasskazchik-v-okne](android/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne.jpg) [07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves](android/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves.jpg) |  |
| 8 | 3-19 «+ ещё N» раскрывает ветку | ✅ прошёл | 0.1 с | [08-3-19-esche-n-raskryvaet-vetku](android/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku.jpg) [08-3-19-esche-n-raskryvaet-vetku-ves](android/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku-ves.jpg) | свёрнутых веток: 5, карточек: 28; кнопки ниже 48 px (4): «Показать ещё 1: семья Цой Игорь Владисла» 47, «Показать ещё 3: семья Цой Александра Кон» 47, «Показать ещё 1: семья Цой Борис Констант» 47, «Показать ещё 3: семья Ахметжанов Ерлан С» 47 |
| 9 | 3-19 «покажите всех»: столько же, сколько в списке | ✅ прошёл | 0.2 с | [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko](android/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko.jpg) [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves](android/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves.jpg) | на древе 39, в списке 39, людей в базе 40 |
| 10 | 3-18 Карточка открывается из списка | ✅ прошёл | 0.4 с | [10-3-18-kartochka-otkryvaetsya-iz-spiska](android/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska.jpg) [10-3-18-kartochka-otkryvaetsya-iz-spiska-ves](android/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska-ves.jpg) |  |
| 11 | 3-32 PDF: страницы древа большой семьи | ✅ прошёл | 0.3 с | [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i](android/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i.jpg) [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves](android/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves.jpg) [11-pdf-str-01](android/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-01.jpg) [11-pdf-str-02](android/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-02.jpg) [11-pdf-str-03](android/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-03.jpg) [11-pdf-str-04](android/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-04.jpg) [11-pdf-str-05](android/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-05.jpg) [11-pdf-str-06](android/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-06.jpg) | PDF: страниц 6 |

### ✅ Древо: смотреть и двигать — Компьютер

Роль: владелец · папка `desktop/b32-drevo-drevo-smotret-i-dvigat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Большая семья, 40 человек | ✅ прошёл | 0.5 с |  |  |
| 2 | 3-18 Древо открылось | ✅ прошёл | 0.1 с | [02-3-18-drevo-otkrylos](desktop/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos.jpg) [02-3-18-drevo-otkrylos-ves](desktop/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 38, «Показать ещё 1: семья Цой Игорь Владисла» 38, «Показать ещё 3: семья Цой Александра Кон» 38, «Показать ещё 1: семья Цой Борис Констант» 38, «Показать ещё 3: семья Ахметжанов Ерлан С» 38 |
| 3 | 3-18 «Всё древо» | ✅ прошёл | 0.0 с | [03-3-18-vse-drevo](desktop/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo.jpg) [03-3-18-vse-drevo-ves](desktop/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 15, «Показать ещё 1: семья Цой Игорь Владисла» 15, «Показать ещё 3: семья Цой Александра Кон» 15, «Показать ещё 1: семья Цой Борис Констант» 15, «Показать ещё 3: семья Ахметжанов Ерлан С» 15 |
| 4 | 3-18 «Крупнее» дважды | ✅ прошёл | 0.1 с | [04-3-18-krupnee-dvazhdy](desktop/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy.jpg) [04-3-18-krupnee-dvazhdy-ves](desktop/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 24, «Показать ещё 1: семья Цой Игорь Владисла» 24, «Показать ещё 3: семья Цой Александра Кон» 24, «Показать ещё 1: семья Цой Борис Констант» 24, «Показать ещё 3: семья Ахметжанов Ерлан С» 24 |
| 5 | 3-18 Двигать пальцем | ✅ прошёл | 0.1 с | [05-3-18-dvigat-pal-cem](desktop/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem.jpg) [05-3-18-dvigat-pal-cem-ves](desktop/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 24, «Показать ещё 1: семья Цой Игорь Владисла» 24, «Показать ещё 3: семья Цой Александра Кон» 24, «Показать ещё 1: семья Цой Борис Констант» 24, «Показать ещё 3: семья Ахметжанов Ерлан С» 24 |
| 6 | 3-18 «Мельче» | ✅ прошёл | 0.0 с | [06-3-18-mel-che](desktop/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che.jpg) [06-3-18-mel-che-ves](desktop/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 19, «Показать ещё 1: семья Цой Игорь Владисла» 19, «Показать ещё 3: семья Цой Александра Кон» 19, «Показать ещё 1: семья Цой Борис Констант» 19, «Показать ещё 3: семья Ахметжанов Ерлан С» 19 |
| 7 | 3-18 «К рассказчику»: рассказчик в окне | ✅ прошёл | 0.6 с | [07-3-18-k-rasskazchiku-rasskazchik-v-okne](desktop/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne.jpg) [07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves](desktop/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 38, «Показать ещё 1: семья Цой Игорь Владисла» 38, «Показать ещё 3: семья Цой Александра Кон» 38, «Показать ещё 1: семья Цой Борис Констант» 38, «Показать ещё 3: семья Ахметжанов Ерлан С» 38 |
| 8 | 3-19 «+ ещё N» раскрывает ветку | ✅ прошёл | 0.1 с | [08-3-19-esche-n-raskryvaet-vetku](desktop/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku.jpg) [08-3-19-esche-n-raskryvaet-vetku-ves](desktop/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku-ves.jpg) | свёрнутых веток: 5, карточек: 28 |
| 9 | 3-19 «покажите всех»: столько же, сколько в списке | ✅ прошёл | 0.1 с | [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko](desktop/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko.jpg) [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves](desktop/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves.jpg) | на древе 39, в списке 39, людей в базе 40 |
| 10 | 3-18 Карточка открывается из списка | ✅ прошёл | 0.4 с | [10-3-18-kartochka-otkryvaetsya-iz-spiska](desktop/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska.jpg) [10-3-18-kartochka-otkryvaetsya-iz-spiska-ves](desktop/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska-ves.jpg) |  |
| 11 | 3-32 PDF: страницы древа большой семьи | ✅ прошёл | 0.2 с | [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i](desktop/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i.jpg) [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves](desktop/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves.jpg) [11-pdf-str-01](desktop/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-01.jpg) [11-pdf-str-02](desktop/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-02.jpg) [11-pdf-str-03](desktop/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-03.jpg) [11-pdf-str-04](desktop/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-04.jpg) [11-pdf-str-05](desktop/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-05.jpg) [11-pdf-str-06](desktop/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-06.jpg) | PDF: страниц 6 |

### ✅ Древо: смотреть и двигать — iPad, вертикально

Роль: владелец · папка `ipad/b32-drevo-drevo-smotret-i-dvigat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Большая семья, 40 человек | ✅ прошёл | 1.3 с |  |  |
| 2 | 3-18 Древо открылось | ✅ прошёл | 0.3 с | [02-3-18-drevo-otkrylos](ipad/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos.jpg) [02-3-18-drevo-otkrylos-ves](ipad/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 39, «Показать ещё 1: семья Цой Игорь Владисла» 39, «Показать ещё 3: семья Цой Александра Кон» 39, «Показать ещё 1: семья Цой Борис Констант» 39, «Показать ещё 3: семья Ахметжанов Ерлан С» 39 |
| 3 | 3-18 «Всё древо» | ✅ прошёл | 0.1 с | [03-3-18-vse-drevo](ipad/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo.jpg) [03-3-18-vse-drevo-ves](ipad/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 16, «Показать ещё 1: семья Цой Игорь Владисла» 16, «Показать ещё 3: семья Цой Александра Кон» 16, «Показать ещё 1: семья Цой Борис Констант» 16, «Показать ещё 3: семья Ахметжанов Ерлан С» 16 |
| 4 | 3-18 «Крупнее» дважды | ✅ прошёл | 0.2 с | [04-3-18-krupnee-dvazhdy](ipad/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy.jpg) [04-3-18-krupnee-dvazhdy-ves](ipad/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 24, «Показать ещё 1: семья Цой Игорь Владисла» 24, «Показать ещё 3: семья Цой Александра Кон» 24, «Показать ещё 1: семья Цой Борис Констант» 24, «Показать ещё 3: семья Ахметжанов Ерлан С» 24 |
| 5 | 3-18 Двигать пальцем | ✅ прошёл | 0.1 с | [05-3-18-dvigat-pal-cem](ipad/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem.jpg) [05-3-18-dvigat-pal-cem-ves](ipad/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 24, «Показать ещё 1: семья Цой Игорь Владисла» 24, «Показать ещё 3: семья Цой Александра Кон» 24, «Показать ещё 1: семья Цой Борис Констант» 24, «Показать ещё 3: семья Ахметжанов Ерлан С» 24 |
| 6 | 3-18 «Мельче» | ✅ прошёл | 0.1 с | [06-3-18-mel-che](ipad/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che.jpg) [06-3-18-mel-che-ves](ipad/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 20, «Показать ещё 1: семья Цой Игорь Владисла» 20, «Показать ещё 3: семья Цой Александра Кон» 20, «Показать ещё 1: семья Цой Борис Констант» 20, «Показать ещё 3: семья Ахметжанов Ерлан С» 20 |
| 7 | 3-18 «К рассказчику»: рассказчик в окне | ✅ прошёл | 0.7 с | [07-3-18-k-rasskazchiku-rasskazchik-v-okne](ipad/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne.jpg) [07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves](ipad/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 39, «Показать ещё 1: семья Цой Игорь Владисла» 39, «Показать ещё 3: семья Цой Александра Кон» 39, «Показать ещё 1: семья Цой Борис Констант» 39, «Показать ещё 3: семья Ахметжанов Ерлан С» 39 |
| 8 | 3-19 «+ ещё N» раскрывает ветку | ✅ прошёл | 0.1 с | [08-3-19-esche-n-raskryvaet-vetku](ipad/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku.jpg) [08-3-19-esche-n-raskryvaet-vetku-ves](ipad/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku-ves.jpg) | свёрнутых веток: 5, карточек: 28 |
| 9 | 3-19 «покажите всех»: столько же, сколько в списке | ✅ прошёл | 0.4 с | [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko](ipad/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko.jpg) [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves](ipad/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves.jpg) | на древе 39, в списке 39, людей в базе 40 |
| 10 | 3-18 Карточка открывается из списка | ✅ прошёл | 0.5 с | [10-3-18-kartochka-otkryvaetsya-iz-spiska](ipad/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska.jpg) [10-3-18-kartochka-otkryvaetsya-iz-spiska-ves](ipad/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska-ves.jpg) |  |
| 11 | 3-32 PDF: страницы древа большой семьи | ✅ прошёл | 0.4 с | [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i](ipad/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i.jpg) [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves](ipad/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves.jpg) [11-pdf-str-01](ipad/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-01.jpg) [11-pdf-str-02](ipad/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-02.jpg) [11-pdf-str-03](ipad/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-03.jpg) [11-pdf-str-04](ipad/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-04.jpg) [11-pdf-str-05](ipad/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-05.jpg) [11-pdf-str-06](ipad/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-06.jpg) | PDF: страниц 6 |

### ✅ Древо: смотреть и двигать — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-drevo-smotret-i-dvigat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Большая семья, 40 человек | ✅ прошёл | 1.6 с |  |  |
| 2 | 3-18 Древо открылось | ✅ прошёл | 0.5 с | [02-3-18-drevo-otkrylos](iphone/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos.jpg) [02-3-18-drevo-otkrylos-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 44, «Показать ещё 1: семья Цой Игорь Владисла» 44, «Показать ещё 3: семья Цой Александра Кон» 44, «Показать ещё 1: семья Цой Борис Констант» 44, «Показать ещё 3: семья Ахметжанов Ерлан С» 44 |
| 3 | 3-18 «Всё древо» | ✅ прошёл | 0.2 с | [03-3-18-vse-drevo](iphone/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo.jpg) [03-3-18-vse-drevo-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo-ves.jpg) | кнопки ниже 48 px (33): «Цой Валентин Владиславович, рассказчик, » 36, «Цой Владислав Константинович, папа, 1931» 36, «Ахметжанова Айгерим Серикбаевна, мама, 1» 36, «Ким Елизавета Александровна, жена, 1960» 36, «Цой Анастасия Валентиновна, дочь, 1982» 36 |
| 4 | 3-18 «Крупнее» дважды | ✅ прошёл | 0.5 с | [04-3-18-krupnee-dvazhdy](iphone/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy.jpg) [04-3-18-krupnee-dvazhdy-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 17, «Показать ещё 1: семья Цой Игорь Владисла» 17, «Показать ещё 3: семья Цой Александра Кон» 17, «Показать ещё 1: семья Цой Борис Констант» 17, «Показать ещё 3: семья Ахметжанов Ерлан С» 17 |
| 5 | 3-18 Двигать пальцем | ✅ прошёл | 0.1 с | [05-3-18-dvigat-pal-cem](iphone/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem.jpg) [05-3-18-dvigat-pal-cem-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 17, «Показать ещё 1: семья Цой Игорь Владисла» 17, «Показать ещё 3: семья Цой Александра Кон» 17, «Показать ещё 1: семья Цой Борис Констант» 17, «Показать ещё 3: семья Ахметжанов Ерлан С» 17 |
| 6 | 3-18 «Мельче» | ✅ прошёл | 0.3 с | [06-3-18-mel-che](iphone/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che.jpg) [06-3-18-mel-che-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che-ves.jpg) | кнопки ниже 48 px (33): «Цой Валентин Владиславович, рассказчик, » 46, «Цой Владислав Константинович, папа, 1931» 46, «Ахметжанова Айгерим Серикбаевна, мама, 1» 46, «Ким Елизавета Александровна, жена, 1960» 46, «Цой Анастасия Валентиновна, дочь, 1982» 46 |
| 7 | 3-18 «К рассказчику»: рассказчик в окне | ✅ прошёл | 0.9 с | [07-3-18-k-rasskazchiku-rasskazchik-v-okne](iphone/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne.jpg) [07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 44, «Показать ещё 1: семья Цой Игорь Владисла» 44, «Показать ещё 3: семья Цой Александра Кон» 44, «Показать ещё 1: семья Цой Борис Констант» 44, «Показать ещё 3: семья Ахметжанов Ерлан С» 44 |
| 8 | 3-19 «+ ещё N» раскрывает ветку | ✅ прошёл | 0.1 с | [08-3-19-esche-n-raskryvaet-vetku](iphone/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku.jpg) [08-3-19-esche-n-raskryvaet-vetku-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku-ves.jpg) | свёрнутых веток: 5, карточек: 28; кнопки ниже 48 px (4): «Показать ещё 1: семья Цой Игорь Владисла» 45, «Показать ещё 3: семья Цой Александра Кон» 45, «Показать ещё 1: семья Цой Борис Констант» 45, «Показать ещё 3: семья Ахметжанов Ерлан С» 45 |
| 9 | 3-19 «покажите всех»: столько же, сколько в списке | ✅ прошёл | 0.3 с | [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko](iphone/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko.jpg) [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves.jpg) | на древе 39, в списке 39, людей в базе 40 |
| 10 | 3-18 Карточка открывается из списка | ✅ прошёл | 0.5 с | [10-3-18-kartochka-otkryvaetsya-iz-spiska](iphone/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska.jpg) [10-3-18-kartochka-otkryvaetsya-iz-spiska-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska-ves.jpg) |  |
| 11 | 3-32 PDF: страницы древа большой семьи | ✅ прошёл | 0.6 с | [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i](iphone/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i.jpg) [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves.jpg) [11-pdf-str-01](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-01.jpg) [11-pdf-str-02](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-02.jpg) [11-pdf-str-03](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-03.jpg) [11-pdf-str-04](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-04.jpg) [11-pdf-str-05](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-05.jpg) [11-pdf-str-06](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-06.jpg) | PDF: страниц 6 |

### ✅ Настройки: имя, язык, напоминания, меню — Телефон Android, вертикально

Роль: владелец · папка `android/b32-akkaunt-nastroyki-imya-yazyk-napominan`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.5 с |  |  |
| 2 | 9-14 Меню с кружком | ✅ прошёл | 0.1 с | [02-9-14-menyu-s-kruzhkom](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom.jpg) [02-9-14-menyu-s-kruzhkom-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom-ves.jpg) |  |
| 3 | 9-14 «Настройки» | ✅ прошёл | 0.1 с | [03-9-14-nastroyki](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki.jpg) [03-9-14-nastroyki-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki-ves.jpg) |  |
| 4 | 9-14 Имя сохранено, буква в кружке новая | ✅ прошёл | 0.4 с | [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova.jpg) [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves.jpg) |  |
| 5 | 9-14 Слишком длинное имя: понятная ошибка | ✅ прошёл | 0.4 с | [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os.jpg) [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves.jpg) |  |
| 6 | 9-14 Запрещённые знаки: понятная ошибка | ✅ прошёл | 0.4 с | [06-9-14-zapreschennye-znaki-ponyatnaya-oshi](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi.jpg) [06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves.jpg) |  |
| 7 | 9-14 После ошибок имя прежнее | ✅ прошёл | 0.1 с | [07-9-14-posle-oshibok-imya-prezhnee](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee.jpg) [07-9-14-posle-oshibok-imya-prezhnee-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee-ves.jpg) |  |
| 8 | 9-17 «Отключить напоминания» | ✅ прошёл | 0.3 с | [08-9-17-otklyuchit-napominaniya](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya.jpg) [08-9-17-otklyuchit-napominaniya-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya-ves.jpg) |  |
| 9 | 9-17 На другом устройстве тоже отключены | ✅ прошёл | 1.2 с | [09-9-17-na-drugom-ustroystve-tozhe-otklyuch](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch.jpg) [09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves.jpg) |  |
| 10 | 9-17 «Включить напоминания» | ✅ прошёл | 0.1 с | [10-9-17-vklyuchit-napominaniya](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya.jpg) [10-9-17-vklyuchit-napominaniya-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya-ves.jpg) |  |
| 11 | 9-15 Язык интерфейса: қазақша | ✅ прошёл | 0.8 с | [11-9-15-yazyk-interfeysa-aza-sha](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha.jpg) [11-9-15-yazyk-interfeysa-aza-sha-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha-ves.jpg) |  |
| 12 | 9-15 Кабинет на казахском | ✅ прошёл | 0.1 с | [12-9-15-kabinet-na-kazahskom](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom.jpg) [12-9-15-kabinet-na-kazahskom-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom-ves.jpg) |  |
| 13 | 9-15 После выхода и входа язык тот же | ✅ прошёл | 1.1 с | [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe.jpg) [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves.jpg) |  |
| 14 | 9-15 Язык рассказа в книге не изменился | ✅ прошёл | 0.0 с |  | языки книги: ru |

### ✅ Настройки: имя, язык, напоминания, меню — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.5 с |  |  |
| 2 | 9-14 Меню с кружком | ✅ прошёл | 0.1 с | [02-9-14-menyu-s-kruzhkom](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom.jpg) [02-9-14-menyu-s-kruzhkom-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom-ves.jpg) |  |
| 3 | 9-14 «Настройки» | ✅ прошёл | 0.1 с | [03-9-14-nastroyki](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki.jpg) [03-9-14-nastroyki-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki-ves.jpg) |  |
| 4 | 9-14 Имя сохранено, буква в кружке новая | ✅ прошёл | 0.4 с | [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova.jpg) [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves.jpg) |  |
| 5 | 9-14 Слишком длинное имя: понятная ошибка | ✅ прошёл | 0.3 с | [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os.jpg) [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves.jpg) |  |
| 6 | 9-14 Запрещённые знаки: понятная ошибка | ✅ прошёл | 0.4 с | [06-9-14-zapreschennye-znaki-ponyatnaya-oshi](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi.jpg) [06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves.jpg) |  |
| 7 | 9-14 После ошибок имя прежнее | ✅ прошёл | 0.1 с | [07-9-14-posle-oshibok-imya-prezhnee](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee.jpg) [07-9-14-posle-oshibok-imya-prezhnee-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee-ves.jpg) |  |
| 8 | 9-17 «Отключить напоминания» | ✅ прошёл | 0.3 с | [08-9-17-otklyuchit-napominaniya](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya.jpg) [08-9-17-otklyuchit-napominaniya-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya-ves.jpg) |  |
| 9 | 9-17 На другом устройстве тоже отключены | ✅ прошёл | 1.2 с | [09-9-17-na-drugom-ustroystve-tozhe-otklyuch](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch.jpg) [09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves.jpg) |  |
| 10 | 9-17 «Включить напоминания» | ✅ прошёл | 0.1 с | [10-9-17-vklyuchit-napominaniya](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya.jpg) [10-9-17-vklyuchit-napominaniya-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya-ves.jpg) |  |
| 11 | 9-15 Язык интерфейса: қазақша | ✅ прошёл | 0.7 с | [11-9-15-yazyk-interfeysa-aza-sha](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha.jpg) [11-9-15-yazyk-interfeysa-aza-sha-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha-ves.jpg) |  |
| 12 | 9-15 Кабинет на казахском | ✅ прошёл | 0.1 с | [12-9-15-kabinet-na-kazahskom](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom.jpg) [12-9-15-kabinet-na-kazahskom-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom-ves.jpg) |  |
| 13 | 9-15 После выхода и входа язык тот же | ✅ прошёл | 1.1 с | [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe.jpg) [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves.jpg) |  |
| 14 | 9-15 Язык рассказа в книге не изменился | ✅ прошёл | 0.0 с |  | языки книги: ru |

### ✅ Настройки: имя, язык, напоминания, меню — iPad, вертикально

Роль: владелец · папка `ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 9-14 Меню с кружком | ✅ прошёл | 0.2 с | [02-9-14-menyu-s-kruzhkom](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom.jpg) [02-9-14-menyu-s-kruzhkom-ves](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom-ves.jpg) |  |
| 3 | 9-14 «Настройки» | ✅ прошёл | 0.2 с | [03-9-14-nastroyki](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki.jpg) [03-9-14-nastroyki-ves](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki-ves.jpg) |  |
| 4 | 9-14 Имя сохранено, буква в кружке новая | ✅ прошёл | 0.3 с | [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova.jpg) [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves.jpg) |  |
| 5 | 9-14 Слишком длинное имя: понятная ошибка | ✅ прошёл | 0.3 с | [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os.jpg) [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves.jpg) |  |
| 6 | 9-14 Запрещённые знаки: понятная ошибка | ✅ прошёл | 0.3 с | [06-9-14-zapreschennye-znaki-ponyatnaya-oshi](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi.jpg) [06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves.jpg) |  |
| 7 | 9-14 После ошибок имя прежнее | ✅ прошёл | 0.1 с | [07-9-14-posle-oshibok-imya-prezhnee](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee.jpg) [07-9-14-posle-oshibok-imya-prezhnee-ves](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee-ves.jpg) |  |
| 8 | 9-17 «Отключить напоминания» | ✅ прошёл | 0.4 с | [08-9-17-otklyuchit-napominaniya](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya.jpg) [08-9-17-otklyuchit-napominaniya-ves](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya-ves.jpg) |  |
| 9 | 9-17 На другом устройстве тоже отключены | ✅ прошёл | 1.3 с | [09-9-17-na-drugom-ustroystve-tozhe-otklyuch](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch.jpg) [09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves.jpg) |  |
| 10 | 9-17 «Включить напоминания» | ✅ прошёл | 0.1 с | [10-9-17-vklyuchit-napominaniya](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya.jpg) [10-9-17-vklyuchit-napominaniya-ves](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya-ves.jpg) |  |
| 11 | 9-15 Язык интерфейса: қазақша | ✅ прошёл | 1.0 с | [11-9-15-yazyk-interfeysa-aza-sha](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha.jpg) [11-9-15-yazyk-interfeysa-aza-sha-ves](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha-ves.jpg) |  |
| 12 | 9-15 Кабинет на казахском | ✅ прошёл | 0.2 с | [12-9-15-kabinet-na-kazahskom](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom.jpg) [12-9-15-kabinet-na-kazahskom-ves](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom-ves.jpg) |  |
| 13 | 9-15 После выхода и входа язык тот же | ✅ прошёл | 1.1 с | [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe.jpg) [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves](ipad/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves.jpg) |  |
| 14 | 9-15 Язык рассказа в книге не изменился | ✅ прошёл | 0.0 с |  | языки книги: ru |

### ✅ Настройки: имя, язык, напоминания, меню — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.1 с |  |  |
| 2 | 9-14 Меню с кружком | ✅ прошёл | 0.3 с | [02-9-14-menyu-s-kruzhkom](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom.jpg) [02-9-14-menyu-s-kruzhkom-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom-ves.jpg) |  |
| 3 | 9-14 «Настройки» | ✅ прошёл | 0.3 с | [03-9-14-nastroyki](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki.jpg) [03-9-14-nastroyki-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki-ves.jpg) |  |
| 4 | 9-14 Имя сохранено, буква в кружке новая | ✅ прошёл | 0.3 с | [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova.jpg) [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves.jpg) |  |
| 5 | 9-14 Слишком длинное имя: понятная ошибка | ✅ прошёл | 0.3 с | [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os.jpg) [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves.jpg) |  |
| 6 | 9-14 Запрещённые знаки: понятная ошибка | ✅ прошёл | 0.4 с | [06-9-14-zapreschennye-znaki-ponyatnaya-oshi](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi.jpg) [06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves.jpg) |  |
| 7 | 9-14 После ошибок имя прежнее | ✅ прошёл | 0.1 с | [07-9-14-posle-oshibok-imya-prezhnee](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee.jpg) [07-9-14-posle-oshibok-imya-prezhnee-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee-ves.jpg) |  |
| 8 | 9-17 «Отключить напоминания» | ✅ прошёл | 0.4 с | [08-9-17-otklyuchit-napominaniya](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya.jpg) [08-9-17-otklyuchit-napominaniya-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya-ves.jpg) |  |
| 9 | 9-17 На другом устройстве тоже отключены | ✅ прошёл | 1.4 с | [09-9-17-na-drugom-ustroystve-tozhe-otklyuch](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch.jpg) [09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves.jpg) |  |
| 10 | 9-17 «Включить напоминания» | ✅ прошёл | 0.1 с | [10-9-17-vklyuchit-napominaniya](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya.jpg) [10-9-17-vklyuchit-napominaniya-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya-ves.jpg) |  |
| 11 | 9-15 Язык интерфейса: қазақша | ✅ прошёл | 2.1 с | [11-9-15-yazyk-interfeysa-aza-sha](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha.jpg) [11-9-15-yazyk-interfeysa-aza-sha-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha-ves.jpg) |  |
| 12 | 9-15 Кабинет на казахском | ✅ прошёл | 0.2 с | [12-9-15-kabinet-na-kazahskom](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom.jpg) [12-9-15-kabinet-na-kazahskom-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom-ves.jpg) |  |
| 13 | 9-15 После выхода и входа язык тот же | ✅ прошёл | 1.1 с | [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe.jpg) [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves.jpg) |  |
| 14 | 9-15 Язык рассказа в книге не изменился | ✅ прошёл | 0.0 с |  | языки книги: ru |

### ✅ Несколько книг: переключатель — Телефон Android, вертикально

Роль: владелец · папка `android/b32-akkaunt-neskol-ko-knig-pereklyuchatel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая книга | ✅ прошёл | 0.5 с |  |  |
| 2 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 3 | 9-48 «Мои книги»: обе | ✅ прошёл | 0.1 с | [03-9-48-moi-knigi-obe](android/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe.jpg) [03-9-48-moi-knigi-obe-ves](android/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe-ves.jpg) |  |
| 4 | 9-48 Переключатель книг | ✅ прошёл | 0.1 с | [04-9-48-pereklyuchatel-knig](android/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig.jpg) [04-9-48-pereklyuchatel-knig-ves](android/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig-ves.jpg) |  |
| 5 | 9-48 Открылась другая книга, запись — в неё | ✅ прошёл | 0.1 с | [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee](android/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee.jpg) [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves](android/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves.jpg) |  |

### ✅ Несколько книг: переключатель — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая книга | ✅ прошёл | 0.6 с |  |  |
| 2 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 3 | 9-48 «Мои книги»: обе | ✅ прошёл | 0.1 с | [03-9-48-moi-knigi-obe](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe.jpg) [03-9-48-moi-knigi-obe-ves](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe-ves.jpg) |  |
| 4 | 9-48 Переключатель книг | ✅ прошёл | 0.2 с | [04-9-48-pereklyuchatel-knig](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig.jpg) [04-9-48-pereklyuchatel-knig-ves](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig-ves.jpg) |  |
| 5 | 9-48 Открылась другая книга, запись — в неё | ✅ прошёл | 0.1 с | [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee.jpg) [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves.jpg) |  |

### ✅ Несколько книг: переключатель — iPad, вертикально

Роль: владелец · папка `ipad/b32-akkaunt-neskol-ko-knig-pereklyuchatel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая книга | ✅ прошёл | 0.9 с |  |  |
| 2 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 3 | 9-48 «Мои книги»: обе | ✅ прошёл | 0.1 с | [03-9-48-moi-knigi-obe](ipad/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe.jpg) [03-9-48-moi-knigi-obe-ves](ipad/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe-ves.jpg) |  |
| 4 | 9-48 Переключатель книг | ✅ прошёл | 0.2 с | [04-9-48-pereklyuchatel-knig](ipad/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig.jpg) [04-9-48-pereklyuchatel-knig-ves](ipad/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig-ves.jpg) |  |
| 5 | 9-48 Открылась другая книга, запись — в неё | ✅ прошёл | 0.3 с | [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee](ipad/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee.jpg) [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves](ipad/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves.jpg) |  |

### ✅ Несколько книг: переключатель — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая книга | ✅ прошёл | 1.1 с |  |  |
| 2 | Вторая книга | ✅ прошёл | 0.2 с |  |  |
| 3 | 9-48 «Мои книги»: обе | ✅ прошёл | 0.2 с | [03-9-48-moi-knigi-obe](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe.jpg) [03-9-48-moi-knigi-obe-ves](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe-ves.jpg) |  |
| 4 | 9-48 Переключатель книг | ✅ прошёл | 0.3 с | [04-9-48-pereklyuchatel-knig](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig.jpg) [04-9-48-pereklyuchatel-knig-ves](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig-ves.jpg) |  |
| 5 | 9-48 Открылась другая книга, запись — в неё | ✅ прошёл | 0.4 с | [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee.jpg) [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves.jpg) |  |

### ✅ Отписка из письма — Телефон Android, вертикально

Роль: владелец · папка `android/b32-akkaunt-otpiska-iz-pis-ma`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.5 с |  |  |
| 2 | 9-18 Живая ссылка: «Напоминания отключены» без входа | ✅ прошёл | 0.1 с | [02-9-18-zhivaya-ssylka-napominaniya-otklyuc](android/b32-akkaunt-otpiska-iz-pis-ma/02-9-18-zhivaya-ssylka-napominaniya-otklyuc.jpg) |  |
| 3 | 9-18 В кабинете они и правда отключены | ✅ прошёл | 0.3 с | [03-9-18-v-kabinete-oni-i-pravda-otklyucheny](android/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny.jpg) [03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves](android/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves.jpg) |  |
| 4 | 9-18 Ссылка старше 90 дней: «Ссылка устарела» | ✅ прошёл | 0.1 с | [04-9-18-ssylka-starshe-90-dney-ssylka-ustar](android/b32-akkaunt-otpiska-iz-pis-ma/04-9-18-ssylka-starshe-90-dney-ssylka-ustar.jpg) |  |
| 5 | 9-18 «Открыть кабинет» | ✅ прошёл | 0.1 с | [05-9-18-otkryt-kabinet](android/b32-akkaunt-otpiska-iz-pis-ma/05-9-18-otkryt-kabinet.jpg) |  |

### ✅ Отписка из письма — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-otpiska-iz-pis-ma`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.5 с |  |  |
| 2 | 9-18 Живая ссылка: «Напоминания отключены» без входа | ✅ прошёл | 0.1 с | [02-9-18-zhivaya-ssylka-napominaniya-otklyuc](desktop/b32-akkaunt-otpiska-iz-pis-ma/02-9-18-zhivaya-ssylka-napominaniya-otklyuc.jpg) |  |
| 3 | 9-18 В кабинете они и правда отключены | ✅ прошёл | 0.3 с | [03-9-18-v-kabinete-oni-i-pravda-otklyucheny](desktop/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny.jpg) [03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves](desktop/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves.jpg) |  |
| 4 | 9-18 Ссылка старше 90 дней: «Ссылка устарела» | ✅ прошёл | 0.1 с | [04-9-18-ssylka-starshe-90-dney-ssylka-ustar](desktop/b32-akkaunt-otpiska-iz-pis-ma/04-9-18-ssylka-starshe-90-dney-ssylka-ustar.jpg) |  |
| 5 | 9-18 «Открыть кабинет» | ✅ прошёл | 0.1 с | [05-9-18-otkryt-kabinet](desktop/b32-akkaunt-otpiska-iz-pis-ma/05-9-18-otkryt-kabinet.jpg) |  |

### ✅ Отписка из письма — iPad, вертикально

Роль: владелец · папка `ipad/b32-akkaunt-otpiska-iz-pis-ma`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-18 Живая ссылка: «Напоминания отключены» без входа | ✅ прошёл | 0.2 с | [02-9-18-zhivaya-ssylka-napominaniya-otklyuc](ipad/b32-akkaunt-otpiska-iz-pis-ma/02-9-18-zhivaya-ssylka-napominaniya-otklyuc.jpg) |  |
| 3 | 9-18 В кабинете они и правда отключены | ✅ прошёл | 0.3 с | [03-9-18-v-kabinete-oni-i-pravda-otklyucheny](ipad/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny.jpg) [03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves](ipad/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves.jpg) |  |
| 4 | 9-18 Ссылка старше 90 дней: «Ссылка устарела» | ✅ прошёл | 0.1 с | [04-9-18-ssylka-starshe-90-dney-ssylka-ustar](ipad/b32-akkaunt-otpiska-iz-pis-ma/04-9-18-ssylka-starshe-90-dney-ssylka-ustar.jpg) |  |
| 5 | 9-18 «Открыть кабинет» | ✅ прошёл | 0.1 с | [05-9-18-otkryt-kabinet](ipad/b32-akkaunt-otpiska-iz-pis-ma/05-9-18-otkryt-kabinet.jpg) |  |

### ✅ Отписка из письма — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-otpiska-iz-pis-ma`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.1 с |  |  |
| 2 | 9-18 Живая ссылка: «Напоминания отключены» без входа | ✅ прошёл | 0.2 с | [02-9-18-zhivaya-ssylka-napominaniya-otklyuc](iphone/b32-akkaunt-otpiska-iz-pis-ma/02-9-18-zhivaya-ssylka-napominaniya-otklyuc.jpg) |  |
| 3 | 9-18 В кабинете они и правда отключены | ✅ прошёл | 0.3 с | [03-9-18-v-kabinete-oni-i-pravda-otklyucheny](iphone/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny.jpg) [03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves](iphone/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves.jpg) |  |
| 4 | 9-18 Ссылка старше 90 дней: «Ссылка устарела» | ✅ прошёл | 0.1 с | [04-9-18-ssylka-starshe-90-dney-ssylka-ustar](iphone/b32-akkaunt-otpiska-iz-pis-ma/04-9-18-ssylka-starshe-90-dney-ssylka-ustar.jpg) |  |
| 5 | 9-18 «Открыть кабинет» | ✅ прошёл | 0.1 с | [05-9-18-otkryt-kabinet](iphone/b32-akkaunt-otpiska-iz-pis-ma/05-9-18-otkryt-kabinet.jpg) |  |

### ✅ Смена почты: верные коды — Телефон Android, вертикально

Роль: владелец · папка `android/b32-akkaunt-smena-pochty-vernye-kody`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.5 с |  |  |
| 2 | 9-20 Оба кода верные: почта новая | ✅ прошёл | 0.5 с | [02-9-20-oba-koda-vernye-pochta-novaya](android/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya.jpg) [02-9-20-oba-koda-vernye-pochta-novaya-ves](android/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya-ves.jpg) |  |
| 3 | 9-20 Остальные устройства вышли | ✅ прошёл | 0.1 с |  |  |
| 4 | 9-20 По старой почте книг не видно | ✅ прошёл | 0.9 с | [04-9-20-po-staroy-pochte-knig-ne-vidno](android/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno.jpg) [04-9-20-po-staroy-pochte-knig-ne-vidno-ves](android/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno-ves.jpg) |  |
| 5 | 9-21 Почта вернула письмо: «смените адрес» | ✅ прошёл | 0.1 с | [05-9-21-pochta-vernula-pis-mo-smenite-adres](android/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres.jpg) [05-9-21-pochta-vernula-pis-mo-smenite-adres-ves](android/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres-ves.jpg) |  |
| 6 | 9-19 «Да, выйти везде»: просит вход | ✅ прошёл | 0.1 с | [06-9-19-da-vyyti-vezde-prosit-vhod](android/b32-akkaunt-smena-pochty-vernye-kody/06-9-19-da-vyyti-vezde-prosit-vhod.jpg) |  |
| 7 | 9-20 Вход по новой почте: книги на месте | ✅ прошёл | 0.9 с | [07-9-20-vhod-po-novoy-pochte-knigi-na-meste](android/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste.jpg) [07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves](android/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves.jpg) |  |

### ✅ Смена почты: верные коды — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-smena-pochty-vernye-kody`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.5 с |  |  |
| 2 | 9-20 Оба кода верные: почта новая | ✅ прошёл | 0.5 с | [02-9-20-oba-koda-vernye-pochta-novaya](desktop/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya.jpg) [02-9-20-oba-koda-vernye-pochta-novaya-ves](desktop/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya-ves.jpg) |  |
| 3 | 9-20 Остальные устройства вышли | ✅ прошёл | 0.1 с |  |  |
| 4 | 9-20 По старой почте книг не видно | ✅ прошёл | 0.9 с | [04-9-20-po-staroy-pochte-knig-ne-vidno](desktop/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno.jpg) [04-9-20-po-staroy-pochte-knig-ne-vidno-ves](desktop/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno-ves.jpg) |  |
| 5 | 9-21 Почта вернула письмо: «смените адрес» | ✅ прошёл | 0.1 с | [05-9-21-pochta-vernula-pis-mo-smenite-adres](desktop/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres.jpg) [05-9-21-pochta-vernula-pis-mo-smenite-adres-ves](desktop/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres-ves.jpg) |  |
| 6 | 9-19 «Да, выйти везде»: просит вход | ✅ прошёл | 0.1 с | [06-9-19-da-vyyti-vezde-prosit-vhod](desktop/b32-akkaunt-smena-pochty-vernye-kody/06-9-19-da-vyyti-vezde-prosit-vhod.jpg) |  |
| 7 | 9-20 Вход по новой почте: книги на месте | ✅ прошёл | 1.0 с | [07-9-20-vhod-po-novoy-pochte-knigi-na-meste](desktop/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste.jpg) [07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves](desktop/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves.jpg) |  |

### ✅ Смена почты: верные коды — iPad, вертикально

Роль: владелец · папка `ipad/b32-akkaunt-smena-pochty-vernye-kody`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-20 Оба кода верные: почта новая | ✅ прошёл | 0.6 с | [02-9-20-oba-koda-vernye-pochta-novaya](ipad/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya.jpg) [02-9-20-oba-koda-vernye-pochta-novaya-ves](ipad/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya-ves.jpg) |  |
| 3 | 9-20 Остальные устройства вышли | ✅ прошёл | 0.1 с |  |  |
| 4 | 9-20 По старой почте книг не видно | ✅ прошёл | 1.0 с | [04-9-20-po-staroy-pochte-knig-ne-vidno](ipad/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno.jpg) [04-9-20-po-staroy-pochte-knig-ne-vidno-ves](ipad/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno-ves.jpg) |  |
| 5 | 9-21 Почта вернула письмо: «смените адрес» | ✅ прошёл | 0.1 с | [05-9-21-pochta-vernula-pis-mo-smenite-adres](ipad/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres.jpg) [05-9-21-pochta-vernula-pis-mo-smenite-adres-ves](ipad/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres-ves.jpg) |  |
| 6 | 9-19 «Да, выйти везде»: просит вход | ✅ прошёл | 0.2 с | [06-9-19-da-vyyti-vezde-prosit-vhod](ipad/b32-akkaunt-smena-pochty-vernye-kody/06-9-19-da-vyyti-vezde-prosit-vhod.jpg) |  |
| 7 | 9-20 Вход по новой почте: книги на месте | ✅ прошёл | 1.0 с | [07-9-20-vhod-po-novoy-pochte-knigi-na-meste](ipad/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste.jpg) [07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves](ipad/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves.jpg) |  |

### ✅ Смена почты: верные коды — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-smena-pochty-vernye-kody`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.1 с |  |  |
| 2 | 9-20 Оба кода верные: почта новая | ✅ прошёл | 0.6 с | [02-9-20-oba-koda-vernye-pochta-novaya](iphone/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya.jpg) [02-9-20-oba-koda-vernye-pochta-novaya-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya-ves.jpg) |  |
| 3 | 9-20 Остальные устройства вышли | ✅ прошёл | 0.1 с |  |  |
| 4 | 9-20 По старой почте книг не видно | ✅ прошёл | 0.9 с | [04-9-20-po-staroy-pochte-knig-ne-vidno](iphone/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno.jpg) [04-9-20-po-staroy-pochte-knig-ne-vidno-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno-ves.jpg) |  |
| 5 | 9-21 Почта вернула письмо: «смените адрес» | ✅ прошёл | 0.1 с | [05-9-21-pochta-vernula-pis-mo-smenite-adres](iphone/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres.jpg) [05-9-21-pochta-vernula-pis-mo-smenite-adres-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres-ves.jpg) |  |
| 6 | 9-19 «Да, выйти везде»: просит вход | ✅ прошёл | 0.1 с | [06-9-19-da-vyyti-vezde-prosit-vhod](iphone/b32-akkaunt-smena-pochty-vernye-kody/06-9-19-da-vyyti-vezde-prosit-vhod.jpg) |  |
| 7 | 9-20 Вход по новой почте: книги на месте | ✅ прошёл | 1.0 с | [07-9-20-vhod-po-novoy-pochte-knigi-na-meste](iphone/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste.jpg) [07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves.jpg) |  |

### ✅ Сохранить книгу: владелец по ссылке — Телефон Android, вертикально

Роль: ссылка · папка `android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.1 с | [01-9-11-poloska-sdelat-menya-vladel-cem](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.1 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.4 с | [03-9-11-pochta-dlya-knigi](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.1 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.2 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 1 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ✅ прошёл | 0.0 с | [07-9-13-napishite-nam-est-kuda-nazhat](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.1 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.1 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ✅ Сохранить книгу: владелец по ссылке — Компьютер

Роль: ссылка · папка `desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.1 с | [01-9-11-poloska-sdelat-menya-vladel-cem](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.1 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.4 с | [03-9-11-pochta-dlya-knigi](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.1 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.2 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 1 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ✅ прошёл | 0.0 с | [07-9-13-napishite-nam-est-kuda-nazhat](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.1 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.1 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ✅ Сохранить книгу: владелец по ссылке — iPad, вертикально

Роль: ссылка · папка `ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.2 с | [01-9-11-poloska-sdelat-menya-vladel-cem](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.2 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.3 с | [03-9-11-pochta-dlya-knigi](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.3 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.3 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 1 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ✅ прошёл | 0.0 с | [07-9-13-napishite-nam-est-kuda-nazhat](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-ves](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.2 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.1 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](ipad/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ✅ Сохранить книгу: владелец по ссылке — iPhone, вертикально

Роль: ссылка · папка `iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.3 с | [01-9-11-poloska-sdelat-menya-vladel-cem](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.8 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.3 с | [03-9-11-pochta-dlya-knigi](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.3 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.4 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 1 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ✅ прошёл | 0.0 с | [07-9-13-napishite-nam-est-kuda-nazhat](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.2 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.2 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ✅ Удалить аккаунт — Телефон Android, вертикально

Роль: владелец · папка `android/b32-akkaunt-udalit-akkaunt`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.5 с |  |  |
| 2 | 9-45 Владельцу: сначала передать или удалить книгу | ✅ прошёл | 0.3 с | [02-9-45-vladel-cu-snachala-peredat-ili-udal](android/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal.jpg) [02-9-45-vladel-cu-snachala-peredat-ili-udal-ves](android/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal-ves.jpg) |  |
| 3 | 9-45 Ссылка «передать» ведёт к передаче книги | ✅ прошёл | 0.1 с | [03-9-45-ssylka-peredat-vedet-k-peredache-kn](android/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn.jpg) [03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves](android/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves.jpg) |  |
| 4 | 9-39 Книга передана соавтору | ✅ прошёл | 0.8 с | [04-9-39-kniga-peredana-soavtoru](android/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru.jpg) [04-9-39-kniga-peredana-soavtoru-ves](android/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru-ves.jpg) |  |
| 5 | 9-45 Без галочки не удаляет | ✅ прошёл | 1.3 с | [05-9-45-bez-galochki-ne-udalyaet](android/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet.jpg) [05-9-45-bez-galochki-ne-udalyaet-ves](android/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 6 | 9-45 Вход давно: сначала код | ✅ прошёл | 0.1 с | [06-9-45-vhod-davno-snachala-kod](android/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod.jpg) [06-9-45-vhod-davno-snachala-kod-ves](android/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod-ves.jpg) |  |
| 7 | 9-45 Аккаунт удалён | ✅ прошёл | 2.0 с | [07-9-45-akkaunt-udalen](android/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen.jpg) [07-9-45-akkaunt-udalen-ves](android/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen-ves.jpg) |  |
| 8 | 9-45 Кабинет закрыт, книга у нового владельца цела | ✅ прошёл | 0.1 с | [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade](android/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade.jpg) [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves](android/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves.jpg) |  |
| 9 | 9-46 Вход той же почтой: пустой аккаунт | ✅ прошёл | 0.9 с | [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt](android/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt.jpg) [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves](android/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves.jpg) |  |

### ✅ Удалить аккаунт — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-udalit-akkaunt`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 9-45 Владельцу: сначала передать или удалить книгу | ✅ прошёл | 0.3 с | [02-9-45-vladel-cu-snachala-peredat-ili-udal](desktop/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal.jpg) [02-9-45-vladel-cu-snachala-peredat-ili-udal-ves](desktop/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal-ves.jpg) |  |
| 3 | 9-45 Ссылка «передать» ведёт к передаче книги | ✅ прошёл | 0.1 с | [03-9-45-ssylka-peredat-vedet-k-peredache-kn](desktop/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn.jpg) [03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves](desktop/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves.jpg) |  |
| 4 | 9-39 Книга передана соавтору | ✅ прошёл | 0.8 с | [04-9-39-kniga-peredana-soavtoru](desktop/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru.jpg) [04-9-39-kniga-peredana-soavtoru-ves](desktop/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru-ves.jpg) |  |
| 5 | 9-45 Без галочки не удаляет | ✅ прошёл | 1.3 с | [05-9-45-bez-galochki-ne-udalyaet](desktop/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet.jpg) [05-9-45-bez-galochki-ne-udalyaet-ves](desktop/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 6 | 9-45 Вход давно: сначала код | ✅ прошёл | 0.1 с | [06-9-45-vhod-davno-snachala-kod](desktop/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod.jpg) [06-9-45-vhod-davno-snachala-kod-ves](desktop/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod-ves.jpg) |  |
| 7 | 9-45 Аккаунт удалён | ✅ прошёл | 2.0 с | [07-9-45-akkaunt-udalen](desktop/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen.jpg) [07-9-45-akkaunt-udalen-ves](desktop/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen-ves.jpg) |  |
| 8 | 9-45 Кабинет закрыт, книга у нового владельца цела | ✅ прошёл | 0.1 с | [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade](desktop/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade.jpg) [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves](desktop/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves.jpg) |  |
| 9 | 9-46 Вход той же почтой: пустой аккаунт | ✅ прошёл | 0.9 с | [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt](desktop/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt.jpg) [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves](desktop/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves.jpg) |  |

### ✅ Удалить аккаунт — iPad, вертикально

Роль: владелец · папка `ipad/b32-akkaunt-udalit-akkaunt`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-45 Владельцу: сначала передать или удалить книгу | ✅ прошёл | 0.3 с | [02-9-45-vladel-cu-snachala-peredat-ili-udal](ipad/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal.jpg) [02-9-45-vladel-cu-snachala-peredat-ili-udal-ves](ipad/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal-ves.jpg) |  |
| 3 | 9-45 Ссылка «передать» ведёт к передаче книги | ✅ прошёл | 0.1 с | [03-9-45-ssylka-peredat-vedet-k-peredache-kn](ipad/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn.jpg) [03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves](ipad/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves.jpg) |  |
| 4 | 9-39 Книга передана соавтору | ✅ прошёл | 1.0 с | [04-9-39-kniga-peredana-soavtoru](ipad/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru.jpg) [04-9-39-kniga-peredana-soavtoru-ves](ipad/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru-ves.jpg) |  |
| 5 | 9-45 Без галочки не удаляет | ✅ прошёл | 1.4 с | [05-9-45-bez-galochki-ne-udalyaet](ipad/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet.jpg) [05-9-45-bez-galochki-ne-udalyaet-ves](ipad/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 6 | 9-45 Вход давно: сначала код | ✅ прошёл | 0.1 с | [06-9-45-vhod-davno-snachala-kod](ipad/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod.jpg) [06-9-45-vhod-davno-snachala-kod-ves](ipad/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod-ves.jpg) |  |
| 7 | 9-45 Аккаунт удалён | ✅ прошёл | 2.1 с | [07-9-45-akkaunt-udalen](ipad/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen.jpg) [07-9-45-akkaunt-udalen-ves](ipad/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen-ves.jpg) |  |
| 8 | 9-45 Кабинет закрыт, книга у нового владельца цела | ✅ прошёл | 0.3 с | [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade](ipad/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade.jpg) [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves](ipad/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves.jpg) |  |
| 9 | 9-46 Вход той же почтой: пустой аккаунт | ✅ прошёл | 1.0 с | [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt](ipad/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt.jpg) [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves](ipad/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves.jpg) |  |

### ✅ Удалить аккаунт — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-udalit-akkaunt`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.1 с |  |  |
| 2 | 9-45 Владельцу: сначала передать или удалить книгу | ✅ прошёл | 0.3 с | [02-9-45-vladel-cu-snachala-peredat-ili-udal](iphone/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal.jpg) [02-9-45-vladel-cu-snachala-peredat-ili-udal-ves](iphone/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal-ves.jpg) |  |
| 3 | 9-45 Ссылка «передать» ведёт к передаче книги | ✅ прошёл | 0.1 с | [03-9-45-ssylka-peredat-vedet-k-peredache-kn](iphone/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn.jpg) [03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves](iphone/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves.jpg) |  |
| 4 | 9-39 Книга передана соавтору | ✅ прошёл | 0.8 с | [04-9-39-kniga-peredana-soavtoru](iphone/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru.jpg) [04-9-39-kniga-peredana-soavtoru-ves](iphone/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru-ves.jpg) |  |
| 5 | 9-45 Без галочки не удаляет | ✅ прошёл | 1.3 с | [05-9-45-bez-galochki-ne-udalyaet](iphone/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet.jpg) [05-9-45-bez-galochki-ne-udalyaet-ves](iphone/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 6 | 9-45 Вход давно: сначала код | ✅ прошёл | 0.1 с | [06-9-45-vhod-davno-snachala-kod](iphone/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod.jpg) [06-9-45-vhod-davno-snachala-kod-ves](iphone/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod-ves.jpg) |  |
| 7 | 9-45 Аккаунт удалён | ✅ прошёл | 2.2 с | [07-9-45-akkaunt-udalen](iphone/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen.jpg) [07-9-45-akkaunt-udalen-ves](iphone/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen-ves.jpg) |  |
| 8 | 9-45 Кабинет закрыт, книга у нового владельца цела | ✅ прошёл | 0.3 с | [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade](iphone/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade.jpg) [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves](iphone/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves.jpg) |  |
| 9 | 9-46 Вход той же почтой: пустой аккаунт | ✅ прошёл | 1.0 с | [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt](iphone/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt.jpg) [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves](iphone/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves.jpg) |  |

### ✅ Фото рассказчика: страница книги и древо — Телефон Android, вертикально

Роль: владелец · папка `android/b32-drevo-foto-rasskazchika-stranica-kni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 0.5 с |  |  |
| 2 | 3-26 Фото рассказчика на странице книги | ✅ прошёл | 0.4 с | [02-3-26-foto-rasskazchika-na-stranice-knigi](android/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi.jpg) [02-3-26-foto-rasskazchika-na-stranice-knigi-ves](android/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi-ves.jpg) |  |
| 3 | 3-26 То же фото у рассказчика на древе | ✅ прошёл | 0.4 с | [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve](android/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve.jpg) [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves](android/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves.jpg) |  |
| 4 | 3-26 Файл не картинка: понятный отказ на странице книги | ✅ прошёл | 0.3 с | [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na](android/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na.jpg) [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves](android/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves.jpg) |  |

### ✅ Фото рассказчика: страница книги и древо — Компьютер

Роль: владелец · папка `desktop/b32-drevo-foto-rasskazchika-stranica-kni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 0.6 с |  |  |
| 2 | 3-26 Фото рассказчика на странице книги | ✅ прошёл | 0.6 с | [02-3-26-foto-rasskazchika-na-stranice-knigi](desktop/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi.jpg) [02-3-26-foto-rasskazchika-na-stranice-knigi-ves](desktop/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi-ves.jpg) |  |
| 3 | 3-26 То же фото у рассказчика на древе | ✅ прошёл | 0.3 с | [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve](desktop/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve.jpg) [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves](desktop/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves.jpg) |  |
| 4 | 3-26 Файл не картинка: понятный отказ на странице книги | ✅ прошёл | 0.3 с | [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na](desktop/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na.jpg) [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves](desktop/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves.jpg) |  |

### ✅ Фото рассказчика: страница книги и древо — iPad, вертикально

Роль: владелец · папка `ipad/b32-drevo-foto-rasskazchika-stranica-kni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 1.4 с |  |  |
| 2 | 3-26 Фото рассказчика на странице книги | ✅ прошёл | 0.5 с | [02-3-26-foto-rasskazchika-na-stranice-knigi](ipad/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi.jpg) [02-3-26-foto-rasskazchika-na-stranice-knigi-ves](ipad/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi-ves.jpg) |  |
| 3 | 3-26 То же фото у рассказчика на древе | ✅ прошёл | 0.3 с | [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve](ipad/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve.jpg) [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves](ipad/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves.jpg) |  |
| 4 | 3-26 Файл не картинка: понятный отказ на странице книги | ✅ прошёл | 0.3 с | [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na](ipad/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na.jpg) [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves](ipad/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves.jpg) |  |

### ✅ Фото рассказчика: страница книги и древо — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-foto-rasskazchika-stranica-kni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 1.1 с |  |  |
| 2 | 3-26 Фото рассказчика на странице книги | ✅ прошёл | 0.6 с | [02-3-26-foto-rasskazchika-na-stranice-knigi](iphone/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi.jpg) [02-3-26-foto-rasskazchika-na-stranice-knigi-ves](iphone/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi-ves.jpg) |  |
| 3 | 3-26 То же фото у рассказчика на древе | ✅ прошёл | 0.4 с | [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve](iphone/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve.jpg) [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves](iphone/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves.jpg) |  |
| 4 | 3-26 Файл не картинка: понятный отказ на странице книги | ✅ прошёл | 0.4 с | [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na](iphone/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na.jpg) [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves](iphone/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves.jpg) |  |
