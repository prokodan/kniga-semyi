# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51789525407
- **Место:** mock
- **Версия продукта:** d6fbc4b
- **Сценарии с ветки:** pr2/progon-rodnya
- **Сценарий × устройство:** 48, прошло 45, не прошло 3

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Сохранить книгу: владелец по ссылке | android | 7. 9-13 «Напишите нам» — есть куда нажать | expect(locator).not.toHaveCount(expected) failed Locator:  getByTestId('owner-banner-notice').getByRole('link') Expected: not 0 Received: 0 Timeout:  20000ms Call log: | android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg |
| Сохранить книгу: владелец по ссылке | desktop | 7. 9-13 «Напишите нам» — есть куда нажать | expect(locator).not.toHaveCount(expected) failed Locator:  getByTestId('owner-banner-notice').getByRole('link') Expected: not 0 Received: 0 Timeout:  20000ms Call log: | desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg |
| Сохранить книгу: владелец по ссылке | iphone | 7. 9-13 «Напишите нам» — есть куда нажать | expect(locator).not.toHaveCount(expected) failed Locator:  getByTestId('owner-banner-notice').getByRole('link') Expected: not 0 Received: 0 Timeout:  20000ms Call log: | iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg |

## Все шаги

### ✅ Архив книги — Телефон Android, вертикально

