# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51634212519
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 24, прошло 15, не прошло 9

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Письма по пути семьи | android | 5. 9-49 Старше 48 часов: «Ваша книга создана» не приходит | expect(received).toHaveLength(expected) Expected length: 0 Received length: 1 Received array:  ["lc_welcome"] | нет |
| Письма по пути семьи | desktop | 5. 9-49 Старше 48 часов: «Ваша книга создана» не приходит | expect(received).toHaveLength(expected) Expected length: 0 Received length: 1 Received array:  ["lc_welcome"] | нет |
| Письма по пути семьи | iphone | 5. 9-49 Старше 48 часов: «Ваша книга создана» не приходит | expect(received).toHaveLength(expected) Expected length: 0 Received length: 1 Received array:  ["lc_welcome"] | нет |
| Пригласить соавтора и читателя | android | 7. 9-23 Читатель приглашён | locator.check: Error: Not a checkbox or radio button Call log: - waiting for locator('input[name="role"][value="viewer"]').first() - locator resolved to <input name="role" type="hidden" value="viewer"/>  | android/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/07-9-23-chitatel-priglashen-upal.jpg |
| Пригласить соавтора и читателя | desktop | 7. 9-23 Читатель приглашён | locator.check: Error: Not a checkbox or radio button Call log: - waiting for locator('input[name="role"][value="viewer"]').first() - locator resolved to <input name="role" type="hidden" value="viewer"/>  | desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/07-9-23-chitatel-priglashen-upal.jpg |
| Пригласить соавтора и читателя | iphone | 7. 9-23 Читатель приглашён | locator.check: Error: Not a checkbox or radio button Call log: - waiting for locator('input[name="role"][value="viewer"]').first() - locator resolved to <input name="role" type="hidden" value="viewer"/>  | iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/07-9-23-chitatel-priglashen-upal.jpg |
| Свежий код, новая ссылка, возврат | android | 15. 9-47 В журнале есть новая ссылка | locator.innerText: Timeout 20000ms exceeded. Call log: - waiting for getByTestId('log-rows')  | android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/15-9-47-v-zhurnale-est-novaya-ssylka-upal.jpg |
| Свежий код, новая ссылка, возврат | desktop | 15. 9-47 В журнале есть новая ссылка | locator.innerText: Timeout 20000ms exceeded. Call log: - waiting for getByTestId('log-rows')  | desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/15-9-47-v-zhurnale-est-novaya-ssylka-upal.jpg |
| Свежий код, новая ссылка, возврат | iphone | 15. 9-47 В журнале есть новая ссылка | locator.innerText: Timeout 20000ms exceeded. Call log: - waiting for getByTestId('log-rows')  | iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/15-9-47-v-zhurnale-est-novaya-ssylka-upal.jpg |

## Все шаги

### ✅ Архив книги — Телефон Android, вертикально

