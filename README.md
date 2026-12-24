# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51627298620
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 15, прошло 4, не прошло 11

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Архив книги | desktop | 5. 9-35 9-37 Письмо «Архив вашей книги готов» | expect(received).toContain(expected) // indexOf Expected value: "export_ready" Received array: [] | нет |
| Безопасность: сессии и смена почты | desktop | 11. 9-21 «Не менять» | locator.click: Test timeout of 720000ms exceeded. Call log: - waiting for getByRole('button', { name: /Не менять/ })  | нет |
| Настройки: имя, язык, напоминания, меню | desktop | 11. 9-15 Язык интерфейса: қазақша | locator.click: Test timeout of 600000ms exceeded. Call log: - waiting for getByTestId('settings-locale').getByRole('button', { name: /Қаз/i }).or(getByTestId('settings-locale').getByRole('link', { name: /Қаз/i })).first()  | нет |
| Настройки: имя, язык, напоминания, меню | desktop | 12. 9-15 Кабинет на казахском | page.goto: Target page, context or browser has been closed | нет |
| Настройки: имя, язык, напоминания, меню | desktop | 13. 9-15 После выхода и входа язык тот же | locator.click: Target page, context or browser has been closed | нет |
| Настройки: имя, язык, напоминания, меню | desktop | 14. 9-15 Язык рассказа в книге не изменился | не закончен | нет |
| Передать книгу | desktop | 6. 9-55 Задание чистки отменяет просроченную передачу, вход не тронут | auth.cleanup не закончилось | нет |
| Передать книгу | desktop | 10. 9-39 Письма обоим | expect(received).toContain(expected) // indexOf Expected value: "owner_transferred" Received array: [] | нет |
| Письма по пути семьи | desktop | 2. 9-49 «Ваша книга создана» — один раз | mail.lifecycle не закончилось | нет |
| Письма по пути семьи | desktop | 3. 9-49 «Первая глава готова» — один раз | mail.lifecycle не закончилось | нет |
| Письма по пути семьи | desktop | 5. 9-49 Старше 48 часов: «Ваша книга создана» не приходит | mail.lifecycle не закончилось | нет |
| Письма по пути семьи | desktop | 6. 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | mail.lifecycle не закончилось | нет |
| Письма по пути семьи | desktop | 7. 9-50 Не чаще раза в 14 дней и не больше трёх | mail.lifecycle не закончилось | нет |
| Письма по пути семьи | desktop | 8. 9-17 Отписавшемуся напоминание не приходит | mail.lifecycle не закончилось | нет |
| Письма по пути семьи | desktop | 9. 9-51 «Книга собрана» — один раз | mail.lifecycle не закончилось | нет |
| Письма по пути семьи | desktop | 10. 9-51 Оплата: письмо с чеком сразу | expect(received).toContain(expected) // indexOf Expected value: "receipt" Received array: [] Call Log: - Timeout 20000ms exceeded while waiting on the predicate | desktop/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2/10-9-51-oplata-pis-mo-s-chekom-srazu-upal.jpg |
| Права соавтора и читателя, выход | desktop | 16. 9-28 «Выйти из книги»: книги в кабинете нет | expect(locator).toHaveCount(expected) failed Locator:  getByTestId('account-book') Expected: 0 Received: 1 Timeout:  20000ms Call log: | desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-upal.jpg |
| Пригласить соавтора и читателя | desktop | 6. 9-25 Верный код: книга в «Мои книги» | expect(locator).toHaveAttribute(expected) failed Locator: getByTestId('account-book-role').first() Expected: "editor" Timeout: 20000ms Error: element(s) not found Call log: | desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/06-9-25-vernyy-kod-kniga-v-moi-knigi-upal.jpg |
| Свежий код, новая ссылка, возврат | desktop | 5. 9-32 Код из письма, «Подтвердить» | не закончен | нет |
| Сохранить книгу: владелец по ссылке | desktop | 7. 9-13 «Напишите нам» — есть куда нажать | expect(locator).not.toHaveCount(expected) failed Locator:  getByTestId('owner-banner-notice').getByRole('link') Expected: not 0 Received: 0 Timeout:  20000ms Call log: | desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg |
| Удалить аккаунт | desktop | 7. 9-45 Аккаунт удалён | не закончен | нет |
| Удалить книгу | desktop | 7. 9-43 Письмо «Книга будет удалена» | expect(received).toContain(expected) // indexOf Expected value: "deletion_scheduled" Received array: [] | нет |
| Удалить книгу | desktop | 12. 9-43 Через 7 дней книга стёрта, соседняя цела | families.deletion_due не закончилось | desktop/b32-kabinet-udalit-knigu-popytka-2/12-9-43-cherez-7-dney-kniga-sterta-sosednya-upal.jpg |

## Все шаги