Роль: владелец · папка `android/b32-kabinet-arhiv-knigi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-35 «Собрать архив»: идёт сборка | ✅ прошёл | 1.2 с | [02-9-35-sobrat-arhiv-idet-sborka](android/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka.jpg) [02-9-35-sobrat-arhiv-idet-sborka-ves](android/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka-ves.jpg) |  |
| 3 | 9-35 Архив готов, кнопка «Скачать архив» | ✅ прошёл | 0.3 с | [03-9-35-arhiv-gotov-knopka-skachat-arhiv](android/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv.jpg) [03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves](android/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves.jpg) |  |
| 4 | 9-35 В архиве глава и записи | ✅ прошёл | 0.0 с |  | в архиве: README.txt, chapters/ru/01-roots.md, ree.json |
| 5 | 9-35 9-37 Письмо «Архив вашей книги готов» | ✅ прошёл | 1.5 с |  |  |
| 6 | 9-36 Соавтор скачивает архив | ✅ прошёл | 0.3 с | [06-9-36-soavtor-skachivaet-arhiv](android/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv.jpg) [06-9-36-soavtor-skachivaet-arhiv-ves](android/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv-ves.jpg) |  |
| 7 | 9-35 Через 7 дней ссылка на архив не живёт | ✅ прошёл | 0.1 с | [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh](android/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh.jpg) [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves](android/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves.jpg) |  |
| 8 | 9-37 Архив не получился (слишком большая книга): причина и «Попробовать ещё раз» | ✅ прошёл | 0.4 с | [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s](android/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s.jpg) [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves](android/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves.jpg) |  |
| 9 | 9-37 Архив не получился (сбой сборки): причина и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr](android/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr.jpg) [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves](android/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves.jpg) |  |
| 10 | 11-24 Двойное нажатие «Собрать архив»: сборка одна | ✅ прошёл | 0.6 с | [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor](android/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor.jpg) [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves](android/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов.; заданий сборки в очереди: 0 |

### ✅ Архив книги — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-arhiv-knigi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 9-35 «Собрать архив»: идёт сборка | ✅ прошёл | 1.2 с | [02-9-35-sobrat-arhiv-idet-sborka](desktop/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka.jpg) [02-9-35-sobrat-arhiv-idet-sborka-ves](desktop/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka-ves.jpg) |  |
| 3 | 9-35 Архив готов, кнопка «Скачать архив» | ✅ прошёл | 0.3 с | [03-9-35-arhiv-gotov-knopka-skachat-arhiv](desktop/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv.jpg) [03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves](desktop/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves.jpg) |  |
| 4 | 9-35 В архиве глава и записи | ✅ прошёл | 0.0 с |  | в архиве: README.txt, chapters/ru/01-roots.md, tree.json |
| 5 | 9-35 9-37 Письмо «Архив вашей книги готов» | ✅ прошёл | 1.5 с |  |  |
| 6 | 9-36 Соавтор скачивает архив | ✅ прошёл | 0.4 с | [06-9-36-soavtor-skachivaet-arhiv](desktop/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv.jpg) [06-9-36-soavtor-skachivaet-arhiv-ves](desktop/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv-ves.jpg) |  |
| 7 | 9-35 Через 7 дней ссылка на архив не живёт | ✅ прошёл | 0.1 с | [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh](desktop/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh.jpg) [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves](desktop/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves.jpg) |  |
| 8 | 9-37 Архив не получился (слишком большая книга): причина и «Попробовать ещё раз» | ✅ прошёл | 0.4 с | [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s](desktop/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s.jpg) [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves](desktop/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves.jpg) |  |
| 9 | 9-37 Архив не получился (сбой сборки): причина и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr](desktop/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr.jpg) [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves](desktop/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves.jpg) |  |
| 10 | 11-24 Двойное нажатие «Собрать архив»: сборка одна | ✅ прошёл | 0.6 с | [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor](desktop/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor.jpg) [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves](desktop/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов.; заданий сборки в очереди: 0 |

### ✅ Архив книги — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-arhiv-knigi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.2 с |  |  |
| 2 | 9-35 «Собрать архив»: идёт сборка | ✅ прошёл | 1.2 с | [02-9-35-sobrat-arhiv-idet-sborka](iphone/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka.jpg) [02-9-35-sobrat-arhiv-idet-sborka-ves](iphone/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka-ves.jpg) |  |
| 3 | 9-35 Архив готов, кнопка «Скачать архив» | ✅ прошёл | 0.3 с | [03-9-35-arhiv-gotov-knopka-skachat-arhiv](iphone/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv.jpg) [03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves](iphone/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves.jpg) |  |
| 4 | 9-35 В архиве глава и записи | ✅ прошёл | 0.1 с |  | в архиве: README.txt, chapters/ru/01-roots.md, tree.json |
| 5 | 9-35 9-37 Письмо «Архив вашей книги готов» | ✅ прошёл | 1.5 с |  |  |
| 6 | 9-36 Соавтор скачивает архив | ✅ прошёл | 0.4 с | [06-9-36-soavtor-skachivaet-arhiv](iphone/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv.jpg) [06-9-36-soavtor-skachivaet-arhiv-ves](iphone/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv-ves.jpg) |  |
| 7 | 9-35 Через 7 дней ссылка на архив не живёт | ✅ прошёл | 0.1 с | [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh](iphone/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh.jpg) [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves](iphone/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves.jpg) |  |
| 8 | 9-37 Архив не получился (слишком большая книга): причина и «Попробовать ещё раз» | ✅ прошёл | 0.4 с | [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s](iphone/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s.jpg) [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves](iphone/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves.jpg) |  |
| 9 | 9-37 Архив не получился (сбой сборки): причина и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr](iphone/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr.jpg) [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves](iphone/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves.jpg) |  |
| 10 | 11-24 Двойное нажатие «Собрать архив»: сборка одна | ✅ прошёл | 0.6 с | [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor](iphone/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor.jpg) [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves](iphone/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов.; заданий сборки в очереди: 0 |

### ✅ Безопасность: сессии и смена почты — Телефон Android, вертикально

Роль: владелец · папка `android/b32-akkaunt-bezopasnost-sessii-i-smena-poc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-19 «Мои сессии»: два устройства | ✅ прошёл | 0.1 с | [02-9-19-moi-sessii-dva-ustroystva](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva.jpg) [02-9-19-moi-sessii-dva-ustroystva-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva-ves.jpg) |  |
| 3 | 9-19 Другое устройство закрыто: там просят вход | ✅ прошёл | 0.2 с | [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy.jpg) [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves.jpg) |  |
| 4 | 9-19 «Выйти везде», «Отмена»: ничего не изменилось | ✅ прошёл | 0.0 с | [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen.jpg) [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves.jpg) |  |
| 5 | 9-19 «Отмена» | ✅ прошёл | 0.1 с | [05-9-19-otmena](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena.jpg) [05-9-19-otmena-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena-ves.jpg) |  |
| 6 | 9-21 Своя же почта: понятный отказ | ✅ прошёл | 1.9 с | [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz.jpg) [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves.jpg) | Это уже почта вашего аккаунта. Введите другой адрес. |
| 7 | 9-21 Почта чужого аккаунта: отказ, почта прежняя | ✅ прошёл | 2.0 с | [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch.jpg) [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves.jpg) |  |
| 8 | 9-21 Почта прежняя | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-20 «Сменить почту»: коды на оба адреса | ✅ прошёл | 0.5 с | [09-9-20-smenit-pochtu-kody-na-oba-adresa](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa.jpg) [09-9-20-smenit-pochtu-kody-na-oba-adresa-ves](android/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa-ves.jpg) |  |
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
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-19 «Мои сессии»: два устройства | ✅ прошёл | 0.1 с | [02-9-19-moi-sessii-dva-ustroystva](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva.jpg) [02-9-19-moi-sessii-dva-ustroystva-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva-ves.jpg) |  |
| 3 | 9-19 Другое устройство закрыто: там просят вход | ✅ прошёл | 0.2 с | [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy.jpg) [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves.jpg) |  |
| 4 | 9-19 «Выйти везде», «Отмена»: ничего не изменилось | ✅ прошёл | 0.0 с | [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen.jpg) [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves.jpg) |  |
| 5 | 9-19 «Отмена» | ✅ прошёл | 0.2 с | [05-9-19-otmena](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena.jpg) [05-9-19-otmena-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena-ves.jpg) |  |
| 6 | 9-21 Своя же почта: понятный отказ | ✅ прошёл | 2.0 с | [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz.jpg) [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves.jpg) | Это уже почта вашего аккаунта. Введите другой адрес. |
| 7 | 9-21 Почта чужого аккаунта: отказ, почта прежняя | ✅ прошёл | 2.0 с | [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch.jpg) [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves.jpg) |  |
| 8 | 9-21 Почта прежняя | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-20 «Сменить почту»: коды на оба адреса | ✅ прошёл | 0.5 с | [09-9-20-smenit-pochtu-kody-na-oba-adresa](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa.jpg) [09-9-20-smenit-pochtu-kody-na-oba-adresa-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa-ves.jpg) |  |
| 10 | 9-21 Неверный код: понятный отказ | ✅ прошёл | 0.1 с | [10-9-21-nevernyy-kod-ponyatnyy-otkaz](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz.jpg) [10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves.jpg) |  |
| 11 | 9-21 «Не менять» | ✅ прошёл | 0.3 с | [11-9-21-ne-menyat](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat.jpg) [11-9-21-ne-menyat-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ Безопасность: сессии и смена почты — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.3 с |  |  |
| 2 | 9-19 «Мои сессии»: два устройства | ✅ прошёл | 0.2 с | [02-9-19-moi-sessii-dva-ustroystva](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva.jpg) [02-9-19-moi-sessii-dva-ustroystva-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva-ves.jpg) |  |
| 3 | 9-19 Другое устройство закрыто: там просят вход | ✅ прошёл | 0.2 с | [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy.jpg) [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves.jpg) |  |
| 4 | 9-19 «Выйти везде», «Отмена»: ничего не изменилось | ✅ прошёл | 0.0 с | [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen.jpg) [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves.jpg) |  |
| 5 | 9-19 «Отмена» | ✅ прошёл | 0.2 с | [05-9-19-otmena](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena.jpg) [05-9-19-otmena-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena-ves.jpg) |  |
| 6 | 9-21 Своя же почта: понятный отказ | ✅ прошёл | 1.9 с | [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz.jpg) [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves.jpg) | Это уже почта вашего аккаунта. Введите другой адрес. |
| 7 | 9-21 Почта чужого аккаунта: отказ, почта прежняя | ✅ прошёл | 2.0 с | [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch.jpg) [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves.jpg) |  |
| 8 | 9-21 Почта прежняя | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-20 «Сменить почту»: коды на оба адреса | ✅ прошёл | 0.6 с | [09-9-20-smenit-pochtu-kody-na-oba-adresa](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa.jpg) [09-9-20-smenit-pochtu-kody-na-oba-adresa-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa-ves.jpg) |  |
| 10 | 9-21 Неверный код: понятный отказ | ✅ прошёл | 0.1 с | [10-9-21-nevernyy-kod-ponyatnyy-otkaz](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz.jpg) [10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves.jpg) |  |
| 11 | 9-21 «Не менять» | ✅ прошёл | 0.4 с | [11-9-21-ne-menyat](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat.jpg) [11-9-21-ne-menyat-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ Все письма на шести языках — Телефон Android, вертикально

Роль: сотрудник · папка `android/b32-kabinet-vse-pis-ma-na-shesti-yazykah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход сотрудника | ✅ прошёл | 1.1 с |  |  |
| 2 | 9-54 Письма: ru, светлая тема | ✅ прошёл | 0.9 с | [02-9-54-pis-ma-ru-svetlaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema.jpg) [02-9-54-pis-ma-ru-svetlaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema-ves.jpg) | писем 46; замечаний нет |
| 3 | 9-54 Письма: ru, тёмная тема | ✅ прошёл | 0.7 с | [03-9-54-pis-ma-ru-temnaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema.jpg) [03-9-54-pis-ma-ru-temnaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema-ves.jpg) | писем 46; замечаний нет |
| 4 | 9-54 Письма: en, светлая тема | ✅ прошёл | 0.6 с | [04-9-54-pis-ma-en-svetlaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema.jpg) [04-9-54-pis-ma-en-svetlaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |
| 5 | 9-54 Письма: kk, светлая тема | ✅ прошёл | 0.9 с | [05-9-54-pis-ma-kk-svetlaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema.jpg) [05-9-54-pis-ma-kk-svetlaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema-ves.jpg) | писем 46; замечаний нет |
| 6 | 9-54 Письма: ko, светлая тема | ✅ прошёл | 0.8 с | [06-9-54-pis-ma-ko-svetlaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema.jpg) [06-9-54-pis-ma-ko-svetlaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |
| 7 | 9-54 Письма: ko, тёмная тема | ✅ прошёл | 0.7 с | [07-9-54-pis-ma-ko-temnaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema.jpg) [07-9-54-pis-ma-ko-temnaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |
| 8 | 9-54 Письма: uk, светлая тема | ✅ прошёл | 0.6 с | [08-9-54-pis-ma-uk-svetlaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema.jpg) [08-9-54-pis-ma-uk-svetlaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema-ves.jpg) | писем 46; замечаний нет |
| 9 | 9-54 Письма: tr, светлая тема | ✅ прошёл | 0.7 с | [09-9-54-pis-ma-tr-svetlaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema.jpg) [09-9-54-pis-ma-tr-svetlaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |

### ✅ Все письма на шести языках — Компьютер

Роль: сотрудник · папка `desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход сотрудника | ✅ прошёл | 1.2 с |  |  |
| 2 | 9-54 Письма: ru, светлая тема | ✅ прошёл | 0.8 с | [02-9-54-pis-ma-ru-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema.jpg) [02-9-54-pis-ma-ru-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema-ves.jpg) | писем 46; замечаний нет |
| 3 | 9-54 Письма: ru, тёмная тема | ✅ прошёл | 0.8 с | [03-9-54-pis-ma-ru-temnaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema.jpg) [03-9-54-pis-ma-ru-temnaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema-ves.jpg) | писем 46; замечаний нет |
| 4 | 9-54 Письма: en, светлая тема | ✅ прошёл | 0.7 с | [04-9-54-pis-ma-en-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema.jpg) [04-9-54-pis-ma-en-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |
| 5 | 9-54 Письма: kk, светлая тема | ✅ прошёл | 0.8 с | [05-9-54-pis-ma-kk-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema.jpg) [05-9-54-pis-ma-kk-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema-ves.jpg) | писем 46; замечаний нет |
| 6 | 9-54 Письма: ko, светлая тема | ✅ прошёл | 0.8 с | [06-9-54-pis-ma-ko-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema.jpg) [06-9-54-pis-ma-ko-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |
| 7 | 9-54 Письма: ko, тёмная тема | ✅ прошёл | 0.9 с | [07-9-54-pis-ma-ko-temnaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema.jpg) [07-9-54-pis-ma-ko-temnaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |
| 8 | 9-54 Письма: uk, светлая тема | ✅ прошёл | 0.7 с | [08-9-54-pis-ma-uk-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema.jpg) [08-9-54-pis-ma-uk-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema-ves.jpg) | писем 46; замечаний нет |
| 9 | 9-54 Письма: tr, светлая тема | ✅ прошёл | 0.9 с | [09-9-54-pis-ma-tr-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema.jpg) [09-9-54-pis-ma-tr-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |

### ✅ Все письма на шести языках — iPhone, вертикально

Роль: сотрудник · папка `iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход сотрудника | ✅ прошёл | 1.2 с |  |  |
| 2 | 9-54 Письма: ru, светлая тема | ✅ прошёл | 0.9 с | [02-9-54-pis-ma-ru-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema.jpg) [02-9-54-pis-ma-ru-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema-ves.jpg) | писем 46; замечаний нет |
| 3 | 9-54 Письма: ru, тёмная тема | ✅ прошёл | 0.6 с | [03-9-54-pis-ma-ru-temnaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema.jpg) [03-9-54-pis-ma-ru-temnaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema-ves.jpg) | писем 46; замечаний нет |
| 4 | 9-54 Письма: en, светлая тема | ✅ прошёл | 0.7 с | [04-9-54-pis-ma-en-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema.jpg) [04-9-54-pis-ma-en-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |
| 5 | 9-54 Письма: kk, светлая тема | ✅ прошёл | 0.7 с | [05-9-54-pis-ma-kk-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema.jpg) [05-9-54-pis-ma-kk-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema-ves.jpg) | писем 46; замечаний нет |
| 6 | 9-54 Письма: ko, светлая тема | ✅ прошёл | 0.8 с | [06-9-54-pis-ma-ko-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema.jpg) [06-9-54-pis-ma-ko-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |
| 7 | 9-54 Письма: ko, тёмная тема | ✅ прошёл | 0.6 с | [07-9-54-pis-ma-ko-temnaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema.jpg) [07-9-54-pis-ma-ko-temnaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |
| 8 | 9-54 Письма: uk, светлая тема | ✅ прошёл | 0.8 с | [08-9-54-pis-ma-uk-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema.jpg) [08-9-54-pis-ma-uk-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema-ves.jpg) | писем 46; замечаний нет |
| 9 | 9-54 Письма: tr, светлая тема | ✅ прошёл | 0.7 с | [09-9-54-pis-ma-tr-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema.jpg) [09-9-54-pis-ma-tr-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |

### ✅ Вход: коды, попытки, лимит — Телефон Android, вертикально

Роль: гость · папка `android/b32-akkaunt-vhod-kody-popytki-limit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-01 Кабинет без входа ведёт на «Вход» | ✅ прошёл | 0.9 с | [01-9-01-kabinet-bez-vhoda-vedet-na-vhod](android/b32-akkaunt-vhod-kody-popytki-limit/01-9-01-kabinet-bez-vhoda-vedet-na-vhod.jpg) |  |
| 2 | 9-01 Почта, «Получить код»: шесть цифр | ✅ прошёл | 0.2 с | [02-9-01-pochta-poluchit-kod-shest-cifr](android/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr.jpg) [02-9-01-pochta-poluchit-kod-shest-cifr-ves](android/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr-ves.jpg) |  |
| 3 | 9-01 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.1 с | [03-9-01-nevernyy-kod-ostalos-popytok-4](android/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4.jpg) [03-9-01-nevernyy-kod-ostalos-popytok-4-ves](android/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 4 | 9-03 Пять неверных: «Попытки закончились» | ✅ прошёл | 0.3 с | [04-9-03-pyat-nevernyh-popytki-zakonchilis](android/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis.jpg) [04-9-03-pyat-nevernyh-popytki-zakonchilis-ves](android/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis-ves.jpg) |  |
| 5 | 9-03 «Отправить код ещё раз»: пришёл новый | ✅ прошёл | 58.8 с | [05-9-03-otpravit-kod-esche-raz-prishel-novy](android/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy.jpg) [05-9-03-otpravit-kod-esche-raz-prishel-novy-ves](android/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy-ves.jpg) |  |
| 6 | 9-03 Прежний код погас | ✅ прошёл | 0.0 с | [06-9-03-prezhniy-kod-pogas](android/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas.jpg) [06-9-03-prezhniy-kod-pogas-ves](android/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas-ves.jpg) |  |
| 7 | 9-03 11-53 Код старше 10 минут: «Код устарел» | ✅ прошёл | 0.1 с | [07-9-03-11-53-kod-starshe-10-minut-kod-usta](android/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta.jpg) [07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves](android/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves.jpg) |  |
| 8 | 9-03 «Другая почта» возвращает к почте | ✅ прошёл | 0.0 с | [08-9-03-drugaya-pochta-vozvraschaet-k-pocht](android/b32-akkaunt-vhod-kody-popytki-limit/08-9-03-drugaya-pochta-vozvraschaet-k-pocht.jpg) |  |
| 9 | 9-01 Верный код: вошли в кабинет | ✅ прошёл | 1.0 с | [09-9-01-vernyy-kod-voshli-v-kabinet](android/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet.jpg) [09-9-01-vernyy-kod-voshli-v-kabinet-ves](android/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet-ves.jpg) |  |
| 10 | 9-10 Без центра и без книг: «Мои книги» | ✅ прошёл | 0.1 с | [10-9-10-bez-centra-i-bez-knig-moi-knigi](android/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi.jpg) [10-9-10-bez-centra-i-bez-knig-moi-knigi-ves](android/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi-ves.jpg) |  |
| 11 | 9-04 Знакомая и незнакомая почта: ответ одинаковый | ✅ прошёл | 0.9 с | [11-9-04-znakomaya-i-neznakomaya-pochta-otve](android/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve.jpg) [11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves](android/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves.jpg) |  |
| 12 | 9-03 Больше пяти писем за час: понятный отказ | ✅ прошёл | 2.5 с |  | строка лимита: id,scope,key_hash,created_at; Слишком часто. Попробуйте через 60 мин. |
| 13 | 9-03 Как выглядит отказ по лимиту | ✅ прошёл | 0.0 с | [13-9-03-kak-vyglyadit-otkaz-po-limitu](android/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu.jpg) |  |
| 14 | 9-08 Google не настроен: кнопки «Войти через Google» нет | ✅ прошёл | 0.3 с |  |  |
| 15 | 11-35 Двойное нажатие «Получить код»: код один | ✅ прошёл | 1.6 с | [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod](android/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod.jpg) [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves](android/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ Вход: коды, попытки, лимит — Компьютер

Роль: гость · папка `desktop/b32-akkaunt-vhod-kody-popytki-limit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-01 Кабинет без входа ведёт на «Вход» | ✅ прошёл | 0.9 с | [01-9-01-kabinet-bez-vhoda-vedet-na-vhod](desktop/b32-akkaunt-vhod-kody-popytki-limit/01-9-01-kabinet-bez-vhoda-vedet-na-vhod.jpg) |  |
| 2 | 9-01 Почта, «Получить код»: шесть цифр | ✅ прошёл | 0.2 с | [02-9-01-pochta-poluchit-kod-shest-cifr](desktop/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr.jpg) |  |
| 3 | 9-01 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.1 с | [03-9-01-nevernyy-kod-ostalos-popytok-4](desktop/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4.jpg) [03-9-01-nevernyy-kod-ostalos-popytok-4-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 4 | 9-03 Пять неверных: «Попытки закончились» | ✅ прошёл | 0.4 с | [04-9-03-pyat-nevernyh-popytki-zakonchilis](desktop/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis.jpg) [04-9-03-pyat-nevernyh-popytki-zakonchilis-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis-ves.jpg) |  |
| 5 | 9-03 «Отправить код ещё раз»: пришёл новый | ✅ прошёл | 58.9 с | [05-9-03-otpravit-kod-esche-raz-prishel-novy](desktop/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy.jpg) |  |
| 6 | 9-03 Прежний код погас | ✅ прошёл | 0.0 с | [06-9-03-prezhniy-kod-pogas](desktop/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas.jpg) [06-9-03-prezhniy-kod-pogas-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas-ves.jpg) |  |
| 7 | 9-03 11-53 Код старше 10 минут: «Код устарел» | ✅ прошёл | 0.1 с | [07-9-03-11-53-kod-starshe-10-minut-kod-usta](desktop/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta.jpg) [07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves.jpg) |  |
| 8 | 9-03 «Другая почта» возвращает к почте | ✅ прошёл | 0.1 с | [08-9-03-drugaya-pochta-vozvraschaet-k-pocht](desktop/b32-akkaunt-vhod-kody-popytki-limit/08-9-03-drugaya-pochta-vozvraschaet-k-pocht.jpg) |  |
| 9 | 9-01 Верный код: вошли в кабинет | ✅ прошёл | 1.0 с | [09-9-01-vernyy-kod-voshli-v-kabinet](desktop/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet.jpg) [09-9-01-vernyy-kod-voshli-v-kabinet-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet-ves.jpg) |  |
| 10 | 9-10 Без центра и без книг: «Мои книги» | ✅ прошёл | 0.2 с | [10-9-10-bez-centra-i-bez-knig-moi-knigi](desktop/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi.jpg) [10-9-10-bez-centra-i-bez-knig-moi-knigi-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi-ves.jpg) |  |
| 11 | 9-04 Знакомая и незнакомая почта: ответ одинаковый | ✅ прошёл | 1.0 с | [11-9-04-znakomaya-i-neznakomaya-pochta-otve](desktop/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve.jpg) [11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves.jpg) |  |
| 12 | 9-03 Больше пяти писем за час: понятный отказ | ✅ прошёл | 2.6 с |  | строка лимита: id,scope,key_hash,created_at; Слишком часто. Попробуйте через 60 мин. |
| 13 | 9-03 Как выглядит отказ по лимиту | ✅ прошёл | 0.0 с | [13-9-03-kak-vyglyadit-otkaz-po-limitu](desktop/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu.jpg) |  |
| 14 | 9-08 Google не настроен: кнопки «Войти через Google» нет | ✅ прошёл | 0.3 с |  |  |
| 15 | 11-35 Двойное нажатие «Получить код»: код один | ✅ прошёл | 1.5 с | [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod](desktop/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod.jpg) [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ Вход: коды, попытки, лимит — iPhone, вертикально

Роль: гость · папка `iphone/b32-akkaunt-vhod-kody-popytki-limit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-01 Кабинет без входа ведёт на «Вход» | ✅ прошёл | 0.6 с | [01-9-01-kabinet-bez-vhoda-vedet-na-vhod](iphone/b32-akkaunt-vhod-kody-popytki-limit/01-9-01-kabinet-bez-vhoda-vedet-na-vhod.jpg) |  |
| 2 | 9-01 Почта, «Получить код»: шесть цифр | ✅ прошёл | 0.1 с | [02-9-01-pochta-poluchit-kod-shest-cifr](iphone/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr.jpg) [02-9-01-pochta-poluchit-kod-shest-cifr-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr-ves.jpg) |  |
| 3 | 9-01 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.1 с | [03-9-01-nevernyy-kod-ostalos-popytok-4](iphone/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4.jpg) [03-9-01-nevernyy-kod-ostalos-popytok-4-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 4 | 9-03 Пять неверных: «Попытки закончились» | ✅ прошёл | 0.4 с | [04-9-03-pyat-nevernyh-popytki-zakonchilis](iphone/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis.jpg) [04-9-03-pyat-nevernyh-popytki-zakonchilis-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis-ves.jpg) |  |
| 5 | 9-03 «Отправить код ещё раз»: пришёл новый | ✅ прошёл | 58.8 с | [05-9-03-otpravit-kod-esche-raz-prishel-novy](iphone/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy.jpg) [05-9-03-otpravit-kod-esche-raz-prishel-novy-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy-ves.jpg) |  |
| 6 | 9-03 Прежний код погас | ✅ прошёл | 0.1 с | [06-9-03-prezhniy-kod-pogas](iphone/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas.jpg) [06-9-03-prezhniy-kod-pogas-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas-ves.jpg) |  |
| 7 | 9-03 11-53 Код старше 10 минут: «Код устарел» | ✅ прошёл | 0.1 с | [07-9-03-11-53-kod-starshe-10-minut-kod-usta](iphone/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta.jpg) [07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves.jpg) |  |
| 8 | 9-03 «Другая почта» возвращает к почте | ✅ прошёл | 0.1 с | [08-9-03-drugaya-pochta-vozvraschaet-k-pocht](iphone/b32-akkaunt-vhod-kody-popytki-limit/08-9-03-drugaya-pochta-vozvraschaet-k-pocht.jpg) |  |
| 9 | 9-01 Верный код: вошли в кабинет | ✅ прошёл | 1.0 с | [09-9-01-vernyy-kod-voshli-v-kabinet](iphone/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet.jpg) [09-9-01-vernyy-kod-voshli-v-kabinet-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet-ves.jpg) |  |
| 10 | 9-10 Без центра и без книг: «Мои книги» | ✅ прошёл | 0.2 с | [10-9-10-bez-centra-i-bez-knig-moi-knigi](iphone/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi.jpg) [10-9-10-bez-centra-i-bez-knig-moi-knigi-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi-ves.jpg) |  |
| 11 | 9-04 Знакомая и незнакомая почта: ответ одинаковый | ✅ прошёл | 1.3 с | [11-9-04-znakomaya-i-neznakomaya-pochta-otve](iphone/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve.jpg) [11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves.jpg) |  |
| 12 | 9-03 Больше пяти писем за час: понятный отказ | ✅ прошёл | 3.1 с |  | строка лимита: id,scope,key_hash,created_at; Слишком часто. Попробуйте через 60 мин. |
| 13 | 9-03 Как выглядит отказ по лимиту | ✅ прошёл | 0.0 с | [13-9-03-kak-vyglyadit-otkaz-po-limitu](iphone/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu.jpg) [13-9-03-kak-vyglyadit-otkaz-po-limitu-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu-ves.jpg) |  |
| 14 | 9-08 Google не настроен: кнопки «Войти через Google» нет | ✅ прошёл | 0.5 с |  |  |
| 15 | 11-35 Двойное нажатие «Получить код»: код один | ✅ прошёл | 1.9 с | [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod](iphone/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod.jpg) [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ Настройки: имя, язык, напоминания, меню — Телефон Android, вертикально

Роль: владелец · папка `android/b32-akkaunt-nastroyki-imya-yazyk-napominan`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-14 Меню с кружком | ✅ прошёл | 0.2 с | [02-9-14-menyu-s-kruzhkom](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom.jpg) [02-9-14-menyu-s-kruzhkom-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom-ves.jpg) |  |
| 3 | 9-14 «Настройки» | ✅ прошёл | 0.1 с | [03-9-14-nastroyki](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki.jpg) [03-9-14-nastroyki-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki-ves.jpg) |  |
| 4 | 9-14 Имя сохранено, буква в кружке новая | ✅ прошёл | 0.5 с | [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova.jpg) [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves.jpg) |  |
| 5 | 9-14 Слишком длинное имя: понятная ошибка | ✅ прошёл | 0.4 с | [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os.jpg) [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves.jpg) |  |
| 6 | 9-14 Запрещённые знаки: понятная ошибка | ✅ прошёл | 0.4 с | [06-9-14-zapreschennye-znaki-ponyatnaya-oshi](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi.jpg) [06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves.jpg) |  |
| 7 | 9-14 После ошибок имя прежнее | ✅ прошёл | 0.1 с | [07-9-14-posle-oshibok-imya-prezhnee](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee.jpg) [07-9-14-posle-oshibok-imya-prezhnee-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee-ves.jpg) |  |
| 8 | 9-17 «Отключить напоминания» | ✅ прошёл | 0.3 с | [08-9-17-otklyuchit-napominaniya](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya.jpg) [08-9-17-otklyuchit-napominaniya-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya-ves.jpg) |  |
| 9 | 9-17 На другом устройстве тоже отключены | ✅ прошёл | 1.3 с | [09-9-17-na-drugom-ustroystve-tozhe-otklyuch](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch.jpg) [09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves.jpg) |  |
| 10 | 9-17 «Включить напоминания» | ✅ прошёл | 0.1 с | [10-9-17-vklyuchit-napominaniya](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya.jpg) [10-9-17-vklyuchit-napominaniya-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya-ves.jpg) |  |
| 11 | 9-15 Язык интерфейса: қазақша | ✅ прошёл | 0.8 с | [11-9-15-yazyk-interfeysa-aza-sha](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha.jpg) [11-9-15-yazyk-interfeysa-aza-sha-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha-ves.jpg) |  |
| 12 | 9-15 Кабинет на казахском | ✅ прошёл | 0.1 с | [12-9-15-kabinet-na-kazahskom](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom.jpg) [12-9-15-kabinet-na-kazahskom-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom-ves.jpg) |  |
| 13 | 9-15 После выхода и входа язык тот же | ✅ прошёл | 1.2 с | [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe.jpg) [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves](android/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves.jpg) |  |
| 14 | 9-15 Язык рассказа в книге не изменился | ✅ прошёл | 0.0 с |  | языки книги: ru |

### ✅ Настройки: имя, язык, напоминания, меню — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-14 Меню с кружком | ✅ прошёл | 0.2 с | [02-9-14-menyu-s-kruzhkom](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom.jpg) [02-9-14-menyu-s-kruzhkom-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom-ves.jpg) |  |
| 3 | 9-14 «Настройки» | ✅ прошёл | 0.1 с | [03-9-14-nastroyki](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki.jpg) [03-9-14-nastroyki-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki-ves.jpg) |  |
| 4 | 9-14 Имя сохранено, буква в кружке новая | ✅ прошёл | 0.3 с | [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova.jpg) [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves.jpg) |  |
| 5 | 9-14 Слишком длинное имя: понятная ошибка | ✅ прошёл | 0.4 с | [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os.jpg) [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves.jpg) |  |
| 6 | 9-14 Запрещённые знаки: понятная ошибка | ✅ прошёл | 0.4 с | [06-9-14-zapreschennye-znaki-ponyatnaya-oshi](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi.jpg) [06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves.jpg) |  |
| 7 | 9-14 После ошибок имя прежнее | ✅ прошёл | 0.1 с | [07-9-14-posle-oshibok-imya-prezhnee](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee.jpg) [07-9-14-posle-oshibok-imya-prezhnee-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee-ves.jpg) |  |
| 8 | 9-17 «Отключить напоминания» | ✅ прошёл | 0.3 с | [08-9-17-otklyuchit-napominaniya](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya.jpg) [08-9-17-otklyuchit-napominaniya-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya-ves.jpg) |  |
| 9 | 9-17 На другом устройстве тоже отключены | ✅ прошёл | 1.3 с | [09-9-17-na-drugom-ustroystve-tozhe-otklyuch](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch.jpg) [09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves.jpg) |  |
| 10 | 9-17 «Включить напоминания» | ✅ прошёл | 0.1 с | [10-9-17-vklyuchit-napominaniya](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya.jpg) [10-9-17-vklyuchit-napominaniya-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya-ves.jpg) |  |
| 11 | 9-15 Язык интерфейса: қазақша | ✅ прошёл | 0.8 с | [11-9-15-yazyk-interfeysa-aza-sha](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha.jpg) [11-9-15-yazyk-interfeysa-aza-sha-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha-ves.jpg) |  |
| 12 | 9-15 Кабинет на казахском | ✅ прошёл | 0.2 с | [12-9-15-kabinet-na-kazahskom](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom.jpg) [12-9-15-kabinet-na-kazahskom-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom-ves.jpg) |  |
| 13 | 9-15 После выхода и входа язык тот же | ✅ прошёл | 1.2 с | [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe.jpg) [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves.jpg) |  |
| 14 | 9-15 Язык рассказа в книге не изменился | ✅ прошёл | 0.0 с |  | языки книги: ru |

### ✅ Настройки: имя, язык, напоминания, меню — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-14 Меню с кружком | ✅ прошёл | 0.3 с | [02-9-14-menyu-s-kruzhkom](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom.jpg) [02-9-14-menyu-s-kruzhkom-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom-ves.jpg) |  |
| 3 | 9-14 «Настройки» | ✅ прошёл | 0.2 с | [03-9-14-nastroyki](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki.jpg) [03-9-14-nastroyki-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki-ves.jpg) |  |
| 4 | 9-14 Имя сохранено, буква в кружке новая | ✅ прошёл | 0.3 с | [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova.jpg) [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves.jpg) |  |
| 5 | 9-14 Слишком длинное имя: понятная ошибка | ✅ прошёл | 0.3 с | [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os.jpg) [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves.jpg) |  |
| 6 | 9-14 Запрещённые знаки: понятная ошибка | ✅ прошёл | 0.3 с | [06-9-14-zapreschennye-znaki-ponyatnaya-oshi](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi.jpg) [06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves.jpg) |  |
| 7 | 9-14 После ошибок имя прежнее | ✅ прошёл | 0.1 с | [07-9-14-posle-oshibok-imya-prezhnee](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee.jpg) [07-9-14-posle-oshibok-imya-prezhnee-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee-ves.jpg) |  |
| 8 | 9-17 «Отключить напоминания» | ✅ прошёл | 0.3 с | [08-9-17-otklyuchit-napominaniya](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya.jpg) [08-9-17-otklyuchit-napominaniya-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya-ves.jpg) |  |
| 9 | 9-17 На другом устройстве тоже отключены | ✅ прошёл | 1.2 с | [09-9-17-na-drugom-ustroystve-tozhe-otklyuch](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch.jpg) [09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves.jpg) |  |
| 10 | 9-17 «Включить напоминания» | ✅ прошёл | 0.1 с | [10-9-17-vklyuchit-napominaniya](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya.jpg) [10-9-17-vklyuchit-napominaniya-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya-ves.jpg) |  |
| 11 | 9-15 Язык интерфейса: қазақша | ✅ прошёл | 1.8 с | [11-9-15-yazyk-interfeysa-aza-sha](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha.jpg) [11-9-15-yazyk-interfeysa-aza-sha-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha-ves.jpg) |  |
| 12 | 9-15 Кабинет на казахском | ✅ прошёл | 0.2 с | [12-9-15-kabinet-na-kazahskom](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom.jpg) [12-9-15-kabinet-na-kazahskom-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom-ves.jpg) |  |
| 13 | 9-15 После выхода и входа язык тот же | ✅ прошёл | 1.3 с | [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe.jpg) [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves.jpg) |  |
| 14 | 9-15 Язык рассказа в книге не изменился | ✅ прошёл | 0.0 с |  | языки книги: ru |

### ✅ Несколько книг: переключатель — Телефон Android, вертикально

Роль: владелец · папка `android/b32-akkaunt-neskol-ko-knig-pereklyuchatel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая книга | ✅ прошёл | 0.7 с |  |  |
| 2 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 3 | 9-48 «Мои книги»: обе | ✅ прошёл | 0.1 с | [03-9-48-moi-knigi-obe](android/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe.jpg) [03-9-48-moi-knigi-obe-ves](android/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe-ves.jpg) |  |
| 4 | 9-48 Переключатель книг | ✅ прошёл | 0.2 с | [04-9-48-pereklyuchatel-knig](android/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig.jpg) [04-9-48-pereklyuchatel-knig-ves](android/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig-ves.jpg) |  |
| 5 | 9-48 Открылась другая книга, запись — в неё | ✅ прошёл | 0.1 с | [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee](android/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee.jpg) [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves](android/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves.jpg) |  |

### ✅ Несколько книг: переключатель — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая книга | ✅ прошёл | 0.8 с |  |  |
| 2 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 3 | 9-48 «Мои книги»: обе | ✅ прошёл | 0.1 с | [03-9-48-moi-knigi-obe](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe.jpg) [03-9-48-moi-knigi-obe-ves](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe-ves.jpg) |  |
| 4 | 9-48 Переключатель книг | ✅ прошёл | 0.2 с | [04-9-48-pereklyuchatel-knig](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig.jpg) [04-9-48-pereklyuchatel-knig-ves](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig-ves.jpg) |  |
| 5 | 9-48 Открылась другая книга, запись — в неё | ✅ прошёл | 0.2 с | [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee.jpg) [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves.jpg) |  |

### ✅ Несколько книг: переключатель — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая книга | ✅ прошёл | 1.0 с |  |  |
| 2 | Вторая книга | ✅ прошёл | 0.1 с |  |  |
| 3 | 9-48 «Мои книги»: обе | ✅ прошёл | 0.2 с | [03-9-48-moi-knigi-obe](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe.jpg) [03-9-48-moi-knigi-obe-ves](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe-ves.jpg) |  |
| 4 | 9-48 Переключатель книг | ✅ прошёл | 0.4 с | [04-9-48-pereklyuchatel-knig](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig.jpg) [04-9-48-pereklyuchatel-knig-ves](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig-ves.jpg) |  |
| 5 | 9-48 Открылась другая книга, запись — в неё | ✅ прошёл | 0.4 с | [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee.jpg) [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves.jpg) |  |

### ✅ Отписка из письма — Телефон Android, вертикально

Роль: владелец · папка `android/b32-akkaunt-otpiska-iz-pis-ma`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-18 Живая ссылка: «Напоминания отключены» без входа | ✅ прошёл | 0.2 с | [02-9-18-zhivaya-ssylka-napominaniya-otklyuc](android/b32-akkaunt-otpiska-iz-pis-ma/02-9-18-zhivaya-ssylka-napominaniya-otklyuc.jpg) |  |
| 3 | 9-18 В кабинете они и правда отключены | ✅ прошёл | 0.3 с | [03-9-18-v-kabinete-oni-i-pravda-otklyucheny](android/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny.jpg) [03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves](android/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves.jpg) |  |
| 4 | 9-18 Ссылка старше 90 дней: «Ссылка устарела» | ✅ прошёл | 0.1 с | [04-9-18-ssylka-starshe-90-dney-ssylka-ustar](android/b32-akkaunt-otpiska-iz-pis-ma/04-9-18-ssylka-starshe-90-dney-ssylka-ustar.jpg) |  |
| 5 | 9-18 «Открыть кабинет» | ✅ прошёл | 0.1 с | [05-9-18-otkryt-kabinet](android/b32-akkaunt-otpiska-iz-pis-ma/05-9-18-otkryt-kabinet.jpg) |  |

### ✅ Отписка из письма — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-otpiska-iz-pis-ma`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 9-18 Живая ссылка: «Напоминания отключены» без входа | ✅ прошёл | 0.3 с | [02-9-18-zhivaya-ssylka-napominaniya-otklyuc](desktop/b32-akkaunt-otpiska-iz-pis-ma/02-9-18-zhivaya-ssylka-napominaniya-otklyuc.jpg) |  |
| 3 | 9-18 В кабинете они и правда отключены | ✅ прошёл | 0.4 с | [03-9-18-v-kabinete-oni-i-pravda-otklyucheny](desktop/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny.jpg) [03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves](desktop/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves.jpg) |  |
| 4 | 9-18 Ссылка старше 90 дней: «Ссылка устарела» | ✅ прошёл | 0.2 с | [04-9-18-ssylka-starshe-90-dney-ssylka-ustar](desktop/b32-akkaunt-otpiska-iz-pis-ma/04-9-18-ssylka-starshe-90-dney-ssylka-ustar.jpg) |  |
| 5 | 9-18 «Открыть кабинет» | ✅ прошёл | 0.1 с | [05-9-18-otkryt-kabinet](desktop/b32-akkaunt-otpiska-iz-pis-ma/05-9-18-otkryt-kabinet.jpg) |  |

### ✅ Отписка из письма — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-otpiska-iz-pis-ma`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.2 с |  |  |
| 2 | 9-18 Живая ссылка: «Напоминания отключены» без входа | ✅ прошёл | 0.2 с | [02-9-18-zhivaya-ssylka-napominaniya-otklyuc](iphone/b32-akkaunt-otpiska-iz-pis-ma/02-9-18-zhivaya-ssylka-napominaniya-otklyuc.jpg) |  |
| 3 | 9-18 В кабинете они и правда отключены | ✅ прошёл | 0.3 с | [03-9-18-v-kabinete-oni-i-pravda-otklyucheny](iphone/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny.jpg) [03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves](iphone/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves.jpg) |  |
| 4 | 9-18 Ссылка старше 90 дней: «Ссылка устарела» | ✅ прошёл | 0.1 с | [04-9-18-ssylka-starshe-90-dney-ssylka-ustar](iphone/b32-akkaunt-otpiska-iz-pis-ma/04-9-18-ssylka-starshe-90-dney-ssylka-ustar.jpg) |  |
| 5 | 9-18 «Открыть кабинет» | ✅ прошёл | 0.1 с | [05-9-18-otkryt-kabinet](iphone/b32-akkaunt-otpiska-iz-pis-ma/05-9-18-otkryt-kabinet.jpg) |  |

### ✅ Передать книгу — Телефон Android, вертикально

Роль: владелец · папка `android/b32-kabinet-peredat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 9-39 Без участников: кому передать — некому, сказано что делать | ✅ прошёл | 0.4 с | [02-9-39-bez-uchastnikov-komu-peredat-nekomu](android/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu.jpg) [02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves](android/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves.jpg) |  |
| 3 | 9-39 «Передать книгу» участнику | ✅ прошёл | 0.4 с | [03-9-39-peredat-knigu-uchastniku](android/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku.jpg) [03-9-39-peredat-knigu-uchastniku-ves](android/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku-ves.jpg) |  |
| 4 | 9-40 «Отменить передачу»: ссылка больше не действует | ✅ прошёл | 0.7 с | [04-9-40-otmenit-peredachu-ssylka-bol-she-ne](android/b32-kabinet-peredat-knigu/04-9-40-otmenit-peredachu-ssylka-bol-she-ne.jpg) |  |
| 5 | 9-40 11-51 Ссылка старше 7 дней: «Срок передачи истёк» | ✅ прошёл | 0.5 с | [05-9-40-11-51-ssylka-starshe-7-dney-srok-pe](android/b32-kabinet-peredat-knigu/05-9-40-11-51-ssylka-starshe-7-dney-srok-pe.jpg) |  |
| 6 | 9-55 Задание чистки отменяет просроченную передачу, вход не тронут | ✅ прошёл | 0.2 с |  | итог чистки: {"mail":0,"rate":0,"codes":0,"batches":1,"changes":0,"partial":false,"sessions":0,"transfers":0} |
| 7 | 9-39 Новый владелец принял книгу | ✅ прошёл | 1.0 с | [07-9-39-novyy-vladelec-prinyal-knigu](android/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu.jpg) [07-9-39-novyy-vladelec-prinyal-knigu-ves](android/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu-ves.jpg) |  |
| 8 | 9-39 Новый — владелец, прежний — участник | ✅ прошёл | 0.2 с | [08-9-39-novyy-vladelec-prezhniy-uchastnik](android/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik.jpg) [08-9-39-novyy-vladelec-prezhniy-uchastnik-ves](android/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik-ves.jpg) |  |
| 9 | 9-39 Запись в журнале | ✅ прошёл | 0.0 с | [09-9-39-zapis-v-zhurnale](android/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale.jpg) [09-9-39-zapis-v-zhurnale-ves](android/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale-ves.jpg) |  |
| 10 | 9-39 Письма обоим | ✅ прошёл | 3.0 с |  | прежнему: login_code,owner_claimed,lc_welcome,owner_transferred; новому: login_code,owner_transfer_ask,owner_transfer_ask,owner_transfer_ask,owner_transferred |

### ✅ Передать книгу — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-peredat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-39 Без участников: кому передать — некому, сказано что делать | ✅ прошёл | 0.3 с | [02-9-39-bez-uchastnikov-komu-peredat-nekomu](desktop/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu.jpg) [02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves](desktop/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves.jpg) |  |
| 3 | 9-39 «Передать книгу» участнику | ✅ прошёл | 0.4 с | [03-9-39-peredat-knigu-uchastniku](desktop/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku.jpg) [03-9-39-peredat-knigu-uchastniku-ves](desktop/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku-ves.jpg) |  |
| 4 | 9-40 «Отменить передачу»: ссылка больше не действует | ✅ прошёл | 0.6 с | [04-9-40-otmenit-peredachu-ssylka-bol-she-ne](desktop/b32-kabinet-peredat-knigu/04-9-40-otmenit-peredachu-ssylka-bol-she-ne.jpg) |  |
| 5 | 9-40 11-51 Ссылка старше 7 дней: «Срок передачи истёк» | ✅ прошёл | 0.6 с | [05-9-40-11-51-ssylka-starshe-7-dney-srok-pe](desktop/b32-kabinet-peredat-knigu/05-9-40-11-51-ssylka-starshe-7-dney-srok-pe.jpg) |  |
| 6 | 9-55 Задание чистки отменяет просроченную передачу, вход не тронут | ✅ прошёл | 0.3 с |  | итог чистки: {"mail":0,"rate":0,"codes":0,"batches":1,"changes":0,"partial":false,"sessions":0,"transfers":0} |
| 7 | 9-39 Новый владелец принял книгу | ✅ прошёл | 0.9 с | [07-9-39-novyy-vladelec-prinyal-knigu](desktop/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu.jpg) [07-9-39-novyy-vladelec-prinyal-knigu-ves](desktop/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu-ves.jpg) |  |
| 8 | 9-39 Новый — владелец, прежний — участник | ✅ прошёл | 0.2 с | [08-9-39-novyy-vladelec-prezhniy-uchastnik](desktop/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik.jpg) [08-9-39-novyy-vladelec-prezhniy-uchastnik-ves](desktop/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik-ves.jpg) |  |
| 9 | 9-39 Запись в журнале | ✅ прошёл | 0.0 с | [09-9-39-zapis-v-zhurnale](desktop/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale.jpg) [09-9-39-zapis-v-zhurnale-ves](desktop/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale-ves.jpg) |  |
| 10 | 9-39 Письма обоим | ✅ прошёл | 3.0 с |  | прежнему: login_code,owner_claimed,lc_welcome,owner_transferred; новому: login_code,owner_transfer_ask,owner_transfer_ask,owner_transfer_ask,owner_transferred |

### ✅ Передать книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-peredat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.1 с |  |  |
| 2 | 9-39 Без участников: кому передать — некому, сказано что делать | ✅ прошёл | 0.3 с | [02-9-39-bez-uchastnikov-komu-peredat-nekomu](iphone/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu.jpg) [02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves](iphone/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves.jpg) |  |
| 3 | 9-39 «Передать книгу» участнику | ✅ прошёл | 0.5 с | [03-9-39-peredat-knigu-uchastniku](iphone/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku.jpg) [03-9-39-peredat-knigu-uchastniku-ves](iphone/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku-ves.jpg) |  |
| 4 | 9-40 «Отменить передачу»: ссылка больше не действует | ✅ прошёл | 0.5 с | [04-9-40-otmenit-peredachu-ssylka-bol-she-ne](iphone/b32-kabinet-peredat-knigu/04-9-40-otmenit-peredachu-ssylka-bol-she-ne.jpg) |  |
| 5 | 9-40 11-51 Ссылка старше 7 дней: «Срок передачи истёк» | ✅ прошёл | 0.6 с | [05-9-40-11-51-ssylka-starshe-7-dney-srok-pe](iphone/b32-kabinet-peredat-knigu/05-9-40-11-51-ssylka-starshe-7-dney-srok-pe.jpg) |  |
| 6 | 9-55 Задание чистки отменяет просроченную передачу, вход не тронут | ✅ прошёл | 0.2 с |  | итог чистки: {"mail":0,"rate":0,"codes":0,"batches":1,"changes":0,"partial":false,"sessions":0,"transfers":0} |
| 7 | 9-39 Новый владелец принял книгу | ✅ прошёл | 0.8 с | [07-9-39-novyy-vladelec-prinyal-knigu](iphone/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu.jpg) [07-9-39-novyy-vladelec-prinyal-knigu-ves](iphone/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu-ves.jpg) |  |
| 8 | 9-39 Новый — владелец, прежний — участник | ✅ прошёл | 0.5 с | [08-9-39-novyy-vladelec-prezhniy-uchastnik](iphone/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik.jpg) [08-9-39-novyy-vladelec-prezhniy-uchastnik-ves](iphone/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik-ves.jpg) |  |
| 9 | 9-39 Запись в журнале | ✅ прошёл | 0.1 с | [09-9-39-zapis-v-zhurnale](iphone/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale.jpg) [09-9-39-zapis-v-zhurnale-ves](iphone/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale-ves.jpg) |  |
| 10 | 9-39 Письма обоим | ✅ прошёл | 3.0 с |  | прежнему: login_code,owner_claimed,lc_welcome,owner_transferred; новому: login_code,owner_transfer_ask,owner_transfer_ask,owner_transfer_ask,owner_transferred |

### ✅ Письма по пути семьи — Телефон Android, вертикально

Роль: владелец · папка `android/b32-kabinet-pis-ma-po-puti-sem-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 9-49 «Ваша книга создана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 3 | 9-49 «Первая глава готова» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 4 | Книга без записи дольше двух суток | ✅ прошёл | 0.8 с |  |  |
| 5 | 9-49 Старше 48 часов: «Ваша книга создана» не приходит | ✅ прошёл | 4.6 с |  | до задания: login_code,owner_claimed; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 6 | 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; в Алматы 18 ч, напоминаний: 1; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 7 | 9-50 Не чаще раза в 14 дней и не больше трёх | ✅ прошёл | 6.3 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; 13 дней, 15, 15, 15: 1, 2, 3, 3 |
| 8 | 9-17 Отписавшемуся напоминание не приходит | ✅ прошёл | 3.0 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 9 | 9-51 «Книга собрана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 10 | Ещё одна книга, не оплачена | ✅ прошёл | 0.8 с |  |  |
| 11 | 9-51 Оплата по промокоду: письмо с чеком сразу | ✅ прошёл | 2.3 с | [11-9-51-oplata-po-promokodu-pis-mo-s-chekom](android/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom.jpg) [11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves](android/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves.jpg) |  |

### ✅ Письма по пути семьи — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-pis-ma-po-puti-sem-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 9-49 «Ваша книга создана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 3 | 9-49 «Первая глава готова» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 4 | Книга без записи дольше двух суток | ✅ прошёл | 0.9 с |  |  |
| 5 | 9-49 Старше 48 часов: «Ваша книга создана» не приходит | ✅ прошёл | 4.6 с |  | до задания: login_code,owner_claimed; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 6 | 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; в Алматы 18 ч, напоминаний: 1; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 7 | 9-50 Не чаще раза в 14 дней и не больше трёх | ✅ прошёл | 6.2 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; 13 дней, 15, 15, 15: 1, 2, 3, 3 |
| 8 | 9-17 Отписавшемуся напоминание не приходит | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 9 | 9-51 «Книга собрана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 10 | Ещё одна книга, не оплачена | ✅ прошёл | 0.9 с |  |  |
| 11 | 9-51 Оплата по промокоду: письмо с чеком сразу | ✅ прошёл | 2.6 с | [11-9-51-oplata-po-promokodu-pis-mo-s-chekom](desktop/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom.jpg) [11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves](desktop/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves.jpg) |  |

### ✅ Письма по пути семьи — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-pis-ma-po-puti-sem-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-49 «Ваша книга создана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 3 | 9-49 «Первая глава готова» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 4 | Книга без записи дольше двух суток | ✅ прошёл | 1.0 с |  |  |
| 5 | 9-49 Старше 48 часов: «Ваша книга создана» не приходит | ✅ прошёл | 4.6 с |  | до задания: login_code,owner_claimed; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 6 | 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; в Алматы 18 ч, напоминаний: 1; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 7 | 9-50 Не чаще раза в 14 дней и не больше трёх | ✅ прошёл | 6.3 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; 13 дней, 15, 15, 15: 1, 2, 3, 3 |
| 8 | 9-17 Отписавшемуся напоминание не приходит | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 9 | 9-51 «Книга собрана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 10 | Ещё одна книга, не оплачена | ✅ прошёл | 0.9 с |  |  |
| 11 | 9-51 Оплата по промокоду: письмо с чеком сразу | ✅ прошёл | 2.4 с | [11-9-51-oplata-po-promokodu-pis-mo-s-chekom](iphone/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom.jpg) [11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves](iphone/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves.jpg) |  |

### ✅ Права соавтора и читателя, выход — Телефон Android, вертикально

Роль: соавтор · папка `android/b32-kabinet-prava-soavtora-i-chitatelya-vy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 9-29 Соавтор: нет оплаты, возврата, удаления, журнала, «Снять доступ» | ✅ прошёл | 0.2 с | [02-9-29-soavtor-net-oplaty-vozvrata-udaleni](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni.jpg) [02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves.jpg) | кнопок «убрать участника» у соавтора: 1 (Выйти из книги) |
| 3 | 9-29 Соавтор: прямой запрос оплаты — отказ | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |
| 4 | 9-29 Соавтор на странице оплаты | ✅ прошёл | 0.2 с | [04-9-29-soavtor-na-stranice-oplaty](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/04-9-29-soavtor-na-stranice-oplaty.jpg) | ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР-Родня и аккаунт права android 51789525407 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, отк |
| 5 | 9-29 Соавтор может записать и править | ✅ прошёл | 0.1 с | [05-9-29-soavtor-mozhet-zapisat-i-pravit](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit.jpg) [05-9-29-soavtor-mozhet-zapisat-i-pravit-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit-ves.jpg) |  |
| 6 | 9-30 Читатель открывает книгу: записи нет | ✅ прошёл | 0.1 с | [06-9-30-chitatel-otkryvaet-knigu-zapisi-net](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net.jpg) [06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves.jpg) |  |
| 7 | 9-30 Читатель читает главу: править нельзя | ✅ прошёл | 0.2 с | [07-9-30-chitatel-chitaet-glavu-pravit-nel-z](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z.jpg) [07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves.jpg) | адрес: /chapter/… |
| 8 | 9-30 Читатель: прямой запрос оплаты и записи — отказ | ✅ прошёл | 0.0 с |  | оплата 403, запись 403 |
| 9 | 9-30 Читатель на странице записи | ✅ прошёл | 0.1 с | [09-9-30-chitatel-na-stranice-zapisi](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/09-9-30-chitatel-na-stranice-zapisi.jpg) | Вы читатель этой книги Читатель смотрит и слушает книгу, а записывать рассказы и править главы могут рассказчик и соавторы. Если хотите записывать вместе, попросите владельца книги пригласить вас соав |
| 10 | 9-36 Читателю кнопки «Собрать архив» нет | ✅ прошёл | 0.1 с | [10-9-36-chitatelyu-knopki-sobrat-arhiv-net](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net.jpg) [10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves.jpg) |  |
| 11 | 9-47 Соавтор и читатель журнала не видят | ✅ прошёл | 0.1 с |  |  |
| 12 | 9-27 «Сделать читателем»: права меняются сразу | ✅ прошёл | 0.5 с | [12-9-27-sdelat-chitatelem-prava-menyayutsya](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya.jpg) [12-9-27-sdelat-chitatelem-prava-menyayutsya-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya-ves.jpg) |  |
| 13 | 9-27 «Сделать соавтором» | ✅ прошёл | 0.1 с | [13-9-27-sdelat-soavtorom](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom.jpg) [13-9-27-sdelat-soavtorom-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom-ves.jpg) |  |
| 14 | 9-27 «Снять доступ» | ✅ прошёл | 0.0 с | [14-9-27-snyat-dostup](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup.jpg) [14-9-27-snyat-dostup-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup-ves.jpg) |  |
| 15 | 9-27 Личная ссылка снятого: «Эта ссылка устарела» | ✅ прошёл | 0.1 с | [15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka.jpg) |  |
| 16 | 9-28 «Выйти из книги»: книги в кабинете нет | ✅ прошёл | 0.4 с | [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net.jpg) [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves.jpg) |  |
| 17 | 9-28 Личная ссылка закрыта, книга владельца цела | ✅ прошёл | 0.3 с | [17-9-28-lichnaya-ssylka-zakryta-kniga-vlade](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/17-9-28-lichnaya-ssylka-zakryta-kniga-vlade.jpg) |  |
| 18 | 9-47 Журнал: кто, когда и что | ✅ прошёл | 0.3 с | [18-9-47-zhurnal-kto-kogda-i-chto](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto.jpg) [18-9-47-zhurnal-kto-kogda-i-chto-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto-ves.jpg) | 25 декабря в 18:10 Участник книги вышел из книги (соавтор) 25 декабря в 18:10 Участник книги снял доступ к книге (читатель) 25 декабря в 18:10 Участник книги сменил роль участника книги (читатель → соавтор) 25 декабря в 18:10 Участник книги сменил роль участника книги (соавтор → читатель) |
| 19 | 9-31 Чужой вход: 404 без имени книги | ✅ прошёл | 0.1 с | [19-9-31-chuzhoy-vhod-404-bez-imeni-knigi](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/19-9-31-chuzhoy-vhod-404-bez-imeni-knigi.jpg) |  |
| 20 | 9-31 Неверный адрес: 404 | ✅ прошёл | 0.1 с | [20-9-31-nevernyy-adres-404](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/20-9-31-nevernyy-adres-404.jpg) |  |
| 21 | 9-31 Без входа: «Вход» с возвратом обратно | ✅ прошёл | 0.3 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Права соавтора и читателя, выход — Компьютер

Роль: соавтор · папка `desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.1 с |  |  |
| 2 | 9-29 Соавтор: нет оплаты, возврата, удаления, журнала, «Снять доступ» | ✅ прошёл | 0.3 с | [02-9-29-soavtor-net-oplaty-vozvrata-udaleni](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni.jpg) [02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves.jpg) | кнопок «убрать участника» у соавтора: 1 (Выйти из книги) |
| 3 | 9-29 Соавтор: прямой запрос оплаты — отказ | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |
| 4 | 9-29 Соавтор на странице оплаты | ✅ прошёл | 0.1 с | [04-9-29-soavtor-na-stranice-oplaty](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/04-9-29-soavtor-na-stranice-oplaty.jpg) | ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР-Родня и аккаунт права desktop 51789525407 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, отк |
| 5 | 9-29 Соавтор может записать и править | ✅ прошёл | 0.2 с | [05-9-29-soavtor-mozhet-zapisat-i-pravit](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit.jpg) [05-9-29-soavtor-mozhet-zapisat-i-pravit-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit-ves.jpg) |  |
| 6 | 9-30 Читатель открывает книгу: записи нет | ✅ прошёл | 0.2 с | [06-9-30-chitatel-otkryvaet-knigu-zapisi-net](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net.jpg) [06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves.jpg) |  |
| 7 | 9-30 Читатель читает главу: править нельзя | ✅ прошёл | 0.2 с | [07-9-30-chitatel-chitaet-glavu-pravit-nel-z](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z.jpg) | адрес: /chapter/… |
| 8 | 9-30 Читатель: прямой запрос оплаты и записи — отказ | ✅ прошёл | 0.0 с |  | оплата 403, запись 403 |
| 9 | 9-30 Читатель на странице записи | ✅ прошёл | 0.1 с | [09-9-30-chitatel-na-stranice-zapisi](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/09-9-30-chitatel-na-stranice-zapisi.jpg) | Вы читатель этой книги Читатель смотрит и слушает книгу, а записывать рассказы и править главы могут рассказчик и соавторы. Если хотите записывать вместе, попросите владельца книги пригласить вас соав |
| 10 | 9-36 Читателю кнопки «Собрать архив» нет | ✅ прошёл | 0.1 с | [10-9-36-chitatelyu-knopki-sobrat-arhiv-net](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net.jpg) [10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves.jpg) |  |
| 11 | 9-47 Соавтор и читатель журнала не видят | ✅ прошёл | 0.2 с |  |  |
| 12 | 9-27 «Сделать читателем»: права меняются сразу | ✅ прошёл | 0.5 с | [12-9-27-sdelat-chitatelem-prava-menyayutsya](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya.jpg) [12-9-27-sdelat-chitatelem-prava-menyayutsya-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya-ves.jpg) |  |
| 13 | 9-27 «Сделать соавтором» | ✅ прошёл | 0.1 с | [13-9-27-sdelat-soavtorom](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom.jpg) [13-9-27-sdelat-soavtorom-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom-ves.jpg) |  |
| 14 | 9-27 «Снять доступ» | ✅ прошёл | 0.1 с | [14-9-27-snyat-dostup](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup.jpg) [14-9-27-snyat-dostup-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup-ves.jpg) |  |
| 15 | 9-27 Личная ссылка снятого: «Эта ссылка устарела» | ✅ прошёл | 0.2 с | [15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka.jpg) |  |
| 16 | 9-28 «Выйти из книги»: книги в кабинете нет | ✅ прошёл | 0.4 с | [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net.jpg) [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves.jpg) |  |
| 17 | 9-28 Личная ссылка закрыта, книга владельца цела | ✅ прошёл | 0.3 с | [17-9-28-lichnaya-ssylka-zakryta-kniga-vlade](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/17-9-28-lichnaya-ssylka-zakryta-kniga-vlade.jpg) |  |
| 18 | 9-47 Журнал: кто, когда и что | ✅ прошёл | 0.3 с | [18-9-47-zhurnal-kto-kogda-i-chto](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto.jpg) [18-9-47-zhurnal-kto-kogda-i-chto-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto-ves.jpg) | 25 декабря в 18:10 Участник книги вышел из книги (соавтор) 25 декабря в 18:10 Участник книги снял доступ к книге (читатель) 25 декабря в 18:10 Участник книги сменил роль участника книги (читатель → соавтор) 25 декабря в 18:10 Участник книги сменил роль участника книги (соавтор → читатель) |
| 19 | 9-31 Чужой вход: 404 без имени книги | ✅ прошёл | 0.1 с | [19-9-31-chuzhoy-vhod-404-bez-imeni-knigi](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/19-9-31-chuzhoy-vhod-404-bez-imeni-knigi.jpg) |  |
| 20 | 9-31 Неверный адрес: 404 | ✅ прошёл | 0.1 с | [20-9-31-nevernyy-adres-404](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/20-9-31-nevernyy-adres-404.jpg) |  |
| 21 | 9-31 Без входа: «Вход» с возвратом обратно | ✅ прошёл | 0.4 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Права соавтора и читателя, выход — iPhone, вертикально

Роль: соавтор · папка `iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.4 с |  |  |
| 2 | 9-29 Соавтор: нет оплаты, возврата, удаления, журнала, «Снять доступ» | ✅ прошёл | 0.3 с | [02-9-29-soavtor-net-oplaty-vozvrata-udaleni](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni.jpg) [02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves.jpg) | кнопок «убрать участника» у соавтора: 1 (Выйти из книги) |
| 3 | 9-29 Соавтор: прямой запрос оплаты — отказ | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |
| 4 | 9-29 Соавтор на странице оплаты | ✅ прошёл | 0.2 с | [04-9-29-soavtor-na-stranice-oplaty](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/04-9-29-soavtor-na-stranice-oplaty.jpg) | ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР-Родня и аккаунт права iphone 51789525407 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откр |
| 5 | 9-29 Соавтор может записать и править | ✅ прошёл | 0.2 с | [05-9-29-soavtor-mozhet-zapisat-i-pravit](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit.jpg) [05-9-29-soavtor-mozhet-zapisat-i-pravit-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit-ves.jpg) |  |
| 6 | 9-30 Читатель открывает книгу: записи нет | ✅ прошёл | 0.3 с | [06-9-30-chitatel-otkryvaet-knigu-zapisi-net](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net.jpg) [06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves.jpg) |  |
| 7 | 9-30 Читатель читает главу: править нельзя | ✅ прошёл | 0.2 с | [07-9-30-chitatel-chitaet-glavu-pravit-nel-z](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z.jpg) [07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves.jpg) | адрес: /chapter/… |
| 8 | 9-30 Читатель: прямой запрос оплаты и записи — отказ | ✅ прошёл | 0.0 с |  | оплата 403, запись 403 |
| 9 | 9-30 Читатель на странице записи | ✅ прошёл | 0.2 с | [09-9-30-chitatel-na-stranice-zapisi](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/09-9-30-chitatel-na-stranice-zapisi.jpg) | Вы читатель этой книги Читатель смотрит и слушает книгу, а записывать рассказы и править главы могут рассказчик и соавторы. Если хотите записывать вместе, попросите владельца книги пригласить вас соав |
| 10 | 9-36 Читателю кнопки «Собрать архив» нет | ✅ прошёл | 0.1 с | [10-9-36-chitatelyu-knopki-sobrat-arhiv-net](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net.jpg) [10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves.jpg) |  |
| 11 | 9-47 Соавтор и читатель журнала не видят | ✅ прошёл | 0.1 с |  |  |
| 12 | 9-27 «Сделать читателем»: права меняются сразу | ✅ прошёл | 0.5 с | [12-9-27-sdelat-chitatelem-prava-menyayutsya](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya.jpg) [12-9-27-sdelat-chitatelem-prava-menyayutsya-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya-ves.jpg) |  |
| 13 | 9-27 «Сделать соавтором» | ✅ прошёл | 0.2 с | [13-9-27-sdelat-soavtorom](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom.jpg) [13-9-27-sdelat-soavtorom-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom-ves.jpg) |  |
| 14 | 9-27 «Снять доступ» | ✅ прошёл | 0.1 с | [14-9-27-snyat-dostup](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup.jpg) [14-9-27-snyat-dostup-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup-ves.jpg) |  |
| 15 | 9-27 Личная ссылка снятого: «Эта ссылка устарела» | ✅ прошёл | 0.1 с | [15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka.jpg) |  |
| 16 | 9-28 «Выйти из книги»: книги в кабинете нет | ✅ прошёл | 0.4 с | [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net.jpg) [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves.jpg) |  |
| 17 | 9-28 Личная ссылка закрыта, книга владельца цела | ✅ прошёл | 0.5 с | [17-9-28-lichnaya-ssylka-zakryta-kniga-vlade](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/17-9-28-lichnaya-ssylka-zakryta-kniga-vlade.jpg) |  |
| 18 | 9-47 Журнал: кто, когда и что | ✅ прошёл | 0.3 с | [18-9-47-zhurnal-kto-kogda-i-chto](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto.jpg) [18-9-47-zhurnal-kto-kogda-i-chto-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto-ves.jpg) | 25 декабря в 18:09 Участник книги вышел из книги (соавтор) 25 декабря в 18:09 Участник книги снял доступ к книге (читатель) 25 декабря в 18:09 Участник книги сменил роль участника книги (читатель → соавтор) 25 декабря в 18:09 Участник книги сменил роль участника книги (соавтор → читатель) |
| 19 | 9-31 Чужой вход: 404 без имени книги | ✅ прошёл | 0.1 с | [19-9-31-chuzhoy-vhod-404-bez-imeni-knigi](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/19-9-31-chuzhoy-vhod-404-bez-imeni-knigi.jpg) |  |
| 20 | 9-31 Неверный адрес: 404 | ✅ прошёл | 0.1 с | [20-9-31-nevernyy-adres-404](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/20-9-31-nevernyy-adres-404.jpg) |  |
| 21 | 9-31 Без входа: «Вход» с возвратом обратно | ✅ прошёл | 0.5 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Пригласить соавтора и читателя — Телефон Android, вертикально

Роль: владелец · папка `android/b32-kabinet-priglasit-soavtora-i-chitately`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 9-23 Соавтор приглашён, почта скрыта звёздочками | ✅ прошёл | 0.6 с | [02-9-23-soavtor-priglashen-pochta-skryta-zv](android/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv.jpg) [02-9-23-soavtor-priglashen-pochta-skryta-zv-ves](android/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv-ves.jpg) |  |
| 3 | 9-23 Своя почта: понятный отказ | ✅ прошёл | 0.1 с | [03-9-23-svoya-pochta-ponyatnyy-otkaz](android/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz.jpg) [03-9-23-svoya-pochta-ponyatnyy-otkaz-ves](android/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz-ves.jpg) |  |
| 4 | 9-26 Код короче восьми знаков: подсказка с примером | ✅ прошёл | 0.4 с | [04-9-26-kod-koroche-vos-mi-znakov-podskazka](android/b32-kabinet-priglasit-soavtora-i-chitately/04-9-26-kod-koroche-vos-mi-znakov-podskazka.jpg) |  |
| 5 | 9-26 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.4 с | [05-9-26-nevernyy-kod-ostalos-popytok-4](android/b32-kabinet-priglasit-soavtora-i-chitately/05-9-26-nevernyy-kod-ostalos-popytok-4.jpg) |  |
| 6 | 9-25 Верный код: книга в «Мои книги» | ✅ прошёл | 0.5 с | [06-9-25-vernyy-kod-kniga-v-moi-knigi](android/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi.jpg) [06-9-25-vernyy-kod-kniga-v-moi-knigi-ves](android/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi-ves.jpg) |  |
| 7 | 9-23 Читатель приглашён | ✅ прошёл | 0.3 с | [07-9-23-chitatel-priglashen](android/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen.jpg) [07-9-23-chitatel-priglashen-ves](android/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen-ves.jpg) |  |
| 8 | 9-26 Код чужой почты: «Для этой почты приглашений нет» | ✅ прошёл | 0.4 с | [08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty](android/b32-kabinet-priglasit-soavtora-i-chitately/08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty.jpg) |  |
| 9 | 9-25 Читатель принял: сказано, что он только читает | ✅ прошёл | 1.2 с | [09-9-25-chitatel-prinyal-skazano-chto-on-to](android/b32-kabinet-priglasit-soavtora-i-chitately/09-9-25-chitatel-prinyal-skazano-chto-on-to.jpg) [09-9-25-chitatel-prinyal-skazano-chto-on-to-ves](android/b32-kabinet-priglasit-soavtora-i-chitately/09-9-25-chitatel-prinyal-skazano-chto-on-to-ves.jpg) |  |
| 10 | 9-23 Оба в «Участниках» с верной ролью | ✅ прошёл | 0.3 с | [10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu](android/b32-kabinet-priglasit-soavtora-i-chitately/10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu.jpg) [10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu-ves](android/b32-kabinet-priglasit-soavtora-i-chitately/10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu-ves.jpg) |  |
| 11 | 9-24 «Отменить приглашение»: прежний код не подходит | ✅ прошёл | 1.0 с | [11-9-24-otmenit-priglashenie-prezhniy-kod-n](android/b32-kabinet-priglasit-soavtora-i-chitately/11-9-24-otmenit-priglashenie-prezhniy-kod-n.jpg) |  |
| 12 | 9-24 Та же почта второй раз: действует только новый код | ✅ прошёл | 1.3 с | [12-9-24-ta-zhe-pochta-vtoroy-raz-deystvuet](android/b32-kabinet-priglasit-soavtora-i-chitately/12-9-24-ta-zhe-pochta-vtoroy-raz-deystvuet.jpg) |  |
| 13 | 9-26 Пять неверных: приглашение погасло, верный код не подходит | ✅ прошёл | 2.8 с | [13-9-26-pyat-nevernyh-priglashenie-pogaslo](android/b32-kabinet-priglasit-soavtora-i-chitately/13-9-26-pyat-nevernyh-priglashenie-pogaslo.jpg) | Для этой почты приглашений нет или срок вышел. Проверьте, что вошли с той почтой, на которую пришло письмо. |
| 14 | 9-26 11-51 Код старше 7 дней: понятный отказ | ✅ прошёл | 0.9 с | [14-9-26-11-51-kod-starshe-7-dney-ponyatnyy](android/b32-kabinet-priglasit-soavtora-i-chitately/14-9-26-11-51-kod-starshe-7-dney-ponyatnyy.jpg) |  |
| 15 | 9-24 Одиннадцатое приглашение: понятный отказ | ✅ прошёл | 0.5 с | [15-9-24-odinnadcatoe-priglashenie-ponyatnyy](android/b32-kabinet-priglasit-soavtora-i-chitately/15-9-24-odinnadcatoe-priglashenie-ponyatnyy.jpg) [15-9-24-odinnadcatoe-priglashenie-ponyatnyy-ves](android/b32-kabinet-priglasit-soavtora-i-chitately/15-9-24-odinnadcatoe-priglashenie-ponyatnyy-ves.jpg) | поля приглашения: family_id,email_hmac,email_enc,code_hmac,role,invited_by,attempts,expires_at,accepted_by, автор есть |

### ✅ Пригласить соавтора и читателя — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-priglasit-soavtora-i-chitately`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 9-23 Соавтор приглашён, почта скрыта звёздочками | ✅ прошёл | 0.6 с | [02-9-23-soavtor-priglashen-pochta-skryta-zv](desktop/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv.jpg) [02-9-23-soavtor-priglashen-pochta-skryta-zv-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv-ves.jpg) |  |
| 3 | 9-23 Своя почта: понятный отказ | ✅ прошёл | 0.1 с | [03-9-23-svoya-pochta-ponyatnyy-otkaz](desktop/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz.jpg) [03-9-23-svoya-pochta-ponyatnyy-otkaz-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz-ves.jpg) |  |
| 4 | 9-26 Код короче восьми знаков: подсказка с примером | ✅ прошёл | 0.3 с | [04-9-26-kod-koroche-vos-mi-znakov-podskazka](desktop/b32-kabinet-priglasit-soavtora-i-chitately/04-9-26-kod-koroche-vos-mi-znakov-podskazka.jpg) |  |
| 5 | 9-26 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.5 с | [05-9-26-nevernyy-kod-ostalos-popytok-4](desktop/b32-kabinet-priglasit-soavtora-i-chitately/05-9-26-nevernyy-kod-ostalos-popytok-4.jpg) |  |
| 6 | 9-25 Верный код: книга в «Мои книги» | ✅ прошёл | 0.8 с | [06-9-25-vernyy-kod-kniga-v-moi-knigi](desktop/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi.jpg) [06-9-25-vernyy-kod-kniga-v-moi-knigi-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi-ves.jpg) |  |
| 7 | 9-23 Читатель приглашён | ✅ прошёл | 0.7 с | [07-9-23-chitatel-priglashen](desktop/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen.jpg) [07-9-23-chitatel-priglashen-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen-ves.jpg) |  |
| 8 | 9-26 Код чужой почты: «Для этой почты приглашений нет» | ✅ прошёл | 0.5 с | [08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty](desktop/b32-kabinet-priglasit-soavtora-i-chitately/08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty.jpg) [08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty-ves.jpg) |  |
| 9 | 9-25 Читатель принял: сказано, что он только читает | ✅ прошёл | 1.7 с | [09-9-25-chitatel-prinyal-skazano-chto-on-to](desktop/b32-kabinet-priglasit-soavtora-i-chitately/09-9-25-chitatel-prinyal-skazano-chto-on-to.jpg) [09-9-25-chitatel-prinyal-skazano-chto-on-to-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/09-9-25-chitatel-prinyal-skazano-chto-on-to-ves.jpg) |  |
| 10 | 9-23 Оба в «Участниках» с верной ролью | ✅ прошёл | 0.3 с | [10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu](desktop/b32-kabinet-priglasit-soavtora-i-chitately/10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu.jpg) [10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu-ves.jpg) |  |
| 11 | 9-24 «Отменить приглашение»: прежний код не подходит | ✅ прошёл | 1.1 с | [11-9-24-otmenit-priglashenie-prezhniy-kod-n](desktop/b32-kabinet-priglasit-soavtora-i-chitately/11-9-24-otmenit-priglashenie-prezhniy-kod-n.jpg) [11-9-24-otmenit-priglashenie-prezhniy-kod-n-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/11-9-24-otmenit-priglashenie-prezhniy-kod-n-ves.jpg) |  |
| 12 | 9-24 Та же почта второй раз: действует только новый код | ✅ прошёл | 1.3 с | [12-9-24-ta-zhe-pochta-vtoroy-raz-deystvuet](desktop/b32-kabinet-priglasit-soavtora-i-chitately/12-9-24-ta-zhe-pochta-vtoroy-raz-deystvuet.jpg) |  |
| 13 | 9-26 Пять неверных: приглашение погасло, верный код не подходит | ✅ прошёл | 2.8 с | [13-9-26-pyat-nevernyh-priglashenie-pogaslo](desktop/b32-kabinet-priglasit-soavtora-i-chitately/13-9-26-pyat-nevernyh-priglashenie-pogaslo.jpg) [13-9-26-pyat-nevernyh-priglashenie-pogaslo-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/13-9-26-pyat-nevernyh-priglashenie-pogaslo-ves.jpg) | Для этой почты приглашений нет или срок вышел. Проверьте, что вошли с той почтой, на которую пришло письмо. |
| 14 | 9-26 11-51 Код старше 7 дней: понятный отказ | ✅ прошёл | 0.8 с | [14-9-26-11-51-kod-starshe-7-dney-ponyatnyy](desktop/b32-kabinet-priglasit-soavtora-i-chitately/14-9-26-11-51-kod-starshe-7-dney-ponyatnyy.jpg) [14-9-26-11-51-kod-starshe-7-dney-ponyatnyy-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/14-9-26-11-51-kod-starshe-7-dney-ponyatnyy-ves.jpg) |  |
| 15 | 9-24 Одиннадцатое приглашение: понятный отказ | ✅ прошёл | 0.6 с | [15-9-24-odinnadcatoe-priglashenie-ponyatnyy](desktop/b32-kabinet-priglasit-soavtora-i-chitately/15-9-24-odinnadcatoe-priglashenie-ponyatnyy.jpg) [15-9-24-odinnadcatoe-priglashenie-ponyatnyy-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/15-9-24-odinnadcatoe-priglashenie-ponyatnyy-ves.jpg) | поля приглашения: family_id,email_hmac,email_enc,code_hmac,role,invited_by,attempts,expires_at,accepted_by, автор есть |

### ✅ Пригласить соавтора и читателя — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-priglasit-soavtora-i-chitately`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 9-23 Соавтор приглашён, почта скрыта звёздочками | ✅ прошёл | 0.6 с | [02-9-23-soavtor-priglashen-pochta-skryta-zv](iphone/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv.jpg) [02-9-23-soavtor-priglashen-pochta-skryta-zv-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv-ves.jpg) |  |
| 3 | 9-23 Своя почта: понятный отказ | ✅ прошёл | 0.1 с | [03-9-23-svoya-pochta-ponyatnyy-otkaz](iphone/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz.jpg) [03-9-23-svoya-pochta-ponyatnyy-otkaz-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz-ves.jpg) |  |
| 4 | 9-26 Код короче восьми знаков: подсказка с примером | ✅ прошёл | 0.3 с | [04-9-26-kod-koroche-vos-mi-znakov-podskazka](iphone/b32-kabinet-priglasit-soavtora-i-chitately/04-9-26-kod-koroche-vos-mi-znakov-podskazka.jpg) [04-9-26-kod-koroche-vos-mi-znakov-podskazka-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/04-9-26-kod-koroche-vos-mi-znakov-podskazka-ves.jpg) |  |
| 5 | 9-26 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.5 с | [05-9-26-nevernyy-kod-ostalos-popytok-4](iphone/b32-kabinet-priglasit-soavtora-i-chitately/05-9-26-nevernyy-kod-ostalos-popytok-4.jpg) [05-9-26-nevernyy-kod-ostalos-popytok-4-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/05-9-26-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 6 | 9-25 Верный код: книга в «Мои книги» | ✅ прошёл | 0.6 с | [06-9-25-vernyy-kod-kniga-v-moi-knigi](iphone/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi.jpg) [06-9-25-vernyy-kod-kniga-v-moi-knigi-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi-ves.jpg) |  |
| 7 | 9-23 Читатель приглашён | ✅ прошёл | 0.5 с | [07-9-23-chitatel-priglashen](iphone/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen.jpg) [07-9-23-chitatel-priglashen-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen-ves.jpg) |  |
| 8 | 9-26 Код чужой почты: «Для этой почты приглашений нет» | ✅ прошёл | 0.4 с | [08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty](iphone/b32-kabinet-priglasit-soavtora-i-chitately/08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty.jpg) [08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty-ves.jpg) |  |
| 9 | 9-25 Читатель принял: сказано, что он только читает | ✅ прошёл | 1.5 с | [09-9-25-chitatel-prinyal-skazano-chto-on-to](iphone/b32-kabinet-priglasit-soavtora-i-chitately/09-9-25-chitatel-prinyal-skazano-chto-on-to.jpg) [09-9-25-chitatel-prinyal-skazano-chto-on-to-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/09-9-25-chitatel-prinyal-skazano-chto-on-to-ves.jpg) |  |
| 10 | 9-23 Оба в «Участниках» с верной ролью | ✅ прошёл | 0.3 с | [10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu](iphone/b32-kabinet-priglasit-soavtora-i-chitately/10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu.jpg) [10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu-ves.jpg) |  |
| 11 | 9-24 «Отменить приглашение»: прежний код не подходит | ✅ прошёл | 1.0 с | [11-9-24-otmenit-priglashenie-prezhniy-kod-n](iphone/b32-kabinet-priglasit-soavtora-i-chitately/11-9-24-otmenit-priglashenie-prezhniy-kod-n.jpg) [11-9-24-otmenit-priglashenie-prezhniy-kod-n-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/11-9-24-otmenit-priglashenie-prezhniy-kod-n-ves.jpg) |  |
| 12 | 9-24 Та же почта второй раз: действует только новый код | ✅ прошёл | 1.4 с | [12-9-24-ta-zhe-pochta-vtoroy-raz-deystvuet](iphone/b32-kabinet-priglasit-soavtora-i-chitately/12-9-24-ta-zhe-pochta-vtoroy-raz-deystvuet.jpg) [12-9-24-ta-zhe-pochta-vtoroy-raz-deystvuet-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/12-9-24-ta-zhe-pochta-vtoroy-raz-deystvuet-ves.jpg) |  |
| 13 | 9-26 Пять неверных: приглашение погасло, верный код не подходит | ✅ прошёл | 2.5 с | [13-9-26-pyat-nevernyh-priglashenie-pogaslo](iphone/b32-kabinet-priglasit-soavtora-i-chitately/13-9-26-pyat-nevernyh-priglashenie-pogaslo.jpg) [13-9-26-pyat-nevernyh-priglashenie-pogaslo-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/13-9-26-pyat-nevernyh-priglashenie-pogaslo-ves.jpg) | Для этой почты приглашений нет или срок вышел. Проверьте, что вошли с той почтой, на которую пришло письмо. |
| 14 | 9-26 11-51 Код старше 7 дней: понятный отказ | ✅ прошёл | 1.0 с | [14-9-26-11-51-kod-starshe-7-dney-ponyatnyy](iphone/b32-kabinet-priglasit-soavtora-i-chitately/14-9-26-11-51-kod-starshe-7-dney-ponyatnyy.jpg) [14-9-26-11-51-kod-starshe-7-dney-ponyatnyy-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/14-9-26-11-51-kod-starshe-7-dney-ponyatnyy-ves.jpg) |  |
| 15 | 9-24 Одиннадцатое приглашение: понятный отказ | ✅ прошёл | 0.6 с | [15-9-24-odinnadcatoe-priglashenie-ponyatnyy](iphone/b32-kabinet-priglasit-soavtora-i-chitately/15-9-24-odinnadcatoe-priglashenie-ponyatnyy.jpg) [15-9-24-odinnadcatoe-priglashenie-ponyatnyy-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/15-9-24-odinnadcatoe-priglashenie-ponyatnyy-ves.jpg) | поля приглашения: family_id,email_hmac,email_enc,code_hmac,role,invited_by,attempts,expires_at,accepted_by, автор есть |

### ✅ Свежий код, новая ссылка, возврат — Телефон Android, вертикально

Роль: владелец · папка `android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы» | ✅ прошёл | 0.5 с | [02-9-32-udalit-cherez-10-minut-posle-vhoda](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda.jpg) [02-9-32-udalit-cherez-10-minut-posle-vhoda-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda-ves.jpg) |  |
| 3 | 9-32 Архив без свежего кода не собирается | ✅ прошёл | 0.4 с | [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet.jpg) [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves.jpg) |  |
| 4 | 9-32 Новая ссылка без свежего кода не выпускается | ✅ прошёл | 0.5 с | [04-9-32-novaya-ssylka-bez-svezhego-koda-ne](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne.jpg) [04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves.jpg) |  |
| 5 | 9-32 Код из письма, «Подтвердить» | ✅ прошёл | 0.3 с | [05-9-32-kod-iz-pis-ma-podtverdit](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit.jpg) [05-9-32-kod-iz-pis-ma-podtverdit-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit-ves.jpg) |  |
| 6 | 9-33 Без галочки ссылка не меняется | ✅ прошёл | 1.9 с | [06-9-33-bez-galochki-ssylka-ne-menyaetsya](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya.jpg) [06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves.jpg) |  |
| 7 | 9-33 «Выпустить новую ссылку» | ✅ прошёл | 0.1 с | [07-9-33-vypustit-novuyu-ssylku](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku.jpg) [07-9-33-vypustit-novuyu-ssylku-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku-ves.jpg) |  |
| 8 | 9-33 «Скопировать ссылку» | ✅ прошёл | 0.5 с | [08-9-33-skopirovat-ssylku](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku.jpg) [08-9-33-skopirovat-ssylku-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku-ves.jpg) |  |
| 9 | 9-33 11-49 Старая ссылка: «Эта ссылка устарела» | ✅ прошёл | 0.2 с | [09-9-33-11-49-staraya-ssylka-eta-ssylka-ust](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/09-9-33-11-49-staraya-ssylka-eta-ssylka-ust.jpg) |  |
| 10 | 9-33 Новая открывает книгу | ✅ прошёл | 0.2 с | [10-9-33-novaya-otkryvaet-knigu](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu.jpg) [10-9-33-novaya-otkryvaet-knigu-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu-ves.jpg) |  |
| 11 | 9-33 Владельцу ушло письмо о новой ссылке | ✅ прошёл | 1.5 с |  |  |
| 12 | 9-34 Заказ: «Запросить возврат», правило 14 дней | ✅ прошёл | 0.4 с | [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d.jpg) [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves.jpg) |  |
| 13 | 9-34 Без причины: понятный отказ | ✅ прошёл | 0.1 с | [13-9-34-bez-prichiny-ponyatnyy-otkaz](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz.jpg) [13-9-34-bez-prichiny-ponyatnyy-otkaz-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz-ves.jpg) |  |
| 14 | 9-34 Заявка отправлена, у заказа пометка | ✅ прошёл | 0.5 с | [14-9-34-zayavka-otpravlena-u-zakaza-pometka](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka.jpg) [14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves.jpg) |  |
| 15 | 9-47 В журнале видно сотрудника: кто, когда, зачем | ✅ прошёл | 0.4 с | [15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog.jpg) [15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog-ves.jpg) | до сотрудника: Журнал доступа Здесь видно каждый раз, когда сотрудник сервиса открывал вашу книгу или что-то в ней менял: когда, кто по роли и зачем. Без вашего обращения мы книгу не открываем. Тут же — кто и когда ; 25 декабря в 18:10 Администратор сервиса открыл данные книги (имена, ссылки, тексты) на 60 минут — с подтверждением (книга целиком) Причина: просьба семьи 25 декабря в 18:10 Администратор сервиса выпустил новую ссылку на книгу (книга целиком) Причина: просьба семьи |
| 16 | 9-51 Чек на почту: второй раз сразу нельзя | ✅ прошёл | 0.7 с | [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel.jpg) |  |

Сайт сообщал:
- ошибка страницы: Failed to execute 'writeText' on 'Clipboard': Write permission denied.

### ✅ Свежий код, новая ссылка, возврат — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы» | ✅ прошёл | 0.5 с | [02-9-32-udalit-cherez-10-minut-posle-vhoda](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda.jpg) [02-9-32-udalit-cherez-10-minut-posle-vhoda-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda-ves.jpg) |  |
| 3 | 9-32 Архив без свежего кода не собирается | ✅ прошёл | 0.4 с | [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet.jpg) [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves.jpg) |  |
| 4 | 9-32 Новая ссылка без свежего кода не выпускается | ✅ прошёл | 0.5 с | [04-9-32-novaya-ssylka-bez-svezhego-koda-ne](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne.jpg) [04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves.jpg) |  |
| 5 | 9-32 Код из письма, «Подтвердить» | ✅ прошёл | 0.2 с | [05-9-32-kod-iz-pis-ma-podtverdit](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit.jpg) [05-9-32-kod-iz-pis-ma-podtverdit-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit-ves.jpg) |  |
| 6 | 9-33 Без галочки ссылка не меняется | ✅ прошёл | 1.9 с | [06-9-33-bez-galochki-ssylka-ne-menyaetsya](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya.jpg) [06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves.jpg) |  |
| 7 | 9-33 «Выпустить новую ссылку» | ✅ прошёл | 0.1 с | [07-9-33-vypustit-novuyu-ssylku](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku.jpg) [07-9-33-vypustit-novuyu-ssylku-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku-ves.jpg) |  |
| 8 | 9-33 «Скопировать ссылку» | ✅ прошёл | 0.5 с | [08-9-33-skopirovat-ssylku](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku.jpg) [08-9-33-skopirovat-ssylku-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku-ves.jpg) |  |
| 9 | 9-33 11-49 Старая ссылка: «Эта ссылка устарела» | ✅ прошёл | 0.2 с | [09-9-33-11-49-staraya-ssylka-eta-ssylka-ust](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/09-9-33-11-49-staraya-ssylka-eta-ssylka-ust.jpg) |  |
| 10 | 9-33 Новая открывает книгу | ✅ прошёл | 0.2 с | [10-9-33-novaya-otkryvaet-knigu](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu.jpg) [10-9-33-novaya-otkryvaet-knigu-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu-ves.jpg) |  |
| 11 | 9-33 Владельцу ушло письмо о новой ссылке | ✅ прошёл | 1.5 с |  |  |
| 12 | 9-34 Заказ: «Запросить возврат», правило 14 дней | ✅ прошёл | 0.5 с | [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d.jpg) [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves.jpg) |  |
| 13 | 9-34 Без причины: понятный отказ | ✅ прошёл | 0.1 с | [13-9-34-bez-prichiny-ponyatnyy-otkaz](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz.jpg) [13-9-34-bez-prichiny-ponyatnyy-otkaz-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz-ves.jpg) |  |
| 14 | 9-34 Заявка отправлена, у заказа пометка | ✅ прошёл | 0.5 с | [14-9-34-zayavka-otpravlena-u-zakaza-pometka](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka.jpg) [14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves.jpg) |  |
| 15 | 9-47 В журнале видно сотрудника: кто, когда, зачем | ✅ прошёл | 0.3 с | [15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog.jpg) [15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog-ves.jpg) | до сотрудника: Журнал доступа Здесь видно каждый раз, когда сотрудник сервиса открывал вашу книгу или что-то в ней менял: когда, кто по роли и зачем. Без вашего обращения мы книгу не открываем. Тут же — кто и когда ; 25 декабря в 18:10 Администратор сервиса открыл данные книги (имена, ссылки, тексты) на 60 минут — с подтверждением (книга целиком) Причина: просьба семьи 25 декабря в 18:10 Администратор сервиса выпустил новую ссылку на книгу (книга целиком) Причина: просьба семьи |
| 16 | 9-51 Чек на почту: второй раз сразу нельзя | ✅ прошёл | 0.7 с | [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel.jpg) |  |

Сайт сообщал:
- ошибка страницы: Failed to execute 'writeText' on 'Clipboard': Write permission denied.

### ✅ Свежий код, новая ссылка, возврат — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.2 с |  |  |
| 2 | 9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы» | ✅ прошёл | 0.5 с | [02-9-32-udalit-cherez-10-minut-posle-vhoda](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda.jpg) [02-9-32-udalit-cherez-10-minut-posle-vhoda-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda-ves.jpg) |  |
| 3 | 9-32 Архив без свежего кода не собирается | ✅ прошёл | 0.4 с | [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet.jpg) [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves.jpg) |  |
| 4 | 9-32 Новая ссылка без свежего кода не выпускается | ✅ прошёл | 0.6 с | [04-9-32-novaya-ssylka-bez-svezhego-koda-ne](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne.jpg) [04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves.jpg) |  |
| 5 | 9-32 Код из письма, «Подтвердить» | ✅ прошёл | 0.2 с | [05-9-32-kod-iz-pis-ma-podtverdit](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit.jpg) [05-9-32-kod-iz-pis-ma-podtverdit-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit-ves.jpg) |  |
| 6 | 9-33 Без галочки ссылка не меняется | ✅ прошёл | 1.8 с | [06-9-33-bez-galochki-ssylka-ne-menyaetsya](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya.jpg) [06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves.jpg) |  |
| 7 | 9-33 «Выпустить новую ссылку» | ✅ прошёл | 0.1 с | [07-9-33-vypustit-novuyu-ssylku](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku.jpg) [07-9-33-vypustit-novuyu-ssylku-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku-ves.jpg) |  |
| 8 | 9-33 «Скопировать ссылку» | ✅ прошёл | 0.6 с | [08-9-33-skopirovat-ssylku](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku.jpg) [08-9-33-skopirovat-ssylku-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku-ves.jpg) |  |
| 9 | 9-33 11-49 Старая ссылка: «Эта ссылка устарела» | ✅ прошёл | 0.2 с | [09-9-33-11-49-staraya-ssylka-eta-ssylka-ust](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/09-9-33-11-49-staraya-ssylka-eta-ssylka-ust.jpg) |  |
| 10 | 9-33 Новая открывает книгу | ✅ прошёл | 0.3 с | [10-9-33-novaya-otkryvaet-knigu](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu.jpg) [10-9-33-novaya-otkryvaet-knigu-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu-ves.jpg) |  |
| 11 | 9-33 Владельцу ушло письмо о новой ссылке | ✅ прошёл | 1.5 с |  |  |
| 12 | 9-34 Заказ: «Запросить возврат», правило 14 дней | ✅ прошёл | 0.5 с | [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d.jpg) [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves.jpg) |  |
| 13 | 9-34 Без причины: понятный отказ | ✅ прошёл | 0.2 с | [13-9-34-bez-prichiny-ponyatnyy-otkaz](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz.jpg) [13-9-34-bez-prichiny-ponyatnyy-otkaz-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz-ves.jpg) |  |
| 14 | 9-34 Заявка отправлена, у заказа пометка | ✅ прошёл | 0.6 с | [14-9-34-zayavka-otpravlena-u-zakaza-pometka](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka.jpg) [14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves.jpg) |  |
| 15 | 9-47 В журнале видно сотрудника: кто, когда, зачем | ✅ прошёл | 0.3 с | [15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog.jpg) [15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog-ves.jpg) | до сотрудника: Журнал доступа Здесь видно каждый раз, когда сотрудник сервиса открывал вашу книгу или что-то в ней менял: когда, кто по роли и зачем. Без вашего обращения мы книгу не открываем. Тут же — кто и когда ; 25 декабря в 18:10 Администратор сервиса открыл данные книги (имена, ссылки, тексты) на 60 минут — с подтверждением (книга целиком) Причина: просьба семьи 25 декабря в 18:10 Администратор сервиса выпустил новую ссылку на книгу (книга целиком) Причина: просьба семьи |
| 16 | 9-51 Чек на почту: второй раз сразу нельзя | ✅ прошёл | 0.8 с | [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel.jpg) [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel-ves.jpg) |  |

### ✅ Смена почты: верные коды — Телефон Android, вертикально

Роль: владелец · папка `android/b32-akkaunt-smena-pochty-vernye-kody`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 9-20 Оба кода верные: почта новая | ✅ прошёл | 0.5 с | [02-9-20-oba-koda-vernye-pochta-novaya](android/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya.jpg) [02-9-20-oba-koda-vernye-pochta-novaya-ves](android/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya-ves.jpg) |  |
| 3 | 9-20 Остальные устройства вышли | ✅ прошёл | 0.1 с |  |  |
| 4 | 9-20 По старой почте книг не видно | ✅ прошёл | 1.0 с | [04-9-20-po-staroy-pochte-knig-ne-vidno](android/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno.jpg) [04-9-20-po-staroy-pochte-knig-ne-vidno-ves](android/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno-ves.jpg) |  |
| 5 | 9-21 Почта вернула письмо: «смените адрес» | ✅ прошёл | 0.1 с | [05-9-21-pochta-vernula-pis-mo-smenite-adres](android/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres.jpg) [05-9-21-pochta-vernula-pis-mo-smenite-adres-ves](android/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres-ves.jpg) |  |
| 6 | 9-19 «Да, выйти везде»: просит вход | ✅ прошёл | 0.1 с | [06-9-19-da-vyyti-vezde-prosit-vhod](android/b32-akkaunt-smena-pochty-vernye-kody/06-9-19-da-vyyti-vezde-prosit-vhod.jpg) |  |
| 7 | 9-20 Вход по новой почте: книги на месте | ✅ прошёл | 1.0 с | [07-9-20-vhod-po-novoy-pochte-knigi-na-meste](android/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste.jpg) [07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves](android/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves.jpg) |  |

### ✅ Смена почты: верные коды — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-smena-pochty-vernye-kody`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-20 Оба кода верные: почта новая | ✅ прошёл | 0.5 с | [02-9-20-oba-koda-vernye-pochta-novaya](desktop/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya.jpg) [02-9-20-oba-koda-vernye-pochta-novaya-ves](desktop/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya-ves.jpg) |  |
| 3 | 9-20 Остальные устройства вышли | ✅ прошёл | 0.1 с |  |  |
| 4 | 9-20 По старой почте книг не видно | ✅ прошёл | 1.1 с | [04-9-20-po-staroy-pochte-knig-ne-vidno](desktop/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno.jpg) [04-9-20-po-staroy-pochte-knig-ne-vidno-ves](desktop/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno-ves.jpg) |  |
| 5 | 9-21 Почта вернула письмо: «смените адрес» | ✅ прошёл | 0.1 с | [05-9-21-pochta-vernula-pis-mo-smenite-adres](desktop/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres.jpg) [05-9-21-pochta-vernula-pis-mo-smenite-adres-ves](desktop/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres-ves.jpg) |  |
| 6 | 9-19 «Да, выйти везде»: просит вход | ✅ прошёл | 0.1 с | [06-9-19-da-vyyti-vezde-prosit-vhod](desktop/b32-akkaunt-smena-pochty-vernye-kody/06-9-19-da-vyyti-vezde-prosit-vhod.jpg) |  |
| 7 | 9-20 Вход по новой почте: книги на месте | ✅ прошёл | 1.0 с | [07-9-20-vhod-po-novoy-pochte-knigi-na-meste](desktop/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste.jpg) [07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves](desktop/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves.jpg) |  |

### ✅ Смена почты: верные коды — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-smena-pochty-vernye-kody`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 9-20 Оба кода верные: почта новая | ✅ прошёл | 0.5 с | [02-9-20-oba-koda-vernye-pochta-novaya](iphone/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya.jpg) [02-9-20-oba-koda-vernye-pochta-novaya-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya-ves.jpg) |  |
| 3 | 9-20 Остальные устройства вышли | ✅ прошёл | 0.1 с |  |  |
| 4 | 9-20 По старой почте книг не видно | ✅ прошёл | 1.0 с | [04-9-20-po-staroy-pochte-knig-ne-vidno](iphone/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno.jpg) [04-9-20-po-staroy-pochte-knig-ne-vidno-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno-ves.jpg) |  |
| 5 | 9-21 Почта вернула письмо: «смените адрес» | ✅ прошёл | 0.1 с | [05-9-21-pochta-vernula-pis-mo-smenite-adres](iphone/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres.jpg) [05-9-21-pochta-vernula-pis-mo-smenite-adres-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres-ves.jpg) |  |
| 6 | 9-19 «Да, выйти везде»: просит вход | ✅ прошёл | 0.1 с | [06-9-19-da-vyyti-vezde-prosit-vhod](iphone/b32-akkaunt-smena-pochty-vernye-kody/06-9-19-da-vyyti-vezde-prosit-vhod.jpg) |  |
| 7 | 9-20 Вход по новой почте: книги на месте | ✅ прошёл | 1.0 с | [07-9-20-vhod-po-novoy-pochte-knigi-na-meste](iphone/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste.jpg) [07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves.jpg) |  |

### ❌ Сохранить книгу: владелец по ссылке — Телефон Android, вертикально

Роль: ссылка · папка `android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.2 с | [01-9-11-poloska-sdelat-menya-vladel-cem](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.1 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.4 с | [03-9-11-pochta-dlya-knigi](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.1 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.2 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 0 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ❌ упал | 20.0 с | [07-9-13-napishite-nam-est-kuda-nazhat-upal](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-upal-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-upal-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.3 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.1 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ❌ Сохранить книгу: владелец по ссылке — Телефон Android, вертикально, попытка 2

Роль: ссылка · папка `android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.1 с | [01-9-11-poloska-sdelat-menya-vladel-cem](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.1 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.4 с | [03-9-11-pochta-dlya-knigi](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.1 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.2 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 0 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ❌ упал | 20.0 с | [07-9-13-napishite-nam-est-kuda-nazhat-upal](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-upal-ves](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/07-9-13-napishite-nam-est-kuda-nazhat-upal-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.2 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.1 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](android/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ❌ Сохранить книгу: владелец по ссылке — Компьютер

Роль: ссылка · папка `desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.2 с | [01-9-11-poloska-sdelat-menya-vladel-cem](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.1 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.3 с | [03-9-11-pochta-dlya-knigi](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.1 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.3 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 0 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ❌ упал | 20.0 с | [07-9-13-napishite-nam-est-kuda-nazhat-upal](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-upal-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-upal-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.2 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.1 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ❌ Сохранить книгу: владелец по ссылке — Компьютер, попытка 2

Роль: ссылка · папка `desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.1 с | [01-9-11-poloska-sdelat-menya-vladel-cem](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.1 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.3 с | [03-9-11-pochta-dlya-knigi](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.1 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.2 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 0 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ❌ упал | 20.0 с | [07-9-13-napishite-nam-est-kuda-nazhat-upal](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-upal-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/07-9-13-napishite-nam-est-kuda-nazhat-upal-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.2 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.1 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ❌ Сохранить книгу: владелец по ссылке — iPhone, вертикально

Роль: ссылка · папка `iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.2 с | [01-9-11-poloska-sdelat-menya-vladel-cem](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.2 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.3 с | [03-9-11-pochta-dlya-knigi](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.1 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.3 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 0 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ❌ упал | 20.0 с | [07-9-13-napishite-nam-est-kuda-nazhat-upal](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-upal-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-upal-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.2 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.1 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ❌ Сохранить книгу: владелец по ссылке — iPhone, вертикально, попытка 2

Роль: ссылка · папка `iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.2 с | [01-9-11-poloska-sdelat-menya-vladel-cem](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.1 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.3 с | [03-9-11-pochta-dlya-knigi](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.2 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.3 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 0 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ❌ упал | 20.0 с | [07-9-13-napishite-nam-est-kuda-nazhat-upal](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-upal-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/07-9-13-napishite-nam-est-kuda-nazhat-upal-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.2 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.1 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ✅ Удалить аккаунт — Телефон Android, вертикально

Роль: владелец · папка `android/b32-akkaunt-udalit-akkaunt`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 9-45 Владельцу: сначала передать или удалить книгу | ✅ прошёл | 0.3 с | [02-9-45-vladel-cu-snachala-peredat-ili-udal](android/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal.jpg) [02-9-45-vladel-cu-snachala-peredat-ili-udal-ves](android/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal-ves.jpg) |  |
| 3 | 9-45 Ссылка «передать» ведёт к передаче книги | ✅ прошёл | 0.1 с | [03-9-45-ssylka-peredat-vedet-k-peredache-kn](android/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn.jpg) [03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves](android/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves.jpg) |  |
| 4 | 9-39 Книга передана соавтору | ✅ прошёл | 0.8 с | [04-9-39-kniga-peredana-soavtoru](android/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru.jpg) [04-9-39-kniga-peredana-soavtoru-ves](android/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru-ves.jpg) |  |
| 5 | 9-45 Без галочки не удаляет | ✅ прошёл | 1.4 с | [05-9-45-bez-galochki-ne-udalyaet](android/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet.jpg) [05-9-45-bez-galochki-ne-udalyaet-ves](android/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 6 | 9-45 Вход давно: сначала код | ✅ прошёл | 0.1 с | [06-9-45-vhod-davno-snachala-kod](android/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod.jpg) [06-9-45-vhod-davno-snachala-kod-ves](android/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod-ves.jpg) |  |
| 7 | 9-45 Аккаунт удалён | ✅ прошёл | 2.1 с | [07-9-45-akkaunt-udalen](android/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen.jpg) [07-9-45-akkaunt-udalen-ves](android/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen-ves.jpg) |  |
| 8 | 9-45 Кабинет закрыт, книга у нового владельца цела | ✅ прошёл | 0.2 с | [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade](android/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade.jpg) [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves](android/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves.jpg) |  |
| 9 | 9-46 Вход той же почтой: пустой аккаунт | ✅ прошёл | 1.1 с | [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt](android/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt.jpg) [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves](android/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves.jpg) |  |

### ✅ Удалить аккаунт — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-udalit-akkaunt`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-45 Владельцу: сначала передать или удалить книгу | ✅ прошёл | 0.2 с | [02-9-45-vladel-cu-snachala-peredat-ili-udal](desktop/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal.jpg) [02-9-45-vladel-cu-snachala-peredat-ili-udal-ves](desktop/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal-ves.jpg) |  |
| 3 | 9-45 Ссылка «передать» ведёт к передаче книги | ✅ прошёл | 0.1 с | [03-9-45-ssylka-peredat-vedet-k-peredache-kn](desktop/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn.jpg) [03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves](desktop/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves.jpg) |  |
| 4 | 9-39 Книга передана соавтору | ✅ прошёл | 1.0 с | [04-9-39-kniga-peredana-soavtoru](desktop/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru.jpg) [04-9-39-kniga-peredana-soavtoru-ves](desktop/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru-ves.jpg) |  |
| 5 | 9-45 Без галочки не удаляет | ✅ прошёл | 1.4 с | [05-9-45-bez-galochki-ne-udalyaet](desktop/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet.jpg) [05-9-45-bez-galochki-ne-udalyaet-ves](desktop/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 6 | 9-45 Вход давно: сначала код | ✅ прошёл | 0.1 с | [06-9-45-vhod-davno-snachala-kod](desktop/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod.jpg) [06-9-45-vhod-davno-snachala-kod-ves](desktop/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod-ves.jpg) |  |
| 7 | 9-45 Аккаунт удалён | ✅ прошёл | 2.2 с | [07-9-45-akkaunt-udalen](desktop/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen.jpg) [07-9-45-akkaunt-udalen-ves](desktop/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen-ves.jpg) |  |
| 8 | 9-45 Кабинет закрыт, книга у нового владельца цела | ✅ прошёл | 0.6 с | [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade](desktop/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade.jpg) [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves](desktop/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves.jpg) |  |
| 9 | 9-46 Вход той же почтой: пустой аккаунт | ✅ прошёл | 1.2 с | [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt](desktop/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt.jpg) [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves](desktop/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves.jpg) |  |

### ✅ Удалить аккаунт — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-udalit-akkaunt`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.5 с |  |  |
| 2 | 9-45 Владельцу: сначала передать или удалить книгу | ✅ прошёл | 0.3 с | [02-9-45-vladel-cu-snachala-peredat-ili-udal](iphone/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal.jpg) [02-9-45-vladel-cu-snachala-peredat-ili-udal-ves](iphone/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal-ves.jpg) |  |
| 3 | 9-45 Ссылка «передать» ведёт к передаче книги | ✅ прошёл | 0.1 с | [03-9-45-ssylka-peredat-vedet-k-peredache-kn](iphone/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn.jpg) [03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves](iphone/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves.jpg) |  |
| 4 | 9-39 Книга передана соавтору | ✅ прошёл | 1.0 с | [04-9-39-kniga-peredana-soavtoru](iphone/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru.jpg) [04-9-39-kniga-peredana-soavtoru-ves](iphone/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru-ves.jpg) |  |
| 5 | 9-45 Без галочки не удаляет | ✅ прошёл | 1.3 с | [05-9-45-bez-galochki-ne-udalyaet](iphone/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet.jpg) [05-9-45-bez-galochki-ne-udalyaet-ves](iphone/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 6 | 9-45 Вход давно: сначала код | ✅ прошёл | 0.2 с | [06-9-45-vhod-davno-snachala-kod](iphone/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod.jpg) [06-9-45-vhod-davno-snachala-kod-ves](iphone/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod-ves.jpg) |  |
| 7 | 9-45 Аккаунт удалён | ✅ прошёл | 2.2 с | [07-9-45-akkaunt-udalen](iphone/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen.jpg) [07-9-45-akkaunt-udalen-ves](iphone/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen-ves.jpg) |  |
| 8 | 9-45 Кабинет закрыт, книга у нового владельца цела | ✅ прошёл | 0.3 с | [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade](iphone/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade.jpg) [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves](iphone/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves.jpg) |  |
| 9 | 9-46 Вход той же почтой: пустой аккаунт | ✅ прошёл | 0.9 с | [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt](iphone/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt.jpg) [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves](iphone/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves.jpg) |  |

### ✅ Удалить книгу — Телефон Android, вертикально

Роль: владелец · папка `android/b32-kabinet-udalit-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | Соседняя книга | ✅ прошёл | 0.6 с |  |  |
| 3 | 9-42 Без галочки не удаляет | ✅ прошёл | 1.3 с | [03-9-42-bez-galochki-ne-udalyaet](android/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet.jpg) [03-9-42-bez-galochki-ne-udalyaet-ves](android/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 4 | 9-42 «Удалить книгу»: удаление назначено | ✅ прошёл | 0.5 с | [04-9-42-udalit-knigu-udalenie-naznacheno](android/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno.jpg) [04-9-42-udalit-knigu-udalenie-naznacheno-ves](android/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno-ves.jpg) |  |
| 5 | 9-42 По ссылке семьи: «Книга удаляется» | ✅ прошёл | 0.2 с | [05-9-42-po-ssylke-sem-i-kniga-udalyaetsya](android/b32-kabinet-udalit-knigu/05-9-42-po-ssylke-sem-i-kniga-udalyaetsya.jpg) |  |
| 6 | 9-42 «Я владелец — войти и отменить» | ✅ прошёл | 0.1 с | [06-9-42-ya-vladelec-voyti-i-otmenit](android/b32-kabinet-udalit-knigu/06-9-42-ya-vladelec-voyti-i-otmenit.jpg) |  |
| 7 | 9-43 Письмо «Книга будет удалена» | ✅ прошёл | 1.5 с |  |  |
| 8 | 9-42 «Отменить удаление»: книга открывается | ✅ прошёл | 0.5 с | [08-9-42-otmenit-udalenie-kniga-otkryvaetsya](android/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya.jpg) [08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves](android/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves.jpg) |  |
| 9 | 9-44 Книга в типографии: удалить нельзя, сказано почему | ✅ прошёл | 0.3 с | [09-9-44-kniga-v-tipografii-udalit-nel-zya-s](android/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s.jpg) [09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves](android/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves.jpg) |  |
| 10 | 9-34 Книга в типографии: возврат закрыт, сказано почему | ✅ прошёл | 0.0 с | [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s](android/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s.jpg) [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves](android/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves.jpg) | Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги. |
| 11 | 9-44 Демо-книга: удаление недоступно, сказано почему | ✅ прошёл | 0.3 с | [11-9-44-demo-kniga-udalenie-nedostupno-skaz](android/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz.jpg) [11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves](android/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves.jpg) | Удаление книги Это демонстрационная книга — её удалить нельзя. |
| 12 | 9-43 Через 7 дней книга стёрта, соседняя цела | ✅ прошёл | 0.7 с | [12-9-43-cherez-7-dney-kniga-sterta-sosednya](android/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya.jpg) [12-9-43-cherez-7-dney-kniga-sterta-sosednya-ves](android/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya-ves.jpg) | {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0} |
| 13 | 9-43 Старая ссылка после удаления | ✅ прошёл | 0.1 с | [13-9-43-staraya-ssylka-posle-udaleniya](android/b32-kabinet-udalit-knigu/13-9-43-staraya-ssylka-posle-udaleniya.jpg) | Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги  |

### ✅ Удалить книгу — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-udalit-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | Соседняя книга | ✅ прошёл | 1.0 с |  |  |
| 3 | 9-42 Без галочки не удаляет | ✅ прошёл | 1.4 с | [03-9-42-bez-galochki-ne-udalyaet](desktop/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet.jpg) [03-9-42-bez-galochki-ne-udalyaet-ves](desktop/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 4 | 9-42 «Удалить книгу»: удаление назначено | ✅ прошёл | 0.5 с | [04-9-42-udalit-knigu-udalenie-naznacheno](desktop/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno.jpg) [04-9-42-udalit-knigu-udalenie-naznacheno-ves](desktop/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno-ves.jpg) |  |
| 5 | 9-42 По ссылке семьи: «Книга удаляется» | ✅ прошёл | 0.2 с | [05-9-42-po-ssylke-sem-i-kniga-udalyaetsya](desktop/b32-kabinet-udalit-knigu/05-9-42-po-ssylke-sem-i-kniga-udalyaetsya.jpg) |  |
| 6 | 9-42 «Я владелец — войти и отменить» | ✅ прошёл | 0.1 с | [06-9-42-ya-vladelec-voyti-i-otmenit](desktop/b32-kabinet-udalit-knigu/06-9-42-ya-vladelec-voyti-i-otmenit.jpg) |  |
| 7 | 9-43 Письмо «Книга будет удалена» | ✅ прошёл | 1.5 с |  |  |
| 8 | 9-42 «Отменить удаление»: книга открывается | ✅ прошёл | 0.5 с | [08-9-42-otmenit-udalenie-kniga-otkryvaetsya](desktop/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya.jpg) [08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves](desktop/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves.jpg) |  |
| 9 | 9-44 Книга в типографии: удалить нельзя, сказано почему | ✅ прошёл | 0.2 с | [09-9-44-kniga-v-tipografii-udalit-nel-zya-s](desktop/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s.jpg) [09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves](desktop/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves.jpg) |  |
| 10 | 9-34 Книга в типографии: возврат закрыт, сказано почему | ✅ прошёл | 0.0 с | [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s](desktop/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s.jpg) [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves](desktop/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves.jpg) | Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги. |
| 11 | 9-44 Демо-книга: удаление недоступно, сказано почему | ✅ прошёл | 0.3 с | [11-9-44-demo-kniga-udalenie-nedostupno-skaz](desktop/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz.jpg) [11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves](desktop/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves.jpg) | Удаление книги Это демонстрационная книга — её удалить нельзя. |
| 12 | 9-43 Через 7 дней книга стёрта, соседняя цела | ✅ прошёл | 0.7 с | [12-9-43-cherez-7-dney-kniga-sterta-sosednya](desktop/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya.jpg) [12-9-43-cherez-7-dney-kniga-sterta-sosednya-ves](desktop/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya-ves.jpg) | {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0} |
| 13 | 9-43 Старая ссылка после удаления | ✅ прошёл | 0.1 с | [13-9-43-staraya-ssylka-posle-udaleniya](desktop/b32-kabinet-udalit-knigu/13-9-43-staraya-ssylka-posle-udaleniya.jpg) | Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги  |

### ✅ Удалить книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-udalit-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.2 с |  |  |
| 2 | Соседняя книга | ✅ прошёл | 1.2 с |  |  |
| 3 | 9-42 Без галочки не удаляет | ✅ прошёл | 1.4 с | [03-9-42-bez-galochki-ne-udalyaet](iphone/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet.jpg) [03-9-42-bez-galochki-ne-udalyaet-ves](iphone/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 4 | 9-42 «Удалить книгу»: удаление назначено | ✅ прошёл | 0.5 с | [04-9-42-udalit-knigu-udalenie-naznacheno](iphone/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno.jpg) [04-9-42-udalit-knigu-udalenie-naznacheno-ves](iphone/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno-ves.jpg) |  |
| 5 | 9-42 По ссылке семьи: «Книга удаляется» | ✅ прошёл | 0.2 с | [05-9-42-po-ssylke-sem-i-kniga-udalyaetsya](iphone/b32-kabinet-udalit-knigu/05-9-42-po-ssylke-sem-i-kniga-udalyaetsya.jpg) |  |
| 6 | 9-42 «Я владелец — войти и отменить» | ✅ прошёл | 0.1 с | [06-9-42-ya-vladelec-voyti-i-otmenit](iphone/b32-kabinet-udalit-knigu/06-9-42-ya-vladelec-voyti-i-otmenit.jpg) |  |
| 7 | 9-43 Письмо «Книга будет удалена» | ✅ прошёл | 1.5 с |  |  |
| 8 | 9-42 «Отменить удаление»: книга открывается | ✅ прошёл | 0.6 с | [08-9-42-otmenit-udalenie-kniga-otkryvaetsya](iphone/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya.jpg) [08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves](iphone/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves.jpg) |  |
| 9 | 9-44 Книга в типографии: удалить нельзя, сказано почему | ✅ прошёл | 0.3 с | [09-9-44-kniga-v-tipografii-udalit-nel-zya-s](iphone/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s.jpg) [09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves](iphone/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves.jpg) |  |
| 10 | 9-34 Книга в типографии: возврат закрыт, сказано почему | ✅ прошёл | 0.0 с | [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s](iphone/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s.jpg) [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves](iphone/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves.jpg) | Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги. |
| 11 | 9-44 Демо-книга: удаление недоступно, сказано почему | ✅ прошёл | 0.3 с | [11-9-44-demo-kniga-udalenie-nedostupno-skaz](iphone/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz.jpg) [11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves](iphone/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves.jpg) | Удаление книги Это демонстрационная книга — её удалить нельзя. |
| 12 | 9-43 Через 7 дней книга стёрта, соседняя цела | ✅ прошёл | 0.7 с | [12-9-43-cherez-7-dney-kniga-sterta-sosednya](iphone/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya.jpg) [12-9-43-cherez-7-dney-kniga-sterta-sosednya-ves](iphone/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya-ves.jpg) | {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0} |
| 13 | 9-43 Старая ссылка после удаления | ✅ прошёл | 0.1 с | [13-9-43-staraya-ssylka-posle-udaleniya](iphone/b32-kabinet-udalit-knigu/13-9-43-staraya-ssylka-posle-udaleniya.jpg) | Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги  |