Роль: владелец · папка `android/b32-kabinet-arhiv-knigi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-35 «Собрать архив»: идёт сборка | ✅ прошёл | 0.9 с | [02-9-35-sobrat-arhiv-idet-sborka](android/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka.jpg) [02-9-35-sobrat-arhiv-idet-sborka-ves](android/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka-ves.jpg) |  |
| 3 | 9-35 Архив готов, кнопка «Скачать архив» | ✅ прошёл | 0.4 с | [03-9-35-arhiv-gotov-knopka-skachat-arhiv](android/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv.jpg) [03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves](android/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves.jpg) |  |
| 4 | 9-35 В архиве глава и записи | ✅ прошёл | 0.0 с |  | в архиве: README.txt, chapters/ru/01-roots.md, tree.json |
| 5 | 9-35 9-37 Письмо «Архив вашей книги готов» | ✅ прошёл | 1.5 с |  |  |
| 6 | 9-36 Соавтор скачивает архив | ✅ прошёл | 0.3 с | [06-9-36-soavtor-skachivaet-arhiv](android/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv.jpg) [06-9-36-soavtor-skachivaet-arhiv-ves](android/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv-ves.jpg) |  |
| 7 | 9-35 Через 7 дней ссылка на архив не живёт | ✅ прошёл | 0.1 с | [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh](android/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh.jpg) [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves](android/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves.jpg) |  |
| 8 | 9-37 Архив не получился (слишком большая книга): причина и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s](android/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s.jpg) [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves](android/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves.jpg) |  |
| 9 | 9-37 Архив не получился (сбой сборки): причина и «Попробовать ещё раз» | ✅ прошёл | 0.4 с | [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr](android/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr.jpg) [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves](android/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves.jpg) |  |
| 10 | 11-24 Двойное нажатие «Собрать архив»: сборка одна | ✅ прошёл | 0.5 с | [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor](android/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor.jpg) [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves](android/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов.; заданий сборки в очереди: 0 |

### ✅ Архив книги — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-arhiv-knigi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 9-35 «Собрать архив»: идёт сборка | ✅ прошёл | 0.8 с | [02-9-35-sobrat-arhiv-idet-sborka](desktop/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka.jpg) [02-9-35-sobrat-arhiv-idet-sborka-ves](desktop/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka-ves.jpg) |  |
| 3 | 9-35 Архив готов, кнопка «Скачать архив» | ✅ прошёл | 0.4 с | [03-9-35-arhiv-gotov-knopka-skachat-arhiv](desktop/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv.jpg) [03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves](desktop/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves.jpg) |  |
| 4 | 9-35 В архиве глава и записи | ✅ прошёл | 0.0 с |  | в архиве: README.txt, chapters/ru/01-roots.md, tree.json |
| 5 | 9-35 9-37 Письмо «Архив вашей книги готов» | ✅ прошёл | 1.5 с |  |  |
| 6 | 9-36 Соавтор скачивает архив | ✅ прошёл | 0.4 с | [06-9-36-soavtor-skachivaet-arhiv](desktop/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv.jpg) [06-9-36-soavtor-skachivaet-arhiv-ves](desktop/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv-ves.jpg) |  |
| 7 | 9-35 Через 7 дней ссылка на архив не живёт | ✅ прошёл | 0.2 с | [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh](desktop/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh.jpg) [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves](desktop/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves.jpg) |  |
| 8 | 9-37 Архив не получился (слишком большая книга): причина и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s](desktop/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s.jpg) [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves](desktop/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves.jpg) |  |
| 9 | 9-37 Архив не получился (сбой сборки): причина и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr](desktop/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr.jpg) [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves](desktop/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves.jpg) |  |
| 10 | 11-24 Двойное нажатие «Собрать архив»: сборка одна | ✅ прошёл | 0.7 с | [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor](desktop/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor.jpg) [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves](desktop/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов.; заданий сборки в очереди: 0 |

### ✅ Архив книги — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-arhiv-knigi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.2 с |  |  |
| 2 | 9-35 «Собрать архив»: идёт сборка | ✅ прошёл | 0.9 с | [02-9-35-sobrat-arhiv-idet-sborka](iphone/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka.jpg) [02-9-35-sobrat-arhiv-idet-sborka-ves](iphone/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka-ves.jpg) |  |
| 3 | 9-35 Архив готов, кнопка «Скачать архив» | ✅ прошёл | 0.3 с | [03-9-35-arhiv-gotov-knopka-skachat-arhiv](iphone/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv.jpg) [03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves](iphone/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves.jpg) |  |
| 4 | 9-35 В архиве глава и записи | ✅ прошёл | 0.0 с |  | в архиве: README.txt, chapters/ru/01-roots.md, tree.json |
| 5 | 9-35 9-37 Письмо «Архив вашей книги готов» | ✅ прошёл | 1.5 с |  |  |
| 6 | 9-36 Соавтор скачивает архив | ✅ прошёл | 0.3 с | [06-9-36-soavtor-skachivaet-arhiv](iphone/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv.jpg) [06-9-36-soavtor-skachivaet-arhiv-ves](iphone/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv-ves.jpg) |  |
| 7 | 9-35 Через 7 дней ссылка на архив не живёт | ✅ прошёл | 0.1 с | [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh](iphone/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh.jpg) [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves](iphone/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves.jpg) |  |
| 8 | 9-37 Архив не получился (слишком большая книга): причина и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s](iphone/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s.jpg) [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves](iphone/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves.jpg) |  |
| 9 | 9-37 Архив не получился (сбой сборки): причина и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr](iphone/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr.jpg) [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves](iphone/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves.jpg) |  |
| 10 | 11-24 Двойное нажатие «Собрать архив»: сборка одна | ✅ прошёл | 0.7 с | [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor](iphone/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor.jpg) [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves](iphone/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов.; заданий сборки в очереди: 0 |

### ✅ Все письма на шести языках — Телефон Android, вертикально

Роль: сотрудник · папка `android/b32-kabinet-vse-pis-ma-na-shesti-yazykah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход сотрудника | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-54 Письма: ru, светлая тема | ✅ прошёл | 0.7 с | [02-9-54-pis-ma-ru-svetlaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema.jpg) [02-9-54-pis-ma-ru-svetlaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema-ves.jpg) | писем 45; замечаний нет |
| 3 | 9-54 Письма: ru, тёмная тема | ✅ прошёл | 0.7 с | [03-9-54-pis-ma-ru-temnaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema.jpg) [03-9-54-pis-ma-ru-temnaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema-ves.jpg) | писем 45; замечаний нет |
| 4 | 9-54 Письма: en, светлая тема | ✅ прошёл | 0.9 с | [04-9-54-pis-ma-en-svetlaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema.jpg) [04-9-54-pis-ma-en-svetlaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |
| 5 | 9-54 Письма: kk, светлая тема | ✅ прошёл | 0.7 с | [05-9-54-pis-ma-kk-svetlaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema.jpg) [05-9-54-pis-ma-kk-svetlaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema-ves.jpg) | писем 45; замечаний нет |
| 6 | 9-54 Письма: ko, светлая тема | ✅ прошёл | 0.8 с | [06-9-54-pis-ma-ko-svetlaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema.jpg) [06-9-54-pis-ma-ko-svetlaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |
| 7 | 9-54 Письма: ko, тёмная тема | ✅ прошёл | 0.8 с | [07-9-54-pis-ma-ko-temnaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema.jpg) [07-9-54-pis-ma-ko-temnaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |
| 8 | 9-54 Письма: uk, светлая тема | ✅ прошёл | 0.6 с | [08-9-54-pis-ma-uk-svetlaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema.jpg) [08-9-54-pis-ma-uk-svetlaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema-ves.jpg) | писем 45; замечаний нет |
| 9 | 9-54 Письма: tr, светлая тема | ✅ прошёл | 0.7 с | [09-9-54-pis-ma-tr-svetlaya-tema](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema.jpg) [09-9-54-pis-ma-tr-svetlaya-tema-ves](android/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |

### ✅ Все письма на шести языках — Компьютер

Роль: сотрудник · папка `desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход сотрудника | ✅ прошёл | 0.7 с |  |  |
| 2 | 9-54 Письма: ru, светлая тема | ✅ прошёл | 0.7 с | [02-9-54-pis-ma-ru-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema.jpg) [02-9-54-pis-ma-ru-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema-ves.jpg) | писем 45; замечаний нет |
| 3 | 9-54 Письма: ru, тёмная тема | ✅ прошёл | 0.6 с | [03-9-54-pis-ma-ru-temnaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema.jpg) [03-9-54-pis-ma-ru-temnaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema-ves.jpg) | писем 45; замечаний нет |
| 4 | 9-54 Письма: en, светлая тема | ✅ прошёл | 1.2 с | [04-9-54-pis-ma-en-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema.jpg) [04-9-54-pis-ma-en-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |
| 5 | 9-54 Письма: kk, светлая тема | ✅ прошёл | 0.6 с | [05-9-54-pis-ma-kk-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema.jpg) [05-9-54-pis-ma-kk-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema-ves.jpg) | писем 45; замечаний нет |
| 6 | 9-54 Письма: ko, светлая тема | ✅ прошёл | 0.6 с | [06-9-54-pis-ma-ko-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema.jpg) [06-9-54-pis-ma-ko-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |
| 7 | 9-54 Письма: ko, тёмная тема | ✅ прошёл | 0.6 с | [07-9-54-pis-ma-ko-temnaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema.jpg) [07-9-54-pis-ma-ko-temnaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |
| 8 | 9-54 Письма: uk, светлая тема | ✅ прошёл | 0.6 с | [08-9-54-pis-ma-uk-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema.jpg) [08-9-54-pis-ma-uk-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema-ves.jpg) | писем 45; замечаний нет |
| 9 | 9-54 Письма: tr, светлая тема | ✅ прошёл | 0.5 с | [09-9-54-pis-ma-tr-svetlaya-tema](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema.jpg) [09-9-54-pis-ma-tr-svetlaya-tema-ves](desktop/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |

### ✅ Все письма на шести языках — iPhone, вертикально

Роль: сотрудник · папка `iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход сотрудника | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-54 Письма: ru, светлая тема | ✅ прошёл | 0.5 с | [02-9-54-pis-ma-ru-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema.jpg) [02-9-54-pis-ma-ru-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema-ves.jpg) | писем 45; замечаний нет |
| 3 | 9-54 Письма: ru, тёмная тема | ✅ прошёл | 0.5 с | [03-9-54-pis-ma-ru-temnaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema.jpg) [03-9-54-pis-ma-ru-temnaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema-ves.jpg) | писем 45; замечаний нет |
| 4 | 9-54 Письма: en, светлая тема | ✅ прошёл | 0.5 с | [04-9-54-pis-ma-en-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema.jpg) [04-9-54-pis-ma-en-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |
| 5 | 9-54 Письма: kk, светлая тема | ✅ прошёл | 0.9 с | [05-9-54-pis-ma-kk-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema.jpg) [05-9-54-pis-ma-kk-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema-ves.jpg) | писем 45; замечаний нет |
| 6 | 9-54 Письма: ko, светлая тема | ✅ прошёл | 0.5 с | [06-9-54-pis-ma-ko-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema.jpg) [06-9-54-pis-ma-ko-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |
| 7 | 9-54 Письма: ko, тёмная тема | ✅ прошёл | 0.6 с | [07-9-54-pis-ma-ko-temnaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema.jpg) [07-9-54-pis-ma-ko-temnaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |
| 8 | 9-54 Письма: uk, светлая тема | ✅ прошёл | 0.5 с | [08-9-54-pis-ma-uk-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema.jpg) [08-9-54-pis-ma-uk-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema-ves.jpg) | писем 45; замечаний нет |
| 9 | 9-54 Письма: tr, светлая тема | ✅ прошёл | 0.6 с | [09-9-54-pis-ma-tr-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema.jpg) [09-9-54-pis-ma-tr-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema-ves.jpg) | писем 45; receipt: Пример позиции |

### ✅ Передать книгу — Телефон Android, вертикально

Роль: владелец · папка `android/b32-kabinet-peredat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.5 с |  |  |
| 2 | 9-39 Без участников: кому передать — некому, сказано что делать | ✅ прошёл | 0.4 с | [02-9-39-bez-uchastnikov-komu-peredat-nekomu](android/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu.jpg) [02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves](android/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves.jpg) |  |
| 3 | 9-39 «Передать книгу» участнику | ✅ прошёл | 0.4 с | [03-9-39-peredat-knigu-uchastniku](android/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku.jpg) [03-9-39-peredat-knigu-uchastniku-ves](android/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku-ves.jpg) |  |
| 4 | 9-40 «Отменить передачу»: ссылка больше не действует | ✅ прошёл | 0.6 с | [04-9-40-otmenit-peredachu-ssylka-bol-she-ne](android/b32-kabinet-peredat-knigu/04-9-40-otmenit-peredachu-ssylka-bol-she-ne.jpg) |  |
| 5 | 9-40 11-51 Ссылка старше 7 дней: «Срок передачи истёк» | ✅ прошёл | 0.6 с | [05-9-40-11-51-ssylka-starshe-7-dney-srok-pe](android/b32-kabinet-peredat-knigu/05-9-40-11-51-ssylka-starshe-7-dney-srok-pe.jpg) |  |
| 6 | 9-55 Задание чистки отменяет просроченную передачу, вход не тронут | ✅ прошёл | 0.2 с |  | итог чистки: {"mail":0,"rate":0,"codes":0,"batches":1,"changes":0,"partial":false,"sessions":0,"transfers":0} |
| 7 | 9-39 Новый владелец принял книгу | ✅ прошёл | 0.9 с | [07-9-39-novyy-vladelec-prinyal-knigu](android/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu.jpg) [07-9-39-novyy-vladelec-prinyal-knigu-ves](android/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu-ves.jpg) |  |
| 8 | 9-39 Новый — владелец, прежний — участник | ✅ прошёл | 0.2 с | [08-9-39-novyy-vladelec-prezhniy-uchastnik](android/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik.jpg) [08-9-39-novyy-vladelec-prezhniy-uchastnik-ves](android/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik-ves.jpg) |  |
| 9 | 9-39 Запись в журнале | ✅ прошёл | 0.0 с | [09-9-39-zapis-v-zhurnale](android/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale.jpg) [09-9-39-zapis-v-zhurnale-ves](android/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale-ves.jpg) |  |
| 10 | 9-39 Письма обоим | ✅ прошёл | 3.0 с |  | прежнему: login_code,owner_claimed,lc_welcome,owner_transferred; новому: login_code,owner_transfer_ask,owner_transfer_ask,owner_transfer_ask,owner_transferred |

### ✅ Передать книгу — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-peredat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.7 с |  |  |
| 2 | 9-39 Без участников: кому передать — некому, сказано что делать | ✅ прошёл | 0.4 с | [02-9-39-bez-uchastnikov-komu-peredat-nekomu](desktop/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu.jpg) [02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves](desktop/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves.jpg) |  |
| 3 | 9-39 «Передать книгу» участнику | ✅ прошёл | 0.5 с | [03-9-39-peredat-knigu-uchastniku](desktop/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku.jpg) [03-9-39-peredat-knigu-uchastniku-ves](desktop/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku-ves.jpg) |  |
| 4 | 9-40 «Отменить передачу»: ссылка больше не действует | ✅ прошёл | 0.6 с | [04-9-40-otmenit-peredachu-ssylka-bol-she-ne](desktop/b32-kabinet-peredat-knigu/04-9-40-otmenit-peredachu-ssylka-bol-she-ne.jpg) |  |
| 5 | 9-40 11-51 Ссылка старше 7 дней: «Срок передачи истёк» | ✅ прошёл | 0.5 с | [05-9-40-11-51-ssylka-starshe-7-dney-srok-pe](desktop/b32-kabinet-peredat-knigu/05-9-40-11-51-ssylka-starshe-7-dney-srok-pe.jpg) |  |
| 6 | 9-55 Задание чистки отменяет просроченную передачу, вход не тронут | ✅ прошёл | 0.3 с |  | итог чистки: {"mail":0,"rate":0,"codes":0,"batches":1,"changes":0,"partial":false,"sessions":0,"transfers":0} |
| 7 | 9-39 Новый владелец принял книгу | ✅ прошёл | 0.9 с | [07-9-39-novyy-vladelec-prinyal-knigu](desktop/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu.jpg) [07-9-39-novyy-vladelec-prinyal-knigu-ves](desktop/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu-ves.jpg) |  |
| 8 | 9-39 Новый — владелец, прежний — участник | ✅ прошёл | 0.2 с | [08-9-39-novyy-vladelec-prezhniy-uchastnik](desktop/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik.jpg) [08-9-39-novyy-vladelec-prezhniy-uchastnik-ves](desktop/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik-ves.jpg) |  |
| 9 | 9-39 Запись в журнале | ✅ прошёл | 0.0 с | [09-9-39-zapis-v-zhurnale](desktop/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale.jpg) [09-9-39-zapis-v-zhurnale-ves](desktop/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale-ves.jpg) |  |
| 10 | 9-39 Письма обоим | ✅ прошёл | 3.0 с |  | прежнему: login_code,owner_claimed,lc_welcome,owner_transferred; новому: login_code,owner_transfer_ask,owner_transfer_ask,owner_transfer_ask,owner_transferred |

### ✅ Передать книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-peredat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.9 с |  |  |
| 2 | 9-39 Без участников: кому передать — некому, сказано что делать | ✅ прошёл | 0.8 с | [02-9-39-bez-uchastnikov-komu-peredat-nekomu](iphone/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu.jpg) [02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves](iphone/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves.jpg) |  |
| 3 | 9-39 «Передать книгу» участнику | ✅ прошёл | 0.5 с | [03-9-39-peredat-knigu-uchastniku](iphone/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku.jpg) [03-9-39-peredat-knigu-uchastniku-ves](iphone/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku-ves.jpg) |  |
| 4 | 9-40 «Отменить передачу»: ссылка больше не действует | ✅ прошёл | 0.6 с | [04-9-40-otmenit-peredachu-ssylka-bol-she-ne](iphone/b32-kabinet-peredat-knigu/04-9-40-otmenit-peredachu-ssylka-bol-she-ne.jpg) |  |
| 5 | 9-40 11-51 Ссылка старше 7 дней: «Срок передачи истёк» | ✅ прошёл | 0.6 с | [05-9-40-11-51-ssylka-starshe-7-dney-srok-pe](iphone/b32-kabinet-peredat-knigu/05-9-40-11-51-ssylka-starshe-7-dney-srok-pe.jpg) |  |
| 6 | 9-55 Задание чистки отменяет просроченную передачу, вход не тронут | ✅ прошёл | 0.2 с |  | итог чистки: {"mail":0,"rate":0,"codes":0,"batches":1,"changes":0,"partial":false,"sessions":0,"transfers":0} |
| 7 | 9-39 Новый владелец принял книгу | ✅ прошёл | 0.9 с | [07-9-39-novyy-vladelec-prinyal-knigu](iphone/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu.jpg) [07-9-39-novyy-vladelec-prinyal-knigu-ves](iphone/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu-ves.jpg) |  |
| 8 | 9-39 Новый — владелец, прежний — участник | ✅ прошёл | 0.2 с | [08-9-39-novyy-vladelec-prezhniy-uchastnik](iphone/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik.jpg) [08-9-39-novyy-vladelec-prezhniy-uchastnik-ves](iphone/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik-ves.jpg) |  |
| 9 | 9-39 Запись в журнале | ✅ прошёл | 0.1 с | [09-9-39-zapis-v-zhurnale](iphone/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale.jpg) [09-9-39-zapis-v-zhurnale-ves](iphone/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale-ves.jpg) |  |
| 10 | 9-39 Письма обоим | ✅ прошёл | 3.0 с |  | прежнему: login_code,owner_claimed,lc_welcome,owner_transferred; новому: login_code,owner_transfer_ask,owner_transfer_ask,owner_transfer_ask,owner_transferred |

### ❌ Письма по пути семьи — Телефон Android, вертикально

Роль: владелец · папка `android/b32-kabinet-pis-ma-po-puti-sem-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-49 «Ваша книга создана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 3 | 9-49 «Первая глава готова» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 4 | Книга без записи дольше двух суток | ✅ прошёл | 1.1 с |  |  |
| 5 | 9-49 Старше 48 часов: «Ваша книга создана» не приходит | ❌ упал | 4.6 с |  | до задания: login_code,owner_claimed; {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 6 | 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; в Алматы 23 ч, напоминаний: 0; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 7 | 9-50 Не чаще раза в 14 дней и не больше трёх | ✅ прошёл | 6.2 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; 13 дней, 15, 15, 15: 0, 0, 0, 0 |
| 8 | 9-17 Отписавшемуся напоминание не приходит | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 9 | 9-51 «Книга собрана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 10 | Ещё одна книга, не оплачена | ✅ прошёл | 0.9 с |  |  |
| 11 | 9-51 Оплата по промокоду: письмо с чеком сразу | ✅ прошёл | 2.3 с | [11-9-51-oplata-po-promokodu-pis-mo-s-chekom](android/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom.jpg) [11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves](android/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves.jpg) |  |

### ❌ Письма по пути семьи — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-49 «Ваша книга создана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 3 | 9-49 «Первая глава готова» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 4 | Книга без записи дольше двух суток | ✅ прошёл | 0.7 с |  |  |
| 5 | 9-49 Старше 48 часов: «Ваша книга создана» не приходит | ❌ упал | 4.6 с |  | до задания: login_code,owner_claimed; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 6 | 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; в Алматы 23 ч, напоминаний: 0; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 7 | 9-50 Не чаще раза в 14 дней и не больше трёх | ✅ прошёл | 6.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; 13 дней, 15, 15, 15: 0, 0, 0, 0 |
| 8 | 9-17 Отписавшемуся напоминание не приходит | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 9 | 9-51 «Книга собрана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 10 | Ещё одна книга, не оплачена | ✅ прошёл | 0.7 с |  |  |
| 11 | 9-51 Оплата по промокоду: письмо с чеком сразу | ✅ прошёл | 2.1 с | [11-9-51-oplata-po-promokodu-pis-mo-s-chekom](android/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2/11-9-51-oplata-po-promokodu-pis-mo-s-chekom.jpg) [11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves](android/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2/11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves.jpg) |  |

### ❌ Письма по пути семьи — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-pis-ma-po-puti-sem-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-49 «Ваша книга создана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 3 | 9-49 «Первая глава готова» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 4 | Книга без записи дольше двух суток | ✅ прошёл | 1.2 с |  |  |
| 5 | 9-49 Старше 48 часов: «Ваша книга создана» не приходит | ❌ упал | 4.6 с |  | до задания: login_code,owner_claimed; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 6 | 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; в Алматы 23 ч, напоминаний: 0; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 7 | 9-50 Не чаще раза в 14 дней и не больше трёх | ✅ прошёл | 6.2 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; 13 дней, 15, 15, 15: 0, 0, 0, 0 |
| 8 | 9-17 Отписавшемуся напоминание не приходит | ✅ прошёл | 3.2 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 9 | 9-51 «Книга собрана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 10 | Ещё одна книга, не оплачена | ✅ прошёл | 0.7 с |  |  |
| 11 | 9-51 Оплата по промокоду: письмо с чеком сразу | ✅ прошёл | 2.2 с | [11-9-51-oplata-po-promokodu-pis-mo-s-chekom](desktop/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom.jpg) [11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves](desktop/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves.jpg) |  |

### ❌ Письма по пути семьи — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-49 «Ваша книга создана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 3 | 9-49 «Первая глава готова» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 4 | Книга без записи дольше двух суток | ✅ прошёл | 0.7 с |  |  |
| 5 | 9-49 Старше 48 часов: «Ваша книга создана» не приходит | ❌ упал | 4.6 с |  | до задания: login_code,owner_claimed; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 6 | 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; в Алматы 23 ч, напоминаний: 0; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 7 | 9-50 Не чаще раза в 14 дней и не больше трёх | ✅ прошёл | 6.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; 13 дней, 15, 15, 15: 0, 0, 0, 0 |
| 8 | 9-17 Отписавшемуся напоминание не приходит | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 9 | 9-51 «Книга собрана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 10 | Ещё одна книга, не оплачена | ✅ прошёл | 0.6 с |  |  |
| 11 | 9-51 Оплата по промокоду: письмо с чеком сразу | ✅ прошёл | 2.2 с | [11-9-51-oplata-po-promokodu-pis-mo-s-chekom](desktop/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2/11-9-51-oplata-po-promokodu-pis-mo-s-chekom.jpg) [11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves](desktop/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2/11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves.jpg) |  |

### ❌ Письма по пути семьи — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-pis-ma-po-puti-sem-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 9-49 «Ваша книга создана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 3 | 9-49 «Первая глава готова» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 4 | Книга без записи дольше двух суток | ✅ прошёл | 0.8 с |  |  |
| 5 | 9-49 Старше 48 часов: «Ваша книга создана» не приходит | ❌ упал | 4.6 с |  | до задания: login_code,owner_claimed; {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 6 | 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; в Алматы 23 ч, напоминаний: 0; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 7 | 9-50 Не чаще раза в 14 дней и не больше трёх | ✅ прошёл | 6.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; 13 дней, 15, 15, 15: 0, 0, 0, 0 |
| 8 | 9-17 Отписавшемуся напоминание не приходит | ✅ прошёл | 3.0 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 9 | 9-51 «Книга собрана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 10 | Ещё одна книга, не оплачена | ✅ прошёл | 0.7 с |  |  |
| 11 | 9-51 Оплата по промокоду: письмо с чеком сразу | ✅ прошёл | 2.2 с | [11-9-51-oplata-po-promokodu-pis-mo-s-chekom](iphone/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom.jpg) [11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves](iphone/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves.jpg) |  |

### ❌ Письма по пути семьи — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 9-49 «Ваша книга создана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 3 | 9-49 «Первая глава готова» — один раз | ✅ прошёл | 3.0 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 4 | Книга без записи дольше двух суток | ✅ прошёл | 0.8 с |  |  |
| 5 | 9-49 Старше 48 часов: «Ваша книга создана» не приходит | ❌ упал | 4.5 с |  | до задания: login_code,owner_claimed; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 6 | 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; в Алматы 23 ч, напоминаний: 0; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 7 | 9-50 Не чаще раза в 14 дней и не больше трёх | ✅ прошёл | 6.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; 13 дней, 15, 15, 15: 0, 0, 0, 0 |
| 8 | 9-17 Отписавшемуся напоминание не приходит | ✅ прошёл | 3.0 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 9 | 9-51 «Книга собрана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 10 | Ещё одна книга, не оплачена | ✅ прошёл | 0.7 с |  |  |
| 11 | 9-51 Оплата по промокоду: письмо с чеком сразу | ✅ прошёл | 2.1 с | [11-9-51-oplata-po-promokodu-pis-mo-s-chekom](iphone/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2/11-9-51-oplata-po-promokodu-pis-mo-s-chekom.jpg) [11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves](iphone/b32-kabinet-pis-ma-po-puti-sem-i-popytka-2/11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves.jpg) |  |

### ✅ Права соавтора и читателя, выход — Телефон Android, вертикально

Роль: соавтор · папка `android/b32-kabinet-prava-soavtora-i-chitatelya-vy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.0 с |  |  |
| 2 | 9-29 Соавтор: нет оплаты, возврата, удаления, журнала, «Снять доступ» | ✅ прошёл | 0.2 с | [02-9-29-soavtor-net-oplaty-vozvrata-udaleni](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni.jpg) [02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves.jpg) | кнопок «убрать участника» у соавтора: 1 (Выйти из книги) |
| 3 | 9-29 Соавтор: прямой запрос оплаты — отказ | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |
| 4 | 9-29 Соавтор на странице оплаты | ✅ прошёл | 0.2 с | [04-9-29-soavtor-na-stranice-oplaty](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/04-9-29-soavtor-na-stranice-oplaty.jpg) | ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-2 права android 51634212519 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас |
| 5 | 9-29 Соавтор может записать и править | ✅ прошёл | 0.1 с | [05-9-29-soavtor-mozhet-zapisat-i-pravit](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit.jpg) [05-9-29-soavtor-mozhet-zapisat-i-pravit-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit-ves.jpg) |  |
| 6 | 9-30 Читатель открывает книгу: записи нет | ✅ прошёл | 0.2 с | [06-9-30-chitatel-otkryvaet-knigu-zapisi-net](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net.jpg) [06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves.jpg) |  |
| 7 | 9-30 Читатель читает главу: править нельзя | ✅ прошёл | 0.2 с | [07-9-30-chitatel-chitaet-glavu-pravit-nel-z](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z.jpg) [07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves.jpg) | адрес: /chapter/… |
| 8 | 9-30 Читатель: прямой запрос оплаты и записи — отказ | ✅ прошёл | 0.0 с |  | оплата 403, запись 403 |
| 9 | 9-30 Читатель на странице записи | ✅ прошёл | 0.1 с | [09-9-30-chitatel-na-stranice-zapisi](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/09-9-30-chitatel-na-stranice-zapisi.jpg) | Вы читатель этой книги Читатель смотрит и слушает книгу, а записывать рассказы и править главы могут рассказчик и соавторы. Если хотите записывать вместе, попросите владельца книги пригласить вас соав |
| 10 | 9-36 Читателю кнопки «Собрать архив» нет | ✅ прошёл | 0.1 с | [10-9-36-chitatelyu-knopki-sobrat-arhiv-net](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net.jpg) [10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves.jpg) |  |
| 11 | 9-47 Соавтор и читатель журнала не видят | ✅ прошёл | 0.1 с |  |  |
| 12 | 9-27 «Сделать читателем»: права меняются сразу | ✅ прошёл | 0.4 с | [12-9-27-sdelat-chitatelem-prava-menyayutsya](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya.jpg) [12-9-27-sdelat-chitatelem-prava-menyayutsya-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya-ves.jpg) |  |
| 13 | 9-27 «Сделать соавтором» | ✅ прошёл | 0.1 с | [13-9-27-sdelat-soavtorom](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom.jpg) [13-9-27-sdelat-soavtorom-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom-ves.jpg) |  |
| 14 | 9-27 «Снять доступ» | ✅ прошёл | 0.0 с | [14-9-27-snyat-dostup](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup.jpg) [14-9-27-snyat-dostup-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup-ves.jpg) |  |
| 15 | 9-27 Личная ссылка снятого: «Эта ссылка устарела» | ✅ прошёл | 0.1 с | [15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka.jpg) |  |
| 16 | 9-28 «Выйти из книги»: книги в кабинете нет | ✅ прошёл | 0.4 с | [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net.jpg) [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves.jpg) |  |
| 17 | 9-28 Личная ссылка закрыта, книга владельца цела | ✅ прошёл | 0.3 с | [17-9-28-lichnaya-ssylka-zakryta-kniga-vlade](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/17-9-28-lichnaya-ssylka-zakryta-kniga-vlade.jpg) |  |
| 18 | 9-47 Журнал: кто, когда и что | ✅ прошёл | 0.4 с | [18-9-47-zhurnal-kto-kogda-i-chto](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto.jpg) [18-9-47-zhurnal-kto-kogda-i-chto-ves](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto-ves.jpg) | 24 декабря в 23:19 Участник книги вышел из книги (соавтор) 24 декабря в 23:19 Участник книги снял доступ к книге (читатель) 24 декабря в 23:19 Участник книги сменил роль участника книги (читатель → соавтор) 24 декабря в 23:19 Участник книги сменил роль участника книги (соавтор → читатель) |
| 19 | 9-31 Чужой вход: 404 без имени книги | ✅ прошёл | 0.1 с | [19-9-31-chuzhoy-vhod-404-bez-imeni-knigi](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/19-9-31-chuzhoy-vhod-404-bez-imeni-knigi.jpg) |  |
| 20 | 9-31 Неверный адрес: 404 | ✅ прошёл | 0.1 с | [20-9-31-nevernyy-adres-404](android/b32-kabinet-prava-soavtora-i-chitatelya-vy/20-9-31-nevernyy-adres-404.jpg) |  |
| 21 | 9-31 Без входа: «Вход» с возвратом обратно | ✅ прошёл | 0.2 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Права соавтора и читателя, выход — Компьютер

Роль: соавтор · папка `desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.7 с |  |  |
| 2 | 9-29 Соавтор: нет оплаты, возврата, удаления, журнала, «Снять доступ» | ✅ прошёл | 0.2 с | [02-9-29-soavtor-net-oplaty-vozvrata-udaleni](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni.jpg) [02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves.jpg) | кнопок «убрать участника» у соавтора: 1 (Выйти из книги) |
| 3 | 9-29 Соавтор: прямой запрос оплаты — отказ | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |
| 4 | 9-29 Соавтор на странице оплаты | ✅ прошёл | 0.2 с | [04-9-29-soavtor-na-stranice-oplaty](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/04-9-29-soavtor-na-stranice-oplaty.jpg) | ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-2 права desktop 51634212519 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас |
| 5 | 9-29 Соавтор может записать и править | ✅ прошёл | 0.2 с | [05-9-29-soavtor-mozhet-zapisat-i-pravit](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit.jpg) [05-9-29-soavtor-mozhet-zapisat-i-pravit-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit-ves.jpg) |  |
| 6 | 9-30 Читатель открывает книгу: записи нет | ✅ прошёл | 0.1 с | [06-9-30-chitatel-otkryvaet-knigu-zapisi-net](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net.jpg) [06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves.jpg) |  |
| 7 | 9-30 Читатель читает главу: править нельзя | ✅ прошёл | 0.2 с | [07-9-30-chitatel-chitaet-glavu-pravit-nel-z](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z.jpg) [07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves.jpg) | адрес: /chapter/… |
| 8 | 9-30 Читатель: прямой запрос оплаты и записи — отказ | ✅ прошёл | 0.0 с |  | оплата 403, запись 403 |
| 9 | 9-30 Читатель на странице записи | ✅ прошёл | 0.1 с | [09-9-30-chitatel-na-stranice-zapisi](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/09-9-30-chitatel-na-stranice-zapisi.jpg) | Вы читатель этой книги Читатель смотрит и слушает книгу, а записывать рассказы и править главы могут рассказчик и соавторы. Если хотите записывать вместе, попросите владельца книги пригласить вас соав |
| 10 | 9-36 Читателю кнопки «Собрать архив» нет | ✅ прошёл | 0.1 с | [10-9-36-chitatelyu-knopki-sobrat-arhiv-net](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net.jpg) [10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves.jpg) |  |
| 11 | 9-47 Соавтор и читатель журнала не видят | ✅ прошёл | 0.1 с |  |  |
| 12 | 9-27 «Сделать читателем»: права меняются сразу | ✅ прошёл | 0.5 с | [12-9-27-sdelat-chitatelem-prava-menyayutsya](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya.jpg) [12-9-27-sdelat-chitatelem-prava-menyayutsya-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya-ves.jpg) |  |
| 13 | 9-27 «Сделать соавтором» | ✅ прошёл | 0.1 с | [13-9-27-sdelat-soavtorom](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom.jpg) [13-9-27-sdelat-soavtorom-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom-ves.jpg) |  |
| 14 | 9-27 «Снять доступ» | ✅ прошёл | 0.0 с | [14-9-27-snyat-dostup](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup.jpg) [14-9-27-snyat-dostup-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup-ves.jpg) |  |
| 15 | 9-27 Личная ссылка снятого: «Эта ссылка устарела» | ✅ прошёл | 0.1 с | [15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka.jpg) |  |
| 16 | 9-28 «Выйти из книги»: книги в кабинете нет | ✅ прошёл | 0.4 с | [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net.jpg) [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves.jpg) |  |
| 17 | 9-28 Личная ссылка закрыта, книга владельца цела | ✅ прошёл | 0.2 с | [17-9-28-lichnaya-ssylka-zakryta-kniga-vlade](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/17-9-28-lichnaya-ssylka-zakryta-kniga-vlade.jpg) |  |
| 18 | 9-47 Журнал: кто, когда и что | ✅ прошёл | 0.4 с | [18-9-47-zhurnal-kto-kogda-i-chto](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto.jpg) [18-9-47-zhurnal-kto-kogda-i-chto-ves](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto-ves.jpg) | 24 декабря в 23:23 Участник книги вышел из книги (соавтор) 24 декабря в 23:23 Участник книги снял доступ к книге (читатель) 24 декабря в 23:23 Участник книги сменил роль участника книги (читатель → соавтор) 24 декабря в 23:23 Участник книги сменил роль участника книги (соавтор → читатель) |
| 19 | 9-31 Чужой вход: 404 без имени книги | ✅ прошёл | 0.1 с | [19-9-31-chuzhoy-vhod-404-bez-imeni-knigi](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/19-9-31-chuzhoy-vhod-404-bez-imeni-knigi.jpg) |  |
| 20 | 9-31 Неверный адрес: 404 | ✅ прошёл | 0.2 с | [20-9-31-nevernyy-adres-404](desktop/b32-kabinet-prava-soavtora-i-chitatelya-vy/20-9-31-nevernyy-adres-404.jpg) |  |
| 21 | 9-31 Без входа: «Вход» с возвратом обратно | ✅ прошёл | 0.3 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Права соавтора и читателя, выход — iPhone, вертикально

Роль: соавтор · папка `iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.5 с |  |  |
| 2 | 9-29 Соавтор: нет оплаты, возврата, удаления, журнала, «Снять доступ» | ✅ прошёл | 0.3 с | [02-9-29-soavtor-net-oplaty-vozvrata-udaleni](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni.jpg) [02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves.jpg) | кнопок «убрать участника» у соавтора: 1 (Выйти из книги) |
| 3 | 9-29 Соавтор: прямой запрос оплаты — отказ | ✅ прошёл | 0.1 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |
| 4 | 9-29 Соавтор на странице оплаты | ✅ прошёл | 0.2 с | [04-9-29-soavtor-na-stranice-oplaty](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/04-9-29-soavtor-na-stranice-oplaty.jpg) | ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-2 права iphone 51634212519 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. |
| 5 | 9-29 Соавтор может записать и править | ✅ прошёл | 0.2 с | [05-9-29-soavtor-mozhet-zapisat-i-pravit](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit.jpg) [05-9-29-soavtor-mozhet-zapisat-i-pravit-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit-ves.jpg) |  |
| 6 | 9-30 Читатель открывает книгу: записи нет | ✅ прошёл | 0.3 с | [06-9-30-chitatel-otkryvaet-knigu-zapisi-net](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net.jpg) [06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves.jpg) |  |
| 7 | 9-30 Читатель читает главу: править нельзя | ✅ прошёл | 0.2 с | [07-9-30-chitatel-chitaet-glavu-pravit-nel-z](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z.jpg) [07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves.jpg) | адрес: /chapter/… |
| 8 | 9-30 Читатель: прямой запрос оплаты и записи — отказ | ✅ прошёл | 0.0 с |  | оплата 403, запись 403 |
| 9 | 9-30 Читатель на странице записи | ✅ прошёл | 0.1 с | [09-9-30-chitatel-na-stranice-zapisi](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/09-9-30-chitatel-na-stranice-zapisi.jpg) | Вы читатель этой книги Читатель смотрит и слушает книгу, а записывать рассказы и править главы могут рассказчик и соавторы. Если хотите записывать вместе, попросите владельца книги пригласить вас соав |
| 10 | 9-36 Читателю кнопки «Собрать архив» нет | ✅ прошёл | 0.1 с | [10-9-36-chitatelyu-knopki-sobrat-arhiv-net](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net.jpg) [10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves.jpg) |  |
| 11 | 9-47 Соавтор и читатель журнала не видят | ✅ прошёл | 0.2 с |  |  |
| 12 | 9-27 «Сделать читателем»: права меняются сразу | ✅ прошёл | 0.5 с | [12-9-27-sdelat-chitatelem-prava-menyayutsya](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya.jpg) [12-9-27-sdelat-chitatelem-prava-menyayutsya-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya-ves.jpg) |  |
| 13 | 9-27 «Сделать соавтором» | ✅ прошёл | 0.1 с | [13-9-27-sdelat-soavtorom](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom.jpg) [13-9-27-sdelat-soavtorom-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom-ves.jpg) |  |
| 14 | 9-27 «Снять доступ» | ✅ прошёл | 0.1 с | [14-9-27-snyat-dostup](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup.jpg) [14-9-27-snyat-dostup-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup-ves.jpg) |  |
| 15 | 9-27 Личная ссылка снятого: «Эта ссылка устарела» | ✅ прошёл | 0.1 с | [15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka.jpg) |  |
| 16 | 9-28 «Выйти из книги»: книги в кабинете нет | ✅ прошёл | 0.4 с | [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net.jpg) [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves.jpg) |  |
| 17 | 9-28 Личная ссылка закрыта, книга владельца цела | ✅ прошёл | 0.4 с | [17-9-28-lichnaya-ssylka-zakryta-kniga-vlade](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/17-9-28-lichnaya-ssylka-zakryta-kniga-vlade.jpg) |  |
| 18 | 9-47 Журнал: кто, когда и что | ✅ прошёл | 0.3 с | [18-9-47-zhurnal-kto-kogda-i-chto](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto.jpg) [18-9-47-zhurnal-kto-kogda-i-chto-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto-ves.jpg) | 24 декабря в 23:23 Участник книги вышел из книги (соавтор) 24 декабря в 23:23 Участник книги снял доступ к книге (читатель) 24 декабря в 23:23 Участник книги сменил роль участника книги (читатель → соавтор) 24 декабря в 23:23 Участник книги сменил роль участника книги (соавтор → читатель) |
| 19 | 9-31 Чужой вход: 404 без имени книги | ✅ прошёл | 0.1 с | [19-9-31-chuzhoy-vhod-404-bez-imeni-knigi](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/19-9-31-chuzhoy-vhod-404-bez-imeni-knigi.jpg) |  |
| 20 | 9-31 Неверный адрес: 404 | ✅ прошёл | 0.2 с | [20-9-31-nevernyy-adres-404](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/20-9-31-nevernyy-adres-404.jpg) |  |
| 21 | 9-31 Без входа: «Вход» с возвратом обратно | ✅ прошёл | 0.6 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ Пригласить соавтора и читателя — Телефон Android, вертикально

Роль: владелец · папка `android/b32-kabinet-priglasit-soavtora-i-chitately`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.6 с |  |  |
| 2 | 9-23 Соавтор приглашён, почта скрыта звёздочками | ✅ прошёл | 0.9 с | [02-9-23-soavtor-priglashen-pochta-skryta-zv](android/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv.jpg) [02-9-23-soavtor-priglashen-pochta-skryta-zv-ves](android/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv-ves.jpg) |  |
| 3 | 9-23 Своя почта: понятный отказ | ✅ прошёл | 0.2 с | [03-9-23-svoya-pochta-ponyatnyy-otkaz](android/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz.jpg) [03-9-23-svoya-pochta-ponyatnyy-otkaz-ves](android/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz-ves.jpg) |  |
| 4 | 9-26 Код короче восьми знаков: подсказка с примером | ✅ прошёл | 0.5 с | [04-9-26-kod-koroche-vos-mi-znakov-podskazka](android/b32-kabinet-priglasit-soavtora-i-chitately/04-9-26-kod-koroche-vos-mi-znakov-podskazka.jpg) |  |
| 5 | 9-26 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.4 с | [05-9-26-nevernyy-kod-ostalos-popytok-4](android/b32-kabinet-priglasit-soavtora-i-chitately/05-9-26-nevernyy-kod-ostalos-popytok-4.jpg) |  |
| 6 | 9-25 Верный код: книга в «Мои книги» | ✅ прошёл | 0.5 с | [06-9-25-vernyy-kod-kniga-v-moi-knigi](android/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi.jpg) [06-9-25-vernyy-kod-kniga-v-moi-knigi-ves](android/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi-ves.jpg) |  |
| 7 | 9-23 Читатель приглашён | ❌ упал | 0.3 с | [07-9-23-chitatel-priglashen-upal](android/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen-upal.jpg) [07-9-23-chitatel-priglashen-upal-ves](android/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen-upal-ves.jpg) |  |

### ❌ Пригласить соавтора и читателя — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-23 Соавтор приглашён, почта скрыта звёздочками | ✅ прошёл | 0.4 с | [02-9-23-soavtor-priglashen-pochta-skryta-zv](android/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/02-9-23-soavtor-priglashen-pochta-skryta-zv.jpg) [02-9-23-soavtor-priglashen-pochta-skryta-zv-ves](android/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/02-9-23-soavtor-priglashen-pochta-skryta-zv-ves.jpg) |  |
| 3 | 9-23 Своя почта: понятный отказ | ✅ прошёл | 0.1 с | [03-9-23-svoya-pochta-ponyatnyy-otkaz](android/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/03-9-23-svoya-pochta-ponyatnyy-otkaz.jpg) [03-9-23-svoya-pochta-ponyatnyy-otkaz-ves](android/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/03-9-23-svoya-pochta-ponyatnyy-otkaz-ves.jpg) |  |
| 4 | 9-26 Код короче восьми знаков: подсказка с примером | ✅ прошёл | 0.4 с | [04-9-26-kod-koroche-vos-mi-znakov-podskazka](android/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/04-9-26-kod-koroche-vos-mi-znakov-podskazka.jpg) |  |
| 5 | 9-26 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.4 с | [05-9-26-nevernyy-kod-ostalos-popytok-4](android/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/05-9-26-nevernyy-kod-ostalos-popytok-4.jpg) |  |
| 6 | 9-25 Верный код: книга в «Мои книги» | ✅ прошёл | 0.5 с | [06-9-25-vernyy-kod-kniga-v-moi-knigi](android/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/06-9-25-vernyy-kod-kniga-v-moi-knigi.jpg) [06-9-25-vernyy-kod-kniga-v-moi-knigi-ves](android/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/06-9-25-vernyy-kod-kniga-v-moi-knigi-ves.jpg) |  |
| 7 | 9-23 Читатель приглашён | ❌ упал | 0.3 с | [07-9-23-chitatel-priglashen-upal](android/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/07-9-23-chitatel-priglashen-upal.jpg) [07-9-23-chitatel-priglashen-upal-ves](android/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/07-9-23-chitatel-priglashen-upal-ves.jpg) |  |

### ❌ Пригласить соавтора и читателя — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-priglasit-soavtora-i-chitately`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.2 с |  |  |
| 2 | 9-23 Соавтор приглашён, почта скрыта звёздочками | ✅ прошёл | 0.7 с | [02-9-23-soavtor-priglashen-pochta-skryta-zv](desktop/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv.jpg) [02-9-23-soavtor-priglashen-pochta-skryta-zv-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv-ves.jpg) |  |
| 3 | 9-23 Своя почта: понятный отказ | ✅ прошёл | 0.2 с | [03-9-23-svoya-pochta-ponyatnyy-otkaz](desktop/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz.jpg) [03-9-23-svoya-pochta-ponyatnyy-otkaz-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz-ves.jpg) |  |
| 4 | 9-26 Код короче восьми знаков: подсказка с примером | ✅ прошёл | 0.5 с | [04-9-26-kod-koroche-vos-mi-znakov-podskazka](desktop/b32-kabinet-priglasit-soavtora-i-chitately/04-9-26-kod-koroche-vos-mi-znakov-podskazka.jpg) |  |
| 5 | 9-26 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.4 с | [05-9-26-nevernyy-kod-ostalos-popytok-4](desktop/b32-kabinet-priglasit-soavtora-i-chitately/05-9-26-nevernyy-kod-ostalos-popytok-4.jpg) |  |
| 6 | 9-25 Верный код: книга в «Мои книги» | ✅ прошёл | 0.5 с | [06-9-25-vernyy-kod-kniga-v-moi-knigi](desktop/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi.jpg) [06-9-25-vernyy-kod-kniga-v-moi-knigi-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi-ves.jpg) |  |
| 7 | 9-23 Читатель приглашён | ❌ упал | 0.4 с | [07-9-23-chitatel-priglashen-upal](desktop/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen-upal.jpg) [07-9-23-chitatel-priglashen-upal-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen-upal-ves.jpg) |  |

### ❌ Пригласить соавтора и читателя — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 9-23 Соавтор приглашён, почта скрыта звёздочками | ✅ прошёл | 0.5 с | [02-9-23-soavtor-priglashen-pochta-skryta-zv](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/02-9-23-soavtor-priglashen-pochta-skryta-zv.jpg) [02-9-23-soavtor-priglashen-pochta-skryta-zv-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/02-9-23-soavtor-priglashen-pochta-skryta-zv-ves.jpg) |  |
| 3 | 9-23 Своя почта: понятный отказ | ✅ прошёл | 0.1 с | [03-9-23-svoya-pochta-ponyatnyy-otkaz](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/03-9-23-svoya-pochta-ponyatnyy-otkaz.jpg) [03-9-23-svoya-pochta-ponyatnyy-otkaz-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/03-9-23-svoya-pochta-ponyatnyy-otkaz-ves.jpg) |  |
| 4 | 9-26 Код короче восьми знаков: подсказка с примером | ✅ прошёл | 0.4 с | [04-9-26-kod-koroche-vos-mi-znakov-podskazka](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/04-9-26-kod-koroche-vos-mi-znakov-podskazka.jpg) |  |
| 5 | 9-26 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.4 с | [05-9-26-nevernyy-kod-ostalos-popytok-4](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/05-9-26-nevernyy-kod-ostalos-popytok-4.jpg) |  |
| 6 | 9-25 Верный код: книга в «Мои книги» | ✅ прошёл | 0.6 с | [06-9-25-vernyy-kod-kniga-v-moi-knigi](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/06-9-25-vernyy-kod-kniga-v-moi-knigi.jpg) [06-9-25-vernyy-kod-kniga-v-moi-knigi-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/06-9-25-vernyy-kod-kniga-v-moi-knigi-ves.jpg) |  |
| 7 | 9-23 Читатель приглашён | ❌ упал | 0.3 с | [07-9-23-chitatel-priglashen-upal](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/07-9-23-chitatel-priglashen-upal.jpg) [07-9-23-chitatel-priglashen-upal-ves](desktop/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/07-9-23-chitatel-priglashen-upal-ves.jpg) |  |

### ❌ Пригласить соавтора и читателя — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-priglasit-soavtora-i-chitately`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.7 с |  |  |
| 2 | 9-23 Соавтор приглашён, почта скрыта звёздочками | ✅ прошёл | 1.3 с | [02-9-23-soavtor-priglashen-pochta-skryta-zv](iphone/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv.jpg) [02-9-23-soavtor-priglashen-pochta-skryta-zv-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv-ves.jpg) |  |
| 3 | 9-23 Своя почта: понятный отказ | ✅ прошёл | 0.2 с | [03-9-23-svoya-pochta-ponyatnyy-otkaz](iphone/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz.jpg) [03-9-23-svoya-pochta-ponyatnyy-otkaz-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz-ves.jpg) |  |
| 4 | 9-26 Код короче восьми знаков: подсказка с примером | ✅ прошёл | 0.4 с | [04-9-26-kod-koroche-vos-mi-znakov-podskazka](iphone/b32-kabinet-priglasit-soavtora-i-chitately/04-9-26-kod-koroche-vos-mi-znakov-podskazka.jpg) [04-9-26-kod-koroche-vos-mi-znakov-podskazka-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/04-9-26-kod-koroche-vos-mi-znakov-podskazka-ves.jpg) |  |
| 5 | 9-26 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.3 с | [05-9-26-nevernyy-kod-ostalos-popytok-4](iphone/b32-kabinet-priglasit-soavtora-i-chitately/05-9-26-nevernyy-kod-ostalos-popytok-4.jpg) [05-9-26-nevernyy-kod-ostalos-popytok-4-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/05-9-26-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 6 | 9-25 Верный код: книга в «Мои книги» | ✅ прошёл | 0.7 с | [06-9-25-vernyy-kod-kniga-v-moi-knigi](iphone/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi.jpg) [06-9-25-vernyy-kod-kniga-v-moi-knigi-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi-ves.jpg) |  |
| 7 | 9-23 Читатель приглашён | ❌ упал | 0.3 с | [07-9-23-chitatel-priglashen-upal](iphone/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen-upal.jpg) [07-9-23-chitatel-priglashen-upal-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen-upal-ves.jpg) |  |

### ❌ Пригласить соавтора и читателя — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.4 с |  |  |
| 2 | 9-23 Соавтор приглашён, почта скрыта звёздочками | ✅ прошёл | 0.6 с | [02-9-23-soavtor-priglashen-pochta-skryta-zv](iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/02-9-23-soavtor-priglashen-pochta-skryta-zv.jpg) [02-9-23-soavtor-priglashen-pochta-skryta-zv-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/02-9-23-soavtor-priglashen-pochta-skryta-zv-ves.jpg) |  |
| 3 | 9-23 Своя почта: понятный отказ | ✅ прошёл | 0.2 с | [03-9-23-svoya-pochta-ponyatnyy-otkaz](iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/03-9-23-svoya-pochta-ponyatnyy-otkaz.jpg) [03-9-23-svoya-pochta-ponyatnyy-otkaz-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/03-9-23-svoya-pochta-ponyatnyy-otkaz-ves.jpg) |  |
| 4 | 9-26 Код короче восьми знаков: подсказка с примером | ✅ прошёл | 0.4 с | [04-9-26-kod-koroche-vos-mi-znakov-podskazka](iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/04-9-26-kod-koroche-vos-mi-znakov-podskazka.jpg) [04-9-26-kod-koroche-vos-mi-znakov-podskazka-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/04-9-26-kod-koroche-vos-mi-znakov-podskazka-ves.jpg) |  |
| 5 | 9-26 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.4 с | [05-9-26-nevernyy-kod-ostalos-popytok-4](iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/05-9-26-nevernyy-kod-ostalos-popytok-4.jpg) [05-9-26-nevernyy-kod-ostalos-popytok-4-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/05-9-26-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 6 | 9-25 Верный код: книга в «Мои книги» | ✅ прошёл | 0.6 с | [06-9-25-vernyy-kod-kniga-v-moi-knigi](iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/06-9-25-vernyy-kod-kniga-v-moi-knigi.jpg) [06-9-25-vernyy-kod-kniga-v-moi-knigi-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/06-9-25-vernyy-kod-kniga-v-moi-knigi-ves.jpg) |  |
| 7 | 9-23 Читатель приглашён | ❌ упал | 0.3 с | [07-9-23-chitatel-priglashen-upal](iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/07-9-23-chitatel-priglashen-upal.jpg) [07-9-23-chitatel-priglashen-upal-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately-popytka-2/07-9-23-chitatel-priglashen-upal-ves.jpg) |  |

### ❌ Свежий код, новая ссылка, возврат — Телефон Android, вертикально

Роль: владелец · папка `android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы» | ✅ прошёл | 0.5 с | [02-9-32-udalit-cherez-10-minut-posle-vhoda](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda.jpg) [02-9-32-udalit-cherez-10-minut-posle-vhoda-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda-ves.jpg) |  |
| 3 | 9-32 Архив без свежего кода не собирается | ✅ прошёл | 0.4 с | [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet.jpg) [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves.jpg) |  |
| 4 | 9-32 Новая ссылка без свежего кода не выпускается | ✅ прошёл | 0.5 с | [04-9-32-novaya-ssylka-bez-svezhego-koda-ne](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne.jpg) [04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves.jpg) |  |
| 5 | 9-32 Код из письма, «Подтвердить» | ✅ прошёл | 0.2 с | [05-9-32-kod-iz-pis-ma-podtverdit](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit.jpg) [05-9-32-kod-iz-pis-ma-podtverdit-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit-ves.jpg) |  |
| 6 | 9-33 Без галочки ссылка не меняется | ✅ прошёл | 1.8 с | [06-9-33-bez-galochki-ssylka-ne-menyaetsya](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya.jpg) [06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves.jpg) |  |
| 7 | 9-33 «Выпустить новую ссылку» | ✅ прошёл | 0.1 с | [07-9-33-vypustit-novuyu-ssylku](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku.jpg) [07-9-33-vypustit-novuyu-ssylku-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku-ves.jpg) |  |
| 8 | 9-33 «Скопировать ссылку» | ✅ прошёл | 0.5 с | [08-9-33-skopirovat-ssylku](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku.jpg) [08-9-33-skopirovat-ssylku-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku-ves.jpg) |  |
| 9 | 9-33 11-49 Старая ссылка: «Эта ссылка устарела» | ✅ прошёл | 0.2 с | [09-9-33-11-49-staraya-ssylka-eta-ssylka-ust](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/09-9-33-11-49-staraya-ssylka-eta-ssylka-ust.jpg) |  |
| 10 | 9-33 Новая открывает книгу | ✅ прошёл | 0.1 с | [10-9-33-novaya-otkryvaet-knigu](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu.jpg) [10-9-33-novaya-otkryvaet-knigu-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu-ves.jpg) |  |
| 11 | 9-33 Владельцу ушло письмо о новой ссылке | ✅ прошёл | 1.5 с |  |  |
| 12 | 9-34 Заказ: «Запросить возврат», правило 14 дней | ✅ прошёл | 0.4 с | [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d.jpg) [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves.jpg) |  |
| 13 | 9-34 Без причины: понятный отказ | ✅ прошёл | 0.1 с | [13-9-34-bez-prichiny-ponyatnyy-otkaz](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz.jpg) [13-9-34-bez-prichiny-ponyatnyy-otkaz-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz-ves.jpg) |  |
| 14 | 9-34 Заявка отправлена, у заказа пометка | ✅ прошёл | 0.5 с | [14-9-34-zayavka-otpravlena-u-zakaza-pometka](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka.jpg) [14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves.jpg) |  |
| 15 | 9-47 В журнале есть новая ссылка | ❌ упал | 20.0 с | [15-9-47-v-zhurnale-est-novaya-ssylka-upal](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-est-novaya-ssylka-upal.jpg) [15-9-47-v-zhurnale-est-novaya-ssylka-upal-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-est-novaya-ssylka-upal-ves.jpg) |  |
| 16 | 9-51 Чек на почту: второй раз сразу нельзя | ✅ прошёл | 0.7 с | [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel.jpg) |  |

Сайт сообщал:
- ошибка страницы: Failed to execute 'writeText' on 'Clipboard': Write permission denied.

### ❌ Свежий код, новая ссылка, возврат — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы» | ✅ прошёл | 0.6 с | [02-9-32-udalit-cherez-10-minut-posle-vhoda](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/02-9-32-udalit-cherez-10-minut-posle-vhoda.jpg) [02-9-32-udalit-cherez-10-minut-posle-vhoda-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/02-9-32-udalit-cherez-10-minut-posle-vhoda-ves.jpg) |  |
| 3 | 9-32 Архив без свежего кода не собирается | ✅ прошёл | 0.4 с | [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet.jpg) [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves.jpg) |  |
| 4 | 9-32 Новая ссылка без свежего кода не выпускается | ✅ прошёл | 0.4 с | [04-9-32-novaya-ssylka-bez-svezhego-koda-ne](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/04-9-32-novaya-ssylka-bez-svezhego-koda-ne.jpg) [04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves.jpg) |  |
| 5 | 9-32 Код из письма, «Подтвердить» | ✅ прошёл | 0.2 с | [05-9-32-kod-iz-pis-ma-podtverdit](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/05-9-32-kod-iz-pis-ma-podtverdit.jpg) [05-9-32-kod-iz-pis-ma-podtverdit-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/05-9-32-kod-iz-pis-ma-podtverdit-ves.jpg) |  |
| 6 | 9-33 Без галочки ссылка не меняется | ✅ прошёл | 1.8 с | [06-9-33-bez-galochki-ssylka-ne-menyaetsya](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/06-9-33-bez-galochki-ssylka-ne-menyaetsya.jpg) [06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves.jpg) |  |
| 7 | 9-33 «Выпустить новую ссылку» | ✅ прошёл | 0.1 с | [07-9-33-vypustit-novuyu-ssylku](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/07-9-33-vypustit-novuyu-ssylku.jpg) [07-9-33-vypustit-novuyu-ssylku-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/07-9-33-vypustit-novuyu-ssylku-ves.jpg) |  |
| 8 | 9-33 «Скопировать ссылку» | ✅ прошёл | 0.5 с | [08-9-33-skopirovat-ssylku](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/08-9-33-skopirovat-ssylku.jpg) [08-9-33-skopirovat-ssylku-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/08-9-33-skopirovat-ssylku-ves.jpg) |  |
| 9 | 9-33 11-49 Старая ссылка: «Эта ссылка устарела» | ✅ прошёл | 0.1 с | [09-9-33-11-49-staraya-ssylka-eta-ssylka-ust](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/09-9-33-11-49-staraya-ssylka-eta-ssylka-ust.jpg) |  |
| 10 | 9-33 Новая открывает книгу | ✅ прошёл | 0.1 с | [10-9-33-novaya-otkryvaet-knigu](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/10-9-33-novaya-otkryvaet-knigu.jpg) [10-9-33-novaya-otkryvaet-knigu-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/10-9-33-novaya-otkryvaet-knigu-ves.jpg) |  |
| 11 | 9-33 Владельцу ушло письмо о новой ссылке | ✅ прошёл | 1.5 с |  |  |
| 12 | 9-34 Заказ: «Запросить возврат», правило 14 дней | ✅ прошёл | 0.4 с | [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d.jpg) [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves.jpg) |  |
| 13 | 9-34 Без причины: понятный отказ | ✅ прошёл | 0.2 с | [13-9-34-bez-prichiny-ponyatnyy-otkaz](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/13-9-34-bez-prichiny-ponyatnyy-otkaz.jpg) [13-9-34-bez-prichiny-ponyatnyy-otkaz-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/13-9-34-bez-prichiny-ponyatnyy-otkaz-ves.jpg) |  |
| 14 | 9-34 Заявка отправлена, у заказа пометка | ✅ прошёл | 0.5 с | [14-9-34-zayavka-otpravlena-u-zakaza-pometka](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/14-9-34-zayavka-otpravlena-u-zakaza-pometka.jpg) [14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves.jpg) |  |
| 15 | 9-47 В журнале есть новая ссылка | ❌ упал | 20.0 с | [15-9-47-v-zhurnale-est-novaya-ssylka-upal](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/15-9-47-v-zhurnale-est-novaya-ssylka-upal.jpg) [15-9-47-v-zhurnale-est-novaya-ssylka-upal-ves](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/15-9-47-v-zhurnale-est-novaya-ssylka-upal-ves.jpg) |  |
| 16 | 9-51 Чек на почту: второй раз сразу нельзя | ✅ прошёл | 0.7 с | [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel](android/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel.jpg) |  |

Сайт сообщал:
- ошибка страницы: Failed to execute 'writeText' on 'Clipboard': Write permission denied.

### ❌ Свежий код, новая ссылка, возврат — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы» | ✅ прошёл | 0.5 с | [02-9-32-udalit-cherez-10-minut-posle-vhoda](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda.jpg) [02-9-32-udalit-cherez-10-minut-posle-vhoda-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda-ves.jpg) |  |
| 3 | 9-32 Архив без свежего кода не собирается | ✅ прошёл | 0.5 с | [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet.jpg) [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves.jpg) |  |
| 4 | 9-32 Новая ссылка без свежего кода не выпускается | ✅ прошёл | 0.6 с | [04-9-32-novaya-ssylka-bez-svezhego-koda-ne](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne.jpg) [04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves.jpg) |  |
| 5 | 9-32 Код из письма, «Подтвердить» | ✅ прошёл | 0.3 с | [05-9-32-kod-iz-pis-ma-podtverdit](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit.jpg) [05-9-32-kod-iz-pis-ma-podtverdit-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit-ves.jpg) |  |
| 6 | 9-33 Без галочки ссылка не меняется | ✅ прошёл | 1.8 с | [06-9-33-bez-galochki-ssylka-ne-menyaetsya](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya.jpg) [06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves.jpg) |  |
| 7 | 9-33 «Выпустить новую ссылку» | ✅ прошёл | 0.1 с | [07-9-33-vypustit-novuyu-ssylku](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku.jpg) [07-9-33-vypustit-novuyu-ssylku-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku-ves.jpg) |  |
| 8 | 9-33 «Скопировать ссылку» | ✅ прошёл | 0.5 с | [08-9-33-skopirovat-ssylku](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku.jpg) [08-9-33-skopirovat-ssylku-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku-ves.jpg) |  |
| 9 | 9-33 11-49 Старая ссылка: «Эта ссылка устарела» | ✅ прошёл | 0.3 с | [09-9-33-11-49-staraya-ssylka-eta-ssylka-ust](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/09-9-33-11-49-staraya-ssylka-eta-ssylka-ust.jpg) |  |
| 10 | 9-33 Новая открывает книгу | ✅ прошёл | 0.2 с | [10-9-33-novaya-otkryvaet-knigu](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu.jpg) [10-9-33-novaya-otkryvaet-knigu-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu-ves.jpg) |  |
| 11 | 9-33 Владельцу ушло письмо о новой ссылке | ✅ прошёл | 1.5 с |  |  |
| 12 | 9-34 Заказ: «Запросить возврат», правило 14 дней | ✅ прошёл | 0.3 с | [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d.jpg) [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves.jpg) |  |
| 13 | 9-34 Без причины: понятный отказ | ✅ прошёл | 0.1 с | [13-9-34-bez-prichiny-ponyatnyy-otkaz](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz.jpg) [13-9-34-bez-prichiny-ponyatnyy-otkaz-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz-ves.jpg) |  |
| 14 | 9-34 Заявка отправлена, у заказа пометка | ✅ прошёл | 0.5 с | [14-9-34-zayavka-otpravlena-u-zakaza-pometka](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka.jpg) [14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves.jpg) |  |
| 15 | 9-47 В журнале есть новая ссылка | ❌ упал | 20.0 с | [15-9-47-v-zhurnale-est-novaya-ssylka-upal](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-est-novaya-ssylka-upal.jpg) [15-9-47-v-zhurnale-est-novaya-ssylka-upal-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-est-novaya-ssylka-upal-ves.jpg) |  |
| 16 | 9-51 Чек на почту: второй раз сразу нельзя | ✅ прошёл | 0.8 с | [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel.jpg) |  |

Сайт сообщал:
- ошибка страницы: Failed to execute 'writeText' on 'Clipboard': Write permission denied.

### ❌ Свежий код, новая ссылка, возврат — Компьютер, попытка 2

Роль: владелец · папка `desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы» | ✅ прошёл | 0.5 с | [02-9-32-udalit-cherez-10-minut-posle-vhoda](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/02-9-32-udalit-cherez-10-minut-posle-vhoda.jpg) [02-9-32-udalit-cherez-10-minut-posle-vhoda-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/02-9-32-udalit-cherez-10-minut-posle-vhoda-ves.jpg) |  |
| 3 | 9-32 Архив без свежего кода не собирается | ✅ прошёл | 0.4 с | [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet.jpg) [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves.jpg) |  |
| 4 | 9-32 Новая ссылка без свежего кода не выпускается | ✅ прошёл | 0.4 с | [04-9-32-novaya-ssylka-bez-svezhego-koda-ne](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/04-9-32-novaya-ssylka-bez-svezhego-koda-ne.jpg) [04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves.jpg) |  |
| 5 | 9-32 Код из письма, «Подтвердить» | ✅ прошёл | 0.2 с | [05-9-32-kod-iz-pis-ma-podtverdit](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/05-9-32-kod-iz-pis-ma-podtverdit.jpg) [05-9-32-kod-iz-pis-ma-podtverdit-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/05-9-32-kod-iz-pis-ma-podtverdit-ves.jpg) |  |
| 6 | 9-33 Без галочки ссылка не меняется | ✅ прошёл | 1.8 с | [06-9-33-bez-galochki-ssylka-ne-menyaetsya](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/06-9-33-bez-galochki-ssylka-ne-menyaetsya.jpg) [06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves.jpg) |  |
| 7 | 9-33 «Выпустить новую ссылку» | ✅ прошёл | 0.1 с | [07-9-33-vypustit-novuyu-ssylku](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/07-9-33-vypustit-novuyu-ssylku.jpg) [07-9-33-vypustit-novuyu-ssylku-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/07-9-33-vypustit-novuyu-ssylku-ves.jpg) |  |
| 8 | 9-33 «Скопировать ссылку» | ✅ прошёл | 0.5 с | [08-9-33-skopirovat-ssylku](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/08-9-33-skopirovat-ssylku.jpg) [08-9-33-skopirovat-ssylku-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/08-9-33-skopirovat-ssylku-ves.jpg) |  |
| 9 | 9-33 11-49 Старая ссылка: «Эта ссылка устарела» | ✅ прошёл | 0.2 с | [09-9-33-11-49-staraya-ssylka-eta-ssylka-ust](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/09-9-33-11-49-staraya-ssylka-eta-ssylka-ust.jpg) |  |
| 10 | 9-33 Новая открывает книгу | ✅ прошёл | 0.1 с | [10-9-33-novaya-otkryvaet-knigu](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/10-9-33-novaya-otkryvaet-knigu.jpg) [10-9-33-novaya-otkryvaet-knigu-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/10-9-33-novaya-otkryvaet-knigu-ves.jpg) |  |
| 11 | 9-33 Владельцу ушло письмо о новой ссылке | ✅ прошёл | 1.5 с |  |  |
| 12 | 9-34 Заказ: «Запросить возврат», правило 14 дней | ✅ прошёл | 0.4 с | [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d.jpg) [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves.jpg) |  |
| 13 | 9-34 Без причины: понятный отказ | ✅ прошёл | 0.2 с | [13-9-34-bez-prichiny-ponyatnyy-otkaz](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/13-9-34-bez-prichiny-ponyatnyy-otkaz.jpg) [13-9-34-bez-prichiny-ponyatnyy-otkaz-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/13-9-34-bez-prichiny-ponyatnyy-otkaz-ves.jpg) |  |
| 14 | 9-34 Заявка отправлена, у заказа пометка | ✅ прошёл | 0.5 с | [14-9-34-zayavka-otpravlena-u-zakaza-pometka](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/14-9-34-zayavka-otpravlena-u-zakaza-pometka.jpg) [14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves.jpg) |  |
| 15 | 9-47 В журнале есть новая ссылка | ❌ упал | 20.0 с | [15-9-47-v-zhurnale-est-novaya-ssylka-upal](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/15-9-47-v-zhurnale-est-novaya-ssylka-upal.jpg) [15-9-47-v-zhurnale-est-novaya-ssylka-upal-ves](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/15-9-47-v-zhurnale-est-novaya-ssylka-upal-ves.jpg) |  |
| 16 | 9-51 Чек на почту: второй раз сразу нельзя | ✅ прошёл | 0.7 с | [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel](desktop/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel.jpg) |  |

Сайт сообщал:
- ошибка страницы: Failed to execute 'writeText' on 'Clipboard': Write permission denied.

### ❌ Свежий код, новая ссылка, возврат — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.5 с |  |  |
| 2 | 9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы» | ✅ прошёл | 0.5 с | [02-9-32-udalit-cherez-10-minut-posle-vhoda](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda.jpg) [02-9-32-udalit-cherez-10-minut-posle-vhoda-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda-ves.jpg) |  |
| 3 | 9-32 Архив без свежего кода не собирается | ✅ прошёл | 0.6 с | [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet.jpg) [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves.jpg) |  |
| 4 | 9-32 Новая ссылка без свежего кода не выпускается | ✅ прошёл | 0.5 с | [04-9-32-novaya-ssylka-bez-svezhego-koda-ne](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne.jpg) [04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves.jpg) |  |
| 5 | 9-32 Код из письма, «Подтвердить» | ✅ прошёл | 0.2 с | [05-9-32-kod-iz-pis-ma-podtverdit](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit.jpg) [05-9-32-kod-iz-pis-ma-podtverdit-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit-ves.jpg) |  |
| 6 | 9-33 Без галочки ссылка не меняется | ✅ прошёл | 1.9 с | [06-9-33-bez-galochki-ssylka-ne-menyaetsya](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya.jpg) [06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves.jpg) |  |
| 7 | 9-33 «Выпустить новую ссылку» | ✅ прошёл | 0.2 с | [07-9-33-vypustit-novuyu-ssylku](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku.jpg) [07-9-33-vypustit-novuyu-ssylku-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku-ves.jpg) |  |
| 8 | 9-33 «Скопировать ссылку» | ✅ прошёл | 0.5 с | [08-9-33-skopirovat-ssylku](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku.jpg) [08-9-33-skopirovat-ssylku-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku-ves.jpg) |  |
| 9 | 9-33 11-49 Старая ссылка: «Эта ссылка устарела» | ✅ прошёл | 0.4 с | [09-9-33-11-49-staraya-ssylka-eta-ssylka-ust](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/09-9-33-11-49-staraya-ssylka-eta-ssylka-ust.jpg) |  |
| 10 | 9-33 Новая открывает книгу | ✅ прошёл | 0.2 с | [10-9-33-novaya-otkryvaet-knigu](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu.jpg) [10-9-33-novaya-otkryvaet-knigu-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu-ves.jpg) |  |
| 11 | 9-33 Владельцу ушло письмо о новой ссылке | ✅ прошёл | 1.5 с |  |  |
| 12 | 9-34 Заказ: «Запросить возврат», правило 14 дней | ✅ прошёл | 0.4 с | [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d.jpg) [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves.jpg) |  |
| 13 | 9-34 Без причины: понятный отказ | ✅ прошёл | 0.1 с | [13-9-34-bez-prichiny-ponyatnyy-otkaz](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz.jpg) [13-9-34-bez-prichiny-ponyatnyy-otkaz-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz-ves.jpg) |  |
| 14 | 9-34 Заявка отправлена, у заказа пометка | ✅ прошёл | 0.5 с | [14-9-34-zayavka-otpravlena-u-zakaza-pometka](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka.jpg) [14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves.jpg) |  |
| 15 | 9-47 В журнале есть новая ссылка | ❌ упал | 20.0 с | [15-9-47-v-zhurnale-est-novaya-ssylka-upal](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-est-novaya-ssylka-upal.jpg) [15-9-47-v-zhurnale-est-novaya-ssylka-upal-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-est-novaya-ssylka-upal-ves.jpg) |  |
| 16 | 9-51 Чек на почту: второй раз сразу нельзя | ✅ прошёл | 0.6 с | [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel.jpg) [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel-ves.jpg) |  |

### ❌ Свежий код, новая ссылка, возврат — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы» | ✅ прошёл | 0.6 с | [02-9-32-udalit-cherez-10-minut-posle-vhoda](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/02-9-32-udalit-cherez-10-minut-posle-vhoda.jpg) [02-9-32-udalit-cherez-10-minut-posle-vhoda-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/02-9-32-udalit-cherez-10-minut-posle-vhoda-ves.jpg) |  |
| 3 | 9-32 Архив без свежего кода не собирается | ✅ прошёл | 0.4 с | [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet.jpg) [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves.jpg) |  |
| 4 | 9-32 Новая ссылка без свежего кода не выпускается | ✅ прошёл | 0.4 с | [04-9-32-novaya-ssylka-bez-svezhego-koda-ne](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/04-9-32-novaya-ssylka-bez-svezhego-koda-ne.jpg) [04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves.jpg) |  |
| 5 | 9-32 Код из письма, «Подтвердить» | ✅ прошёл | 0.2 с | [05-9-32-kod-iz-pis-ma-podtverdit](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/05-9-32-kod-iz-pis-ma-podtverdit.jpg) [05-9-32-kod-iz-pis-ma-podtverdit-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/05-9-32-kod-iz-pis-ma-podtverdit-ves.jpg) |  |
| 6 | 9-33 Без галочки ссылка не меняется | ✅ прошёл | 1.9 с | [06-9-33-bez-galochki-ssylka-ne-menyaetsya](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/06-9-33-bez-galochki-ssylka-ne-menyaetsya.jpg) [06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves.jpg) |  |
| 7 | 9-33 «Выпустить новую ссылку» | ✅ прошёл | 0.2 с | [07-9-33-vypustit-novuyu-ssylku](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/07-9-33-vypustit-novuyu-ssylku.jpg) [07-9-33-vypustit-novuyu-ssylku-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/07-9-33-vypustit-novuyu-ssylku-ves.jpg) |  |
| 8 | 9-33 «Скопировать ссылку» | ✅ прошёл | 0.5 с | [08-9-33-skopirovat-ssylku](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/08-9-33-skopirovat-ssylku.jpg) [08-9-33-skopirovat-ssylku-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/08-9-33-skopirovat-ssylku-ves.jpg) |  |
| 9 | 9-33 11-49 Старая ссылка: «Эта ссылка устарела» | ✅ прошёл | 0.2 с | [09-9-33-11-49-staraya-ssylka-eta-ssylka-ust](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/09-9-33-11-49-staraya-ssylka-eta-ssylka-ust.jpg) |  |
| 10 | 9-33 Новая открывает книгу | ✅ прошёл | 0.2 с | [10-9-33-novaya-otkryvaet-knigu](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/10-9-33-novaya-otkryvaet-knigu.jpg) [10-9-33-novaya-otkryvaet-knigu-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/10-9-33-novaya-otkryvaet-knigu-ves.jpg) |  |
| 11 | 9-33 Владельцу ушло письмо о новой ссылке | ✅ прошёл | 1.5 с |  |  |
| 12 | 9-34 Заказ: «Запросить возврат», правило 14 дней | ✅ прошёл | 0.4 с | [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d.jpg) [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves.jpg) |  |
| 13 | 9-34 Без причины: понятный отказ | ✅ прошёл | 0.1 с | [13-9-34-bez-prichiny-ponyatnyy-otkaz](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/13-9-34-bez-prichiny-ponyatnyy-otkaz.jpg) [13-9-34-bez-prichiny-ponyatnyy-otkaz-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/13-9-34-bez-prichiny-ponyatnyy-otkaz-ves.jpg) |  |
| 14 | 9-34 Заявка отправлена, у заказа пометка | ✅ прошёл | 0.5 с | [14-9-34-zayavka-otpravlena-u-zakaza-pometka](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/14-9-34-zayavka-otpravlena-u-zakaza-pometka.jpg) [14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves.jpg) |  |
| 15 | 9-47 В журнале есть новая ссылка | ❌ упал | 20.0 с | [15-9-47-v-zhurnale-est-novaya-ssylka-upal](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/15-9-47-v-zhurnale-est-novaya-ssylka-upal.jpg) [15-9-47-v-zhurnale-est-novaya-ssylka-upal-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/15-9-47-v-zhurnale-est-novaya-ssylka-upal-ves.jpg) |  |
| 16 | 9-51 Чек на почту: второй раз сразу нельзя | ✅ прошёл | 0.7 с | [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel.jpg) [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv-popytka-2/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel-ves.jpg) |  |

### ✅ Удалить книгу — Телефон Android, вертикально

Роль: владелец · папка `android/b32-kabinet-udalit-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.5 с |  |  |
| 2 | Соседняя книга | ✅ прошёл | 1.0 с |  |  |
| 3 | 9-42 Без галочки не удаляет | ✅ прошёл | 1.3 с | [03-9-42-bez-galochki-ne-udalyaet](android/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet.jpg) [03-9-42-bez-galochki-ne-udalyaet-ves](android/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 4 | 9-42 «Удалить книгу»: удаление назначено | ✅ прошёл | 0.5 с | [04-9-42-udalit-knigu-udalenie-naznacheno](android/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno.jpg) [04-9-42-udalit-knigu-udalenie-naznacheno-ves](android/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno-ves.jpg) |  |
| 5 | 9-42 По ссылке семьи: «Книга удаляется» | ✅ прошёл | 0.3 с | [05-9-42-po-ssylke-sem-i-kniga-udalyaetsya](android/b32-kabinet-udalit-knigu/05-9-42-po-ssylke-sem-i-kniga-udalyaetsya.jpg) |  |
| 6 | 9-42 «Я владелец — войти и отменить» | ✅ прошёл | 0.1 с | [06-9-42-ya-vladelec-voyti-i-otmenit](android/b32-kabinet-udalit-knigu/06-9-42-ya-vladelec-voyti-i-otmenit.jpg) |  |
| 7 | 9-43 Письмо «Книга будет удалена» | ✅ прошёл | 1.5 с |  |  |
| 8 | 9-42 «Отменить удаление»: книга открывается | ✅ прошёл | 0.6 с | [08-9-42-otmenit-udalenie-kniga-otkryvaetsya](android/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya.jpg) [08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves](android/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves.jpg) |  |
| 9 | 9-44 Книга в типографии: удалить нельзя, сказано почему | ✅ прошёл | 0.3 с | [09-9-44-kniga-v-tipografii-udalit-nel-zya-s](android/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s.jpg) [09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves](android/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves.jpg) |  |
| 10 | 9-34 Книга в типографии: возврат закрыт, сказано почему | ✅ прошёл | 0.0 с | [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s](android/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s.jpg) [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves](android/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves.jpg) | Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги. |
| 11 | 9-44 Демо-книга: удаление недоступно, сказано почему | ✅ прошёл | 0.3 с | [11-9-44-demo-kniga-udalenie-nedostupno-skaz](android/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz.jpg) [11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves](android/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves.jpg) | Удаление книги Это демонстрационная книга — её удалить нельзя. |
| 12 | 9-43 Через 7 дней книга стёрта, соседняя цела | ✅ прошёл | 0.7 с | [12-9-43-cherez-7-dney-kniga-sterta-sosednya](android/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya.jpg) [12-9-43-cherez-7-dney-kniga-sterta-sosednya-ves](android/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya-ves.jpg) | {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0} |
| 13 | 9-43 Старая ссылка после удаления | ✅ прошёл | 0.2 с | [13-9-43-staraya-ssylka-posle-udaleniya](android/b32-kabinet-udalit-knigu/13-9-43-staraya-ssylka-posle-udaleniya.jpg) | Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги  |

### ✅ Удалить книгу — Компьютер

Роль: владелец · папка `desktop/b32-kabinet-udalit-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.0 с |  |  |
| 2 | Соседняя книга | ✅ прошёл | 1.0 с |  |  |
| 3 | 9-42 Без галочки не удаляет | ✅ прошёл | 1.5 с | [03-9-42-bez-galochki-ne-udalyaet](desktop/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet.jpg) [03-9-42-bez-galochki-ne-udalyaet-ves](desktop/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 4 | 9-42 «Удалить книгу»: удаление назначено | ✅ прошёл | 0.6 с | [04-9-42-udalit-knigu-udalenie-naznacheno](desktop/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno.jpg) [04-9-42-udalit-knigu-udalenie-naznacheno-ves](desktop/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno-ves.jpg) |  |
| 5 | 9-42 По ссылке семьи: «Книга удаляется» | ✅ прошёл | 0.3 с | [05-9-42-po-ssylke-sem-i-kniga-udalyaetsya](desktop/b32-kabinet-udalit-knigu/05-9-42-po-ssylke-sem-i-kniga-udalyaetsya.jpg) |  |
| 6 | 9-42 «Я владелец — войти и отменить» | ✅ прошёл | 0.1 с | [06-9-42-ya-vladelec-voyti-i-otmenit](desktop/b32-kabinet-udalit-knigu/06-9-42-ya-vladelec-voyti-i-otmenit.jpg) |  |
| 7 | 9-43 Письмо «Книга будет удалена» | ✅ прошёл | 1.5 с |  |  |
| 8 | 9-42 «Отменить удаление»: книга открывается | ✅ прошёл | 0.5 с | [08-9-42-otmenit-udalenie-kniga-otkryvaetsya](desktop/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya.jpg) [08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves](desktop/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves.jpg) |  |
| 9 | 9-44 Книга в типографии: удалить нельзя, сказано почему | ✅ прошёл | 0.3 с | [09-9-44-kniga-v-tipografii-udalit-nel-zya-s](desktop/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s.jpg) [09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves](desktop/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves.jpg) |  |
| 10 | 9-34 Книга в типографии: возврат закрыт, сказано почему | ✅ прошёл | 0.0 с | [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s](desktop/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s.jpg) [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves](desktop/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves.jpg) | Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги. |
| 11 | 9-44 Демо-книга: удаление недоступно, сказано почему | ✅ прошёл | 0.3 с | [11-9-44-demo-kniga-udalenie-nedostupno-skaz](desktop/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz.jpg) [11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves](desktop/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves.jpg) | Удаление книги Это демонстрационная книга — её удалить нельзя. |
| 12 | 9-43 Через 7 дней книга стёрта, соседняя цела | ✅ прошёл | 0.8 с | [12-9-43-cherez-7-dney-kniga-sterta-sosednya](desktop/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya.jpg) [12-9-43-cherez-7-dney-kniga-sterta-sosednya-ves](desktop/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya-ves.jpg) | {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0} |
| 13 | 9-43 Старая ссылка после удаления | ✅ прошёл | 0.1 с | [13-9-43-staraya-ssylka-posle-udaleniya](desktop/b32-kabinet-udalit-knigu/13-9-43-staraya-ssylka-posle-udaleniya.jpg) | Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги  |

### ✅ Удалить книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-udalit-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.8 с |  |  |
| 2 | Соседняя книга | ✅ прошёл | 1.0 с |  |  |
| 3 | 9-42 Без галочки не удаляет | ✅ прошёл | 1.3 с | [03-9-42-bez-galochki-ne-udalyaet](iphone/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet.jpg) [03-9-42-bez-galochki-ne-udalyaet-ves](iphone/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 4 | 9-42 «Удалить книгу»: удаление назначено | ✅ прошёл | 0.5 с | [04-9-42-udalit-knigu-udalenie-naznacheno](iphone/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno.jpg) [04-9-42-udalit-knigu-udalenie-naznacheno-ves](iphone/b32-kabinet-udalit-knigu/04-9-42-udalit-knigu-udalenie-naznacheno-ves.jpg) |  |
| 5 | 9-42 По ссылке семьи: «Книга удаляется» | ✅ прошёл | 0.3 с | [05-9-42-po-ssylke-sem-i-kniga-udalyaetsya](iphone/b32-kabinet-udalit-knigu/05-9-42-po-ssylke-sem-i-kniga-udalyaetsya.jpg) |  |
| 6 | 9-42 «Я владелец — войти и отменить» | ✅ прошёл | 0.1 с | [06-9-42-ya-vladelec-voyti-i-otmenit](iphone/b32-kabinet-udalit-knigu/06-9-42-ya-vladelec-voyti-i-otmenit.jpg) |  |
| 7 | 9-43 Письмо «Книга будет удалена» | ✅ прошёл | 1.5 с |  |  |
| 8 | 9-42 «Отменить удаление»: книга открывается | ✅ прошёл | 0.6 с | [08-9-42-otmenit-udalenie-kniga-otkryvaetsya](iphone/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya.jpg) [08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves](iphone/b32-kabinet-udalit-knigu/08-9-42-otmenit-udalenie-kniga-otkryvaetsya-ves.jpg) |  |
| 9 | 9-44 Книга в типографии: удалить нельзя, сказано почему | ✅ прошёл | 0.3 с | [09-9-44-kniga-v-tipografii-udalit-nel-zya-s](iphone/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s.jpg) [09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves](iphone/b32-kabinet-udalit-knigu/09-9-44-kniga-v-tipografii-udalit-nel-zya-s-ves.jpg) |  |
| 10 | 9-34 Книга в типографии: возврат закрыт, сказано почему | ✅ прошёл | 0.0 с | [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s](iphone/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s.jpg) [10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves](iphone/b32-kabinet-udalit-knigu/10-9-34-kniga-v-tipografii-vozvrat-zakryt-s-ves.jpg) | Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги. |
| 11 | 9-44 Демо-книга: удаление недоступно, сказано почему | ✅ прошёл | 0.3 с | [11-9-44-demo-kniga-udalenie-nedostupno-skaz](iphone/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz.jpg) [11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves](iphone/b32-kabinet-udalit-knigu/11-9-44-demo-kniga-udalenie-nedostupno-skaz-ves.jpg) | Удаление книги Это демонстрационная книга — её удалить нельзя. |
| 12 | 9-43 Через 7 дней книга стёрта, соседняя цела | ✅ прошёл | 0.7 с | [12-9-43-cherez-7-dney-kniga-sterta-sosednya](iphone/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya.jpg) [12-9-43-cherez-7-dney-kniga-sterta-sosednya-ves](iphone/b32-kabinet-udalit-knigu/12-9-43-cherez-7-dney-kniga-sterta-sosednya-ves.jpg) | {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0} |
| 13 | 9-43 Старая ссылка после удаления | ✅ прошёл | 0.1 с | [13-9-43-staraya-ssylka-posle-udaleniya](iphone/b32-kabinet-udalit-knigu/13-9-43-staraya-ssylka-posle-udaleniya.jpg) | Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги  |