### ❌ Архив книги — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-arhiv-knigi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.4 с |  |  |
| 2 | 9-35 «Собрать архив»: идёт сборка | ✅ прошёл | 1.3 с | [02-9-35-sobrat-arhiv-idet-sborka](desktop/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka.jpg) [02-9-35-sobrat-arhiv-idet-sborka-ves](desktop/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka-ves.jpg) |  |
| 3 | 9-35 Архив готов, кнопка «Скачать архив» | ✅ прошёл | 0.4 с | [03-9-35-arhiv-gotov-knopka-skachat-arhiv](desktop/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv.jpg) [03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves](desktop/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves.jpg) |  |
| 4 | 9-35 В архиве глава и записи | ✅ прошёл | 0.0 с |  | в архиве: README.txt, chapters/ru/01-roots.md, tree.json |
| 5 | 9-35 9-37 Письмо «Архив вашей книги готов» | ❌ упал | 0.0 с |  |  |
| 6 | 9-36 Соавтор скачивает архив | ✅ прошёл | 0.3 с | [06-9-36-soavtor-skachivaet-arhiv](desktop/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv.jpg) [06-9-36-soavtor-skachivaet-arhiv-ves](desktop/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv-ves.jpg) |  |
| 7 | 9-35 Через 7 дней ссылка на архив не живёт | ✅ прошёл | 0.1 с | [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh](desktop/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh.jpg) [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves](desktop/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves.jpg) |  |
| 8 | 9-37 Архив не получился (слишком большая книга): причина и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s](desktop/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s.jpg) [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves](desktop/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves.jpg) |  |
| 9 | 9-37 Архив не получился (сбой сборки): причина и «Попробовать ещё раз» | ✅ прошёл | 0.4 с | [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr](desktop/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr.jpg) [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves](desktop/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves.jpg) |  |
| 10 | 11-37 Двойное нажатие «Собрать архив»: сборка одна | ✅ прошёл | 0.7 с | [10-11-37-dvoynoe-nazhatie-sobrat-arhiv-sbor](desktop/b32-kabinet-arhiv-knigi/10-11-37-dvoynoe-nazhatie-sobrat-arhiv-sbor.jpg) [10-11-37-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves](desktop/b32-kabinet-arhiv-knigi/10-11-37-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов.; заданий сборки в очереди: 0 |

### ❌ Архив книги — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-kabinet-arhiv-knigi-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-35 «Собрать архив»: идёт сборка | ✅ прошёл | 0.8 с | [02-9-35-sobrat-arhiv-idet-sborka](desktop/b32-kabinet-arhiv-knigi-popytka-2/02-9-35-sobrat-arhiv-idet-sborka.jpg) [02-9-35-sobrat-arhiv-idet-sborka-ves](desktop/b32-kabinet-arhiv-knigi-popytka-2/02-9-35-sobrat-arhiv-idet-sborka-ves.jpg) |  |
| 3 | 9-35 Архив готов, кнопка «Скачать архив» | ✅ прошёл | 0.4 с | [03-9-35-arhiv-gotov-knopka-skachat-arhiv](desktop/b32-kabinet-arhiv-knigi-popytka-2/03-9-35-arhiv-gotov-knopka-skachat-arhiv.jpg) [03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves](desktop/b32-kabinet-arhiv-knigi-popytka-2/03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves.jpg) |  |
| 4 | 9-35 В архиве глава и записи | ✅ прошёл | 0.0 с |  | в архиве: README.txt, chapters/ru/01-roots.md, tree.json |
| 5 | 9-35 9-37 Письмо «Архив вашей книги готов» | ❌ упал | 0.0 с |  |  |
| 6 | 9-36 Соавтор скачивает архив | ✅ прошёл | 0.3 с | [06-9-36-soavtor-skachivaet-arhiv](desktop/b32-kabinet-arhiv-knigi-popytka-2/06-9-36-soavtor-skachivaet-arhiv.jpg) [06-9-36-soavtor-skachivaet-arhiv-ves](desktop/b32-kabinet-arhiv-knigi-popytka-2/06-9-36-soavtor-skachivaet-arhiv-ves.jpg) |  |
| 7 | 9-35 Через 7 дней ссылка на архив не живёт | ✅ прошёл | 0.1 с | [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh](desktop/b32-kabinet-arhiv-knigi-popytka-2/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh.jpg) [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves](desktop/b32-kabinet-arhiv-knigi-popytka-2/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves.jpg) |  |
| 8 | 9-37 Архив не получился (слишком большая книга): причина и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s](desktop/b32-kabinet-arhiv-knigi-popytka-2/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s.jpg) [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves](desktop/b32-kabinet-arhiv-knigi-popytka-2/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves.jpg) |  |
| 9 | 9-37 Архив не получился (сбой сборки): причина и «Попробовать ещё раз» | ✅ прошёл | 0.4 с | [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr](desktop/b32-kabinet-arhiv-knigi-popytka-2/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr.jpg) [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves](desktop/b32-kabinet-arhiv-knigi-popytka-2/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves.jpg) |  |
| 10 | 11-37 Двойное нажатие «Собрать архив»: сборка одна | ✅ прошёл | 0.7 с | [10-11-37-dvoynoe-nazhatie-sobrat-arhiv-sbor](desktop/b32-kabinet-arhiv-knigi-popytka-2/10-11-37-dvoynoe-nazhatie-sobrat-arhiv-sbor.jpg) [10-11-37-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves](desktop/b32-kabinet-arhiv-knigi-popytka-2/10-11-37-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов.; заданий сборки в очереди: 0 |

### ❌ Безопасность: сессии и смена почты — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 9-19 «Мои сессии»: два устройства | ✅ прошёл | 0.1 с | [02-9-19-moi-sessii-dva-ustroystva](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva.jpg) [02-9-19-moi-sessii-dva-ustroystva-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva-ves.jpg) |  |
| 3 | 9-19 Другое устройство закрыто: там просят вход | ✅ прошёл | 0.2 с | [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy.jpg) [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves.jpg) |  |
| 4 | 9-19 «Выйти везде», «Отмена»: ничего не изменилось | ✅ прошёл | 0.0 с | [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen.jpg) [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves.jpg) |  |
| 5 | 9-19 «Отмена» | ✅ прошёл | 0.1 с | [05-9-19-otmena](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena.jpg) [05-9-19-otmena-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena-ves.jpg) |  |
| 6 | 9-21 Своя же почта: понятный отказ | ✅ прошёл | 1.9 с | [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz.jpg) [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves.jpg) | Это уже почта вашего аккаунта. Введите другой адрес. |
| 7 | 9-21 Почта чужого аккаунта: отказ, почта прежняя | ✅ прошёл | 1.9 с | [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch.jpg) [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves.jpg) |  |
| 8 | 9-21 Почта прежняя | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-20 «Сменить почту»: коды на оба адреса | ✅ прошёл | 0.4 с | [09-9-20-smenit-pochtu-kody-na-oba-adresa](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa.jpg) [09-9-20-smenit-pochtu-kody-na-oba-adresa-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa-ves.jpg) |  |
| 10 | 9-21 Неверный код: понятный отказ | ✅ прошёл | 0.1 с | [10-9-21-nevernyy-kod-ponyatnyy-otkaz](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz.jpg) [10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves.jpg) |  |
| 11 | 9-21 «Не менять» | ❌ упал | 711.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ❌ Безопасность: сессии и смена почты — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 9-19 «Мои сессии»: два устройства | ✅ прошёл | 0.1 с | [02-9-19-moi-sessii-dva-ustroystva](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/02-9-19-moi-sessii-dva-ustroystva.jpg) [02-9-19-moi-sessii-dva-ustroystva-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/02-9-19-moi-sessii-dva-ustroystva-ves.jpg) |  |
| 3 | 9-19 Другое устройство закрыто: там просят вход | ✅ прошёл | 0.2 с | [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy.jpg) [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves.jpg) |  |
| 4 | 9-19 «Выйти везде», «Отмена»: ничего не изменилось | ✅ прошёл | 0.0 с | [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen.jpg) [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves.jpg) |  |
| 5 | 9-19 «Отмена» | ✅ прошёл | 0.1 с | [05-9-19-otmena](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/05-9-19-otmena.jpg) [05-9-19-otmena-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/05-9-19-otmena-ves.jpg) |  |
| 6 | 9-21 Своя же почта: понятный отказ | ✅ прошёл | 1.9 с | [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz.jpg) [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves.jpg) | Это уже почта вашего аккаунта. Введите другой адрес. |
| 7 | 9-21 Почта чужого аккаунта: отказ, почта прежняя | ✅ прошёл | 2.0 с | [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch.jpg) [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves.jpg) |  |
| 8 | 9-21 Почта прежняя | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-20 «Сменить почту»: коды на оба адреса | ✅ прошёл | 0.4 с | [09-9-20-smenit-pochtu-kody-na-oba-adresa](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/09-9-20-smenit-pochtu-kody-na-oba-adresa.jpg) [09-9-20-smenit-pochtu-kody-na-oba-adresa-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/09-9-20-smenit-pochtu-kody-na-oba-adresa-ves.jpg) |  |
| 10 | 9-21 Неверный код: понятный отказ | ✅ прошёл | 0.1 с | [10-9-21-nevernyy-kod-ponyatnyy-otkaz](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/10-9-21-nevernyy-kod-ponyatnyy-otkaz.jpg) [10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves](desktop/b32-akkaunt-bezopasnost-sessii-i-smena-poc-popytka-2/10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves.jpg) |  |
| 11 | 9-21 «Не менять» | ❌ упал | 710.6 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ Все письма на шести языках — Компьютер

Роль: сотрудник · папка `desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход сотрудника | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-54 Письма: ru, светлая тема | ✅ прошёл | 0.9 с | [02-9-54-pis-ma-ru-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema.jpg) [02-9-54-pis-ma-ru-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema-ves.jpg) | писем 45; замечаний нет |
| 3 | 9-54 Письма: ru, тёмная тема | ✅ прошёл | 0.7 с | [03-9-54-pis-ma-ru-temnaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema.jpg) [03-9-54-pis-ma-ru-temnaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema-ves.jpg) | писем 45; замечаний нет |
| 4 | 9-54 Письма: en, светлая тема | ✅ прошёл | 0.7 с | [04-9-54-pis-ma-en-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema.jpg) [04-9-54-pis-ma-en-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |
| 5 | 9-54 Письма: kk, светлая тема | ✅ прошёл | 0.6 с | [05-9-54-pis-ma-kk-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema.jpg) [05-9-54-pis-ma-kk-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema-ves.jpg) | писем 45; замечаний нет |
| 6 | 9-54 Письма: ko, светлая тема | ✅ прошёл | 0.9 с | [06-9-54-pis-ma-ko-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema.jpg) [06-9-54-pis-ma-ko-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |
| 7 | 9-54 Письма: ko, тёмная тема | ✅ прошёл | 0.8 с | [07-9-54-pis-ma-ko-temnaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema.jpg) [07-9-54-pis-ma-ko-temnaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |
| 8 | 9-54 Письма: uk, светлая тема | ✅ прошёл | 0.8 с | [08-9-54-pis-ma-uk-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema.jpg) [08-9-54-pis-ma-uk-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema-ves.jpg) | писем 45; замечаний нет |
| 9 | 9-54 Письма: tr, светлая тема | ✅ прошёл | 0.6 с | [09-9-54-pis-ma-tr-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema.jpg) [09-9-54-pis-ma-tr-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |

### ✅ Вход: коды, попытки, лимит — Компьютер

Роль: гость · папка `desktop/b32-akkaunt-vhod-kody-popytki-limit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-01 Кабинет без входа ведёт на «Вход» | ✅ прошёл | 0.6 с | [01-9-01-kabinet-bez-vhoda-vedet-na-vhod](desktop/b32-akkaunt-vhod-kody-popytki-limit/01-9-01-kabinet-bez-vhoda-vedet-na-vhod.jpg) |  |
| 2 | 9-01 Почта, «Получить код»: шесть цифр | ✅ прошёл | 0.2 с | [02-9-01-pochta-poluchit-kod-shest-cifr](desktop/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr.jpg) |  |
| 3 | 9-01 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.1 с | [03-9-01-nevernyy-kod-ostalos-popytok-4](desktop/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4.jpg) [03-9-01-nevernyy-kod-ostalos-popytok-4-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 4 | 9-03 Пять неверных: «Попытки закончились» | ✅ прошёл | 0.3 с | [04-9-03-pyat-nevernyh-popytki-zakonchilis](desktop/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis.jpg) [04-9-03-pyat-nevernyh-popytki-zakonchilis-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis-ves.jpg) |  |
| 5 | 9-03 «Отправить код ещё раз»: пришёл новый | ✅ прошёл | 59.2 с | [05-9-03-otpravit-kod-esche-raz-prishel-novy](desktop/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy.jpg) |  |
| 6 | 9-03 Прежний код погас | ✅ прошёл | 0.1 с | [06-9-03-prezhniy-kod-pogas](desktop/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas.jpg) [06-9-03-prezhniy-kod-pogas-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas-ves.jpg) |  |
| 7 | 9-03 11-53 Код старше 10 минут: «Код устарел» | ✅ прошёл | 0.1 с | [07-9-03-11-53-kod-starshe-10-minut-kod-usta](desktop/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta.jpg) [07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves.jpg) |  |
| 8 | 9-03 «Другая почта» возвращает к почте | ✅ прошёл | 0.0 с | [08-9-03-drugaya-pochta-vozvraschaet-k-pocht](desktop/b32-akkaunt-vhod-kody-popytki-limit/08-9-03-drugaya-pochta-vozvraschaet-k-pocht.jpg) |  |
| 9 | 9-01 Верный код: вошли в кабинет | ✅ прошёл | 0.5 с | [09-9-01-vernyy-kod-voshli-v-kabinet](desktop/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet.jpg) [09-9-01-vernyy-kod-voshli-v-kabinet-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet-ves.jpg) |  |
| 10 | 9-10 Без центра и без книг: «Мои книги» | ✅ прошёл | 0.1 с | [10-9-10-bez-centra-i-bez-knig-moi-knigi](desktop/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi.jpg) [10-9-10-bez-centra-i-bez-knig-moi-knigi-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi-ves.jpg) |  |
| 11 | 9-04 Знакомая и незнакомая почта: ответ одинаковый | ✅ прошёл | 0.7 с | [11-9-04-znakomaya-i-neznakomaya-pochta-otve](desktop/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve.jpg) [11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves.jpg) |  |
| 12 | 9-03 Больше пяти писем за час: понятный отказ | ✅ прошёл | 2.4 с |  | строка лимита: id,scope,key_hash,created_at; Слишком часто. Попробуйте через 60 мин. |
| 13 | 9-03 Как выглядит отказ по лимиту | ✅ прошёл | 0.0 с | [13-9-03-kak-vyglyadit-otkaz-po-limitu](desktop/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu.jpg) |  |
| 14 | 9-08 Google не настроен: кнопки «Войти через Google» нет | ✅ прошёл | 0.2 с |  |  |
| 15 | 11-35 Двойное нажатие «Получить код»: код один | ✅ прошёл | 1.5 с | [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod](desktop/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod.jpg) [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves](desktop/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ⏱ Настройки: имя, язык, напоминания, меню — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-14 Меню с кружком | ✅ прошёл | 0.2 с | [02-9-14-menyu-s-kruzhkom](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom.jpg) [02-9-14-menyu-s-kruzhkom-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom-ves.jpg) |  |
| 3 | 9-14 «Настройки» | ✅ прошёл | 0.1 с | [03-9-14-nastroyki](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki.jpg) [03-9-14-nastroyki-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki-ves.jpg) |  |
| 4 | 9-14 Имя сохранено, буква в кружке новая | ✅ прошёл | 0.4 с | [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova.jpg) [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves.jpg) |  |
| 5 | 9-14 Слишком длинное имя: понятная ошибка | ✅ прошёл | 0.4 с | [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os.jpg) [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves.jpg) |  |
| 6 | 9-14 Запрещённые знаки: понятная ошибка | ✅ прошёл | 0.4 с | [06-9-14-zapreschennye-znaki-ponyatnaya-oshi](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi.jpg) [06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves.jpg) |  |
| 7 | 9-14 После ошибок имя прежнее | ✅ прошёл | 0.1 с | [07-9-14-posle-oshibok-imya-prezhnee](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee.jpg) [07-9-14-posle-oshibok-imya-prezhnee-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee-ves.jpg) |  |
| 8 | 9-17 «Отключить напоминания» | ✅ прошёл | 0.3 с | [08-9-17-otklyuchit-napominaniya](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya.jpg) [08-9-17-otklyuchit-napominaniya-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya-ves.jpg) |  |
| 9 | 9-17 На другом устройстве тоже отключены | ✅ прошёл | 0.8 с | [09-9-17-na-drugom-ustroystve-tozhe-otklyuch](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch.jpg) [09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves.jpg) |  |
| 10 | 9-17 «Включить напоминания» | ✅ прошёл | 0.1 с | [10-9-17-vklyuchit-napominaniya](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya.jpg) [10-9-17-vklyuchit-napominaniya-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya-ves.jpg) |  |
| 11 | 9-15 Язык интерфейса: қазақша | ❌ упал | 593.3 с |  |  |
| 12 | 9-15 Кабинет на казахском | ❌ упал | 0.0 с |  |  |
| 13 | 9-15 После выхода и входа язык тот же | ❌ упал | 0.0 с |  |  |
| 14 | 9-15 Язык рассказа в книге не изменился | ⏱ не закончен | 0.0 с |  |  |

### ⏱ Настройки: имя, язык, напоминания, меню — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 9-14 Меню с кружком | ✅ прошёл | 0.2 с | [02-9-14-menyu-s-kruzhkom](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/02-9-14-menyu-s-kruzhkom.jpg) [02-9-14-menyu-s-kruzhkom-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/02-9-14-menyu-s-kruzhkom-ves.jpg) |  |
| 3 | 9-14 «Настройки» | ✅ прошёл | 0.1 с | [03-9-14-nastroyki](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/03-9-14-nastroyki.jpg) [03-9-14-nastroyki-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/03-9-14-nastroyki-ves.jpg) |  |
| 4 | 9-14 Имя сохранено, буква в кружке новая | ✅ прошёл | 0.4 с | [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova.jpg) [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves.jpg) |  |
| 5 | 9-14 Слишком длинное имя: понятная ошибка | ✅ прошёл | 0.4 с | [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os.jpg) [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves.jpg) |  |
| 6 | 9-14 Запрещённые знаки: понятная ошибка | ✅ прошёл | 0.3 с | [06-9-14-zapreschennye-znaki-ponyatnaya-oshi](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/06-9-14-zapreschennye-znaki-ponyatnaya-oshi.jpg) [06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves.jpg) |  |
| 7 | 9-14 После ошибок имя прежнее | ✅ прошёл | 0.1 с | [07-9-14-posle-oshibok-imya-prezhnee](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/07-9-14-posle-oshibok-imya-prezhnee.jpg) [07-9-14-posle-oshibok-imya-prezhnee-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/07-9-14-posle-oshibok-imya-prezhnee-ves.jpg) |  |
| 8 | 9-17 «Отключить напоминания» | ✅ прошёл | 0.3 с | [08-9-17-otklyuchit-napominaniya](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/08-9-17-otklyuchit-napominaniya.jpg) [08-9-17-otklyuchit-napominaniya-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/08-9-17-otklyuchit-napominaniya-ves.jpg) |  |
| 9 | 9-17 На другом устройстве тоже отключены | ✅ прошёл | 0.8 с | [09-9-17-na-drugom-ustroystve-tozhe-otklyuch](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/09-9-17-na-drugom-ustroystve-tozhe-otklyuch.jpg) [09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves.jpg) |  |
| 10 | 9-17 «Включить напоминания» | ✅ прошёл | 0.1 с | [10-9-17-vklyuchit-napominaniya](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/10-9-17-vklyuchit-napominaniya.jpg) [10-9-17-vklyuchit-napominaniya-ves](desktop/b32-akkaunt-nastroyki-imya-yazyk-napominan-popytka-2/10-9-17-vklyuchit-napominaniya-ves.jpg) |  |
| 11 | 9-15 Язык интерфейса: қазақша | ❌ упал | 593.5 с |  |  |
| 12 | 9-15 Кабинет на казахском | ❌ упал | 0.0 с |  |  |
| 13 | 9-15 После выхода и входа язык тот же | ❌ упал | 0.0 с |  |  |
| 14 | 9-15 Язык рассказа в книге не изменился | ⏱ не закончен | 0.0 с |  |  |

### ✅ Несколько книг: переключатель — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая книга | ✅ прошёл | 1.8 с |  |  |
| 2 | Вторая книга | ✅ прошёл | 0.2 с |  |  |
| 3 | 9-48 «Мои книги»: обе | ✅ прошёл | 0.2 с | [03-9-48-moi-knigi-obe](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe.jpg) [03-9-48-moi-knigi-obe-ves](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe-ves.jpg) |  |
| 4 | 9-48 Переключатель книг | ✅ прошёл | 0.2 с | [04-9-48-pereklyuchatel-knig](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig.jpg) [04-9-48-pereklyuchatel-knig-ves](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig-ves.jpg) |  |
| 5 | 9-48 Открылась другая книга, запись — в неё | ✅ прошёл | 0.2 с | [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee.jpg) [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves](desktop/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves.jpg) |  |

### ✅ Отписка из письма — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-otpiska-iz-pis-ma`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.6 с |  |  |
| 2 | 9-18 Живая ссылка: «Напоминания отключены» без входа | ✅ прошёл | 0.2 с | [02-9-18-zhivaya-ssylka-napominaniya-otklyuc](desktop/b32-akkaunt-otpiska-iz-pis-ma/02-9-18-zhivaya-ssylka-napominaniya-otklyuc.jpg) |  |
| 3 | 9-18 В кабинете они и правда отключены | ✅ прошёл | 0.3 с | [03-9-18-v-kabinete-oni-i-pravda-otklyucheny](desktop/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny.jpg) [03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves](desktop/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves.jpg) |  |
| 4 | 9-18 Ссылка старше 90 дней: «Ссылка устарела» | ✅ прошёл | 0.1 с | [04-9-18-ssylka-starshe-90-dney-ssylka-ustar](desktop/b32-akkaunt-otpiska-iz-pis-ma/04-9-18-ssylka-starshe-90-dney-ssylka-ustar.jpg) |  |
| 5 | 9-18 «Открыть кабинет» | ✅ прошёл | 0.1 с | [05-9-18-otkryt-kabinet](desktop/b32-akkaunt-otpiska-iz-pis-ma/05-9-18-otkryt-kabinet.jpg) |  |

### ❌ Передать книгу — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-peredat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.4 с |  |  |
| 2 | 9-39 Без участников: кому передать — некому, сказано что делать | ✅ прошёл | 0.4 с | [02-9-39-bez-uchastnikov-komu-peredat-nekomu](desktop/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu.jpg) [02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves](desktop/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves.jpg) |  |
| 3 | 9-39 «Передать книгу» участнику | ✅ прошёл | 0.5 с | [03-9-39-peredat-knigu-uchastniku](desktop/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku.jpg) [03-9-39-peredat-knigu-uchastniku-ves](desktop/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku-ves.jpg) |  |
| 4 | 9-40 «Отменить передачу»: ссылка больше не действует | ✅ прошёл | 0.5 с | [04-9-40-otmenit-peredachu-ssylka-bol-she-ne](desktop/b32-kabinet-peredat-knigu/04-9-40-otmenit-peredachu-ssylka-bol-she-ne.jpg) |  |
| 5 | 9-40 11-54 Ссылка старше 7 дней: «Срок передачи истёк» | ✅ прошёл | 0.6 с | [05-9-40-11-54-ssylka-starshe-7-dney-srok-pe](desktop/b32-kabinet-peredat-knigu/05-9-40-11-54-ssylka-starshe-7-dney-srok-pe.jpg) |  |
| 6 | 9-55 Задание чистки отменяет просроченную передачу, вход не тронут | ❌ упал | 24.4 с |  |  |
| 7 | 9-39 Новый владелец принял книгу | ✅ прошёл | 0.8 с | [07-9-39-novyy-vladelec-prinyal-knigu](desktop/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu.jpg) [07-9-39-novyy-vladelec-prinyal-knigu-ves](desktop/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu-ves.jpg) |  |
| 8 | 9-39 Новый — владелец, прежний — участник | ✅ прошёл | 0.2 с | [08-9-39-novyy-vladelec-prezhniy-uchastnik](desktop/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik.jpg) [08-9-39-novyy-vladelec-prezhniy-uchastnik-ves](desktop/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik-ves.jpg) |  |
| 9 | 9-39 Запись в журнале | ✅ прошёл | 0.0 с | [09-9-39-zapis-v-zhurnale](desktop/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale.jpg) [09-9-39-zapis-v-zhurnale-ves](desktop/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale-ves.jpg) |  |
| 10 | 9-39 Письма обоим | ❌ упал | 0.0 с |  | прежнему: ; новому:  |

### ❌ Передать книгу — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-kabinet-peredat-knigu-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-39 Без участников: кому передать — некому, сказано что делать | ✅ прошёл | 0.4 с | [02-9-39-bez-uchastnikov-komu-peredat-nekomu](desktop/b32-kabinet-peredat-knigu-popytka-2/02-9-39-bez-uchastnikov-komu-peredat-nekomu.jpg) [02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves](desktop/b32-kabinet-peredat-knigu-popytka-2/02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves.jpg) |  |
| 3 | 9-39 «Передать книгу» участнику | ✅ прошёл | 0.5 с | [03-9-39-peredat-knigu-uchastniku](desktop/b32-kabinet-peredat-knigu-popytka-2/03-9-39-peredat-knigu-uchastniku.jpg) [03-9-39-peredat-knigu-uchastniku-ves](desktop/b32-kabinet-peredat-knigu-popytka-2/03-9-39-peredat-knigu-uchastniku-ves.jpg) |  |
| 4 | 9-40 «Отменить передачу»: ссылка больше не действует | ✅ прошёл | 0.5 с | [04-9-40-otmenit-peredachu-ssylka-bol-she-ne](desktop/b32-kabinet-peredat-knigu-popytka-2/04-9-40-otmenit-peredachu-ssylka-bol-she-ne.jpg) |  |
| 5 | 9-40 11-54 Ссылка старше 7 дней: «Срок передачи истёк» | ✅ прошёл | 0.5 с | [05-9-40-11-54-ssylka-starshe-7-dney-srok-pe](desktop/b32-kabinet-peredat-knigu-popytka-2/05-9-40-11-54-ssylka-starshe-7-dney-srok-pe.jpg) |  |
| 6 | 9-55 Задание чистки отменяет просроченную передачу, вход не тронут | ❌ упал | 24.3 с |  |  |
| 7 | 9-39 Новый владелец принял книгу | ✅ прошёл | 0.8 с | [07-9-39-novyy-vladelec-prinyal-knigu](desktop/b32-kabinet-peredat-knigu-popytka-2/07-9-39-novyy-vladelec-prinyal-knigu.jpg) [07-9-39-novyy-vladelec-prinyal-knigu-ves](desktop/b32-kabinet-peredat-knigu-popytka-2/07-9-39-novyy-vladelec-prinyal-knigu-ves.jpg) |  |
| 8 | 9-39 Новый — владелец, прежний — участник | ✅ прошёл | 0.2 с | [08-9-39-novyy-vladelec-prezhniy-uchastnik](desktop/b32-kabinet-peredat-knigu-popytka-2/08-9-39-novyy-vladelec-prezhniy-uchastnik.jpg) [08-9-39-novyy-vladelec-prezhniy-uchastnik-ves](desktop/b32-kabinet-peredat-knigu-popytka-2/08-9-39-novyy-vladelec-prezhniy-uchastnik-ves.jpg) |  |
| 9 | 9-39 Запись в журнале | ✅ прошёл | 0.0 с | [09-9-39-zapis-v-zhurnale](desktop/b32-kabinet-peredat-knigu-popytka-2/09-9-39-zapis-v-zhurnale.jpg) [09-9-39-zapis-v-zhurnale-ves](desktop/b32-kabinet-peredat-knigu-popytka-2/09-9-39-zapis-v-zhurnale-ves.jpg) |  |
| 10 | 9-39 Письма обоим | ❌ упал | 0.0 с |  | прежнему: ; новому:  |

### ❌ Письма по пути семьи — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-pis-ma-po-puti-sem-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-49 «Ваша книга создана» — один раз | ❌ упал | 24.4 с |  |  |
| 3 | 9-49 «Первая глава готова» — один раз | ❌ упал | 24.4 с |  |  |
| 4 | Книга без записи дольше двух суток | ✅ прошёл | 0.9 с |  |  |
| 5 | 9-49 Старше 48 часов: «Ваша книга создана» не приходит | ❌ упал | 24.3 с |  | до задания:  |
| 6 | 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | ❌ упал | 24.3 с |  |  |
| 7 | 9-50 Не чаще раза в 14 дней и не больше трёх | ❌ упал | 24.3 с |  |  |
| 8 | 9-17 Отписавшемуся напоминание не приходит | ❌ упал | 24.3 с |  |  |
| 9 | 9-51 «Книга собрана» — один раз | ❌ упал | 24.3 с |  |  |
| 10 | 9-51 Оплата: письмо с чеком сразу | ❌ упал | 20.5 с | [10-9-51-oplata-pis-mo-s-chekom-srazu-upal](desktop/b32-kabinet-pis-ma-po-puti-sem-i/10-9-51-oplata-pis-mo-s-chekom-srazu-upal.jpg) [10-9-51-oplata-pis-mo-s-chekom-srazu-upal-ves](desktop/b32-kabinet-pis-ma-po-puti-sem-i/10-9-51-oplata-pis-mo-s-chekom-srazu-upal-ves.jpg) |  |

### ❌ Письма по пути семьи — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-49 «Ваша книга создана» — один раз | ❌ упал | 24.3 с |  |  |
| 3 | 9-49 «Первая глава готова» — один раз | ❌ упал | 24.3 с |  |  |
| 4 | Книга без записи дольше двух суток | ✅ прошёл | 0.8 с |  |  |
| 5 | 9-49 Старше 48 часов: «Ваша книга создана» не приходит | ❌ упал | 24.3 с |  | до задания:  |
| 6 | 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | ❌ упал | 24.3 с |  |  |
| 7 | 9-50 Не чаще раза в 14 дней и не больше трёх | ❌ упал | 24.3 с |  |  |
| 8 | 9-17 Отписавшемуся напоминание не приходит | ❌ упал | 24.3 с |  |  |
| 9 | 9-51 «Книга собрана» — один раз | ❌ упал | 24.3 с |  |  |
| 10 | 9-51 Оплата: письмо с чеком сразу | ❌ упал | 20.6 с | [10-9-51-oplata-pis-mo-s-chekom-srazu-upal](desktop/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2/10-9-51-oplata-pis-mo-s-chekom-srazu-upal.jpg) [10-9-51-oplata-pis-mo-s-chekom-srazu-upal-ves](desktop/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2/10-9-51-oplata-pis-mo-s-chekom-srazu-upal-ves.jpg) |  |

### ❌ Права соавтора и читателя, выход — Компьютер

Роль: соавтор · папка `desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-29 Соавтор: нет оплаты, возврата, удаления, журнала, «Снять доступ» | ✅ прошёл | 0.2 с | [02-9-29-soavtor-net-oplaty-vozvrata-udaleni](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni.jpg) [02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves.jpg) | кнопок «убрать участника» у соавтора: 1 (Выйти из книги) |
| 3 | 9-29 Соавтор: прямой запрос оплаты — отказ | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |
| 4 | 9-29 Соавтор на странице оплаты | ✅ прошёл | 0.1 с | [04-9-29-soavtor-na-stranice-oplaty](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/04-9-29-soavtor-na-stranice-oplaty.jpg) | ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-2 права desktop 51627298620 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас |
| 5 | 9-29 Соавтор может записать и править | ✅ прошёл | 0.1 с | [05-9-29-soavtor-mozhet-zapisat-i-pravit](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit.jpg) [05-9-29-soavtor-mozhet-zapisat-i-pravit-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit-ves.jpg) |  |
| 6 | 9-30 Читатель открывает книгу: записи нет | ✅ прошёл | 0.1 с | [06-9-30-chitatel-otkryvaet-knigu-zapisi-net](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net.jpg) [06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves.jpg) |  |
| 7 | 9-30 Читатель читает главу: править нельзя | ✅ прошёл | 0.1 с | [07-9-30-chitatel-chitaet-glavu-pravit-nel-z](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z.jpg) [07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves.jpg) | адрес: /chapter/… |
| 8 | 9-30 Читатель: прямой запрос оплаты и записи — отказ | ✅ прошёл | 0.0 с |  | оплата 403, запись 403 |
| 9 | 9-30 Читатель на странице записи | ✅ прошёл | 0.1 с | [09-9-30-chitatel-na-stranice-zapisi](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/09-9-30-chitatel-na-stranice-zapisi.jpg) | Вы читатель этой книги Читатель смотрит и слушает книгу, а записывать рассказы и править главы могут рассказчик и соавторы. Если хотите записывать вместе, попросите владельца книги пригласить вас соав |
| 10 | 9-36 Читателю кнопки «Собрать архив» нет | ✅ прошёл | 0.1 с | [10-9-36-chitatelyu-knopki-sobrat-arhiv-net](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net.jpg) [10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves.jpg) |  |
| 11 | 9-47 Соавтор и читатель журнала не видят | ✅ прошёл | 0.1 с |  |  |
| 12 | 9-27 «Сделать читателем»: права меняются сразу | ✅ прошёл | 0.3 с | [12-9-27-sdelat-chitatelem-prava-menyayutsya](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya.jpg) [12-9-27-sdelat-chitatelem-prava-menyayutsya-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya-ves.jpg) |  |
| 13 | 9-27 «Сделать соавтором» | ✅ прошёл | 0.1 с | [13-9-27-sdelat-soavtorom](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom.jpg) [13-9-27-sdelat-soavtorom-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom-ves.jpg) |  |
| 14 | 9-27 «Снять доступ» | ✅ прошёл | 0.0 с | [14-9-27-snyat-dostup](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup.jpg) [14-9-27-snyat-dostup-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup-ves.jpg) |  |
| 15 | 9-27 Личная ссылка снятого: «Эта ссылка устарела» | ✅ прошёл | 0.1 с | [15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka.jpg) |  |
| 16 | 9-28 «Выйти из книги»: книги в кабинете нет | ❌ упал | 20.4 с | [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-upal](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-upal.jpg) [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-upal-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-upal-ves.jpg) |  |
| 17 | 9-28 Личная ссылка закрыта, книга владельца цела | ✅ прошёл | 0.2 с | [17-9-28-lichnaya-ssylka-zakryta-kniga-vlade](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/17-9-28-lichnaya-ssylka-zakryta-kniga-vlade.jpg) |  |
| 18 | 9-47 Журнал: кто, когда и что | ✅ прошёл | 0.3 с | [18-9-47-zhurnal-kto-kogda-i-chto](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto.jpg) [18-9-47-zhurnal-kto-kogda-i-chto-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto-ves.jpg) | 24 декабря в 22:00 Участник книги вышел из книги (соавтор) 24 декабря в 22:00 Участник книги снял доступ к книге (читатель) 24 декабря в 22:00 Участник книги сменил роль участника книги (читатель → соавтор) 24 декабря в 22:00 Участник книги сменил роль участника книги (соавтор → читатель) |
| 19 | 9-31 Чужой вход: 404 без имени книги | ✅ прошёл | 0.1 с | [19-9-31-chuzhoy-vhod-404-bez-imeni-knigi](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/19-9-31-chuzhoy-vhod-404-bez-imeni-knigi.jpg) |  |
| 20 | 9-31 Неверный адрес: 404 | ✅ прошёл | 0.2 с | [20-9-31-nevernyy-adres-404](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/20-9-31-nevernyy-adres-404.jpg) |  |
| 21 | 9-31 Без входа: «Вход» с возвратом обратно | ✅ прошёл | 0.2 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ Права соавтора и читателя, выход — Компьютер, попытка 2

Роль: соавтор · папка `desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-29 Соавтор: нет оплаты, возврата, удаления, журнала, «Снять доступ» | ✅ прошёл | 0.2 с | [02-9-29-soavtor-net-oplaty-vozvrata-udaleni](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/02-9-29-soavtor-net-oplaty-vozvrata-udaleni.jpg) [02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves.jpg) | кнопок «убрать участника» у соавтора: 1 (Выйти из книги) |
| 3 | 9-29 Соавтор: прямой запрос оплаты — отказ | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |
| 4 | 9-29 Соавтор на странице оплаты | ✅ прошёл | 0.1 с | [04-9-29-soavtor-na-stranice-oplaty](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/04-9-29-soavtor-na-stranice-oplaty.jpg) | ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-2 права desktop 51627298620 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас |
| 5 | 9-29 Соавтор может записать и править | ✅ прошёл | 0.1 с | [05-9-29-soavtor-mozhet-zapisat-i-pravit](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/05-9-29-soavtor-mozhet-zapisat-i-pravit.jpg) [05-9-29-soavtor-mozhet-zapisat-i-pravit-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/05-9-29-soavtor-mozhet-zapisat-i-pravit-ves.jpg) |  |
| 6 | 9-30 Читатель открывает книгу: записи нет | ✅ прошёл | 0.1 с | [06-9-30-chitatel-otkryvaet-knigu-zapisi-net](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/06-9-30-chitatel-otkryvaet-knigu-zapisi-net.jpg) [06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves.jpg) |  |
| 7 | 9-30 Читатель читает главу: править нельзя | ✅ прошёл | 0.1 с | [07-9-30-chitatel-chitaet-glavu-pravit-nel-z](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/07-9-30-chitatel-chitaet-glavu-pravit-nel-z.jpg) [07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves.jpg) | адрес: /chapter/… |
| 8 | 9-30 Читатель: прямой запрос оплаты и записи — отказ | ✅ прошёл | 0.0 с |  | оплата 403, запись 403 |
| 9 | 9-30 Читатель на странице записи | ✅ прошёл | 0.1 с | [09-9-30-chitatel-na-stranice-zapisi](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/09-9-30-chitatel-na-stranice-zapisi.jpg) | Вы читатель этой книги Читатель смотрит и слушает книгу, а записывать рассказы и править главы могут рассказчик и соавторы. Если хотите записывать вместе, попросите владельца книги пригласить вас соав |
| 10 | 9-36 Читателю кнопки «Собрать архив» нет | ✅ прошёл | 0.1 с | [10-9-36-chitatelyu-knopki-sobrat-arhiv-net](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/10-9-36-chitatelyu-knopki-sobrat-arhiv-net.jpg) [10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves.jpg) |  |
| 11 | 9-47 Соавтор и читатель журнала не видят | ✅ прошёл | 0.1 с |  |  |
| 12 | 9-27 «Сделать читателем»: права меняются сразу | ✅ прошёл | 0.4 с | [12-9-27-sdelat-chitatelem-prava-menyayutsya](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/12-9-27-sdelat-chitatelem-prava-menyayutsya.jpg) [12-9-27-sdelat-chitatelem-prava-menyayutsya-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/12-9-27-sdelat-chitatelem-prava-menyayutsya-ves.jpg) |  |
| 13 | 9-27 «Сделать соавтором» | ✅ прошёл | 0.1 с | [13-9-27-sdelat-soavtorom](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/13-9-27-sdelat-soavtorom.jpg) [13-9-27-sdelat-soavtorom-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/13-9-27-sdelat-soavtorom-ves.jpg) |  |
| 14 | 9-27 «Снять доступ» | ✅ прошёл | 0.0 с | [14-9-27-snyat-dostup](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/14-9-27-snyat-dostup.jpg) [14-9-27-snyat-dostup-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/14-9-27-snyat-dostup-ves.jpg) |  |
| 15 | 9-27 Личная ссылка снятого: «Эта ссылка устарела» | ✅ прошёл | 0.1 с | [15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka.jpg) |  |
| 16 | 9-28 «Выйти из книги»: книги в кабинете нет | ❌ упал | 20.4 с | [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-upal](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-upal.jpg) [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-upal-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-upal-ves.jpg) |  |
| 17 | 9-28 Личная ссылка закрыта, книга владельца цела | ✅ прошёл | 0.2 с | [17-9-28-lichnaya-ssylka-zakryta-kniga-vlade](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/17-9-28-lichnaya-ssylka-zakryta-kniga-vlade.jpg) |  |
| 18 | 9-47 Журнал: кто, когда и что | ✅ прошёл | 0.3 с | [18-9-47-zhurnal-kto-kogda-i-chto](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/18-9-47-zhurnal-kto-kogda-i-chto.jpg) [18-9-47-zhurnal-kto-kogda-i-chto-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/18-9-47-zhurnal-kto-kogda-i-chto-ves.jpg) | 24 декабря в 22:01 Участник книги вышел из книги (соавтор) 24 декабря в 22:01 Участник книги снял доступ к книге (читатель) 24 декабря в 22:01 Участник книги сменил роль участника книги (читатель → соавтор) 24 декабря в 22:01 Участник книги сменил роль участника книги (соавтор → читатель) |
| 19 | 9-31 Чужой вход: 404 без имени книги | ✅ прошёл | 0.1 с | [19-9-31-chuzhoy-vhod-404-bez-imeni-knigi](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/19-9-31-chuzhoy-vhod-404-bez-imeni-knigi.jpg) |  |
| 20 | 9-31 Неверный адрес: 404 | ✅ прошёл | 0.1 с | [20-9-31-nevernyy-adres-404](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy-popytka-2/20-9-31-nevernyy-adres-404.jpg) |  |
| 21 | 9-31 Без входа: «Вход» с возвратом обратно | ✅ прошёл | 0.2 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ Пригласить соавтора и читателя — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-priglasit-soavtora-i-chitately`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.1 с |  |  |
| 2 | 9-23 Соавтор приглашён, почта скрыта звёздочками | ✅ прошёл | 0.6 с | [02-9-23-soavtor-priglashen-pochta-skryta-zv](desktop/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv.jpg) [02-9-23-soavtor-priglashen-pochta-skryta-zv-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv-ves.jpg) |  |
| 3 | 9-23 Своя почта: понятный отказ | ✅ прошёл | 0.1 с | [03-9-23-svoya-pochta-ponyatnyy-otkaz](desktop/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz.jpg) [03-9-23-svoya-pochta-ponyatnyy-otkaz-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz-ves.jpg) |  |
| 4 | 9-26 Код короче восьми знаков: подсказка с примером | ✅ прошёл | 0.4 с | [04-9-26-kod-koroche-vos-mi-znakov-podskazka](desktop/b32-kabinet-priglasit-soavtora-i-chitately/04-9-26-kod-koroche-vos-mi-znakov-podskazka.jpg) |  |
| 5 | 9-26 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.4 с | [05-9-26-nevernyy-kod-ostalos-popytok-4](desktop/b32-kabinet-priglasit-soavtora-i-chitately/05-9-26-nevernyy-kod-ostalos-popytok-4.jpg) |  |
| 6 | 9-25 Верный код: книга в «Мои книги» | ❌ упал | 20.4 с | [06-9-25-vernyy-kod-kniga-v-moi-knigi-upal](desktop/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi-upal.jpg) [06-9-25-vernyy-kod-kniga-v-moi-knigi-upal-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi-upal-ves.jpg) |  |

### ❌ Пригласить соавтора и читателя — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-23 Соавтор приглашён, почта скрыта звёздочками | ✅ прошёл | 0.6 с | [02-9-23-soavtor-priglashen-pochta-skryta-zv](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/02-9-23-soavtor-priglashen-pochta-skryta-zv.jpg) [02-9-23-soavtor-priglashen-pochta-skryta-zv-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/02-9-23-soavtor-priglashen-pochta-skryta-zv-ves.jpg) |  |
| 3 | 9-23 Своя почта: понятный отказ | ✅ прошёл | 0.1 с | [03-9-23-svoya-pochta-ponyatnyy-otkaz](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/03-9-23-svoya-pochta-ponyatnyy-otkaz.jpg) [03-9-23-svoya-pochta-ponyatnyy-otkaz-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/03-9-23-svoya-pochta-ponyatnyy-otkaz-ves.jpg) |  |
| 4 | 9-26 Код короче восьми знаков: подсказка с примером | ✅ прошёл | 0.4 с | [04-9-26-kod-koroche-vos-mi-znakov-podskazka](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/04-9-26-kod-koroche-vos-mi-znakov-podskazka.jpg) |  |
| 5 | 9-26 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.4 с | [05-9-26-nevernyy-kod-ostalos-popytok-4](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/05-9-26-nevernyy-kod-ostalos-popytok-4.jpg) |  |
| 6 | 9-25 Верный код: книга в «Мои книги» | ❌ упал | 20.4 с | [06-9-25-vernyy-kod-kniga-v-moi-knigi-upal](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/06-9-25-vernyy-kod-kniga-v-moi-knigi-upal.jpg) [06-9-25-vernyy-kod-kniga-v-moi-knigi-upal-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/06-9-25-vernyy-kod-kniga-v-moi-knigi-upal-ves.jpg) |  |

### ⏱ Свежий код, новая ссылка, возврат — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы» | ✅ прошёл | 0.5 с | [02-9-32-udalit-cherez-10-minut-posle-vhoda](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda.jpg) [02-9-32-udalit-cherez-10-minut-posle-vhoda-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda-ves.jpg) |  |
| 3 | 9-32 Архив без свежего кода не собирается | ✅ прошёл | 0.4 с | [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet.jpg) [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves.jpg) |  |
| 4 | 9-32 Новая ссылка без свежего кода не выпускается | ✅ прошёл | 0.4 с | [04-9-32-novaya-ssylka-bez-svezhego-koda-ne](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne.jpg) [04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves.jpg) |  |
| 5 | 9-32 Код из письма, «Подтвердить» | ⏱ не закончен | 0.0 с |  |  |

### ⏱ Свежий код, новая ссылка, возврат — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы» | ✅ прошёл | 0.5 с | [02-9-32-udalit-cherez-10-minut-posle-vhoda](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/02-9-32-udalit-cherez-10-minut-posle-vhoda.jpg) [02-9-32-udalit-cherez-10-minut-posle-vhoda-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/02-9-32-udalit-cherez-10-minut-posle-vhoda-ves.jpg) |  |
| 3 | 9-32 Архив без свежего кода не собирается | ✅ прошёл | 0.4 с | [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet.jpg) [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves.jpg) |  |
| 4 | 9-32 Новая ссылка без свежего кода не выпускается | ✅ прошёл | 0.4 с | [04-9-32-novaya-ssylka-bez-svezhego-koda-ne](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/04-9-32-novaya-ssylka-bez-svezhego-koda-ne.jpg) [04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves.jpg) |  |
| 5 | 9-32 Код из письма, «Подтвердить» | ⏱ не закончен | 0.0 с |  |  |

### ❌ Сохранить книгу: владелец по ссылке — Компьютер

Роль: ссылка · папка `desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.1 с | [01-9-11-poloska-sdelat-menya-vladel-cem](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.1 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.4 с | [03-9-11-pochta-dlya-knigi](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.1 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.2 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 0 |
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
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.4 с | [03-9-11-pochta-dlya-knigi](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.1 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.2 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 0 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ❌ упал | 20.0 с | [07-9-13-napishite-nam-est-kuda-nazhat-upal](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-upal-ves](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/07-9-13-napishite-nam-est-kuda-nazhat-upal-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.2 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.1 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](desktop/b32-akkaunt-sohranit-knigu-vladelec-po-ssy-popytka-2/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ⏱ Удалить аккаунт — Компьютер

Роль: владелец · папка `desktop/b32-akkaunt-udalit-akkaunt`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.8 с |  |  |
| 2 | 9-45 Владельцу: сначала передать или удалить книгу | ✅ прошёл | 0.3 с | [02-9-45-vladel-cu-snachala-peredat-ili-udal](desktop/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal.jpg) [02-9-45-vladel-cu-snachala-peredat-ili-udal-ves](desktop/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal-ves.jpg) |  |
| 3 | 9-45 Ссылка «передать» ведёт к передаче книги | ✅ прошёл | 0.1 с | [03-9-45-ssylka-peredat-vedet-k-peredache-kn](desktop/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn.jpg) [03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves](desktop/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves.jpg) |  |
| 4 | 9-39 Книга передана соавтору | ✅ прошёл | 1.2 с | [04-9-39-kniga-peredana-soavtoru](desktop/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru.jpg) [04-9-39-kniga-peredana-soavtoru-ves](desktop/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru-ves.jpg) |  |
| 5 | 9-45 Без галочки не удаляет | ✅ прошёл | 1.4 с | [05-9-45-bez-galochki-ne-udalyaet](desktop/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet.jpg) [05-9-45-bez-galochki-ne-udalyaet-ves](desktop/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 6 | 9-45 Вход давно: сначала код | ✅ прошёл | 0.1 с | [06-9-45-vhod-davno-snachala-kod](desktop/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod.jpg) [06-9-45-vhod-davno-snachala-kod-ves](desktop/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod-ves.jpg) |  |
| 7 | 9-45 Аккаунт удалён | ⏱ не закончен | 0.0 с |  |  |

### ⏱ Удалить аккаунт — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-akkaunt-udalit-akkaunt-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-45 Владельцу: сначала передать или удалить книгу | ✅ прошёл | 0.3 с | [02-9-45-vladel-cu-snachala-peredat-ili-udal](desktop/b32-akkaunt-udalit-akkaunt-popytka-2/02-9-45-vladel-cu-snachala-peredat-ili-udal.jpg) [02-9-45-vladel-cu-snachala-peredat-ili-udal-ves](desktop/b32-akkaunt-udalit-akkaunt-popytka-2/02-9-45-vladel-cu-snachala-peredat-ili-udal-ves.jpg) |  |
| 3 | 9-45 Ссылка «передать» ведёт к передаче книги | ✅ прошёл | 0.1 с | [03-9-45-ssylka-peredat-vedet-k-peredache-kn](desktop/b32-akkaunt-udalit-akkaunt-popytka-2/03-9-45-ssylka-peredat-vedet-k-peredache-kn.jpg) [03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves](desktop/b32-akkaunt-udalit-akkaunt-popytka-2/03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves.jpg) |  |
| 4 | 9-39 Книга передана соавтору | ✅ прошёл | 0.9 с | [04-9-39-kniga-peredana-soavtoru](desktop/b32-akkaunt-udalit-akkaunt-popytka-2/04-9-39-kniga-peredana-soavtoru.jpg) [04-9-39-kniga-peredana-soavtoru-ves](desktop/b32-akkaunt-udalit-akkaunt-popytka-2/04-9-39-kniga-peredana-soavtoru-ves.jpg) |  |
| 5 | 9-45 Без галочки не удаляет | ✅ прошёл | 1.3 с | [05-9-45-bez-galochki-ne-udalyaet](desktop/b32-akkaunt-udalit-akkaunt-popytka-2/05-9-45-bez-galochki-ne-udalyaet.jpg) [05-9-45-bez-galochki-ne-udalyaet-ves](desktop/b32-akkaunt-udalit-akkaunt-popytka-2/05-9-45-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 6 | 9-45 Вход давно: сначала код | ✅ прошёл | 0.1 с | [06-9-45-vhod-davno-snachala-kod](desktop/b32-akkaunt-udalit-akkaunt-popytka-2/06-9-45-vhod-davno-snachala-kod.jpg) [06-9-45-vhod-davno-snachala-kod-ves](desktop/b32-akkaunt-udalit-akkaunt-popytka-2/06-9-45-vhod-davno-snachala-kod-ves.jpg) |  |
| 7 | 9-45 Аккаунт удалён | ⏱ не закончен | 0.0 с |  |  |

### ❌ Удалить книгу — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-udalit-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | Соседняя книга | ✅ прошёл | 0.8 с |  |  |
| 3 | 9-42 Без галочки не удаляет | ✅ прошёл | 1.3 с | [03-9-42-bez-galochki-ne-udalyaet](desktop/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet.jpg) [03-9-42-bez-galochki-ne-udalyaet-ves](desktop/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 4 | 9-42 «Удалить книгу»: удаление назначено | ✅ прошёл | 0.6 с | [04-9-42-udalit-knigu-udalenie-naznacheno](desktop/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno.jpg) [04-9-42-udalit-knigu-udalenie-naznacheno-ves](desktop/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno-ves.jpg) |  |
| 5 | 9-42 11-55 По ссылке семьи: «Книга удаляется» | ✅ прошёл | 0.3 с | [05-9-42-11-55-po-ssylke-sem-i-kniga-udalyae](desktop/b32-kabinet-udalit-knigu/05-9-42-11-55-po-ssylke-sem-i-kniga-udalyae.jpg) |  |
| 6 | 9-42 «Я владелец — войти и отменить» | ✅ прошёл | 0.1 с | [06-9-42-ya-vladelec-voyti-i-otmenit](desktop/b32-kabinet-udalit-knigu/06-9-42-ya-vladelec-voyti-i-otmenit.jpg) |  |
| 7 | 9-43 Письмо «Книга будет удалена» | ❌ упал | 0.0 с |  |  |
| 8 | 9-42 «Отменить удаление»: книга открывается | ✅ прошёл | 0.6 с | [08-9-42-otmenit-udalenie-kniga-otkryvaetsya](desktop/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya.jpg) [08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves](desktop/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves.jpg) |  |
| 9 | 9-44 Книга в типографии: удалить нельзя, сказано почему | ✅ прошёл | 0.4 с | [09-9-44-kniga-v-tipografii-udalit-nel-zya-s](desktop/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s.jpg) [09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves](desktop/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves.jpg) |  |
| 10 | 9-34 Книга в типографии: возврат закрыт, сказано почему | ✅ прошёл | 0.0 с | [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s](desktop/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s.jpg) [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves](desktop/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves.jpg) | Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги. |
| 11 | 9-44 Демо-книга: удаление недоступно, сказано почему | ✅ прошёл | 0.4 с | [11-9-44-demo-kniga-udalenie-nedostupno-skaz](desktop/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz.jpg) [11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves](desktop/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves.jpg) | Удаление книги Это демонстрационная книга — её удалить нельзя. |
| 12 | 9-43 Через 7 дней книга стёрта, соседняя цела | ❌ упал | 24.9 с | [12-9-43-cherez-7-dney-kniga-sterta-sosednya-upal](desktop/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya-upal.jpg) [12-9-43-cherez-7-dney-kniga-sterta-sosednya-upal-ves](desktop/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya-upal-ves.jpg) |  |

### ❌ Удалить книгу — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-kabinet-udalit-knigu-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | Соседняя книга | ✅ прошёл | 0.8 с |  |  |
| 3 | 9-42 Без галочки не удаляет | ✅ прошёл | 1.4 с | [03-9-42-bez-galochki-ne-udalyaet](desktop/b32-kabinet-udalit-knigu-popytka-2/03-9-42-bez-galochki-ne-udalyaet.jpg) [03-9-42-bez-galochki-ne-udalyaet-ves](desktop/b32-kabinet-udalit-knigu-popytka-2/03-9-42-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 4 | 9-42 «Удалить книгу»: удаление назначено | ✅ прошёл | 0.5 с | [04-9-42-udalit-knigu-udalenie-naznacheno](desktop/b32-kabinet-udalit-knigu-popytka-2/04-9-42-udalit-knigu-udalenie-naznacheno.jpg) [04-9-42-udalit-knigu-udalenie-naznacheno-ves](desktop/b32-kabinet-udalit-knigu-popytka-2/04-9-42-udalit-knigu-udalenie-naznacheno-ves.jpg) |  |
| 5 | 9-42 11-55 По ссылке семьи: «Книга удаляется» | ✅ прошёл | 0.2 с | [05-9-42-11-55-po-ssylke-sem-i-kniga-udalyae](desktop/b32-kabinet-udalit-knigu-popytka-2/05-9-42-11-55-po-ssylke-sem-i-kniga-udalyae.jpg) |  |
| 6 | 9-42 «Я владелец — войти и отменить» | ✅ прошёл | 0.1 с | [06-9-42-ya-vladelec-voyti-i-otmenit](desktop/b32-kabinet-udalit-knigu-popytka-2/06-9-42-ya-vladelec-voyti-i-otmenit.jpg) |  |
| 7 | 9-43 Письмо «Книга будет удалена» | ❌ упал | 0.0 с |  |  |
| 8 | 9-42 «Отменить удаление»: книга открывается | ✅ прошёл | 0.6 с | [08-9-42-otmenit-udalenie-kniga-otkryvaetsya](desktop/b32-kabinet-udalit-knigu-popytka-2/08-9-42-otmenit-udalenie-kniga-otkryvaetsya.jpg) [08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves](desktop/b32-kabinet-udalit-knigu-popytka-2/08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves.jpg) |  |
| 9 | 9-44 Книга в типографии: удалить нельзя, сказано почему | ✅ прошёл | 0.4 с | [09-9-44-kniga-v-tipografii-udalit-nel-zya-s](desktop/b32-kabinet-udalit-knigu-popytka-2/09-9-44-kniga-v-tipografii-udalit-nel-zya-s.jpg) [09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves](desktop/b32-kabinet-udalit-knigu-popytka-2/09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves.jpg) |  |
| 10 | 9-34 Книга в типографии: возврат закрыт, сказано почему | ✅ прошёл | 0.0 с | [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s](desktop/b32-kabinet-udalit-knigu-popytka-2/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s.jpg) [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves](desktop/b32-kabinet-udalit-knigu-popytka-2/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves.jpg) | Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги. |
| 11 | 9-44 Демо-книга: удаление недоступно, сказано почему | ✅ прошёл | 0.3 с | [11-9-44-demo-kniga-udalenie-nedostupno-skaz](desktop/b32-kabinet-udalit-knigu-popytka-2/11-9-44-demo-kniga-udalenie-nedostupno-skaz.jpg) [11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves](desktop/b32-kabinet-udalit-knigu-popytka-2/11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves.jpg) | Удаление книги Это демонстрационная книга — её удалить нельзя. |
| 12 | 9-43 Через 7 дней книга стёрта, соседняя цела | ❌ упал | 24.8 с | [12-9-43-cherez-7-dney-kniga-sterta-sosednya-upal](desktop/b32-kabinet-udalit-knigu-popytka-2/12-9-43-cherez-7-dney-kniga-sterta-sosednya-upal.jpg) [12-9-43-cherez-7-dney-kniga-sterta-sosednya-upal-ves](desktop/b32-kabinet-udalit-knigu-popytka-2/12-9-43-cherez-7-dney-kniga-sterta-sosednya-upal-ves.jpg) |  |
