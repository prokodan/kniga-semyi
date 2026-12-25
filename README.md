# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51773317688
- **Место:** mock
- **Версия продукта:** d03ca5d
- **Сценарии с ветки:** z6/pr0-progon
- **Сценарий × устройство:** 50, прошло 46, не прошло 4

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Древо: правки людей | iphone | 8. 3-21 Пустое имя | отказ виден, лист не мешает expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | iphone/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya-upal.jpg |
| Древо: правки людей | iphone | 21. 3-17 Читатель у пустого древа: без «вручную» | expect(locator).toBeVisible() failed Locator: getByText('Древо появится, когда соберётся первая глава.', { exact: true }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg |
| Микрофон запрещён, свернули, медленная сеть | iphone | 2. 11-59 Микрофон запрещён: понятная подсказка и загрузка файла | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal.jpg |
| Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок | iphone | 9. 11-28 «Написать заново» дважды: лимит потрачен один раз | expect(locator).toBeVisible() failed Locator: getByAltText('Обложка сказки') Expected: visible Timeout: 90000ms Error: element(s) not found Call log: | iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal.jpg |
| Сохранить книгу: владелец по ссылке | iphone | 7. 9-13 «Напишите нам» — есть куда нажать | expect(locator).not.toHaveCount(expected) failed Locator:  getByTestId('owner-banner-notice').getByRole('link') Expected: not 0 Received: 0 Timeout:  20000ms Call log: | iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg |

## Все шаги

### ✅ Архив книги — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-arhiv-knigi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-35 «Собрать архив»: идёт сборка | ✅ прошёл | 1.0 с | [02-9-35-sobrat-arhiv-idet-sborka](iphone/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka.jpg) [02-9-35-sobrat-arhiv-idet-sborka-ves](iphone/b32-kabinet-arhiv-knigi/02-9-35-sobrat-arhiv-idet-sborka-ves.jpg) |  |
| 3 | 9-35 Архив готов, кнопка «Скачать архив» | ✅ прошёл | 0.4 с | [03-9-35-arhiv-gotov-knopka-skachat-arhiv](iphone/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv.jpg) [03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves](iphone/b32-kabinet-arhiv-knigi/03-9-35-arhiv-gotov-knopka-skachat-arhiv-ves.jpg) |  |
| 4 | 9-35 В архиве глава и записи | ✅ прошёл | 0.0 с |  | в архиве: README.txt, chapters/ru/01-roots.md, tree.json |
| 5 | 9-35 9-37 Письмо «Архив вашей книги готов» | ✅ прошёл | 1.5 с |  |  |
| 6 | 9-36 Соавтор скачивает архив | ✅ прошёл | 0.3 с | [06-9-36-soavtor-skachivaet-arhiv](iphone/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv.jpg) [06-9-36-soavtor-skachivaet-arhiv-ves](iphone/b32-kabinet-arhiv-knigi/06-9-36-soavtor-skachivaet-arhiv-ves.jpg) |  |
| 7 | 9-35 Через 7 дней ссылка на архив не живёт | ✅ прошёл | 0.1 с | [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh](iphone/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh.jpg) [07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves](iphone/b32-kabinet-arhiv-knigi/07-9-35-cherez-7-dney-ssylka-na-arhiv-ne-zh-ves.jpg) |  |
| 8 | 9-37 Архив не получился (слишком большая книга): причина и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s](iphone/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s.jpg) [08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves](iphone/b32-kabinet-arhiv-knigi/08-9-37-arhiv-ne-poluchilsya-slishkom-bol-s-ves.jpg) |  |
| 9 | 9-37 Архив не получился (сбой сборки): причина и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr](iphone/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr.jpg) [09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves](iphone/b32-kabinet-arhiv-knigi/09-9-37-arhiv-ne-poluchilsya-sboy-sborki-pr-ves.jpg) |  |
| 10 | 11-24 Двойное нажатие «Собрать архив»: сборка одна | ✅ прошёл | 0.6 с | [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor](iphone/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor.jpg) [10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves](iphone/b32-kabinet-arhiv-knigi/10-11-24-dvoynoe-nazhatie-sobrat-arhiv-sbor-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов.; заданий сборки в очереди: 0 |

### ✅ Безопасность: сессии и смена почты — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-19 «Мои сессии»: два устройства | ✅ прошёл | 0.1 с | [02-9-19-moi-sessii-dva-ustroystva](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva.jpg) [02-9-19-moi-sessii-dva-ustroystva-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/02-9-19-moi-sessii-dva-ustroystva-ves.jpg) |  |
| 3 | 9-19 Другое устройство закрыто: там просят вход | ✅ прошёл | 0.2 с | [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy.jpg) [03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/03-9-19-drugoe-ustroystvo-zakryto-tam-prosy-ves.jpg) |  |
| 4 | 9-19 «Выйти везде», «Отмена»: ничего не изменилось | ✅ прошёл | 0.0 с | [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen.jpg) [04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/04-9-19-vyyti-vezde-otmena-nichego-ne-izmen-ves.jpg) |  |
| 5 | 9-19 «Отмена» | ✅ прошёл | 0.1 с | [05-9-19-otmena](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena.jpg) [05-9-19-otmena-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/05-9-19-otmena-ves.jpg) |  |
| 6 | 9-21 Своя же почта: понятный отказ | ✅ прошёл | 1.9 с | [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz.jpg) [06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/06-9-21-svoya-zhe-pochta-ponyatnyy-otkaz-ves.jpg) | Это уже почта вашего аккаунта. Введите другой адрес. |
| 7 | 9-21 Почта чужого аккаунта: отказ, почта прежняя | ✅ прошёл | 1.9 с | [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch.jpg) [07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/07-9-21-pochta-chuzhogo-akkaunta-otkaz-poch-ves.jpg) |  |
| 8 | 9-21 Почта прежняя | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-20 «Сменить почту»: коды на оба адреса | ✅ прошёл | 0.5 с | [09-9-20-smenit-pochtu-kody-na-oba-adresa](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa.jpg) [09-9-20-smenit-pochtu-kody-na-oba-adresa-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/09-9-20-smenit-pochtu-kody-na-oba-adresa-ves.jpg) |  |
| 10 | 9-21 Неверный код: понятный отказ | ✅ прошёл | 0.1 с | [10-9-21-nevernyy-kod-ponyatnyy-otkaz](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz.jpg) [10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/10-9-21-nevernyy-kod-ponyatnyy-otkaz-ves.jpg) |  |
| 11 | 9-21 «Не менять» | ✅ прошёл | 0.4 с | [11-9-21-ne-menyat](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat.jpg) [11-9-21-ne-menyat-ves](iphone/b32-akkaunt-bezopasnost-sessii-i-smena-poc/11-9-21-ne-menyat-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ Братья: вопросы, права, показ рассказчику, передача — iPhone, вертикально

Роль: владелец · папка `iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга Герасима | ✅ прошёл | 0.7 с |  |  |
| 2 | Книга Платона | ✅ прошёл | 0.1 с |  |  |
| 3 | 3-42 По ссылке без входа: только эта книга | ✅ прошёл | 0.5 с | [03-3-42-po-ssylke-bez-vhoda-tol-ko-eta-knig](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/03-3-42-po-ssylke-bez-vhoda-tol-ko-eta-knig.jpg) [03-3-42-po-ssylke-bez-vhoda-tol-ko-eta-knig-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/03-3-42-po-ssylke-bez-vhoda-tol-ko-eta-knig-ves.jpg) |  |
| 4 | 3-42 /account/links без входа просит войти | ✅ прошёл | 0.2 с | [04-3-42-account-links-bez-vhoda-prosit-voyt](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/04-3-42-account-links-bez-vhoda-prosit-voyt.jpg) |  |
| 5 | 3-36 Древо зовёт ответить на вопросы | ✅ прошёл | 0.3 с | [05-3-36-drevo-zovet-otvetit-na-voprosy](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/05-3-36-drevo-zovet-otvetit-na-voprosy.jpg) [05-3-36-drevo-zovet-otvetit-na-voprosy-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/05-3-36-drevo-zovet-otvetit-na-voprosy-ves.jpg) |  |
| 6 | 3-36 Вопросы «Это один человек?» | ✅ прошёл | 0.1 с | [06-3-36-voprosy-eto-odin-chelovek](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/06-3-36-voprosy-eto-odin-chelovek.jpg) [06-3-36-voprosy-eto-odin-chelovek-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/06-3-36-voprosy-eto-odin-chelovek-ves.jpg) |  |
| 7 | 3-36 «Нет, разные» | ✅ прошёл | 0.2 с | [07-3-36-net-raznye](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/07-3-36-net-raznye.jpg) [07-3-36-net-raznye-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/07-3-36-net-raznye-ves.jpg) |  |
| 8 | 3-36 «Да, один» | ✅ прошёл | 0.1 с | [08-3-36-da-odin](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/08-3-36-da-odin.jpg) [08-3-36-da-odin-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/08-3-36-da-odin-ves.jpg) |  |
| 9 | 3-36 Вопросы не возвращаются | ✅ прошёл | 0.1 с | [09-3-36-voprosy-ne-vozvraschayutsya](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/09-3-36-voprosy-ne-vozvraschayutsya.jpg) [09-3-36-voprosy-ne-vozvraschayutsya-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/09-3-36-voprosy-ne-vozvraschayutsya-ves.jpg) |  |
| 10 | 3-37 Разъединили: «Эти книги пока не связаны» | ✅ прошёл | 0.4 с | [10-3-37-raz-edinili-eti-knigi-poka-ne-svyaz](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/10-3-37-raz-edinili-eti-knigi-poka-ne-svyaz.jpg) [10-3-37-raz-edinili-eti-knigi-poka-ne-svyaz-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/10-3-37-raz-edinili-eti-knigi-poka-ne-svyaz-ves.jpg) |  |
| 11 | 3-37 «Указать, кто здесь один человек» | ✅ прошёл | 0.1 с | [11-3-37-ukazat-kto-zdes-odin-chelovek](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/11-3-37-ukazat-kto-zdes-odin-chelovek.jpg) [11-3-37-ukazat-kto-zdes-odin-chelovek-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/11-3-37-ukazat-kto-zdes-odin-chelovek-ves.jpg) |  |
| 12 | 3-37 «Отмена» без изменений | ✅ прошёл | 0.1 с | [12-3-37-otmena-bez-izmeneniy](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/12-3-37-otmena-bez-izmeneniy.jpg) [12-3-37-otmena-bez-izmeneniy-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/12-3-37-otmena-bez-izmeneniy-ves.jpg) |  |
| 13 | 3-37 Выбрали людей: связали | ✅ прошёл | 0.9 с | [13-3-37-vybrali-lyudey-svyazali](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/13-3-37-vybrali-lyudey-svyazali.jpg) [13-3-37-vybrali-lyudey-svyazali-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/13-3-37-vybrali-lyudey-svyazali-ves.jpg) |  |
| 14 | 3-37 Книги в одном древе | ✅ прошёл | 0.3 с | [14-3-37-knigi-v-odnom-dreve](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/14-3-37-knigi-v-odnom-dreve.jpg) [14-3-37-knigi-v-odnom-dreve-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/14-3-37-knigi-v-odnom-dreve-ves.jpg) |  |
| 15 | 3-41 Соавтор: люди закрытой книги числом | ✅ прошёл | 0.6 с | [15-3-41-soavtor-lyudi-zakrytoy-knigi-chislo](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/15-3-41-soavtor-lyudi-zakrytoy-knigi-chislo.jpg) [15-3-41-soavtor-lyudi-zakrytoy-knigi-chislo-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/15-3-41-soavtor-lyudi-zakrytoy-knigi-chislo-ves.jpg) | Ещё 11 человек — в других книгах семьи. |
| 16 | 3-41 Соавтор: на карточке нет «Разъединить» и ссылок владельца | ✅ прошёл | 0.6 с | [16-3-41-soavtor-na-kartochke-net-raz-edinit](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/16-3-41-soavtor-na-kartochke-net-raz-edinit.jpg) [16-3-41-soavtor-na-kartochke-net-raz-edinit-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/16-3-41-soavtor-na-kartochke-net-raz-edinit-ves.jpg) |  |
| 17 | 3-41 Соавтор: «Как связаны» без чужих имён | ✅ прошёл | 0.2 с | [17-3-41-soavtor-kak-svyazany-bez-chuzhih-im](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/17-3-41-soavtor-kak-svyazany-bez-chuzhih-im.jpg) |  |
| 18 | 3-44 Соавтор: раздела «Древо семьи для рассказчика» нет | ✅ прошёл | 0.2 с | [18-3-44-soavtor-razdela-drevo-sem-i-dlya-ra](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/18-3-44-soavtor-razdela-drevo-sem-i-dlya-ra.jpg) [18-3-44-soavtor-razdela-drevo-sem-i-dlya-ra-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/18-3-44-soavtor-razdela-drevo-sem-i-dlya-ra-ves.jpg) |  |
| 19 | 3-41 Читатель: люди закрытой книги числом | ✅ прошёл | 0.5 с | [19-3-41-chitatel-lyudi-zakrytoy-knigi-chisl](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/19-3-41-chitatel-lyudi-zakrytoy-knigi-chisl.jpg) [19-3-41-chitatel-lyudi-zakrytoy-knigi-chisl-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/19-3-41-chitatel-lyudi-zakrytoy-knigi-chisl-ves.jpg) | Ещё 11 человек — в других книгах семьи. |
| 20 | 3-41 Читатель: на карточке нет «Разъединить» и ссылок владельца | ✅ прошёл | 0.5 с | [20-3-41-chitatel-na-kartochke-net-raz-edini](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/20-3-41-chitatel-na-kartochke-net-raz-edini.jpg) [20-3-41-chitatel-na-kartochke-net-raz-edini-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/20-3-41-chitatel-na-kartochke-net-raz-edini-ves.jpg) |  |
| 21 | 3-41 Читатель: «Как связаны» без чужих имён | ✅ прошёл | 0.2 с | [21-3-41-chitatel-kak-svyazany-bez-chuzhih-i](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/21-3-41-chitatel-kak-svyazany-bez-chuzhih-i.jpg) |  |
| 22 | 3-44 Читатель: раздела «Древо семьи для рассказчика» нет | ✅ прошёл | 0.2 с | [22-3-44-chitatel-razdela-drevo-sem-i-dlya-r](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/22-3-44-chitatel-razdela-drevo-sem-i-dlya-r.jpg) [22-3-44-chitatel-razdela-drevo-sem-i-dlya-r-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/22-3-44-chitatel-razdela-drevo-sem-i-dlya-r-ves.jpg) |  |
| 23 | 3-43 «Показывать рассказчику древо семьи» | ✅ прошёл | 0.7 с | [23-3-43-pokazyvat-rasskazchiku-drevo-sem-i](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/23-3-43-pokazyvat-rasskazchiku-drevo-sem-i.jpg) [23-3-43-pokazyvat-rasskazchiku-drevo-sem-i-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/23-3-43-pokazyvat-rasskazchiku-drevo-sem-i-ves.jpg) |  |
| 24 | 3-43 Рассказчик видит слой «Семья» | ✅ прошёл | 0.5 с | [24-3-43-rasskazchik-vidit-sloy-sem-ya](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/24-3-43-rasskazchik-vidit-sloy-sem-ya.jpg) [24-3-43-rasskazchik-vidit-sloy-sem-ya-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/24-3-43-rasskazchik-vidit-sloy-sem-ya-ves.jpg) |  |
| 25 | 3-43 Карточка у рассказчика без кнопок владельца | ✅ прошёл | 0.5 с | [25-3-43-kartochka-u-rasskazchika-bez-knopok](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/25-3-43-kartochka-u-rasskazchika-bez-knopok.jpg) [25-3-43-kartochka-u-rasskazchika-bez-knopok-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/25-3-43-kartochka-u-rasskazchika-bez-knopok-ves.jpg) |  |
| 26 | 3-43 «Больше не показывать» | ✅ прошёл | 0.6 с | [26-3-43-bol-she-ne-pokazyvat](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/26-3-43-bol-she-ne-pokazyvat.jpg) [26-3-43-bol-she-ne-pokazyvat-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/26-3-43-bol-she-ne-pokazyvat-ves.jpg) |  |
| 27 | 3-43 Рассказчик снова видит только книгу | ✅ прошёл | 0.5 с | [27-3-43-rasskazchik-snova-vidit-tol-ko-knig](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/27-3-43-rasskazchik-snova-vidit-tol-ko-knig.jpg) [27-3-43-rasskazchik-snova-vidit-tol-ko-knig-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/27-3-43-rasskazchik-snova-vidit-tol-ko-knig-ves.jpg) |  |
| 28 | Новый владелец — соавтор | ✅ прошёл | 1.0 с |  |  |
| 29 | 3-45 Передать книгу соавтору | ✅ прошёл | 0.8 с | [29-3-45-peredat-knigu-soavtoru](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/29-3-45-peredat-knigu-soavtoru.jpg) [29-3-45-peredat-knigu-soavtoru-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/29-3-45-peredat-knigu-soavtoru-ves.jpg) |  |
| 30 | 3-45 У нового владельца показ выключен | ✅ прошёл | 0.1 с | [30-3-45-u-novogo-vladel-ca-pokaz-vyklyuchen](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/30-3-45-u-novogo-vladel-ca-pokaz-vyklyuchen.jpg) [30-3-45-u-novogo-vladel-ca-pokaz-vyklyuchen-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/30-3-45-u-novogo-vladel-ca-pokaz-vyklyuchen-ves.jpg) |  |
| 31 | 3-45 Имён из книг прежнего владельца не видно | ✅ прошёл | 0.4 с | [31-3-45-imen-iz-knig-prezhnego-vladel-ca-ne](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/31-3-45-imen-iz-knig-prezhnego-vladel-ca-ne.jpg) [31-3-45-imen-iz-knig-prezhnego-vladel-ca-ne-ves](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/31-3-45-imen-iz-knig-prezhnego-vladel-ca-ne-ves.jpg) |  |
| 32 | 3-45 Прежний владелец: связей с отданной книгой нет | ✅ прошёл | 0.1 с | [32-3-45-prezhniy-vladelec-svyazey-s-otdanno](iphone/b32-semya-brat-ya-voprosy-prava-pokaz-ra/32-3-45-prezhniy-vladelec-svyazey-s-otdanno.jpg) |  |

### ✅ Все письма на шести языках — iPhone, вертикально

Роль: сотрудник · папка `iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход сотрудника | ✅ прошёл | 1.3 с |  |  |
| 2 | 9-54 Письма: ru, светлая тема | ✅ прошёл | 0.7 с | [02-9-54-pis-ma-ru-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema.jpg) [02-9-54-pis-ma-ru-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/02-9-54-pis-ma-ru-svetlaya-tema-ves.jpg) | писем 46; замечаний нет |
| 3 | 9-54 Письма: ru, тёмная тема | ✅ прошёл | 0.7 с | [03-9-54-pis-ma-ru-temnaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema.jpg) [03-9-54-pis-ma-ru-temnaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/03-9-54-pis-ma-ru-temnaya-tema-ves.jpg) | писем 46; замечаний нет |
| 4 | 9-54 Письма: en, светлая тема | ✅ прошёл | 0.7 с | [04-9-54-pis-ma-en-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema.jpg) [04-9-54-pis-ma-en-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/04-9-54-pis-ma-en-svetlaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |
| 5 | 9-54 Письма: kk, светлая тема | ✅ прошёл | 0.6 с | [05-9-54-pis-ma-kk-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema.jpg) [05-9-54-pis-ma-kk-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/05-9-54-pis-ma-kk-svetlaya-tema-ves.jpg) | писем 46; замечаний нет |
| 6 | 9-54 Письма: ko, светлая тема | ✅ прошёл | 0.7 с | [06-9-54-pis-ma-ko-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema.jpg) [06-9-54-pis-ma-ko-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/06-9-54-pis-ma-ko-svetlaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |
| 7 | 9-54 Письма: ko, тёмная тема | ✅ прошёл | 0.6 с | [07-9-54-pis-ma-ko-temnaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema.jpg) [07-9-54-pis-ma-ko-temnaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/07-9-54-pis-ma-ko-temnaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |
| 8 | 9-54 Письма: uk, светлая тема | ✅ прошёл | 0.7 с | [08-9-54-pis-ma-uk-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema.jpg) [08-9-54-pis-ma-uk-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/08-9-54-pis-ma-uk-svetlaya-tema-ves.jpg) | писем 46; замечаний нет |
| 9 | 9-54 Письма: tr, светлая тема | ✅ прошёл | 0.7 с | [09-9-54-pis-ma-tr-svetlaya-tema](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema.jpg) [09-9-54-pis-ma-tr-svetlaya-tema-ves](iphone/b32-kabinet-vse-pis-ma-na-shesti-yazykah/09-9-54-pis-ma-tr-svetlaya-tema-ves.jpg) | писем 46; receipt: Пример позиции |

### ✅ Вход: коды, попытки, лимит — iPhone, вертикально

Роль: гость · папка `iphone/b32-akkaunt-vhod-kody-popytki-limit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-01 Кабинет без входа ведёт на «Вход» | ✅ прошёл | 0.6 с | [01-9-01-kabinet-bez-vhoda-vedet-na-vhod](iphone/b32-akkaunt-vhod-kody-popytki-limit/01-9-01-kabinet-bez-vhoda-vedet-na-vhod.jpg) |  |
| 2 | 9-01 Почта, «Получить код»: шесть цифр | ✅ прошёл | 0.1 с | [02-9-01-pochta-poluchit-kod-shest-cifr](iphone/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr.jpg) [02-9-01-pochta-poluchit-kod-shest-cifr-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/02-9-01-pochta-poluchit-kod-shest-cifr-ves.jpg) |  |
| 3 | 9-01 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.1 с | [03-9-01-nevernyy-kod-ostalos-popytok-4](iphone/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4.jpg) [03-9-01-nevernyy-kod-ostalos-popytok-4-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/03-9-01-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 4 | 9-03 Пять неверных: «Попытки закончились» | ✅ прошёл | 0.5 с | [04-9-03-pyat-nevernyh-popytki-zakonchilis](iphone/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis.jpg) [04-9-03-pyat-nevernyh-popytki-zakonchilis-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/04-9-03-pyat-nevernyh-popytki-zakonchilis-ves.jpg) |  |
| 5 | 9-03 «Отправить код ещё раз»: пришёл новый | ✅ прошёл | 58.9 с | [05-9-03-otpravit-kod-esche-raz-prishel-novy](iphone/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy.jpg) [05-9-03-otpravit-kod-esche-raz-prishel-novy-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/05-9-03-otpravit-kod-esche-raz-prishel-novy-ves.jpg) |  |
| 6 | 9-03 Прежний код погас | ✅ прошёл | 0.0 с | [06-9-03-prezhniy-kod-pogas](iphone/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas.jpg) [06-9-03-prezhniy-kod-pogas-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/06-9-03-prezhniy-kod-pogas-ves.jpg) |  |
| 7 | 9-03 11-53 Код старше 10 минут: «Код устарел» | ✅ прошёл | 0.1 с | [07-9-03-11-53-kod-starshe-10-minut-kod-usta](iphone/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta.jpg) [07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/07-9-03-11-53-kod-starshe-10-minut-kod-usta-ves.jpg) |  |
| 8 | 9-03 «Другая почта» возвращает к почте | ✅ прошёл | 0.0 с | [08-9-03-drugaya-pochta-vozvraschaet-k-pocht](iphone/b32-akkaunt-vhod-kody-popytki-limit/08-9-03-drugaya-pochta-vozvraschaet-k-pocht.jpg) |  |
| 9 | 9-01 Верный код: вошли в кабинет | ✅ прошёл | 1.0 с | [09-9-01-vernyy-kod-voshli-v-kabinet](iphone/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet.jpg) [09-9-01-vernyy-kod-voshli-v-kabinet-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/09-9-01-vernyy-kod-voshli-v-kabinet-ves.jpg) |  |
| 10 | 9-10 Без центра и без книг: «Мои книги» | ✅ прошёл | 0.1 с | [10-9-10-bez-centra-i-bez-knig-moi-knigi](iphone/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi.jpg) [10-9-10-bez-centra-i-bez-knig-moi-knigi-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/10-9-10-bez-centra-i-bez-knig-moi-knigi-ves.jpg) |  |
| 11 | 9-04 Знакомая и незнакомая почта: ответ одинаковый | ✅ прошёл | 0.9 с | [11-9-04-znakomaya-i-neznakomaya-pochta-otve](iphone/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve.jpg) [11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/11-9-04-znakomaya-i-neznakomaya-pochta-otve-ves.jpg) |  |
| 12 | 9-03 Больше пяти писем за час: понятный отказ | ✅ прошёл | 2.8 с |  | строка лимита: id,scope,key_hash,created_at; Слишком часто. Попробуйте через 60 мин. |
| 13 | 9-03 Как выглядит отказ по лимиту | ✅ прошёл | 0.0 с | [13-9-03-kak-vyglyadit-otkaz-po-limitu](iphone/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu.jpg) [13-9-03-kak-vyglyadit-otkaz-po-limitu-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/13-9-03-kak-vyglyadit-otkaz-po-limitu-ves.jpg) |  |
| 14 | 9-08 Google не настроен: кнопки «Войти через Google» нет | ✅ прошёл | 0.5 с |  |  |
| 15 | 11-35 Двойное нажатие «Получить код»: код один | ✅ прошёл | 1.7 с | [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod](iphone/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod.jpg) [15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves](iphone/b32-akkaunt-vhod-kody-popytki-limit/15-11-35-dvoynoe-nazhatie-poluchit-kod-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ Две вкладки оплаты: скидка занята — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | Ещё две книги | ✅ прошёл | 0.2 с |  |  |
| 3 | 11-56 У обеих скидка на вторую книгу | ✅ прошёл | 0.4 с | [03-11-56-u-obeih-skidka-na-vtoruyu-knigu](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/03-11-56-u-obeih-skidka-na-vtoruyu-knigu.jpg) [03-11-56-u-obeih-skidka-na-vtoruyu-knigu-ves](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/03-11-56-u-obeih-skidka-na-vtoruyu-knigu-ves.jpg) |  |
| 4 | 11-56 Первую вкладку оплатили | ✅ прошёл | 0.1 с | [04-11-56-pervuyu-vkladku-oplatili](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/04-11-56-pervuyu-vkladku-oplatili.jpg) [04-11-56-pervuyu-vkladku-oplatili-ves](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/04-11-56-pervuyu-vkladku-oplatili-ves.jpg) |  |
| 5 | 11-56 Вторая: «Цена изменилась», ничего не списано | ✅ прошёл | 0.1 с | [05-11-56-vtoraya-cena-izmenilas-nichego-ne](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/05-11-56-vtoraya-cena-izmenilas-nichego-ne.jpg) [05-11-56-vtoraya-cena-izmenilas-nichego-ne-ves](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/05-11-56-vtoraya-cena-izmenilas-nichego-ne-ves.jpg) | Цена изменилась Было 11 920 ₸, стало 14 900 ₸. Скидку на вторую книгу уже получила другая ваша книга: она действует один раз. Оплата пройдёт, только если вы согласитесь с новой ценой. |
| 6 | 11-56 Согласились: списано ровно 14 900 ₸ один раз | ✅ прошёл | 0.1 с | [06-11-56-soglasilis-spisano-rovno-14-900-od](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/06-11-56-soglasilis-spisano-rovno-14-900-od.jpg) [06-11-56-soglasilis-spisano-rovno-14-900-od-ves](iphone/b32-oplata-dve-vkladki-oplaty-skidka-zany/06-11-56-soglasilis-spisano-rovno-14-900-od-ves.jpg) |  |

### ✅ Двое правят одно и то же — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-55 Глава: двое правят абзац — второму говорят обновить | ✅ прошёл | 1.6 с | [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g.jpg) [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-ves](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-ves.jpg) | второму: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. Сейчас в книге так: Правка первого человека. Сохранить мой текст Оставить тот, что в кни |
| 3 | 11-55 Рассказ: двое правят — второму говорят обновить | ✅ прошёл | 4.7 с | [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor.jpg) [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-ves](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-ves.jpg) | в базе: Дом стоял у самой реки. Первый дописал.; второму: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Двойная отправка, пустое и чужое — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.4 с | [02-11-26-dvoynoe-otpravit-rasskaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.0 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ✅ прошёл | 4.4 с | [04-11-44-ne-audio-ponyatnyy-otkaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-ves.jpg) | на экране: Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav). |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ✅ прошёл | 1.8 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.8 с | [06-11-44-zapis-na-odnu-sekundu](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ✅ прошёл | 6.5 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves.jpg) | рассказов было 1, стало 2; ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» · уточнение 1 из 3 КОРНИ А сколько вам тогда было лет и где это было? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА»  |

### ✅ Двойная сборка PDF — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-dvoynaya-sborka-pdf`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-30 Двойное нажатие сборки | ✅ прошёл | 4.0 с | [02-11-30-dvoynoe-nazhatie-sborki](iphone/b32-oplata-dvoynaya-sborka-pdf/02-11-30-dvoynoe-nazhatie-sborki.jpg) [02-11-30-dvoynoe-nazhatie-sborki-ves](iphone/b32-oplata-dvoynaya-sborka-pdf/02-11-30-dvoynoe-nazhatie-sborki-ves.jpg) | собирается сама, кнопки «Собрать» нет |
| 3 | 11-30 Второе устройство тоже нажало: «уже собирается», файл один | ✅ прошёл | 0.3 с | [03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz](iphone/b32-oplata-dvoynaya-sborka-pdf/03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz.jpg) [03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz-ves](iphone/b32-oplata-dvoynaya-sborka-pdf/03-11-30-vtoroe-ustroystvo-tozhe-nazhalo-uz-ves.jpg) [03-pdf-str-01](iphone/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b32-oplata-dvoynaya-sborka-pdf/03-pdf-str-04.jpg) | ответы: 200 без слов · 409 Книга уже собирается — подождите минуту; PDF: страниц 4 |
| 4 | 11-30 PDF с древом: двойное нажатие | ✅ прошёл | 0.0 с | [04-11-30-pdf-s-drevom-dvoynoe-nazhatie](iphone/b32-oplata-dvoynaya-sborka-pdf/04-11-30-pdf-s-drevom-dvoynoe-nazhatie.jpg) [04-11-30-pdf-s-drevom-dvoynoe-nazhatie-ves](iphone/b32-oplata-dvoynaya-sborka-pdf/04-11-30-pdf-s-drevom-dvoynoe-nazhatie-ves.jpg) | галочки «с древом» у книги без древа нет |

### ✅ Древо «Семья»: бабушка и дедушка — iPhone, вертикально

Роль: владелец · папка `iphone/b32-semya-drevo-sem-ya-babushka-i-dedush`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 3-35 «Как связаны» без своих книг | ✅ прошёл | 1.2 с | [01-3-35-kak-svyazany-bez-svoih-knig](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/01-3-35-kak-svyazany-bez-svoih-knig.jpg) |  |
| 2 | Бабушкина книга | ✅ прошёл | 1.1 с |  |  |
| 3 | 3-35 Одна своя книга | ✅ прошёл | 0.2 с | [03-3-35-odna-svoya-kniga](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/03-3-35-odna-svoya-kniga.jpg) |  |
| 4 | Дедушкина книга | ✅ прошёл | 0.1 с |  |  |
| 5 | 3-33 «Как связаны»: книги связались сами | ✅ прошёл | 0.1 с | [05-3-33-kak-svyazany-knigi-svyazalis-sami](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/05-3-33-kak-svyazany-knigi-svyazalis-sami.jpg) [05-3-33-kak-svyazany-knigi-svyazalis-sami-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/05-3-33-kak-svyazany-knigi-svyazalis-sami-ves.jpg) |  |
| 6 | 3-33 Слой «Книга»: переключатель | ✅ прошёл | 0.2 с | [06-3-33-sloy-kniga-pereklyuchatel](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/06-3-33-sloy-kniga-pereklyuchatel.jpg) [06-3-33-sloy-kniga-pereklyuchatel-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/06-3-33-sloy-kniga-pereklyuchatel-ves.jpg) |  |
| 7 | 3-33 Слой «Семья»: родня числом | ✅ прошёл | 0.1 с | [07-3-33-sloy-sem-ya-rodnya-chislom](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/07-3-33-sloy-sem-ya-rodnya-chislom.jpg) [07-3-33-sloy-sem-ya-rodnya-chislom-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/07-3-33-sloy-sem-ya-rodnya-chislom-ves.jpg) |  |
| 8 | 3-33 «Открыть ветвь» | ✅ прошёл | 0.2 с | [08-3-33-otkryt-vetv](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/08-3-33-otkryt-vetv.jpg) [08-3-33-otkryt-vetv-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/08-3-33-otkryt-vetv-ves.jpg) |  |
| 9 | 3-34 Человек из другой книги: «из книги …», править нельзя | ✅ прошёл | 0.6 с | [09-3-34-chelovek-iz-drugoy-knigi-iz-knigi-p](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/09-3-34-chelovek-iz-drugoy-knigi-iz-knigi-p.jpg) [09-3-34-chelovek-iz-drugoy-knigi-iz-knigi-p-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/09-3-34-chelovek-iz-drugoy-knigi-iz-knigi-p-ves.jpg) |  |
| 10 | 3-34 «Исправить в древе книги …» открывает то древо | ✅ прошёл | 0.2 с | [10-3-34-ispravit-v-dreve-knigi-otkryvaet-to](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/10-3-34-ispravit-v-dreve-knigi-otkryvaet-to.jpg) [10-3-34-ispravit-v-dreve-knigi-otkryvaet-to-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/10-3-34-ispravit-v-dreve-knigi-otkryvaet-to-ves.jpg) |  |
| 11 | 3-34 Другие написания и годы | ✅ прошёл | 0.8 с | [11-3-34-drugie-napisaniya-i-gody](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/11-3-34-drugie-napisaniya-i-gody.jpg) [11-3-34-drugie-napisaniya-i-gody-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/11-3-34-drugie-napisaniya-i-gody-ves.jpg) |  |
| 12 | 3-33 «Свернуть ветвь» | ✅ прошёл | 0.7 с | [12-3-33-svernut-vetv](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/12-3-33-svernut-vetv.jpg) [12-3-33-svernut-vetv-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/12-3-33-svernut-vetv-ves.jpg) |  |
| 13 | 3-48 «Писать так во всех моих книгах»: вопрос | ✅ прошёл | 0.8 с | [13-3-48-pisat-tak-vo-vseh-moih-knigah-vopro](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/13-3-48-pisat-tak-vo-vseh-moih-knigah-vopro.jpg) [13-3-48-pisat-tak-vo-vseh-moih-knigah-vopro-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/13-3-48-pisat-tak-vo-vseh-moih-knigah-vopro-ves.jpg) |  |
| 14 | 3-48 «Отмена»: ничего не поменялось | ✅ прошёл | 0.1 с | [14-3-48-otmena-nichego-ne-pomenyalos](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/14-3-48-otmena-nichego-ne-pomenyalos.jpg) [14-3-48-otmena-nichego-ne-pomenyalos-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/14-3-48-otmena-nichego-ne-pomenyalos-ves.jpg) |  |
| 15 | 3-49 Имя в другой книге занято: названа книга и причина | ✅ прошёл | 1.0 с | [15-3-49-imya-v-drugoy-knige-zanyato-nazvana](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/15-3-49-imya-v-drugoy-knige-zanyato-nazvana.jpg) [15-3-49-imya-v-drugoy-knige-zanyato-nazvana-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/15-3-49-imya-v-drugoy-knige-zanyato-nazvana-ves.jpg) |  |
| 16 | 3-49 Книгу успели поправить: «обновите страницу» | ✅ прошёл | 2.9 с | [16-3-49-knigu-uspeli-popravit-obnovite-stra](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/16-3-49-knigu-uspeli-popravit-obnovite-stra.jpg) [16-3-49-knigu-uspeli-popravit-obnovite-stra-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/16-3-49-knigu-uspeli-popravit-obnovite-stra-ves.jpg) | на экране: Имя в книгах уже изменилось. Обновите страницу и посмотрите ещё раз. /  |
| 17 | 3-48 «Да, писать так» | ✅ прошёл | 1.0 с | [17-3-48-da-pisat-tak](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/17-3-48-da-pisat-tak.jpg) [17-3-48-da-pisat-tak-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/17-3-48-da-pisat-tak-ves.jpg) |  |
| 18 | 3-39 «Как связаны»: «Разъединить» спрашивает | ✅ прошёл | 0.4 с | [18-3-39-kak-svyazany-raz-edinit-sprashivaet](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/18-3-39-kak-svyazany-raz-edinit-sprashivaet.jpg) [18-3-39-kak-svyazany-raz-edinit-sprashivaet-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/18-3-39-kak-svyazany-raz-edinit-sprashivaet-ves.jpg) |  |
| 19 | 3-39 «Да, это разные люди» на «Как связаны» | ✅ прошёл | 0.2 с | [19-3-39-da-eto-raznye-lyudi-na-kak-svyazany](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/19-3-39-da-eto-raznye-lyudi-na-kak-svyazany.jpg) [19-3-39-da-eto-raznye-lyudi-na-kak-svyazany-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/19-3-39-da-eto-raznye-lyudi-na-kak-svyazany-ves.jpg) |  |
| 20 | 3-39 Связать руками обратно | ✅ прошёл | 0.2 с | [20-3-39-svyazat-rukami-obratno](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/20-3-39-svyazat-rukami-obratno.jpg) [20-3-39-svyazat-rukami-obratno-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/20-3-39-svyazat-rukami-obratno-ves.jpg) |  |
| 21 | 3-39 «Разъединить» на карточке древа | ✅ прошёл | 1.1 с | [21-3-39-raz-edinit-na-kartochke-dreva](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/21-3-39-raz-edinit-na-kartochke-dreva.jpg) [21-3-39-raz-edinit-na-kartochke-dreva-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/21-3-39-raz-edinit-na-kartochke-dreva-ves.jpg) |  |
| 22 | 3-39 Снова два человека | ✅ прошёл | 0.5 с | [22-3-39-snova-dva-cheloveka](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/22-3-39-snova-dva-cheloveka.jpg) [22-3-39-snova-dva-cheloveka-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/22-3-39-snova-dva-cheloveka-ves.jpg) |  |
| 23 | Третья книга | ✅ прошёл | 0.1 с |  |  |
| 24 | 3-38 Три книги: сначала «Какие две книги связать?» | ✅ прошёл | 0.1 с | [24-3-38-tri-knigi-snachala-kakie-dve-knigi](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/24-3-38-tri-knigi-snachala-kakie-dve-knigi.jpg) [24-3-38-tri-knigi-snachala-kakie-dve-knigi-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/24-3-38-tri-knigi-snachala-kakie-dve-knigi-ves.jpg) |  |
| 25 | 3-38 Одна и та же книга дважды: просьба выбрать разные | ✅ прошёл | 0.1 с | [25-3-38-odna-i-ta-zhe-kniga-dvazhdy-pros-ba](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/25-3-38-odna-i-ta-zhe-kniga-dvazhdy-pros-ba.jpg) [25-3-38-odna-i-ta-zhe-kniga-dvazhdy-pros-ba-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/25-3-38-odna-i-ta-zhe-kniga-dvazhdy-pros-ba-ves.jpg) |  |
| 26 | 3-38 Две разные книги и люди: связали | ✅ прошёл | 0.7 с | [26-3-38-dve-raznye-knigi-i-lyudi-svyazali](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/26-3-38-dve-raznye-knigi-i-lyudi-svyazali.jpg) [26-3-38-dve-raznye-knigi-i-lyudi-svyazali-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/26-3-38-dve-raznye-knigi-i-lyudi-svyazali-ves.jpg) |  |
| 27 | 3-38 Два человека одной книги через третью: «Так связать нельзя…» | ✅ прошёл | 0.8 с | [27-3-38-dva-cheloveka-odnoy-knigi-cherez-tr](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/27-3-38-dva-cheloveka-odnoy-knigi-cherez-tr.jpg) [27-3-38-dva-cheloveka-odnoy-knigi-cherez-tr-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/27-3-38-dva-cheloveka-odnoy-knigi-cherez-tr-ves.jpg) |  |
| 28 | 3-38 Древо не испорчено | ✅ прошёл | 0.3 с | [28-3-38-drevo-ne-isporcheno](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/28-3-38-drevo-ne-isporcheno.jpg) [28-3-38-drevo-ne-isporcheno-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/28-3-38-drevo-ne-isporcheno-ves.jpg) |  |
| 29 | 3-40 Больше двадцати книг: плашка называет не вошедшие | ✅ прошёл | 0.6 с | [29-3-40-bol-she-dvadcati-knig-plashka-nazyv](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/29-3-40-bol-she-dvadcati-knig-plashka-nazyv.jpg) [29-3-40-bol-she-dvadcati-knig-plashka-nazyv-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/29-3-40-bol-she-dvadcati-knig-plashka-nazyv-ves.jpg) |  |
| 30 | 3-40 «Как связаны» с не вошедшей книгой | ✅ прошёл | 0.4 с | [30-3-40-kak-svyazany-s-ne-voshedshey-knigoy](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/30-3-40-kak-svyazany-s-ne-voshedshey-knigoy.jpg) [30-3-40-kak-svyazany-s-ne-voshedshey-knigoy-ves](iphone/b32-semya-drevo-sem-ya-babushka-i-dedush/30-3-40-kak-svyazany-s-ne-voshedshey-knigoy-ves.jpg) |  |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ✅ Древо: из рассказов — главы, «Ещё в рассказах», родство — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 0.8 с |  |  |
| 2 | 3-29 Составное родство на древе | ✅ прошёл | 0.3 с | [02-3-29-sostavnoe-rodstvo-na-dreve](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-29-sostavnoe-rodstvo-na-dreve.jpg) [02-3-29-sostavnoe-rodstvo-na-dreve-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-29-sostavnoe-rodstvo-na-dreve-ves.jpg) | Айша: А Айша ПЛЕМЯННИЦА; Рустам: Р Рустам ВНУЧАТЫЙ ПЛЕМЯННИК; Эдуард: Э Эдуард БРАТ СУПРУГА; ниже: раздела «Ещё в рассказах» нет |
| 3 | 3-29 Списком: кто кем приходится | ✅ прошёл | 0.1 с | [03-3-29-spiskom-kto-kem-prihoditsya](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-spiskom-kto-kem-prihoditsya.jpg) [03-3-29-spiskom-kto-kem-prihoditsya-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-spiskom-kto-kem-prihoditsya-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 Э Эдуард брат супруга ДЕТИ Б Белова Юлия племянница · 1965 А Айша племянница О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 ВНУКИ Р Рустам внучатый племянник М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |
| 4 | 3-23 Человек из «Ещё в рассказах»: «Поставить на древо» | ✅ прошёл | 0.3 с | [04-3-23-chelovek-iz-esche-v-rasskazah-posta](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-23-chelovek-iz-esche-v-rasskazah-posta.jpg) [04-3-23-chelovek-iz-esche-v-rasskazah-posta-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-23-chelovek-iz-esche-v-rasskazah-posta-ves.jpg) | роль: мама |
| 5 | 3-23 «Поставить» | ✅ прошёл | 0.3 с | [05-3-23-postavit](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-postavit.jpg) [05-3-23-postavit-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-postavit-ves.jpg) |  |
| 6 | 3-23 «Поставить на место» у стоящего | ✅ прошёл | 0.9 с | [06-3-23-postavit-na-mesto-u-stoyaschego](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit-na-mesto-u-stoyaschego.jpg) [06-3-23-postavit-na-mesto-u-stoyaschego-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit-na-mesto-u-stoyaschego-ves.jpg) |  |
| 7 | 3-28 «Вспоминают в главах»: глава и человек в ней | ✅ прошёл | 0.9 с | [07-3-28-vspominayut-v-glavah-glava-i-chelov](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-28-vspominayut-v-glavah-glava-i-chelov.jpg) [07-3-28-vspominayut-v-glavah-glava-i-chelov-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-28-vspominayut-v-glavah-glava-i-chelov-ves.jpg) |  |
| 8 | 3-28 «Записать историю …»: старт с именем | ✅ прошёл | 21.9 с | [08-3-28-zapisat-istoriyu-start-s-imenem](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-zapisat-istoriyu-start-s-imenem.jpg) [08-3-28-zapisat-istoriyu-start-s-imenem-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-zapisat-istoriyu-start-s-imenem-ves.jpg) | кнопка: Записать историю жены →; имя в старте: поле ещё не показано |
| 9 | 3-31 Порядок в ряду постоянный | ✅ прошёл | 0.8 с | [09-3-31-poryadok-v-ryadu-postoyannyy](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/09-3-31-poryadok-v-ryadu-postoyannyy.jpg) [09-3-31-poryadok-v-ryadu-postoyannyy-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/09-3-31-poryadok-v-ryadu-postoyannyy-ves.jpg) |  |
| 10 | 3-31 3-32 PDF с древом | ✅ прошёл | 0.2 с | [10-pdf-str-01](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-pdf-str-01.jpg) [10-pdf-str-02](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-pdf-str-02.jpg) [10-pdf-str-03](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-pdf-str-03.jpg) [10-pdf-str-04](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-pdf-str-04.jpg) [10-pdf-str-05](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/10-pdf-str-05.jpg) | PDF: страниц 5 |
| 11 | 3-30 kin_phrases и tree_order выключены | ✅ прошёл | 0.3 с | [11-3-30-kin-phrases-i-tree-order-vyklyuchen](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-3-30-kin-phrases-i-tree-order-vyklyuchen.jpg) [11-3-30-kin-phrases-i-tree-order-vyklyuchen-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/11-3-30-kin-phrases-i-tree-order-vyklyuchen-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат Э Эдуард брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 ДЕТИ Б Белова Юлия племянница · 1965 А Айша дочь О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 А Архип дочь ВНУКИ Р Рустам внук М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |

### ❌ Древо: правки людей — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-drevo-pravki-lyudey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга бабушки с людьми | ✅ прошёл | 1.1 с |  |  |
| 2 | 3-20 Карточка человека | ✅ прошёл | 0.9 с | [02-3-20-kartochka-cheloveka](iphone/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka.jpg) [02-3-20-kartochka-cheloveka-ves](iphone/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka-ves.jpg) |  |
| 3 | 3-20 «Исправить»: поля, «Отмена» ничего не меняет | ✅ прошёл | 0.4 с | [03-3-20-ispravit-polya-otmena-nichego-ne-me](iphone/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me.jpg) [03-3-20-ispravit-polya-otmena-nichego-ne-me-ves](iphone/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me-ves.jpg) |  |
| 4 | 3-20 Заполнить все поля | ✅ прошёл | 0.2 с | [04-3-20-zapolnit-vse-polya](iphone/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya.jpg) [04-3-20-zapolnit-vse-polya-ves](iphone/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya-ves.jpg) | поля «По-корейски» нет: в книге не выбран корейский |
| 5 | 3-20 «Сохранить»: видно на карточке и древе | ✅ прошёл | 0.2 с | [05-3-20-sohranit-vidno-na-kartochke-i-dreve](iphone/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve.jpg) [05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves](iphone/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves.jpg) |  |
| 6 | 3-21 Год 1700 | ✅ прошёл | 3.0 с | [06-3-21-god-1700](iphone/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700.jpg) [06-3-21-god-1700-ves](iphone/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700-ves.jpg) | на экране: ; лист открыт: true |
| 7 | 3-21 Умер раньше, чем родился | ✅ прошёл | 3.0 с | [07-3-21-umer-ran-she-chem-rodilsya](iphone/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya.jpg) [07-3-21-umer-ran-she-chem-rodilsya-ves](iphone/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya-ves.jpg) | на экране: ; лист открыт: true |
| 8 | 3-21 Пустое имя | ❌ упал | 3.0 с | [08-3-21-pustoe-imya-upal](iphone/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya-upal.jpg) [08-3-21-pustoe-imya-upal-ves](iphone/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya-upal-ves.jpg) | на экране: ✓ Сохранили; лист открыт: false |
| 9 | 3-21 Место длиннее 80 знаков | ✅ прошёл | 2.9 с | [09-3-21-mesto-dlinnee-80-znakov](iphone/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov.jpg) [09-3-21-mesto-dlinnee-80-znakov-ves](iphone/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov-ves.jpg) | в поле знаков: 80; на экране: ✓ Сохранили |
| 10 | 3-24 «Добавить» спит, пока нет имени, роли и «для кого» | ✅ прошёл | 0.3 с | [10-3-24-dobavit-spit-poka-net-imeni-roli-i](iphone/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i.jpg) [10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves](iphone/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves.jpg) |  |
| 11 | 3-24 Добавить сына: на древе, поля пусты | ✅ прошёл | 0.1 с | [11-3-24-dobavit-syna-na-dreve-polya-pusty](iphone/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty.jpg) [11-3-24-dobavit-syna-na-dreve-polya-pusty-ves](iphone/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty-ves.jpg) |  |
| 12 | 3-24 Такой уже есть: отказ | ✅ прошёл | 2.1 с | [12-3-24-takoy-uzhe-est-otkaz](iphone/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz.jpg) [12-3-24-takoy-uzhe-est-otkaz-ves](iphone/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz-ves.jpg) | на экране: «Мельник Остап» уже есть — найдите на древе или в «Ещё в рассказах» и нажмите «Поставить на место» |
| 13 | 3-22 «Это тот же человек…»: выбрать второго | ✅ прошёл | 0.8 с | [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo](iphone/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo.jpg) [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves](iphone/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves.jpg) |  |
| 14 | 3-22 «Объединить» → «Да, это один человек» | ✅ прошёл | 0.4 с | [14-3-22-ob-edinit-da-eto-odin-chelovek](iphone/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek.jpg) [14-3-22-ob-edinit-da-eto-odin-chelovek-ves](iphone/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek-ves.jpg) |  |
| 15 | 3-25 Добавить фото | ✅ прошёл | 0.9 с | [15-3-25-dobavit-foto](iphone/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto.jpg) [15-3-25-dobavit-foto-ves](iphone/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto-ves.jpg) |  |
| 16 | 3-25 «Другое фото» и «Убрать фото» на карточке | ✅ прошёл | 1.3 с | [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch](iphone/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch.jpg) [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves](iphone/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves.jpg) |  |
| 17 | 3-25 Файл не картинка: понятный отказ | ✅ прошёл | 2.0 с | [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz](iphone/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz.jpg) [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves](iphone/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves.jpg) |  |
| 18 | 3-25 «Убрать фото» | ✅ прошёл | 0.2 с | [18-3-25-ubrat-foto](iphone/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto.jpg) [18-3-25-ubrat-foto-ves](iphone/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto-ves.jpg) |  |
| 19 | 3-27 Читатель открывает карточку на древе | ✅ прошёл | 1.7 с | [19-3-27-chitatel-otkryvaet-kartochku-na-dre](iphone/b32-drevo-drevo-pravki-lyudey/19-3-27-chitatel-otkryvaet-kartochku-na-dre.jpg) [19-3-27-chitatel-otkryvaet-kartochku-na-dre-ves](iphone/b32-drevo-drevo-pravki-lyudey/19-3-27-chitatel-otkryvaet-kartochku-na-dre-ves.jpg) |  |
| 20 | 3-27 Только смотреть | ✅ прошёл | 0.0 с | [20-3-27-tol-ko-smotret](iphone/b32-drevo-drevo-pravki-lyudey/20-3-27-tol-ko-smotret.jpg) [20-3-27-tol-ko-smotret-ves](iphone/b32-drevo-drevo-pravki-lyudey/20-3-27-tol-ko-smotret-ves.jpg) |  |
| 21 | 3-17 Читатель у пустого древа: без «вручную» | ❌ упал | 20.9 с | [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal](iphone/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal.jpg) [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves](iphone/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-upal-ves.jpg) |  |

### ✅ Древо: пустое и первая глава — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-drevo-drevo-pustoe-i-pervaya-glava`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга | ✅ прошёл | 1.2 с |  |  |
| 2 | 3-17 Древо без глав | ✅ прошёл | 0.3 с | [02-3-17-drevo-bez-glav](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav.jpg) [02-3-17-drevo-bez-glav-ves](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav-ves.jpg) | сказано про первую главу: 0; карточек на древе: 1 |
| 3 | 3-16 Записать первую главу | ✅ прошёл | 2.7 с | [03-3-16-zapisat-pervuyu-glavu](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu.jpg) [03-3-16-zapisat-pervuyu-glavu-ves](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu-ves.jpg) |  |
| 4 | 3-16 Люди из главы на древе | ✅ прошёл | 0.6 с | [04-3-16-lyudi-iz-glavy-na-dreve](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve.jpg) [04-3-16-lyudi-iz-glavy-na-dreve-ves](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve-ves.jpg) | на древе: П ПР0 Вымышленная Мария 📖 КНИГА · А Аппади ПАПА · О Омани МАМА |

### ✅ Древо: смотреть и двигать — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-drevo-smotret-i-dvigat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Большая семья, 40 человек | ✅ прошёл | 1.3 с |  |  |
| 2 | 3-18 Древо открылось | ✅ прошёл | 0.6 с | [02-3-18-drevo-otkrylos](iphone/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos.jpg) [02-3-18-drevo-otkrylos-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 44, «Показать ещё 1: семья Цой Игорь Владисла» 44, «Показать ещё 3: семья Цой Александра Кон» 44, «Показать ещё 1: семья Цой Борис Констант» 44, «Показать ещё 3: семья Ахметжанов Ерлан С» 44 |
| 3 | 3-18 «Всё древо» | ✅ прошёл | 0.1 с | [03-3-18-vse-drevo](iphone/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo.jpg) [03-3-18-vse-drevo-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo-ves.jpg) | кнопки ниже 48 px (33): «Цой Валентин Владиславович, рассказчик, » 36, «Цой Владислав Константинович, папа, 1931» 36, «Ахметжанова Айгерим Серикбаевна, мама, 1» 36, «Ким Елизавета Александровна, жена, 1960» 36, «Цой Анастасия Валентиновна, дочь, 1982» 36 |
| 4 | 3-18 «Крупнее» дважды | ✅ прошёл | 0.2 с | [04-3-18-krupnee-dvazhdy](iphone/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy.jpg) [04-3-18-krupnee-dvazhdy-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 17, «Показать ещё 1: семья Цой Игорь Владисла» 17, «Показать ещё 3: семья Цой Александра Кон» 17, «Показать ещё 1: семья Цой Борис Констант» 17, «Показать ещё 3: семья Ахметжанов Ерлан С» 17 |
| 5 | 3-18 Двигать пальцем | ✅ прошёл | 0.1 с | [05-3-18-dvigat-pal-cem](iphone/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem.jpg) [05-3-18-dvigat-pal-cem-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 17, «Показать ещё 1: семья Цой Игорь Владисла» 17, «Показать ещё 3: семья Цой Александра Кон» 17, «Показать ещё 1: семья Цой Борис Констант» 17, «Показать ещё 3: семья Ахметжанов Ерлан С» 17 |
| 6 | 3-18 «Мельче» | ✅ прошёл | 0.2 с | [06-3-18-mel-che](iphone/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che.jpg) [06-3-18-mel-che-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che-ves.jpg) | кнопки ниже 48 px (33): «Цой Валентин Владиславович, рассказчик, » 46, «Цой Владислав Константинович, папа, 1931» 46, «Ахметжанова Айгерим Серикбаевна, мама, 1» 46, «Ким Елизавета Александровна, жена, 1960» 46, «Цой Анастасия Валентиновна, дочь, 1982» 46 |
| 7 | 3-18 «К рассказчику»: рассказчик в окне | ✅ прошёл | 0.7 с | [07-3-18-k-rasskazchiku-rasskazchik-v-okne](iphone/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne.jpg) [07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 44, «Показать ещё 1: семья Цой Игорь Владисла» 44, «Показать ещё 3: семья Цой Александра Кон» 44, «Показать ещё 1: семья Цой Борис Констант» 44, «Показать ещё 3: семья Ахметжанов Ерлан С» 44 |
| 8 | 3-19 «+ ещё N» раскрывает ветку | ✅ прошёл | 0.1 с | [08-3-19-esche-n-raskryvaet-vetku](iphone/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku.jpg) [08-3-19-esche-n-raskryvaet-vetku-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku-ves.jpg) | свёрнутых веток: 5, карточек: 28; кнопки ниже 48 px (4): «Показать ещё 1: семья Цой Игорь Владисла» 45, «Показать ещё 3: семья Цой Александра Кон» 45, «Показать ещё 1: семья Цой Борис Констант» 45, «Показать ещё 3: семья Ахметжанов Ерлан С» 45 |
| 9 | 3-19 «покажите всех»: столько же, сколько в списке | ✅ прошёл | 0.3 с | [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko](iphone/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko.jpg) [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves.jpg) | на древе 39, в списке 39, людей в базе 40 |
| 10 | 3-18 Карточка открывается из списка | ✅ прошёл | 0.5 с | [10-3-18-kartochka-otkryvaetsya-iz-spiska](iphone/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska.jpg) [10-3-18-kartochka-otkryvaetsya-iz-spiska-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska-ves.jpg) |  |
| 11 | 3-32 PDF: страницы древа большой семьи | ✅ прошёл | 0.4 с | [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i](iphone/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i.jpg) [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves.jpg) [11-pdf-str-01](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-01.jpg) [11-pdf-str-02](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-02.jpg) [11-pdf-str-03](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-03.jpg) [11-pdf-str-04](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-04.jpg) [11-pdf-str-05](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-05.jpg) [11-pdf-str-06](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-06.jpg) | PDF: страниц 6 |

### ✅ Закрыли вкладку посреди записи — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-zakryli-vkladku-posredi-zapisi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-17 Говорим и закрываем вкладку | ✅ прошёл | 6.4 с | [02-11-17-govorim-i-zakryvaem-vkladku](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku.jpg) [02-11-17-govorim-i-zakryvaem-vkladku-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku-ves.jpg) |  |
| 3 | 11-17 Открыли книгу снова: запись предлагают восстановить | ✅ прошёл | 0.6 с |  |  |
| 4 | 11-17 Экран с восстановленной записью | ✅ прошёл | 0.0 с | [04-11-17-ekran-s-vosstanovlennoy-zapis-yu](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu.jpg) [04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves.jpg) |  |
| 5 | 11-17 Восстановленная ушла к тому же вопросу | ✅ прошёл | 0.9 с | [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe.jpg) [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves.jpg) |  |
| 6 | 11-38 «Назад» после отправки: рассказ не уходит снова | ✅ прошёл | 3.3 с | [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh.jpg) [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves.jpg) |  |

### ✅ Закрыли вкладку: аудиокнига и сказка собираются — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-22 Сказка куплена, начали писать и закрыли вкладку | ✅ прошёл | 2.1 с | [02-11-22-skazka-kuplena-nachali-pisat-i-zak](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/02-11-22-skazka-kuplena-nachali-pisat-i-zak.jpg) [02-11-22-skazka-kuplena-nachali-pisat-i-zak-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/02-11-22-skazka-kuplena-nachali-pisat-i-zak-ves.jpg) |  |
| 3 | 11-22 Вернулись: сказка готова или видно, на каком шаге | ✅ прошёл | 20.4 с | [03-11-22-vernulis-skazka-gotova-ili-vidno-n](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/03-11-22-vernulis-skazka-gotova-ili-vidno-n.jpg) [03-11-22-vernulis-skazka-gotova-ili-vidno-n-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/03-11-22-vernulis-skazka-gotova-ili-vidno-n-ves.jpg) | СКАЗКА · 동화 Журавлёнок, который умел ждать Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит» |
| 4 | 11-22 Второй раз денег не берут | ✅ прошёл | 0.1 с | [04-11-22-vtoroy-raz-deneg-ne-berut](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/04-11-22-vtoroy-raz-deneg-ne-berut.jpg) [04-11-22-vtoroy-raz-deneg-ne-berut-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/04-11-22-vtoroy-raz-deneg-ne-berut-ves.jpg) |  |
| 5 | 11-22 Аудиокнига куплена | ✅ прошёл | 0.5 с | [05-11-22-audiokniga-kuplena](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/05-11-22-audiokniga-kuplena.jpg) [05-11-22-audiokniga-kuplena-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/05-11-22-audiokniga-kuplena-ves.jpg) |  |
| 6 | 11-22 Страница аудиокниги: видно, что дальше | ✅ прошёл | 1.4 с | [06-11-22-stranica-audioknigi-vidno-chto-dal](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/06-11-22-stranica-audioknigi-vidno-chto-dal.jpg) [06-11-22-stranica-audioknigi-vidno-chto-dal-ves](iphone/b32-oplata-zakryli-vkladku-audiokniga-i-s/06-11-22-stranica-audioknigi-vidno-chto-dal-ves.jpg) | Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Скачать Скачать можно, когда все главы будут готовы. |

### ✅ Зачёт Рода и заявка на возврат — iPhone, вертикально

Роль: приглашённый · папка `iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.8 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.4 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.6 с |  |  |
| 4 | 4-47 Зачёт есть, книга собрана | ✅ прошёл | 1.4 с | [04-4-47-zachet-est-kniga-sobrana](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/04-4-47-zachet-est-kniga-sobrana.jpg) [04-4-47-zachet-est-kniga-sobrana-ves](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/04-4-47-zachet-est-kniga-sobrana-ves.jpg) |  |
| 5 | 4-47 Попросили вернуть деньги: зачётом платить нельзя, сказано почему | ✅ прошёл | 0.7 с | [05-4-47-poprosili-vernut-den-gi-zachetom-pl](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/05-4-47-poprosili-vernut-den-gi-zachetom-pl.jpg) [05-4-47-poprosili-vernut-den-gi-zachetom-pl-ves](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/05-4-47-poprosili-vernut-den-gi-zachetom-pl-ves.jpg) | frozen: Зачёт Рода: 2 980 ₸ Вы попросили вернуть деньги за книгу. Пока мы не ответили, зачётом заплатить нельзя. Если вернём деньги, зачёт сгорит. |
| 6 | 4-47 Доп дешевле зачёта: «Платить ничего не нужно» | ✅ прошёл | 0.2 с | [06-4-47-dop-deshevle-zacheta-platit-nichego](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/06-4-47-dop-deshevle-zacheta-platit-nichego.jpg) [06-4-47-dop-deshevle-zacheta-platit-nichego-ves](iphone/b32-oplata-zachet-roda-i-zayavka-na-vozvr/06-4-47-dop-deshevle-zacheta-platit-nichego-ves.jpg) | КНИГА СЕМЬИ ПР0 гости iphone 51773317688 В 📷 Вера Ильинична Лоскутова 1941 г. р. Глава 1 из 8 · Версия книги — «Стандарт» Хотите полнее? +2 000 ₸ — «Внуки спрашивают» и «Голоса семьи» Записано рассказов: 0 Записать первый рассказ Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. ОГЛАВЛЕНИЕ · Корни ещё не начато · Детство ещё не начато · Юность и уч |

### ✅ Зачёт Рода: ждёт, тратится, возврат, брошенная оплата — iPhone, вертикально

Роль: приглашённый · папка `iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.7 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.5 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.6 с |  |  |
| 4 | 4-46 Книга оплачена до ответа, потом «Да, это наши» | ✅ прошёл | 1.3 с | [04-4-46-kniga-oplachena-do-otveta-potom-da](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/04-4-46-kniga-oplachena-do-otveta-potom-da.jpg) [04-4-46-kniga-oplachena-do-otveta-potom-da-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/04-4-46-kniga-oplachena-do-otveta-potom-da-ves.jpg) |  |
| 5 | 4-46 Зачёт 2 980 ₸ ждёт сборки книги | ✅ прошёл | 0.1 с | [05-4-46-zachet-2-980-zhdet-sborki-knigi](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/05-4-46-zachet-2-980-zhdet-sborki-knigi.jpg) [05-4-46-zachet-2-980-zhdet-sborki-knigi-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/05-4-46-zachet-2-980-zhdet-sborki-knigi-ves.jpg) |  |
| 6 | 4-46 Книга собрана: аудиокнига и печать с зачётом | ✅ прошёл | 0.1 с | [06-4-46-kniga-sobrana-audiokniga-i-pechat-s](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/06-4-46-kniga-sobrana-audiokniga-i-pechat-s.jpg) [06-4-46-kniga-sobrana-audiokniga-i-pechat-s-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/06-4-46-kniga-sobrana-audiokniga-i-pechat-s-ves.jpg) |  |
| 7 | 4-46 Печать: зачёт отдельной строкой | ✅ прошёл | 0.1 с | [07-4-46-pechat-zachet-otdel-noy-strokoy](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/07-4-46-pechat-zachet-otdel-noy-strokoy.jpg) [07-4-46-pechat-zachet-otdel-noy-strokoy-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/07-4-46-pechat-zachet-otdel-noy-strokoy-ves.jpg) |  |
| 8 | 4-47 Бросили оплату печати: у другой покупки зачёт держится полчаса | ✅ прошёл | 0.1 с | [08-4-47-brosili-oplatu-pechati-u-drugoy-pok](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/08-4-47-brosili-oplatu-pechati-u-drugoy-pok.jpg) [08-4-47-brosili-oplatu-pechati-u-drugoy-pok-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/08-4-47-brosili-oplatu-pechati-u-drugoy-pok-ves.jpg) | аудиокнига: Оплатить 3 920 ₸ (демо); заказы: paid 14900 |
| 9 | 4-46 Аудиокнига: списано 3 920 ₸ | ✅ прошёл | 0.4 с | [09-4-46-audiokniga-spisano-3-920](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/09-4-46-audiokniga-spisano-3-920.jpg) [09-4-46-audiokniga-spisano-3-920-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/09-4-46-audiokniga-spisano-3-920-ves.jpg) |  |
| 10 | 4-46 Зачёт потрачен: печать по обычной цене | ✅ прошёл | 0.1 с | [10-4-46-zachet-potrachen-pechat-po-obychnoy](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/10-4-46-zachet-potrachen-pechat-po-obychnoy.jpg) [10-4-46-zachet-potrachen-pechat-po-obychnoy-ves](iphone/b32-oplata-zachet-roda-zhdet-tratitsya-vo/10-4-46-zachet-potrachen-pechat-po-obychnoy-ves.jpg) |  |

### ❌ Микрофон запрещён, свернули, медленная сеть — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-mikrofon-zapreschen-svernuli-m`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-59 Микрофон запрещён: понятная подсказка и загрузка файла | ❌ упал | 2.8 с | [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal.jpg) [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-upal-ves.jpg) |  |
| 3 | 11-59 Микрофона нет вовсе | ✅ прошёл | 2.5 с | [03-11-59-mikrofona-net-vovse](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse.jpg) [03-11-59-mikrofona-net-vovse-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse-ves.jpg) |  |
| 4 | 11-58 Свернули браузер посреди записи: сказанное цело, можно продолжить | ✅ прошёл | 9.2 с | [04-11-58-svernuli-brauzer-posredi-zapisi-sk](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk.jpg) [04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves.jpg) | таймер: 0:04; кнопки: А Книга: Анна ▾, Вопросы: русский ▾, 🔊 Прослушать вопрос, Понятно, Готово, Продолжить |
| 5 | 11-58 Договорили и отправили | ✅ прошёл | 5.1 с | [05-11-58-dogovorili-i-otpravili](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili.jpg) [05-11-58-dogovorili-i-otpravili-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili-ves.jpg) |  |
| 6 | 11-60 Медленная сеть: вопрос виден сразу, кнопки живые | ✅ прошёл | 2.4 с | [06-11-60-medlennaya-set-vopros-viden-srazu](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu.jpg) [06-11-60-medlennaya-set-vopros-viden-srazu-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu-ves.jpg) | вопрос через 2.4 с, кнопка записи через 2.4 с |
| 7 | 11-60 Два ответа подряд на медленной сети | ✅ прошёл | 16.6 с | [07-11-60-dva-otveta-podryad-na-medlennoy-se](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se.jpg) [07-11-60-dva-otveta-podryad-na-medlennoy-se-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se-ves.jpg) |  |

### ✅ Настройки: имя, язык, напоминания, меню — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-14 Меню с кружком | ✅ прошёл | 0.2 с | [02-9-14-menyu-s-kruzhkom](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom.jpg) [02-9-14-menyu-s-kruzhkom-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/02-9-14-menyu-s-kruzhkom-ves.jpg) |  |
| 3 | 9-14 «Настройки» | ✅ прошёл | 0.2 с | [03-9-14-nastroyki](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki.jpg) [03-9-14-nastroyki-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/03-9-14-nastroyki-ves.jpg) |  |
| 4 | 9-14 Имя сохранено, буква в кружке новая | ✅ прошёл | 0.3 с | [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova.jpg) [04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/04-9-14-imya-sohraneno-bukva-v-kruzhke-nova-ves.jpg) |  |
| 5 | 9-14 Слишком длинное имя: понятная ошибка | ✅ прошёл | 0.3 с | [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os.jpg) [05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/05-9-14-slishkom-dlinnoe-imya-ponyatnaya-os-ves.jpg) |  |
| 6 | 9-14 Запрещённые знаки: понятная ошибка | ✅ прошёл | 0.3 с | [06-9-14-zapreschennye-znaki-ponyatnaya-oshi](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi.jpg) [06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/06-9-14-zapreschennye-znaki-ponyatnaya-oshi-ves.jpg) |  |
| 7 | 9-14 После ошибок имя прежнее | ✅ прошёл | 0.1 с | [07-9-14-posle-oshibok-imya-prezhnee](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee.jpg) [07-9-14-posle-oshibok-imya-prezhnee-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/07-9-14-posle-oshibok-imya-prezhnee-ves.jpg) |  |
| 8 | 9-17 «Отключить напоминания» | ✅ прошёл | 0.3 с | [08-9-17-otklyuchit-napominaniya](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya.jpg) [08-9-17-otklyuchit-napominaniya-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/08-9-17-otklyuchit-napominaniya-ves.jpg) |  |
| 9 | 9-17 На другом устройстве тоже отключены | ✅ прошёл | 1.2 с | [09-9-17-na-drugom-ustroystve-tozhe-otklyuch](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch.jpg) [09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/09-9-17-na-drugom-ustroystve-tozhe-otklyuch-ves.jpg) |  |
| 10 | 9-17 «Включить напоминания» | ✅ прошёл | 0.1 с | [10-9-17-vklyuchit-napominaniya](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya.jpg) [10-9-17-vklyuchit-napominaniya-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/10-9-17-vklyuchit-napominaniya-ves.jpg) |  |
| 11 | 9-15 Язык интерфейса: қазақша | ✅ прошёл | 1.5 с | [11-9-15-yazyk-interfeysa-aza-sha](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha.jpg) [11-9-15-yazyk-interfeysa-aza-sha-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/11-9-15-yazyk-interfeysa-aza-sha-ves.jpg) |  |
| 12 | 9-15 Кабинет на казахском | ✅ прошёл | 0.2 с | [12-9-15-kabinet-na-kazahskom](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom.jpg) [12-9-15-kabinet-na-kazahskom-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/12-9-15-kabinet-na-kazahskom-ves.jpg) |  |
| 13 | 9-15 После выхода и входа язык тот же | ✅ прошёл | 1.1 с | [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe.jpg) [13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves](iphone/b32-akkaunt-nastroyki-imya-yazyk-napominan/13-9-15-posle-vyhoda-i-vhoda-yazyk-tot-zhe-ves.jpg) |  |
| 14 | 9-15 Язык рассказа в книге не изменился | ✅ прошёл | 0.0 с |  | языки книги: ru |

### ✅ Несколько книг: переключатель — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первая книга | ✅ прошёл | 1.1 с |  |  |
| 2 | Вторая книга | ✅ прошёл | 0.2 с |  |  |
| 3 | 9-48 «Мои книги»: обе | ✅ прошёл | 0.2 с | [03-9-48-moi-knigi-obe](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe.jpg) [03-9-48-moi-knigi-obe-ves](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/03-9-48-moi-knigi-obe-ves.jpg) |  |
| 4 | 9-48 Переключатель книг | ✅ прошёл | 0.3 с | [04-9-48-pereklyuchatel-knig](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig.jpg) [04-9-48-pereklyuchatel-knig-ves](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/04-9-48-pereklyuchatel-knig-ves.jpg) |  |
| 5 | 9-48 Открылась другая книга, запись — в неё | ✅ прошёл | 0.4 с | [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee.jpg) [05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves](iphone/b32-akkaunt-neskol-ko-knig-pereklyuchatel/05-9-48-otkrylas-drugaya-kniga-zapis-v-nee-ves.jpg) |  |

### ❌ Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-08 Книга: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.3 с | [02-11-08-kniga-bez-seti-oplatit-net-svyazi](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/02-11-08-kniga-bez-seti-oplatit-net-svyazi.jpg) [02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/02-11-08-kniga-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | 11-27 Книга: двойное нажатие — готово | ✅ прошёл | 0.6 с | [03-11-27-kniga-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/03-11-27-kniga-dvoynoe-nazhatie-gotovo.jpg) [03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/03-11-27-kniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 4 | 11-27 Книга: заказ один | ✅ прошёл | 1.5 с |  | paid 14900 |
| 5 | 11-08 Сказка: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.4 с | [05-11-08-skazka-bez-seti-oplatit-net-svyazi](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/05-11-08-skazka-bez-seti-oplatit-net-svyazi.jpg) [05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/05-11-08-skazka-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи с сервером — проверьте интернет и попробуйте ещё раз. |
| 6 | 11-28 Сказка: двойное нажатие — готово | ✅ прошёл | 0.7 с | [06-11-28-skazka-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/06-11-28-skazka-dvoynoe-nazhatie-gotovo.jpg) [06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/06-11-28-skazka-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 7 | 11-28 Сказка: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 8 | 11-28 Сказка написана | ✅ прошёл | 1.2 с | [08-11-28-skazka-napisana](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/08-11-28-skazka-napisana.jpg) [08-11-28-skazka-napisana-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/08-11-28-skazka-napisana-ves.jpg) |  |
| 9 | 11-28 «Написать заново» дважды: лимит потрачен один раз | ❌ упал | 93.1 с | [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal.jpg) [09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/09-11-28-napisat-zanovo-dvazhdy-limit-potra-upal-ves.jpg) |  |
| 10 | 11-08 Язык: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.5 с | [10-11-08-yazyk-bez-seti-oplatit-net-svyazi](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/10-11-08-yazyk-bez-seti-oplatit-net-svyazi.jpg) [10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/10-11-08-yazyk-bez-seti-oplatit-net-svyazi-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 11 | 11-27 Язык: двойное нажатие — готово | ✅ прошёл | 0.6 с | [11-11-27-yazyk-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/11-11-27-yazyk-dvoynoe-nazhatie-gotovo.jpg) [11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/11-11-27-yazyk-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 12 | 11-27 Язык: заказ один | ✅ прошёл | 1.5 с |  | paid 4900 |
| 13 | 11-08 Аудиокнига: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.3 с | [13-11-08-audiokniga-bez-seti-oplatit-net-sv](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/13-11-08-audiokniga-bez-seti-oplatit-net-sv.jpg) [13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/13-11-08-audiokniga-bez-seti-oplatit-net-sv-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 14 | 11-27 Аудиокнига: двойное нажатие — готово | ✅ прошёл | 0.4 с | [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo.jpg) [14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/14-11-27-audiokniga-dvoynoe-nazhatie-gotovo-ves.jpg) |  |
| 15 | 11-27 Аудиокнига: заказ один | ✅ прошёл | 1.5 с |  | paid 6900 |
| 16 | 11-08 Подарок: без сети «Оплатить» — «Нет связи» по-русски | ✅ прошёл | 4.5 с | [16-11-08-podarok-bez-seti-oplatit-net-svyaz](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/16-11-08-podarok-bez-seti-oplatit-net-svyaz.jpg) [16-11-08-podarok-bez-seti-oplatit-net-svyaz-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/16-11-08-podarok-bez-seti-oplatit-net-svyaz-ves.jpg) | на экране: Нет связи — попробуйте ещё раз |
| 17 | 11-29 Подарок: двойное нажатие — готово | ✅ прошёл | 0.6 с | [17-11-29-podarok-dvoynoe-nazhatie-gotovo](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/17-11-29-podarok-dvoynoe-nazhatie-gotovo.jpg) |  |
| 18 | 11-29 Подарок: заказ один | ✅ прошёл | 1.5 с |  | paid 0 |
| 19 | 11-29 Подарок: заказ на 0 ₸ | ✅ прошёл | 0.0 с |  |  |
| 20 | 11-29 Чужой код второй раз: понятный отказ | ✅ прошёл | 0.3 с | [20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o.jpg) [20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/20-11-29-chuzhoy-kod-vtoroy-raz-ponyatnyy-o-ves.jpg) | Код не подошёл |
| 21 | 11-08 «Мои заказы»: по одной строке на покупку | ✅ прошёл | 0.1 с | [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku.jpg) [21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves](iphone/b32-oplata-net-seti-i-dvoynoe-nazhatie-ya/21-11-08-moi-zakazy-po-odnoy-stroke-na-poku-ves.jpg) | оплачено заказов: 4 |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ Нет сети при отправке рассказа — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-net-seti-pri-otpravke-rasskaza`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.7 с | [02-11-01-rasskaz-zapisan](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ✅ прошёл | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 1.4 с | [05-11-01-set-vernulas-rasskaz-ushel](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.4 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Beacon API cannot load http://localhost:3000/api/voice/metric. WebKit encountered an internal error

### ✅ Ожидание главы и застрявшая сборка — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-14 Экран ожидания главы | ✅ прошёл | 0.2 с | [02-11-14-ekran-ozhidaniya-glavy](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/02-11-14-ekran-ozhidaniya-glavy.jpg) [02-11-14-ekran-ozhidaniya-glavy-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/02-11-14-ekran-ozhidaniya-glavy-ves.jpg) |  |
| 3 | 11-14 Минута без сети: ошибки на экране нет | ✅ прошёл | 30.0 с | [03-11-14-minuta-bez-seti-oshibki-na-ekrane](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/03-11-14-minuta-bez-seti-oshibki-na-ekrane.jpg) [03-11-14-minuta-bez-seti-oshibki-na-ekrane-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/03-11-14-minuta-bez-seti-oshibki-na-ekrane-ves.jpg) |  |
| 4 | 11-61 Долго стоит: есть «Перезапустить сборку» | ✅ прошёл | 14.5 с | [04-11-61-dolgo-stoit-est-perezapustit-sbork](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/04-11-61-dolgo-stoit-est-perezapustit-sbork.jpg) [04-11-61-dolgo-stoit-est-perezapustit-sbork-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/04-11-61-dolgo-stoit-est-perezapustit-sbork-ves.jpg) |  |
| 5 | 11-61 Нажали: экран говорит, что работа пошла | ✅ прошёл | 2.0 с | [05-11-61-nazhali-ekran-govorit-chto-rabota](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota.jpg) [05-11-61-nazhali-ekran-govorit-chto-rabota-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota-ves.jpg) |  |
| 6 | 11-14 Глава готова: открылась сама | ✅ прошёл | 0.8 с | [06-11-14-glava-gotova-otkrylas-sama](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama.jpg) [06-11-14-glava-gotova-otkrylas-sama-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama-ves.jpg) |  |
| 7 | 11-61 Сборка упала: рассказ не потерян, есть что нажать | ✅ прошёл | 2.1 с | [07-11-61-sborka-upala-rasskaz-ne-poteryan-e](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e.jpg) [07-11-61-sborka-upala-rasskaz-ne-poteryan-e-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e-ves.jpg) | ← Глава «Корни» А Анна Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? e2e: сбой Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ Оплата: закрыли вкладку, ответ потерян, «Назад» — iPhone, вертикально

Роль: владелец · папка `iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-21 Открыли оплату и закрыли вкладку | ✅ прошёл | 0.5 с |  | заказов после закрытия: 0 |
| 3 | 11-21 Вернулись: оплатить можно | ✅ прошёл | 0.2 с | [03-11-21-vernulis-oplatit-mozhno](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/03-11-21-vernulis-oplatit-mozhno.jpg) [03-11-21-vernulis-oplatit-mozhno-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/03-11-21-vernulis-oplatit-mozhno-ves.jpg) |  |
| 4 | 11-09 Ответ оплаты потерян: на экране понятно | ✅ прошёл | 5.5 с | [04-11-09-otvet-oplaty-poteryan-na-ekrane-po](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/04-11-09-otvet-oplaty-poteryan-na-ekrane-po.jpg) [04-11-09-otvet-oplaty-poteryan-na-ekrane-po-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/04-11-09-otvet-oplaty-poteryan-na-ekrane-po-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 5 | 11-09 Нажали «Оплатить» ещё раз: заказ тот же | ✅ прошёл | 0.1 с | [05-11-09-nazhali-oplatit-esche-raz-zakaz-to](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/05-11-09-nazhali-oplatit-esche-raz-zakaz-to.jpg) [05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/05-11-09-nazhali-oplatit-esche-raz-zakaz-to-ves.jpg) |  |
| 6 | 11-09 11-21 Один заказ, одно списание | ✅ прошёл | 0.0 с |  | paid 14900 |
| 7 | 11-37 «Назад» после оплаты: видно, что оплачено | ✅ прошёл | 5.6 с | [07-11-37-nazad-posle-oplaty-vidno-chto-opla](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/07-11-37-nazad-posle-oplaty-vidno-chto-opla.jpg) [07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/07-11-37-nazad-posle-oplaty-vidno-chto-opla-ves.jpg) | кнопка «Оплатить»: есть; Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга Короткая 12 900 ₸ 5 глав около 16 вопросов до 1 ч запи |
| 8 | 11-37 Экран оплаты оплаченной книги | ✅ прошёл | 1.6 с | [08-11-37-ekran-oplaty-oplachennoy-knigi](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/08-11-37-ekran-oplaty-oplachennoy-knigi.jpg) [08-11-37-ekran-oplaty-oplachennoy-knigi-ves](iphone/b32-oplata-oplata-zakryli-vkladku-otvet-p/08-11-37-ekran-oplaty-oplachennoy-knigi-ves.jpg) | Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Оплачено (демо) ✓ · Цифровая · Стандарт · 14 900 ₸ К книге Цифровая книга Короткая 12 900 |

### ✅ Отписка из письма — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-otpiska-iz-pis-ma`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-18 Живая ссылка: «Напоминания отключены» без входа | ✅ прошёл | 0.2 с | [02-9-18-zhivaya-ssylka-napominaniya-otklyuc](iphone/b32-akkaunt-otpiska-iz-pis-ma/02-9-18-zhivaya-ssylka-napominaniya-otklyuc.jpg) |  |
| 3 | 9-18 В кабинете они и правда отключены | ✅ прошёл | 0.3 с | [03-9-18-v-kabinete-oni-i-pravda-otklyucheny](iphone/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny.jpg) [03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves](iphone/b32-akkaunt-otpiska-iz-pis-ma/03-9-18-v-kabinete-oni-i-pravda-otklyucheny-ves.jpg) |  |
| 4 | 9-18 Ссылка старше 90 дней: «Ссылка устарела» | ✅ прошёл | 0.1 с | [04-9-18-ssylka-starshe-90-dney-ssylka-ustar](iphone/b32-akkaunt-otpiska-iz-pis-ma/04-9-18-ssylka-starshe-90-dney-ssylka-ustar.jpg) |  |
| 5 | 9-18 «Открыть кабинет» | ✅ прошёл | 0.1 с | [05-9-18-otkryt-kabinet](iphone/b32-akkaunt-otpiska-iz-pis-ma/05-9-18-otkryt-kabinet.jpg) |  |

### ✅ Передать книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-peredat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.6 с |  |  |
| 2 | 9-39 Без участников: кому передать — некому, сказано что делать | ✅ прошёл | 0.6 с | [02-9-39-bez-uchastnikov-komu-peredat-nekomu](iphone/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu.jpg) [02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves](iphone/b32-kabinet-peredat-knigu/02-9-39-bez-uchastnikov-komu-peredat-nekomu-ves.jpg) |  |
| 3 | 9-39 «Передать книгу» участнику | ✅ прошёл | 0.5 с | [03-9-39-peredat-knigu-uchastniku](iphone/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku.jpg) [03-9-39-peredat-knigu-uchastniku-ves](iphone/b32-kabinet-peredat-knigu/03-9-39-peredat-knigu-uchastniku-ves.jpg) |  |
| 4 | 9-40 «Отменить передачу»: ссылка больше не действует | ✅ прошёл | 0.5 с | [04-9-40-otmenit-peredachu-ssylka-bol-she-ne](iphone/b32-kabinet-peredat-knigu/04-9-40-otmenit-peredachu-ssylka-bol-she-ne.jpg) |  |
| 5 | 9-40 11-51 Ссылка старше 7 дней: «Срок передачи истёк» | ✅ прошёл | 0.6 с | [05-9-40-11-51-ssylka-starshe-7-dney-srok-pe](iphone/b32-kabinet-peredat-knigu/05-9-40-11-51-ssylka-starshe-7-dney-srok-pe.jpg) |  |
| 6 | 9-55 Задание чистки отменяет просроченную передачу, вход не тронут | ✅ прошёл | 0.2 с |  | итог чистки: {"mail":0,"rate":0,"codes":0,"batches":1,"changes":0,"partial":false,"sessions":0,"transfers":0} |
| 7 | 9-39 Новый владелец принял книгу | ✅ прошёл | 0.9 с | [07-9-39-novyy-vladelec-prinyal-knigu](iphone/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu.jpg) [07-9-39-novyy-vladelec-prinyal-knigu-ves](iphone/b32-kabinet-peredat-knigu/07-9-39-novyy-vladelec-prinyal-knigu-ves.jpg) |  |
| 8 | 9-39 Новый — владелец, прежний — участник | ✅ прошёл | 0.3 с | [08-9-39-novyy-vladelec-prezhniy-uchastnik](iphone/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik.jpg) [08-9-39-novyy-vladelec-prezhniy-uchastnik-ves](iphone/b32-kabinet-peredat-knigu/08-9-39-novyy-vladelec-prezhniy-uchastnik-ves.jpg) |  |
| 9 | 9-39 Запись в журнале | ✅ прошёл | 0.1 с | [09-9-39-zapis-v-zhurnale](iphone/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale.jpg) [09-9-39-zapis-v-zhurnale-ves](iphone/b32-kabinet-peredat-knigu/09-9-39-zapis-v-zhurnale-ves.jpg) |  |
| 10 | 9-39 Письма обоим | ✅ прошёл | 3.0 с |  | прежнему: login_code,owner_claimed,lc_welcome,owner_transferred; новому: login_code,owner_transfer_ask,owner_transfer_ask,owner_transfer_ask,owner_transferred |

### ✅ Письма по пути семьи — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-pis-ma-po-puti-sem-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-49 «Ваша книга создана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 3 | 9-49 «Первая глава готова» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 4 | Книга без записи дольше двух суток | ✅ прошёл | 1.0 с |  |  |
| 5 | 9-49 Старше 48 часов: «Ваша книга создана» не приходит | ✅ прошёл | 4.5 с |  | до задания: login_code,owner_claimed; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 6 | 9-50 Семь дней без записи: «Вернёмся к книге?» только днём | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; в Алматы 15 ч, напоминаний: 1; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 7 | 9-50 Не чаще раза в 14 дней и не больше трёх | ✅ прошёл | 6.2 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; 13 дней, 15, 15, 15: 1, 2, 3, 3 |
| 8 | 9-17 Отписавшемуся напоминание не приходит | ✅ прошёл | 3.1 с |  | {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 9 | 9-51 «Книга собрана» — один раз | ✅ прошёл | 3.1 с |  | {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0} |
| 10 | Ещё одна книга, не оплачена | ✅ прошёл | 0.8 с |  |  |
| 11 | 9-51 Оплата по промокоду: письмо с чеком сразу | ✅ прошёл | 2.4 с | [11-9-51-oplata-po-promokodu-pis-mo-s-chekom](iphone/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom.jpg) [11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves](iphone/b32-kabinet-pis-ma-po-puti-sem-i/11-9-51-oplata-po-promokodu-pis-mo-s-chekom-ves.jpg) |  |

### ✅ Письмо с промокодом — iPhone, вертикально

Роль: команда · папка `iphone/b32-oplata-pis-mo-s-promokodom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-53 Личный промокод на почту из админки | ✅ прошёл | 1.6 с |  |  |
| 2 | 9-53 Письмо promo_code ушло один раз | ✅ прошёл | 1.5 с |  |  |
| 3 | 9-53 Код применяется к покупке: минус 50 % | ✅ прошёл | 1.2 с | [03-9-53-kod-primenyaetsya-k-pokupke-minus-5](iphone/b32-oplata-pis-mo-s-promokodom/03-9-53-kod-primenyaetsya-k-pokupke-minus-5.jpg) [03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves](iphone/b32-oplata-pis-mo-s-promokodom/03-9-53-kod-primenyaetsya-k-pokupke-minus-5-ves.jpg) |  |

### ✅ Права соавтора и читателя, выход — iPhone, вертикально

Роль: соавтор · папка `iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.1 с |  |  |
| 2 | 9-29 Соавтор: нет оплаты, возврата, удаления, журнала, «Снять доступ» | ✅ прошёл | 0.2 с | [02-9-29-soavtor-net-oplaty-vozvrata-udaleni](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni.jpg) [02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/02-9-29-soavtor-net-oplaty-vozvrata-udaleni-ves.jpg) | кнопок «убрать участника» у соавтора: 1 (Выйти из книги) |
| 3 | 9-29 Соавтор: прямой запрос оплаты — отказ | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |
| 4 | 9-29 Соавтор на странице оплаты | ✅ прошёл | 0.1 с | [04-9-29-soavtor-na-stranice-oplaty](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/04-9-29-soavtor-na-stranice-oplaty.jpg) | ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 права iphone 51773317688 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас.  |
| 5 | 9-29 Соавтор может записать и править | ✅ прошёл | 0.3 с | [05-9-29-soavtor-mozhet-zapisat-i-pravit](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit.jpg) [05-9-29-soavtor-mozhet-zapisat-i-pravit-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/05-9-29-soavtor-mozhet-zapisat-i-pravit-ves.jpg) |  |
| 6 | 9-30 Читатель открывает книгу: записи нет | ✅ прошёл | 0.2 с | [06-9-30-chitatel-otkryvaet-knigu-zapisi-net](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net.jpg) [06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/06-9-30-chitatel-otkryvaet-knigu-zapisi-net-ves.jpg) |  |
| 7 | 9-30 Читатель читает главу: править нельзя | ✅ прошёл | 0.2 с | [07-9-30-chitatel-chitaet-glavu-pravit-nel-z](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z.jpg) [07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/07-9-30-chitatel-chitaet-glavu-pravit-nel-z-ves.jpg) | адрес: /chapter/… |
| 8 | 9-30 Читатель: прямой запрос оплаты и записи — отказ | ✅ прошёл | 0.0 с |  | оплата 403, запись 403 |
| 9 | 9-30 Читатель на странице записи | ✅ прошёл | 0.2 с | [09-9-30-chitatel-na-stranice-zapisi](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/09-9-30-chitatel-na-stranice-zapisi.jpg) | Вы читатель этой книги Читатель смотрит и слушает книгу, а записывать рассказы и править главы могут рассказчик и соавторы. Если хотите записывать вместе, попросите владельца книги пригласить вас соав |
| 10 | 9-36 Читателю кнопки «Собрать архив» нет | ✅ прошёл | 0.1 с | [10-9-36-chitatelyu-knopki-sobrat-arhiv-net](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net.jpg) [10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/10-9-36-chitatelyu-knopki-sobrat-arhiv-net-ves.jpg) |  |
| 11 | 9-47 Соавтор и читатель журнала не видят | ✅ прошёл | 0.1 с |  |  |
| 12 | 9-27 «Сделать читателем»: права меняются сразу | ✅ прошёл | 0.5 с | [12-9-27-sdelat-chitatelem-prava-menyayutsya](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya.jpg) [12-9-27-sdelat-chitatelem-prava-menyayutsya-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/12-9-27-sdelat-chitatelem-prava-menyayutsya-ves.jpg) |  |
| 13 | 9-27 «Сделать соавтором» | ✅ прошёл | 0.1 с | [13-9-27-sdelat-soavtorom](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom.jpg) [13-9-27-sdelat-soavtorom-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/13-9-27-sdelat-soavtorom-ves.jpg) |  |
| 14 | 9-27 «Снять доступ» | ✅ прошёл | 0.1 с | [14-9-27-snyat-dostup](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup.jpg) [14-9-27-snyat-dostup-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/14-9-27-snyat-dostup-ves.jpg) |  |
| 15 | 9-27 Личная ссылка снятого: «Эта ссылка устарела» | ✅ прошёл | 0.1 с | [15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/15-9-27-lichnaya-ssylka-snyatogo-eta-ssylka.jpg) |  |
| 16 | 9-28 «Выйти из книги»: книги в кабинете нет | ✅ прошёл | 0.4 с | [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net.jpg) [16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/16-9-28-vyyti-iz-knigi-knigi-v-kabinete-net-ves.jpg) |  |
| 17 | 9-28 Личная ссылка закрыта, книга владельца цела | ✅ прошёл | 0.4 с | [17-9-28-lichnaya-ssylka-zakryta-kniga-vlade](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/17-9-28-lichnaya-ssylka-zakryta-kniga-vlade.jpg) |  |
| 18 | 9-47 Журнал: кто, когда и что | ✅ прошёл | 0.3 с | [18-9-47-zhurnal-kto-kogda-i-chto](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto.jpg) [18-9-47-zhurnal-kto-kogda-i-chto-ves](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/18-9-47-zhurnal-kto-kogda-i-chto-ves.jpg) | 25 декабря в 15:59 Участник книги вышел из книги (соавтор) 25 декабря в 15:59 Участник книги снял доступ к книге (читатель) 25 декабря в 15:59 Участник книги сменил роль участника книги (читатель → соавтор) 25 декабря в 15:59 Участник книги сменил роль участника книги (соавтор → читатель) |
| 19 | 9-31 Чужой вход: 404 без имени книги | ✅ прошёл | 0.1 с | [19-9-31-chuzhoy-vhod-404-bez-imeni-knigi](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/19-9-31-chuzhoy-vhod-404-bez-imeni-knigi.jpg) |  |
| 20 | 9-31 Неверный адрес: 404 | ✅ прошёл | 0.2 с | [20-9-31-nevernyy-adres-404](iphone/b32-kabinet-prava-soavtora-i-chitatelya-vy/20-9-31-nevernyy-adres-404.jpg) |  |
| 21 | 9-31 Без входа: «Вход» с возвратом обратно | ✅ прошёл | 0.5 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Правка главы: пустое, длинное, эмодзи — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.5 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ✅ прошёл | 0.6 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-ves.jpg) | вставили 4830, в поле 4830; сказано: Не помещается: до 4000 знаков, сейчас 4829. Сократите или разделите на два абзаца. |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.7 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ✅ прошёл | 0.1 с | [05-11-45-glava-na-stranice-posle-pravok](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok.jpg) [05-11-45-glava-na-stranice-posle-pravok-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok-ves.jpg) |  |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ✅ Правка рассказа и главы: нет сети, длинное, двое — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.9 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ✅ прошёл | 0.3 с | [03-11-13-set-vernulas-rasskaz-sohranen](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen.jpg) [03-11-13-set-vernulas-rasskaz-sohranen-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen-ves.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ✅ прошёл | 3.5 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne.jpg) [04-11-13-glava-bez-seti-sohranit-pravka-ne-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne-ves.jpg) | А Книга: Анна ▾ O ← Оглавление ГЛАВА 1 Корни Обновляем главу после вашей правки… собираем → проверяем Пока можно читать рассказы ниже — глава появится здесь сама. Дом у реки Дом стоял у самой реки. Ве |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ Пригласить соавтора и читателя — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-priglasit-soavtora-i-chitately`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-23 Соавтор приглашён, почта скрыта звёздочками | ✅ прошёл | 0.5 с | [02-9-23-soavtor-priglashen-pochta-skryta-zv](iphone/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv.jpg) [02-9-23-soavtor-priglashen-pochta-skryta-zv-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/02-9-23-soavtor-priglashen-pochta-skryta-zv-ves.jpg) |  |
| 3 | 9-23 Своя почта: понятный отказ | ✅ прошёл | 0.1 с | [03-9-23-svoya-pochta-ponyatnyy-otkaz](iphone/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz.jpg) [03-9-23-svoya-pochta-ponyatnyy-otkaz-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/03-9-23-svoya-pochta-ponyatnyy-otkaz-ves.jpg) |  |
| 4 | 9-26 Код короче восьми знаков: подсказка с примером | ✅ прошёл | 0.3 с | [04-9-26-kod-koroche-vos-mi-znakov-podskazka](iphone/b32-kabinet-priglasit-soavtora-i-chitately/04-9-26-kod-koroche-vos-mi-znakov-podskazka.jpg) [04-9-26-kod-koroche-vos-mi-znakov-podskazka-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/04-9-26-kod-koroche-vos-mi-znakov-podskazka-ves.jpg) |  |
| 5 | 9-26 Неверный код: «Осталось попыток: 4» | ✅ прошёл | 0.4 с | [05-9-26-nevernyy-kod-ostalos-popytok-4](iphone/b32-kabinet-priglasit-soavtora-i-chitately/05-9-26-nevernyy-kod-ostalos-popytok-4.jpg) [05-9-26-nevernyy-kod-ostalos-popytok-4-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/05-9-26-nevernyy-kod-ostalos-popytok-4-ves.jpg) |  |
| 6 | 9-25 Верный код: книга в «Мои книги» | ✅ прошёл | 0.5 с | [06-9-25-vernyy-kod-kniga-v-moi-knigi](iphone/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi.jpg) [06-9-25-vernyy-kod-kniga-v-moi-knigi-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/06-9-25-vernyy-kod-kniga-v-moi-knigi-ves.jpg) |  |
| 7 | 9-23 Читатель приглашён | ✅ прошёл | 0.4 с | [07-9-23-chitatel-priglashen](iphone/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen.jpg) [07-9-23-chitatel-priglashen-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/07-9-23-chitatel-priglashen-ves.jpg) |  |
| 8 | 9-26 Код чужой почты: «Для этой почты приглашений нет» | ✅ прошёл | 0.4 с | [08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty](iphone/b32-kabinet-priglasit-soavtora-i-chitately/08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty.jpg) [08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/08-9-26-kod-chuzhoy-pochty-dlya-etoy-pochty-ves.jpg) |  |
| 9 | 9-25 Читатель принял: сказано, что он только читает | ✅ прошёл | 1.4 с | [09-9-25-chitatel-prinyal-skazano-chto-on-to](iphone/b32-kabinet-priglasit-soavtora-i-chitately/09-9-25-chitatel-prinyal-skazano-chto-on-to.jpg) [09-9-25-chitatel-prinyal-skazano-chto-on-to-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/09-9-25-chitatel-prinyal-skazano-chto-on-to-ves.jpg) |  |
| 10 | 9-23 Оба в «Участниках» с верной ролью | ✅ прошёл | 0.3 с | [10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu](iphone/b32-kabinet-priglasit-soavtora-i-chitately/10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu.jpg) [10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/10-9-23-oba-v-uchastnikah-s-vernoy-rol-yu-ves.jpg) |  |
| 11 | 9-24 «Отменить приглашение»: прежний код не подходит | ✅ прошёл | 0.9 с | [11-9-24-otmenit-priglashenie-prezhniy-kod-n](iphone/b32-kabinet-priglasit-soavtora-i-chitately/11-9-24-otmenit-priglashenie-prezhniy-kod-n.jpg) [11-9-24-otmenit-priglashenie-prezhniy-kod-n-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/11-9-24-otmenit-priglashenie-prezhniy-kod-n-ves.jpg) |  |
| 12 | 9-24 Та же почта второй раз: действует только новый код | ✅ прошёл | 1.2 с | [12-9-24-ta-zhe-pochta-vtoroy-raz-deystvuet](iphone/b32-kabinet-priglasit-soavtora-i-chitately/12-9-24-ta-zhe-pochta-vtoroy-raz-deystvuet.jpg) [12-9-24-ta-zhe-pochta-vtoroy-raz-deystvuet-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/12-9-24-ta-zhe-pochta-vtoroy-raz-deystvuet-ves.jpg) |  |
| 13 | 9-26 Пять неверных: приглашение погасло, верный код не подходит | ✅ прошёл | 2.9 с | [13-9-26-pyat-nevernyh-priglashenie-pogaslo](iphone/b32-kabinet-priglasit-soavtora-i-chitately/13-9-26-pyat-nevernyh-priglashenie-pogaslo.jpg) [13-9-26-pyat-nevernyh-priglashenie-pogaslo-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/13-9-26-pyat-nevernyh-priglashenie-pogaslo-ves.jpg) | Для этой почты приглашений нет или срок вышел. Проверьте, что вошли с той почтой, на которую пришло письмо. |
| 14 | 9-26 11-51 Код старше 7 дней: понятный отказ | ✅ прошёл | 0.9 с | [14-9-26-11-51-kod-starshe-7-dney-ponyatnyy](iphone/b32-kabinet-priglasit-soavtora-i-chitately/14-9-26-11-51-kod-starshe-7-dney-ponyatnyy.jpg) [14-9-26-11-51-kod-starshe-7-dney-ponyatnyy-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/14-9-26-11-51-kod-starshe-7-dney-ponyatnyy-ves.jpg) |  |
| 15 | 9-24 Одиннадцатое приглашение: понятный отказ | ✅ прошёл | 0.5 с | [15-9-24-odinnadcatoe-priglashenie-ponyatnyy](iphone/b32-kabinet-priglasit-soavtora-i-chitately/15-9-24-odinnadcatoe-priglashenie-ponyatnyy.jpg) [15-9-24-odinnadcatoe-priglashenie-ponyatnyy-ves](iphone/b32-kabinet-priglasit-soavtora-i-chitately/15-9-24-odinnadcatoe-priglashenie-ponyatnyy-ves.jpg) | поля приглашения: family_id,email_hmac,email_enc,code_hmac,role,invited_by,attempts,expires_at,accepted_by, автор есть |

### ✅ Род: вход был давно — iPhone, вертикально

Роль: владелец · папка `iphone/b32-rod-rod-vhod-byl-davno`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 1.0 с |  |  |
| 2 | 4-05 Код устарел, пока читали предупреждение | ✅ прошёл | 0.4 с | [02-4-05-kod-ustarel-poka-chitali-preduprezh](iphone/b32-rod-rod-vhod-byl-davno/02-4-05-kod-ustarel-poka-chitali-preduprezh.jpg) [02-4-05-kod-ustarel-poka-chitali-preduprezh-ves](iphone/b32-rod-rod-vhod-byl-davno/02-4-05-kod-ustarel-poka-chitali-preduprezh-ves.jpg) |  |
| 3 | 4-05 Код введён: та же страница, ссылка получается | ✅ прошёл | 0.3 с | [03-4-05-kod-vveden-ta-zhe-stranica-ssylka-p](iphone/b32-rod-rod-vhod-byl-davno/03-4-05-kod-vveden-ta-zhe-stranica-ssylka-p.jpg) [03-4-05-kod-vveden-ta-zhe-stranica-ssylka-p-ves](iphone/b32-rod-rod-vhod-byl-davno/03-4-05-kod-vveden-ta-zhe-stranica-ssylka-p-ves.jpg) |  |
| 4 | Семья отправила запрос | ✅ прошёл | 1.1 с |  |  |
| 5 | 4-05 «Да, это наши» со старым входом: сначала код | ✅ прошёл | 0.3 с | [05-4-05-da-eto-nashi-so-starym-vhodom-snach](iphone/b32-rod-rod-vhod-byl-davno/05-4-05-da-eto-nashi-so-starym-vhodom-snach.jpg) [05-4-05-da-eto-nashi-so-starym-vhodom-snach-ves](iphone/b32-rod-rod-vhod-byl-davno/05-4-05-da-eto-nashi-so-starym-vhodom-snach-ves.jpg) |  |
| 6 | 4-05 После кода «Да, это наши» проходит | ✅ прошёл | 0.3 с | [06-4-05-posle-koda-da-eto-nashi-prohodit](iphone/b32-rod-rod-vhod-byl-davno/06-4-05-posle-koda-da-eto-nashi-prohodit.jpg) [06-4-05-posle-koda-da-eto-nashi-prohodit-ves](iphone/b32-rod-rod-vhod-byl-davno/06-4-05-posle-koda-da-eto-nashi-prohodit-ves.jpg) |  |
| 7 | 4-05 «Выйти из Рода» со старым входом: сначала код | ✅ прошёл | 0.3 с | [07-4-05-vyyti-iz-roda-so-starym-vhodom-snac](iphone/b32-rod-rod-vhod-byl-davno/07-4-05-vyyti-iz-roda-so-starym-vhodom-snac.jpg) [07-4-05-vyyti-iz-roda-so-starym-vhodom-snac-ves](iphone/b32-rod-rod-vhod-byl-davno/07-4-05-vyyti-iz-roda-so-starym-vhodom-snac-ves.jpg) |  |
| 8 | 4-05 После кода выход проходит | ✅ прошёл | 0.3 с | [08-4-05-posle-koda-vyhod-prohodit](iphone/b32-rod-rod-vhod-byl-davno/08-4-05-posle-koda-vyhod-prohodit.jpg) [08-4-05-posle-koda-vyhod-prohodit-ves](iphone/b32-rod-rod-vhod-byl-davno/08-4-05-posle-koda-vyhod-prohodit-ves.jpg) |  |

### ✅ Род: добавить ещё одну свою книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 2.9 с |  |  |
| 2 | Вторая своя книга | ✅ прошёл | 0.3 с |  |  |
| 3 | Дядя вошёл в Род | ✅ прошёл | 3.9 с |  |  |
| 4 | 4-17 «Ваши другие книги» в настройках Рода | ✅ прошёл | 0.5 с | [04-4-17-vashi-drugie-knigi-v-nastroykah-rod](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/04-4-17-vashi-drugie-knigi-v-nastroykah-rod.jpg) [04-4-17-vashi-drugie-knigi-v-nastroykah-rod-ves](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/04-4-17-vashi-drugie-knigi-v-nastroykah-rod-ves.jpg) |  |
| 5 | 4-17 Экран добавления: предупреждение и общий человек | ✅ прошёл | 0.1 с | [05-4-17-ekran-dobavleniya-preduprezhdenie-i](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/05-4-17-ekran-dobavleniya-preduprezhdenie-i.jpg) [05-4-17-ekran-dobavleniya-preduprezhdenie-i-ves](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/05-4-17-ekran-dobavleniya-preduprezhdenie-i-ves.jpg) |  |
| 6 | 4-17 Без «Понимаю» не пускает | ✅ прошёл | 0.8 с | [06-4-17-bez-ponimayu-ne-puskaet](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/06-4-17-bez-ponimayu-ne-puskaet.jpg) [06-4-17-bez-ponimayu-ne-puskaet-ves](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/06-4-17-bez-ponimayu-ne-puskaet-ves.jpg) |  |
| 7 | 4-17 Человек только в одной книге: понятный отказ | ✅ прошёл | 0.2 с | [07-4-17-chelovek-tol-ko-v-odnoy-knige-ponya](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/07-4-17-chelovek-tol-ko-v-odnoy-knige-ponya.jpg) [07-4-17-chelovek-tol-ko-v-odnoy-knige-ponya-ves](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/07-4-17-chelovek-tol-ko-v-odnoy-knige-ponya-ves.jpg) | сказано: Выберите человека из своего древа. |
| 8 | 4-17 «Книга вошла в Род.» | ✅ прошёл | 0.6 с | [08-4-17-kniga-voshla-v-rod](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/08-4-17-kniga-voshla-v-rod.jpg) [08-4-17-kniga-voshla-v-rod-ves](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/08-4-17-kniga-voshla-v-rod-ves.jpg) |  |
| 9 | 4-17 Книга уже в Роде: сразу управление | ✅ прошёл | 0.1 с | [09-4-17-kniga-uzhe-v-rode-srazu-upravlenie](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/09-4-17-kniga-uzhe-v-rode-srazu-upravlenie.jpg) [09-4-17-kniga-uzhe-v-rode-srazu-upravlenie-ves](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/09-4-17-kniga-uzhe-v-rode-srazu-upravlenie-ves.jpg) |  |
| 10 | 4-17 У родни появились люди второй книги | ✅ прошёл | 0.5 с | [10-4-17-u-rodni-poyavilis-lyudi-vtoroy-knig](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/10-4-17-u-rodni-poyavilis-lyudi-vtoroy-knig.jpg) [10-4-17-u-rodni-poyavilis-lyudi-vtoroy-knig-ves](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/10-4-17-u-rodni-poyavilis-lyudi-vtoroy-knig-ves.jpg) |  |
| 11 | Соавтор книги из Рода | ✅ прошёл | 1.1 с |  |  |
| 12 | 4-20 Соавтор видит слой «Род» | ✅ прошёл | 0.4 с | [12-4-20-soavtor-vidit-sloy-rod](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/12-4-20-soavtor-vidit-sloy-rod.jpg) [12-4-20-soavtor-vidit-sloy-rod-ves](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/12-4-20-soavtor-vidit-sloy-rod-ves.jpg) |  |
| 13 | 4-20 У соавтора на чужой карточке нет кнопок Рода | ✅ прошёл | 0.0 с | [13-4-20-u-soavtora-na-chuzhoy-kartochke-net](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/13-4-20-u-soavtora-na-chuzhoy-kartochke-net.jpg) [13-4-20-u-soavtora-na-chuzhoy-kartochke-net-ves](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/13-4-20-u-soavtora-na-chuzhoy-kartochke-net-ves.jpg) |  |
| 14 | 4-20 У соавтора на своей карточке нет «Скрыть от Рода» | ✅ прошёл | 0.5 с | [14-4-20-u-soavtora-na-svoey-kartochke-net-s](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/14-4-20-u-soavtora-na-svoey-kartochke-net-s.jpg) [14-4-20-u-soavtora-na-svoey-kartochke-net-s-ves](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/14-4-20-u-soavtora-na-svoey-kartochke-net-s-ves.jpg) |  |
| 15 | 4-20 Соавтору управление не открывается | ✅ прошёл | 0.4 с | [15-4-20-soavtoru-upravlenie-ne-otkryvaetsya](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/15-4-20-soavtoru-upravlenie-ne-otkryvaetsya.jpg) |  |
| 16 | 4-21 По ссылке без входа: ни слоя, ни чужих имён | ✅ прошёл | 0.5 с | [16-4-21-po-ssylke-bez-vhoda-ni-sloya-ni-chu](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/16-4-21-po-ssylke-bez-vhoda-ni-sloya-ni-chu.jpg) [16-4-21-po-ssylke-bez-vhoda-ni-sloya-ni-chu-ves](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/16-4-21-po-ssylke-bez-vhoda-ni-sloya-ni-chu-ves.jpg) |  |
| 17 | 4-21 Читатель: то же | ✅ прошёл | 1.7 с | [17-4-21-chitatel-to-zhe](iphone/b32-rod-rod-dobavit-esche-odnu-svoyu-k/17-4-21-chitatel-to-zhe.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Род: исключённую семью зовёт другая — iPhone, вертикально

Роль: владелец · папка `iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 2.6 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 3.5 с |  |  |
| 3 | Сваты вошли в тот же Род | ✅ прошёл | 3.3 с |  |  |
| 4 | 4-37 «Исключить семью»: сколько людей исчезнет | ✅ прошёл | 0.9 с | [04-4-37-isklyuchit-sem-yu-skol-ko-lyudey-is](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/04-4-37-isklyuchit-sem-yu-skol-ko-lyudey-is.jpg) [04-4-37-isklyuchit-sem-yu-skol-ko-lyudey-is-ves](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/04-4-37-isklyuchit-sem-yu-skol-ko-lyudey-is-ves.jpg) |  |
| 5 | 4-15 Сватов исключили | ✅ прошёл | 0.1 с | [05-4-15-svatov-isklyuchili](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/05-4-15-svatov-isklyuchili.jpg) [05-4-15-svatov-isklyuchili-ves](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/05-4-15-svatov-isklyuchili-ves.jpg) |  |
| 6 | 4-15 Дядя зовёт сватов обратно | ✅ прошёл | 0.5 с | [06-4-15-dyadya-zovet-svatov-obratno](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/06-4-15-dyadya-zovet-svatov-obratno.jpg) [06-4-15-dyadya-zovet-svatov-obratno-ves](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/06-4-15-dyadya-zovet-svatov-obratno-ves.jpg) |  |
| 7 | Сваты отправили запрос | ✅ прошёл | 0.6 с |  |  |
| 8 | 4-15 «Эту семью раньше исключили» | ✅ прошёл | 0.6 с | [08-4-15-etu-sem-yu-ran-she-isklyuchili](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/08-4-15-etu-sem-yu-ran-she-isklyuchili.jpg) [08-4-15-etu-sem-yu-ran-she-isklyuchili-ves](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/08-4-15-etu-sem-yu-ran-she-isklyuchili-ves.jpg) |  |
| 9 | 4-15 «Создать отдельный Род» | ✅ прошёл | 0.3 с | [09-4-15-sozdat-otdel-nyy-rod](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/09-4-15-sozdat-otdel-nyy-rod.jpg) [09-4-15-sozdat-otdel-nyy-rod-ves](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/09-4-15-sozdat-otdel-nyy-rod-ves.jpg) |  |
| 10 | 4-15 Исключившая семья сватов больше не видит | ✅ прошёл | 0.4 с | [10-4-15-isklyuchivshaya-sem-ya-svatov-bol-s](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/10-4-15-isklyuchivshaya-sem-ya-svatov-bol-s.jpg) [10-4-15-isklyuchivshaya-sem-ya-svatov-bol-s-ves](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/10-4-15-isklyuchivshaya-sem-ya-svatov-bol-s-ves.jpg) |  |
| 11 | 4-15 Исключившая зовёт сама: «Да, это наши» возвращает в тот же Род | ✅ прошёл | 2.2 с | [11-4-15-isklyuchivshaya-zovet-sama-da-eto-n](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/11-4-15-isklyuchivshaya-zovet-sama-da-eto-n.jpg) [11-4-15-isklyuchivshaya-zovet-sama-da-eto-n-ves](iphone/b32-rod-rod-isklyuchennuyu-sem-yu-zove/11-4-15-isklyuchivshaya-zovet-sama-da-eto-n-ves.jpg) |  |

### ✅ Род: приглашение по шагам и запрос — iPhone, вертикально

Роль: владелец · папка `iphone/b32-rod-rod-priglashenie-po-shagam-i-z`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 4-01 «Ваш Род» без своих книг | ✅ прошёл | 1.0 с | [01-4-01-vash-rod-bez-svoih-knig](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/01-4-01-vash-rod-bez-svoih-knig.jpg) |  |
| 2 | Книга пригласившего | ✅ прошёл | 0.7 с |  |  |
| 3 | 4-01 «Ваш Род»: книга ещё не в Роде | ✅ прошёл | 0.4 с | [03-4-01-vash-rod-kniga-esche-ne-v-rode](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/03-4-01-vash-rod-kniga-esche-ne-v-rode.jpg) |  |
| 4 | 4-02 Шаг 1: «Через кого вы родня?» | ✅ прошёл | 0.1 с | [04-4-02-shag-1-cherez-kogo-vy-rodnya](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/04-4-02-shag-1-cherez-kogo-vy-rodnya.jpg) |  |
| 5 | 4-02 Шаг 1 без человека дальше не пускает | ✅ прошёл | 0.8 с | [05-4-02-shag-1-bez-cheloveka-dal-she-ne-pus](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/05-4-02-shag-1-bez-cheloveka-dal-she-ne-pus.jpg) | подсказка браузера: Select an item in the list |
| 6 | 4-02 Шаг 2: «Что увидит родня» | ✅ прошёл | 0.1 с | [06-4-02-shag-2-chto-uvidit-rodnya](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/06-4-02-shag-2-chto-uvidit-rodnya.jpg) [06-4-02-shag-2-chto-uvidit-rodnya-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/06-4-02-shag-2-chto-uvidit-rodnya-ves.jpg) |  |
| 7 | 4-02 Без «Понимаю» ссылки не дают | ✅ прошёл | 0.8 с | [07-4-02-bez-ponimayu-ssylki-ne-dayut](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/07-4-02-bez-ponimayu-ssylki-ne-dayut.jpg) [07-4-02-bez-ponimayu-ssylki-ne-dayut-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/07-4-02-bez-ponimayu-ssylki-ne-dayut-ves.jpg) |  |
| 8 | 4-02 Шаг 3: ссылка со сроком 14 дней | ✅ прошёл | 0.2 с | [08-4-02-shag-3-ssylka-so-srokom-14-dney](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/08-4-02-shag-3-ssylka-so-srokom-14-dney.jpg) [08-4-02-shag-3-ssylka-so-srokom-14-dney-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/08-4-02-shag-3-ssylka-so-srokom-14-dney-ves.jpg) |  |
| 9 | 4-04 «Скопировать ссылку»: надпись и целая ссылка | ✅ прошёл | 0.0 с | [09-4-04-skopirovat-ssylku-nadpis-i-celaya-s](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/09-4-04-skopirovat-ssylku-nadpis-i-celaya-s.jpg) [09-4-04-skopirovat-ssylku-nadpis-i-celaya-s-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/09-4-04-skopirovat-ssylku-nadpis-i-celaya-s-ves.jpg) | браузер не даёт читать буфер: проверена только надпись |
| 10 | 4-06 Ссылка без входа: ни имён, ни книги | ✅ прошёл | 0.1 с | [10-4-06-ssylka-bez-vhoda-ni-imen-ni-knigi](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/10-4-06-ssylka-bez-vhoda-ni-imen-ni-knigi.jpg) |  |
| 11 | 4-06 «У меня уже есть книга» ведёт на вход | ✅ прошёл | 0.1 с | [11-4-06-u-menya-uzhe-est-kniga-vedet-na-vho](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/11-4-06-u-menya-uzhe-est-kniga-vedet-na-vho.jpg) |  |
| 12 | 4-06 «Продолжить» ведёт на старт своей книги | ✅ прошёл | 0.3 с | [12-4-06-prodolzhit-vedet-na-start-svoey-kni](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/12-4-06-prodolzhit-vedet-na-start-svoey-kni.jpg) [12-4-06-prodolzhit-vedet-na-start-svoey-kni-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/12-4-06-prodolzhit-vedet-na-start-svoey-kni-ves.jpg) |  |
| 13 | 4-06 После своей книги — экран запроса | ✅ прошёл | 0.5 с | [13-4-06-posle-svoey-knigi-ekran-zaprosa](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/13-4-06-posle-svoey-knigi-ekran-zaprosa.jpg) [13-4-06-posle-svoey-knigi-ekran-zaprosa-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/13-4-06-posle-svoey-knigi-ekran-zaprosa-ves.jpg) |  |
| 14 | 4-09 Запрос без «Понимаю» не уходит | ✅ прошёл | 0.8 с | [14-4-09-zapros-bez-ponimayu-ne-uhodit](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/14-4-09-zapros-bez-ponimayu-ne-uhodit.jpg) [14-4-09-zapros-bez-ponimayu-ne-uhodit-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/14-4-09-zapros-bez-ponimayu-ne-uhodit-ves.jpg) |  |
| 15 | 4-09 «Запрос отправлен»: ждём ответа, чужих имён нет | ✅ прошёл | 0.2 с | [15-4-09-zapros-otpravlen-zhdem-otveta-chuzh](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/15-4-09-zapros-otpravlen-zhdem-otveta-chuzh.jpg) [15-4-09-zapros-otpravlen-zhdem-otveta-chuzh-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/15-4-09-zapros-otpravlen-zhdem-otveta-chuzh-ves.jpg) |  |
| 16 | 4-09 Ссылка погасла после запроса | ✅ прошёл | 0.1 с | [16-4-09-ssylka-pogasla-posle-zaprosa](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/16-4-09-ssylka-pogasla-posle-zaprosa.jpg) |  |
| 17 | 4-11 У пригласившего: кто просится | ✅ прошёл | 0.1 с | [17-4-11-u-priglasivshego-kto-prositsya](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/17-4-11-u-priglasivshego-kto-prositsya.jpg) [17-4-11-u-priglasivshego-kto-prositsya-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/17-4-11-u-priglasivshego-kto-prositsya-ves.jpg) |  |
| 18 | 4-13 Предупреждение сменилось: пригласившему говорят, чего ждать | ✅ прошёл | 0.1 с | [18-4-13-preduprezhdenie-smenilos-priglasivs](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/18-4-13-preduprezhdenie-smenilos-priglasivs.jpg) [18-4-13-preduprezhdenie-smenilos-priglasivs-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/18-4-13-preduprezhdenie-smenilos-priglasivs-ves.jpg) |  |
| 19 | 4-13 У просящей семьи: прочитать ещё раз | ✅ прошёл | 0.1 с | [19-4-13-u-prosyaschey-sem-i-prochitat-esche](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/19-4-13-u-prosyaschey-sem-i-prochitat-esche.jpg) [19-4-13-u-prosyaschey-sem-i-prochitat-esche-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/19-4-13-u-prosyaschey-sem-i-prochitat-esche-ves.jpg) |  |
| 20 | 4-13 «Подтвердить»: «Спасибо, подтвердили.» | ✅ прошёл | 0.2 с | [20-4-13-podtverdit-spasibo-podtverdili](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/20-4-13-podtverdit-spasibo-podtverdili.jpg) [20-4-13-podtverdit-spasibo-podtverdili-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/20-4-13-podtverdit-spasibo-podtverdili-ves.jpg) |  |
| 21 | 4-11 «Да, это наши»: «Семья вошла в ваш Род.» | ✅ прошёл | 0.4 с | [21-4-11-da-eto-nashi-sem-ya-voshla-v-vash-r](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/21-4-11-da-eto-nashi-sem-ya-voshla-v-vash-r.jpg) [21-4-11-da-eto-nashi-sem-ya-voshla-v-vash-r-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/21-4-11-da-eto-nashi-sem-ya-voshla-v-vash-r-ves.jpg) |  |
| 22 | 4-11 У новой семьи тоже две семьи и вопрос об общем предке | ✅ прошёл | 0.1 с | [22-4-11-u-novoy-sem-i-tozhe-dve-sem-i-i-vop](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/22-4-11-u-novoy-sem-i-tozhe-dve-sem-i-i-vop.jpg) [22-4-11-u-novoy-sem-i-tozhe-dve-sem-i-i-vop-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/22-4-11-u-novoy-sem-i-tozhe-dve-sem-i-i-vop-ves.jpg) |  |
| 23 | 4-22 «Кто из ваших — …?» | ✅ прошёл | 0.1 с | [23-4-22-kto-iz-vashih](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/23-4-22-kto-iz-vashih.jpg) [23-4-22-kto-iz-vashih-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/23-4-22-kto-iz-vashih-ves.jpg) |  |
| 24 | 4-22 «Позже»: вопрос остаётся | ✅ прошёл | 0.1 с | [24-4-22-pozzhe-vopros-ostaetsya](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/24-4-22-pozzhe-vopros-ostaetsya.jpg) [24-4-22-pozzhe-vopros-ostaetsya-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/24-4-22-pozzhe-vopros-ostaetsya-ves.jpg) |  |
| 25 | 4-22 «Это один и тот же человек»: карточки соединены | ✅ прошёл | 0.8 с | [25-4-22-eto-odin-i-tot-zhe-chelovek-kartoch](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/25-4-22-eto-odin-i-tot-zhe-chelovek-kartoch.jpg) [25-4-22-eto-odin-i-tot-zhe-chelovek-kartoch-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/25-4-22-eto-odin-i-tot-zhe-chelovek-kartoch-ves.jpg) |  |
| 26 | 4-22 Древа сошлись на этом человеке | ✅ прошёл | 0.5 с | [26-4-22-dreva-soshlis-na-etom-cheloveke](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/26-4-22-dreva-soshlis-na-etom-cheloveke.jpg) [26-4-22-dreva-soshlis-na-etom-cheloveke-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/26-4-22-dreva-soshlis-na-etom-cheloveke-ves.jpg) |  |
| 27 | 4-03 Книга уже в Роде: «В какой Род вы зовёте?» | ✅ прошёл | 0.1 с | [27-4-03-kniga-uzhe-v-rode-v-kakoy-rod-vy-zo](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/27-4-03-kniga-uzhe-v-rode-v-kakoy-rod-vy-zo.jpg) [27-4-03-kniga-uzhe-v-rode-v-kakoy-rod-vy-zo-ves](iphone/b32-rod-rod-priglashenie-po-shagam-i-z/27-4-03-kniga-uzhe-v-rode-v-kakoy-rod-vy-zo-ves.jpg) |  |

### ✅ Род: ссылка отозвана, просрочена, чужая, своя — iPhone, вертикально

Роль: владелец · папка `iphone/b32-rod-rod-ssylka-otozvana-prosrochen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.9 с |  |  |
| 2 | 4-03 В древе никого нет: сначала добавить человека | ✅ прошёл | 0.2 с | [02-4-03-v-dreve-nikogo-net-snachala-dobavit](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/02-4-03-v-dreve-nikogo-net-snachala-dobavit.jpg) | на экране: Человек в книге «ПР0 пустая iphone 51773317688» Дальше |
| 3 | 4-04 Новая ссылка | ✅ прошёл | 0.5 с | [03-4-04-novaya-ssylka](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/03-4-04-novaya-ssylka.jpg) [03-4-04-novaya-ssylka-ves](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/03-4-04-novaya-ssylka-ves.jpg) |  |
| 4 | 4-08 Своя же ссылка: «Это ваша ссылка» | ✅ прошёл | 0.1 с | [04-4-08-svoya-zhe-ssylka-eto-vasha-ssylka](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/04-4-08-svoya-zhe-ssylka-eto-vasha-ssylka.jpg) |  |
| 5 | 4-08 «Мои приглашения» | ✅ прошёл | 0.1 с | [05-4-08-moi-priglasheniya](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/05-4-08-moi-priglasheniya.jpg) [05-4-08-moi-priglasheniya-ves](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/05-4-08-moi-priglasheniya-ves.jpg) |  |
| 6 | 4-04 «Отозвать ссылку»: её нет в списке | ✅ прошёл | 0.1 с | [06-4-04-otozvat-ssylku-ee-net-v-spiske](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/06-4-04-otozvat-ssylku-ee-net-v-spiske.jpg) [06-4-04-otozvat-ssylku-ee-net-v-spiske-ves](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/06-4-04-otozvat-ssylku-ee-net-v-spiske-ves.jpg) |  |
| 7 | 4-07 Ссылка, у которой выйдет срок | ✅ прошёл | 0.5 с |  |  |
| 8 | 4-04 4-07 отозванная: «Ссылка больше не действует» | ✅ прошёл | 0.2 с | [08-4-04-4-07-otozvannaya-ssylka-bol-she-ne](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/08-4-04-4-07-otozvannaya-ssylka-bol-she-ne.jpg) |  |
| 9 | 4-07 просроченная: «Ссылка больше не действует» | ✅ прошёл | 0.1 с | [09-4-07-prosrochennaya-ssylka-bol-she-ne-de](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/09-4-07-prosrochennaya-ssylka-bol-she-ne-de.jpg) |  |
| 10 | 4-07 выдуманная: «Ссылка больше не действует» | ✅ прошёл | 0.1 с | [10-4-07-vydumannaya-ssylka-bol-she-ne-deyst](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/10-4-07-vydumannaya-ssylka-bol-she-ne-deyst.jpg) |  |
| 11 | 4-12 Незнакомая семья отправила запрос | ✅ прошёл | 1.3 с | [11-4-12-neznakomaya-sem-ya-otpravila-zapros](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/11-4-12-neznakomaya-sem-ya-otpravila-zapros.jpg) |  |
| 12 | 4-07 Все четыре экрана одинаковы | ✅ прошёл | 0.0 с | [12-4-07-vse-chetyre-ekrana-odinakovy](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/12-4-07-vse-chetyre-ekrana-odinakovy.jpg) | разных экранов: 2 |
| 13 | 4-12 «Не знаю этих людей»: «Запрос отклонён» | ✅ прошёл | 0.5 с | [13-4-12-ne-znayu-etih-lyudey-zapros-otklone](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/13-4-12-ne-znayu-etih-lyudey-zapros-otklone.jpg) [13-4-12-ne-znayu-etih-lyudey-zapros-otklone-ves](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/13-4-12-ne-znayu-etih-lyudey-zapros-otklone-ves.jpg) |  |
| 14 | 4-12 У просившего запрос пропал, книга как была | ✅ прошёл | 0.3 с | [14-4-12-u-prosivshego-zapros-propal-kniga-k](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/14-4-12-u-prosivshego-zapros-propal-kniga-k.jpg) [14-4-12-u-prosivshego-zapros-propal-kniga-k-ves](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/14-4-12-u-prosivshego-zapros-propal-kniga-k-ves.jpg) |  |
| 15 | 4-10 Соавтор чужой книги без своей: предлагают начать свою | ✅ прошёл | 1.5 с | [15-4-10-soavtor-chuzhoy-knigi-bez-svoey-pre](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/15-4-10-soavtor-chuzhoy-knigi-bez-svoey-pre.jpg) |  |
| 16 | 4-10 Читатель чужой книги: то же, что соавтор | ✅ прошёл | 0.1 с | [16-4-10-chitatel-chuzhoy-knigi-to-zhe-chto](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/16-4-10-chitatel-chuzhoy-knigi-to-zhe-chto.jpg) |  |
| 17 | 4-10 Соавтор открывает «Ваш Род» | ✅ прошёл | 0.1 с | [17-4-10-soavtor-otkryvaet-vash-rod](iphone/b32-rod-rod-ssylka-otozvana-prosrochen/17-4-10-soavtor-otkryvaet-vash-rod.jpg) |  |

### ✅ Род: три семьи, второй Род, исключённые — iPhone, вертикально

Роль: владелец · папка `iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга пригласившего | ✅ прошёл | 0.7 с |  |  |
| 2 | Дядя вошёл в Род | ✅ прошёл | 2.9 с |  |  |
| 3 | Книга третьей семьи | ✅ прошёл | 0.8 с |  |  |
| 4 | 4-16 Книга уже в Роде идёт во второй: что скроется | ✅ прошёл | 0.5 с | [04-4-16-kniga-uzhe-v-rode-idet-vo-vtoroy-ch](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/04-4-16-kniga-uzhe-v-rode-idet-vo-vtoroy-ch.jpg) [04-4-16-kniga-uzhe-v-rode-idet-vo-vtoroy-ch-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/04-4-16-kniga-uzhe-v-rode-idet-vo-vtoroy-ch-ves.jpg) |  |
| 5 | 4-16 «Не вступать»: вернулись, ничего не изменилось | ✅ прошёл | 0.1 с | [05-4-16-ne-vstupat-vernulis-nichego-ne-izme](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/05-4-16-ne-vstupat-vernulis-nichego-ne-izme.jpg) [05-4-16-ne-vstupat-vernulis-nichego-ne-izme-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/05-4-16-ne-vstupat-vernulis-nichego-ne-izme-ves.jpg) |  |
| 6 | 4-16 «Понятно, вступить»: запрос ушёл, семья подтвердила | ✅ прошёл | 1.3 с | [06-4-16-ponyatno-vstupit-zapros-ushel-sem-y](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/06-4-16-ponyatno-vstupit-zapros-ushel-sem-y.jpg) [06-4-16-ponyatno-vstupit-zapros-ushel-sem-y-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/06-4-16-ponyatno-vstupit-zapros-ushel-sem-y-ves.jpg) |  |
| 7 | 4-16 В первом Роде скрылось столько, сколько обещали | ✅ прошёл | 0.4 с | [07-4-16-v-pervom-rode-skrylos-stol-ko-skol](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/07-4-16-v-pervom-rode-skrylos-stol-ko-skol.jpg) [07-4-16-v-pervom-rode-skrylos-stol-ko-skol-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/07-4-16-v-pervom-rode-skrylos-stol-ko-skol-ves.jpg) | обещали 5, скрылось 5 |
| 8 | 4-16 «Ваш Род»: книга в двух Родах | ✅ прошёл | 0.1 с | [08-4-16-vash-rod-kniga-v-dvuh-rodah](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/08-4-16-vash-rod-kniga-v-dvuh-rodah.jpg) [08-4-16-vash-rod-kniga-v-dvuh-rodah-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/08-4-16-vash-rod-kniga-v-dvuh-rodah-ves.jpg) |  |
| 9 | 4-16 Общий предок второго Рода | ✅ прошёл | 0.9 с | [09-4-16-obschiy-predok-vtorogo-roda](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/09-4-16-obschiy-predok-vtorogo-roda.jpg) [09-4-16-obschiy-predok-vtorogo-roda-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/09-4-16-obschiy-predok-vtorogo-roda-ves.jpg) |  |
| 10 | 4-16 На древе: «Какой Род:» | ✅ прошёл | 0.3 с | [10-4-16-na-dreve-kakoy-rod](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/10-4-16-na-dreve-kakoy-rod.jpg) [10-4-16-na-dreve-kakoy-rod-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/10-4-16-na-dreve-kakoy-rod-ves.jpg) |  |
| 11 | 4-16 Родня двух Родов друг друга не видит | ✅ прошёл | 0.2 с | [11-4-16-rodnya-dvuh-rodov-drug-druga-ne-vid](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/11-4-16-rodnya-dvuh-rodov-drug-druga-ne-vid.jpg) [11-4-16-rodnya-dvuh-rodov-drug-druga-ne-vid-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/11-4-16-rodnya-dvuh-rodov-drug-druga-ne-vid-ves.jpg) |  |
| 12 | 4-32 В двух Родах выбора «Что видит Род» нет | ✅ прошёл | 0.5 с | [12-4-32-v-dvuh-rodah-vybora-chto-vidit-rod](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/12-4-32-v-dvuh-rodah-vybora-chto-vidit-rod.jpg) [12-4-32-v-dvuh-rodah-vybora-chto-vidit-rod-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/12-4-32-v-dvuh-rodah-vybora-chto-vidit-rod-ves.jpg) |  |
| 13 | Четвёртая семья просится к книге из двух Родов | ✅ прошёл | 1.5 с |  |  |
| 14 | 4-14 «Да, это наши»: «В какой Род войдёт эта семья?» | ✅ прошёл | 0.5 с | [14-4-14-da-eto-nashi-v-kakoy-rod-voydet-eta](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/14-4-14-da-eto-nashi-v-kakoy-rod-voydet-eta.jpg) [14-4-14-da-eto-nashi-v-kakoy-rod-voydet-eta-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/14-4-14-da-eto-nashi-v-kakoy-rod-voydet-eta-ves.jpg) | варианты: В какой Род войдёт эта семья? \| Род по линии: Степан Югай \| Род по линии: Цай Борис |
| 15 | 4-14 «Отдельный Род» предлагают на приглашении | ✅ прошёл | 0.3 с | [15-4-14-otdel-nyy-rod-predlagayut-na-prigla](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/15-4-14-otdel-nyy-rod-predlagayut-na-prigla.jpg) [15-4-14-otdel-nyy-rod-predlagayut-na-prigla-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/15-4-14-otdel-nyy-rod-predlagayut-na-prigla-ves.jpg) | на экране «В какой Род войдёт эта семья?» «Отдельного Рода» нет, только два своих |
| 16 | 4-14 Без выбора не пускает, с выбором — вошла | ✅ прошёл | 0.8 с | [16-4-14-bez-vybora-ne-puskaet-s-vyborom-vos](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/16-4-14-bez-vybora-ne-puskaet-s-vyborom-vos.jpg) [16-4-14-bez-vybora-ne-puskaet-s-vyborom-vos-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/16-4-14-bez-vybora-ne-puskaet-s-vyborom-vos-ves.jpg) |  |
| 17 | 4-14 Запроса уже нет: «Этого запроса или ссылки уже нет.» | ✅ прошёл | 0.1 с | [17-4-14-zaprosa-uzhe-net-etogo-zaprosa-ili](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/17-4-14-zaprosa-uzhe-net-etogo-zaprosa-ili.jpg) [17-4-14-zaprosa-uzhe-net-etogo-zaprosa-ili-ves](iphone/b32-rod-rod-tri-sem-i-vtoroy-rod-iskly/17-4-14-zaprosa-uzhe-net-etogo-zaprosa-ili-ves.jpg) |  |

### ✅ Свежий код, новая ссылка, возврат — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 1.0 с |  |  |
| 2 | 9-32 Удалить через 10 минут после входа: «Подтвердите, что это вы» | ✅ прошёл | 0.5 с | [02-9-32-udalit-cherez-10-minut-posle-vhoda](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda.jpg) [02-9-32-udalit-cherez-10-minut-posle-vhoda-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/02-9-32-udalit-cherez-10-minut-posle-vhoda-ves.jpg) |  |
| 3 | 9-32 Архив без свежего кода не собирается | ✅ прошёл | 0.5 с | [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet.jpg) [03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/03-9-32-arhiv-bez-svezhego-koda-ne-sobiraet-ves.jpg) |  |
| 4 | 9-32 Новая ссылка без свежего кода не выпускается | ✅ прошёл | 0.4 с | [04-9-32-novaya-ssylka-bez-svezhego-koda-ne](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne.jpg) [04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/04-9-32-novaya-ssylka-bez-svezhego-koda-ne-ves.jpg) |  |
| 5 | 9-32 Код из письма, «Подтвердить» | ✅ прошёл | 0.3 с | [05-9-32-kod-iz-pis-ma-podtverdit](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit.jpg) [05-9-32-kod-iz-pis-ma-podtverdit-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/05-9-32-kod-iz-pis-ma-podtverdit-ves.jpg) |  |
| 6 | 9-33 Без галочки ссылка не меняется | ✅ прошёл | 1.8 с | [06-9-33-bez-galochki-ssylka-ne-menyaetsya](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya.jpg) [06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/06-9-33-bez-galochki-ssylka-ne-menyaetsya-ves.jpg) |  |
| 7 | 9-33 «Выпустить новую ссылку» | ✅ прошёл | 0.2 с | [07-9-33-vypustit-novuyu-ssylku](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku.jpg) [07-9-33-vypustit-novuyu-ssylku-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/07-9-33-vypustit-novuyu-ssylku-ves.jpg) |  |
| 8 | 9-33 «Скопировать ссылку» | ✅ прошёл | 0.6 с | [08-9-33-skopirovat-ssylku](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku.jpg) [08-9-33-skopirovat-ssylku-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/08-9-33-skopirovat-ssylku-ves.jpg) |  |
| 9 | 9-33 11-49 Старая ссылка: «Эта ссылка устарела» | ✅ прошёл | 0.3 с | [09-9-33-11-49-staraya-ssylka-eta-ssylka-ust](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/09-9-33-11-49-staraya-ssylka-eta-ssylka-ust.jpg) |  |
| 10 | 9-33 Новая открывает книгу | ✅ прошёл | 0.3 с | [10-9-33-novaya-otkryvaet-knigu](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu.jpg) [10-9-33-novaya-otkryvaet-knigu-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/10-9-33-novaya-otkryvaet-knigu-ves.jpg) |  |
| 11 | 9-33 Владельцу ушло письмо о новой ссылке | ✅ прошёл | 1.5 с |  |  |
| 12 | 9-34 Заказ: «Запросить возврат», правило 14 дней | ✅ прошёл | 0.5 с | [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d.jpg) [12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/12-9-34-zakaz-zaprosit-vozvrat-pravilo-14-d-ves.jpg) |  |
| 13 | 9-34 Без причины: понятный отказ | ✅ прошёл | 0.2 с | [13-9-34-bez-prichiny-ponyatnyy-otkaz](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz.jpg) [13-9-34-bez-prichiny-ponyatnyy-otkaz-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/13-9-34-bez-prichiny-ponyatnyy-otkaz-ves.jpg) |  |
| 14 | 9-34 Заявка отправлена, у заказа пометка | ✅ прошёл | 0.6 с | [14-9-34-zayavka-otpravlena-u-zakaza-pometka](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka.jpg) [14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/14-9-34-zayavka-otpravlena-u-zakaza-pometka-ves.jpg) |  |
| 15 | 9-47 В журнале видно сотрудника: кто, когда, зачем | ✅ прошёл | 0.3 с | [15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog.jpg) [15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/15-9-47-v-zhurnale-vidno-sotrudnika-kto-kog-ves.jpg) | до сотрудника: Журнал доступа Здесь видно каждый раз, когда сотрудник сервиса открывал вашу книгу или что-то в ней менял: когда, кто по роли и зачем. Без вашего обращения мы книгу не открываем. Тут же — кто и когда ; 25 декабря в 15:59 Администратор сервиса открыл данные книги (имена, ссылки, тексты) на 60 минут — с подтверждением (книга целиком) Причина: просьба семьи 25 декабря в 15:59 Администратор сервиса выпустил новую ссылку на книгу (книга целиком) Причина: просьба семьи |
| 16 | 9-51 Чек на почту: второй раз сразу нельзя | ✅ прошёл | 0.7 с | [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel.jpg) [16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel-ves](iphone/b32-kabinet-svezhiy-kod-novaya-ssylka-vozv/16-9-51-chek-na-pochtu-vtoroy-raz-srazu-nel-ves.jpg) |  |

### ✅ Сеть пропала посреди длинной записи — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-set-propala-posredi-dlinnoy-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 9.8 с | [02-11-02-shestaya-minuta-set-propala-zapis](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ✅ прошёл | 8.7 с | [03-11-02-gotovo-i-otpravka-bez-seti](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 0.9 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.0 с |  | рассказов 1, длина 487.2 с |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ Сеть пропала при прослушивании — iPhone, вертикально

Роль: ссылка · папка `iphone/b32-zapis-set-propala-pri-proslushivanii`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-15 Глава играет | ✅ прошёл | 3.4 с | [02-11-15-glava-igraet](iphone/b32-zapis-set-propala-pri-proslushivanii/02-11-15-glava-igraet.jpg) |  |
| 3 | 11-15 Минута без сети: экран не пустой | ✅ прошёл | 30.0 с | [03-11-15-minuta-bez-seti-ekran-ne-pustoy](iphone/b32-zapis-set-propala-pri-proslushivanii/03-11-15-minuta-bez-seti-ekran-ne-pustoy.jpg) | без сети: {"t":33.219337156,"p":false,"err":0} |
| 4 | 11-15 Сеть вернулась: играет дальше с того же места | ✅ прошёл | 5.0 с | [04-11-15-set-vernulas-igraet-dal-she-s-togo](iphone/b32-zapis-set-propala-pri-proslushivanii/04-11-15-set-vernulas-igraet-dal-she-s-togo.jpg) | после: {"t":38.530729213,"p":false,"err":0} |

### ✅ Скидка Рода до и после «Да, это наши» — iPhone, вертикально

Роль: приглашённый · папка `iphone/b32-oplata-skidka-roda-do-i-posle-da-eto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 0.8 с |  |  |
| 2 | Приглашение | ✅ прошёл | 0.5 с |  |  |
| 3 | Приглашённая семья | ✅ прошёл | 0.6 с |  |  |
| 4 | 4-45 До запроса: 14 900 ₸, о скидке ни слова | ✅ прошёл | 0.2 с | [04-4-45-do-zaprosa-14-900-o-skidke-ni-slova](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/04-4-45-do-zaprosa-14-900-o-skidke-ni-slova.jpg) [04-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/04-4-45-do-zaprosa-14-900-o-skidke-ni-slova-ves.jpg) |  |
| 5 | 4-45 Запрос ждёт: цена та же, сказано, что будет | ✅ прошёл | 0.6 с | [05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch.jpg) [05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/05-4-45-zapros-zhdet-cena-ta-zhe-skazano-ch-ves.jpg) | Ждёте подтверждения Рода? После него книга будет на 20 % дешевле. Оплатите сейчас — вернём разницу зачётом на сказку, язык или печать. Зачёт появится, если подтверждение придёт в течение 14 дней после оплаты и скидка Рода ещё будет действовать: её получают не больше 5 семей за год. |
| 6 | 4-45 «Да, это наши», пока экран открыт: новая сумма | ✅ прошёл | 0.6 с | [06-4-45-da-eto-nashi-poka-ekran-otkryt-nova](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/06-4-45-da-eto-nashi-poka-ekran-otkryt-nova.jpg) [06-4-45-da-eto-nashi-poka-ekran-otkryt-nova-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/06-4-45-da-eto-nashi-poka-ekran-otkryt-nova-ves.jpg) |  |
| 7 | 4-45 «Тариф и покупки»: −20 % | ✅ прошёл | 0.1 с | [07-4-45-tarif-i-pokupki-20](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/07-4-45-tarif-i-pokupki-20.jpg) [07-4-45-tarif-i-pokupki-20-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/07-4-45-tarif-i-pokupki-20-ves.jpg) |  |
| 8 | 4-45 Оплачено ровно 11 920 ₸ | ✅ прошёл | 0.5 с | [08-4-45-oplacheno-rovno-11-920](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/08-4-45-oplacheno-rovno-11-920.jpg) [08-4-45-oplacheno-rovno-11-920-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/08-4-45-oplacheno-rovno-11-920-ves.jpg) |  |
| 9 | 4-45 Второй раз скидки нет | ✅ прошёл | 0.2 с | [09-4-45-vtoroy-raz-skidki-net](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/09-4-45-vtoroy-raz-skidki-net.jpg) [09-4-45-vtoroy-raz-skidki-net-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/09-4-45-vtoroy-raz-skidki-net-ves.jpg) |  |
| 10 | 4-48 Пригласившим для второй книги: обычная скидка на вторую книгу, о Роде ни слова | ✅ прошёл | 0.2 с | [10-4-48-priglasivshim-dlya-vtoroy-knigi-oby](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/10-4-48-priglasivshim-dlya-vtoroy-knigi-oby.jpg) [10-4-48-priglasivshim-dlya-vtoroy-knigi-oby-ves](iphone/b32-oplata-skidka-roda-do-i-posle-da-eto/10-4-48-priglasivshim-dlya-vtoroy-knigi-oby-ves.jpg) | итог: 11 920 ₸ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Смена почты: верные коды — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-smena-pochty-vernye-kody`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.9 с |  |  |
| 2 | 9-20 Оба кода верные: почта новая | ✅ прошёл | 0.5 с | [02-9-20-oba-koda-vernye-pochta-novaya](iphone/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya.jpg) [02-9-20-oba-koda-vernye-pochta-novaya-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/02-9-20-oba-koda-vernye-pochta-novaya-ves.jpg) |  |
| 3 | 9-20 Остальные устройства вышли | ✅ прошёл | 0.1 с |  |  |
| 4 | 9-20 По старой почте книг не видно | ✅ прошёл | 1.0 с | [04-9-20-po-staroy-pochte-knig-ne-vidno](iphone/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno.jpg) [04-9-20-po-staroy-pochte-knig-ne-vidno-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/04-9-20-po-staroy-pochte-knig-ne-vidno-ves.jpg) |  |
| 5 | 9-21 Почта вернула письмо: «смените адрес» | ✅ прошёл | 0.1 с | [05-9-21-pochta-vernula-pis-mo-smenite-adres](iphone/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres.jpg) [05-9-21-pochta-vernula-pis-mo-smenite-adres-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/05-9-21-pochta-vernula-pis-mo-smenite-adres-ves.jpg) |  |
| 6 | 9-19 «Да, выйти везде»: просит вход | ✅ прошёл | 0.1 с | [06-9-19-da-vyyti-vezde-prosit-vhod](iphone/b32-akkaunt-smena-pochty-vernye-kody/06-9-19-da-vyyti-vezde-prosit-vhod.jpg) |  |
| 7 | 9-20 Вход по новой почте: книги на месте | ✅ прошёл | 1.0 с | [07-9-20-vhod-po-novoy-pochte-knigi-na-meste](iphone/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste.jpg) [07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves](iphone/b32-akkaunt-smena-pochty-vernye-kody/07-9-20-vhod-po-novoy-pochte-knigi-na-meste-ves.jpg) |  |

### ❌ Сохранить книгу: владелец по ссылке — iPhone, вертикально

Роль: ссылка · папка `iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 9-11 Полоска «Сделать меня владельцем» | ✅ прошёл | 0.2 с | [01-9-11-poloska-sdelat-menya-vladel-cem](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem.jpg) [01-9-11-poloska-sdelat-menya-vladel-cem-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/01-9-11-poloska-sdelat-menya-vladel-cem-ves.jpg) |  |
| 2 | 9-11 «Сохранить книгу» в шапке: зачем это | ✅ прошёл | 0.1 с | [02-9-11-sohranit-knigu-v-shapke-zachem-eto](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto.jpg) [02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/02-9-11-sohranit-knigu-v-shapke-zachem-eto-ves.jpg) |  |
| 3 | 9-11 Почта для книги | ✅ прошёл | 0.3 с | [03-9-11-pochta-dlya-knigi](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi.jpg) [03-9-11-pochta-dlya-knigi-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/03-9-11-pochta-dlya-knigi-ves.jpg) |  |
| 4 | 9-11 Код принят: книга в «Мои книги», роль «владелец» | ✅ прошёл | 0.1 с | [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v.jpg) [04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/04-9-11-kod-prinyat-kniga-v-moi-knigi-rol-v-ves.jpg) |  |
| 5 | 9-12 Своя книга ещё раз: «Эта книга уже в вашем аккаунте.» | ✅ прошёл | 0.1 с | [05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/05-9-12-svoya-kniga-esche-raz-eta-kniga-uzh.jpg) |  |
| 6 | 9-13 С другого телефона: «У книги появился владелец» | ✅ прошёл | 0.3 с | [06-9-13-s-drugogo-telefona-u-knigi-poyavils](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils.jpg) [06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/06-9-13-s-drugogo-telefona-u-knigi-poyavils-ves.jpg) | ссылок в полоске: 0 |
| 7 | 9-13 «Напишите нам» — есть куда нажать | ❌ упал | 20.0 с | [07-9-13-napishite-nam-est-kuda-nazhat-upal](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-upal.jpg) [07-9-13-napishite-nam-est-kuda-nazhat-upal-ves](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/07-9-13-napishite-nam-est-kuda-nazhat-upal-ves.jpg) |  |
| 8 | 9-11 Ссылка семьи работает как раньше | ✅ прошёл | 0.0 с |  |  |
| 9 | 9-13 Через 14 дней полоски нет | ✅ прошёл | 0.2 с |  |  |
| 10 | 9-12 Книга с владельцем: «У этой книги уже есть владелец» | ✅ прошёл | 0.1 с | [10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh](iphone/b32-akkaunt-sohranit-knigu-vladelec-po-ssy/10-9-12-kniga-s-vladel-cem-u-etoy-knigi-uzh.jpg) |  |

### ✅ Старая книга без владельца — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-semya-staraya-kniga-bez-vladel-ca`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга без почты | ✅ прошёл | 0.7 с |  |  |
| 2 | 3-46 Древо работает, переключателя нет | ✅ прошёл | 0.3 с | [02-3-46-drevo-rabotaet-pereklyuchatelya-net](iphone/b32-semya-staraya-kniga-bez-vladel-ca/02-3-46-drevo-rabotaet-pereklyuchatelya-net.jpg) [02-3-46-drevo-rabotaet-pereklyuchatelya-net-ves](iphone/b32-semya-staraya-kniga-bez-vladel-ca/02-3-46-drevo-rabotaet-pereklyuchatelya-net-ves.jpg) |  |
| 3 | 3-46 Правится как раньше: добавить человека | ✅ прошёл | 0.2 с | [03-3-46-pravitsya-kak-ran-she-dobavit-chelo](iphone/b32-semya-staraya-kniga-bez-vladel-ca/03-3-46-pravitsya-kak-ran-she-dobavit-chelo.jpg) [03-3-46-pravitsya-kak-ran-she-dobavit-chelo-ves](iphone/b32-semya-staraya-kniga-bez-vladel-ca/03-3-46-pravitsya-kak-ran-she-dobavit-chelo-ves.jpg) |  |

### ✅ Удалить аккаунт — iPhone, вертикально

Роль: владелец · папка `iphone/b32-akkaunt-udalit-akkaunt`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 9-45 Владельцу: сначала передать или удалить книгу | ✅ прошёл | 0.2 с | [02-9-45-vladel-cu-snachala-peredat-ili-udal](iphone/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal.jpg) [02-9-45-vladel-cu-snachala-peredat-ili-udal-ves](iphone/b32-akkaunt-udalit-akkaunt/02-9-45-vladel-cu-snachala-peredat-ili-udal-ves.jpg) |  |
| 3 | 9-45 Ссылка «передать» ведёт к передаче книги | ✅ прошёл | 0.1 с | [03-9-45-ssylka-peredat-vedet-k-peredache-kn](iphone/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn.jpg) [03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves](iphone/b32-akkaunt-udalit-akkaunt/03-9-45-ssylka-peredat-vedet-k-peredache-kn-ves.jpg) |  |
| 4 | 9-39 Книга передана соавтору | ✅ прошёл | 0.8 с | [04-9-39-kniga-peredana-soavtoru](iphone/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru.jpg) [04-9-39-kniga-peredana-soavtoru-ves](iphone/b32-akkaunt-udalit-akkaunt/04-9-39-kniga-peredana-soavtoru-ves.jpg) |  |
| 5 | 9-45 Без галочки не удаляет | ✅ прошёл | 1.4 с | [05-9-45-bez-galochki-ne-udalyaet](iphone/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet.jpg) [05-9-45-bez-galochki-ne-udalyaet-ves](iphone/b32-akkaunt-udalit-akkaunt/05-9-45-bez-galochki-ne-udalyaet-ves.jpg) |  |
| 6 | 9-45 Вход давно: сначала код | ✅ прошёл | 0.1 с | [06-9-45-vhod-davno-snachala-kod](iphone/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod.jpg) [06-9-45-vhod-davno-snachala-kod-ves](iphone/b32-akkaunt-udalit-akkaunt/06-9-45-vhod-davno-snachala-kod-ves.jpg) |  |
| 7 | 9-45 Аккаунт удалён | ✅ прошёл | 2.1 с | [07-9-45-akkaunt-udalen](iphone/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen.jpg) [07-9-45-akkaunt-udalen-ves](iphone/b32-akkaunt-udalit-akkaunt/07-9-45-akkaunt-udalen-ves.jpg) |  |
| 8 | 9-45 Кабинет закрыт, книга у нового владельца цела | ✅ прошёл | 0.4 с | [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade](iphone/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade.jpg) [08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves](iphone/b32-akkaunt-udalit-akkaunt/08-9-45-kabinet-zakryt-kniga-u-novogo-vlade-ves.jpg) |  |
| 9 | 9-46 Вход той же почтой: пустой аккаунт | ✅ прошёл | 0.9 с | [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt](iphone/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt.jpg) [09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves](iphone/b32-akkaunt-udalit-akkaunt/09-9-46-vhod-toy-zhe-pochtoy-pustoy-akkaunt-ves.jpg) |  |

### ✅ Удалить книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b32-kabinet-udalit-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 2.7 с |  |  |
| 2 | Соседняя книга | ✅ прошёл | 1.3 с |  |  |
| 3 | 9-42 Без галочки не удаляет | ✅ прошёл | 1.4 с | [03-9-42-bez-galochki-ne-udalyaet](iphone/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet.jpg) [03-9-42-bez-galochki-ne-udalyaet-ves](iphone/b32-kabinet-udalit-knigu/03-9-42-bez-galochki-ne-udalyaet-ves.jpg) |  |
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

### ✅ Фото рассказчика: страница книги и древо — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-foto-rasskazchika-stranica-kni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 0.9 с |  |  |
| 2 | 3-26 Фото рассказчика на странице книги | ✅ прошёл | 0.4 с | [02-3-26-foto-rasskazchika-na-stranice-knigi](iphone/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi.jpg) [02-3-26-foto-rasskazchika-na-stranice-knigi-ves](iphone/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi-ves.jpg) |  |
| 3 | 3-26 То же фото у рассказчика на древе | ✅ прошёл | 0.3 с | [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve](iphone/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve.jpg) [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves](iphone/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves.jpg) |  |
| 4 | 3-26 Файл не картинка: понятный отказ на странице книги | ✅ прошёл | 0.4 с | [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na](iphone/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na.jpg) [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves](iphone/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves.jpg) |  |

### ✅ PDF с древом семьи — iPhone, вертикально

Роль: владелец · папка `iphone/b32-semya-pdf-s-drevom-sem-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Бабушкина книга | ✅ прошёл | 1.1 с |  |  |
| 2 | Дедушкина книга | ✅ прошёл | 0.1 с |  |  |
| 3 | Книга чужой родни | ✅ прошёл | 0.1 с |  |  |
| 4 | 3-50 Галочка «Добавить древо семьи» | ✅ прошёл | 0.3 с | [04-3-50-galochka-dobavit-drevo-sem-i](iphone/b32-semya-pdf-s-drevom-sem-i/04-3-50-galochka-dobavit-drevo-sem-i.jpg) [04-3-50-galochka-dobavit-drevo-sem-i-ves](iphone/b32-semya-pdf-s-drevom-sem-i/04-3-50-galochka-dobavit-drevo-sem-i-ves.jpg) |  |
| 5 | 3-50 «Собрать PDF с древом семьи»: файл с датой и страницами | ✅ прошёл | 0.4 с | [05-3-50-sobrat-pdf-s-drevom-sem-i-fayl-s-da](iphone/b32-semya-pdf-s-drevom-sem-i/05-3-50-sobrat-pdf-s-drevom-sem-i-fayl-s-da.jpg) [05-3-50-sobrat-pdf-s-drevom-sem-i-fayl-s-da-ves](iphone/b32-semya-pdf-s-drevom-sem-i/05-3-50-sobrat-pdf-s-drevom-sem-i-fayl-s-da-ves.jpg) | PDF с древом семьи Собран 25 декабря в 15:57, 6 стр. Сам он не меняется: появились новые родные — соберите ещё раз. Открыть с древом (PDF) Скачать с древом |
| 6 | 3-50 Обычный PDF прежний; файл с древом другой | ✅ прошёл | 0.3 с | [06-pdf-str-01](iphone/b32-semya-pdf-s-drevom-sem-i/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b32-semya-pdf-s-drevom-sem-i/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b32-semya-pdf-s-drevom-sem-i/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b32-semya-pdf-s-drevom-sem-i/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b32-semya-pdf-s-drevom-sem-i/06-pdf-str-05.jpg) [06-pdf-str-06](iphone/b32-semya-pdf-s-drevom-sem-i/06-pdf-str-06.jpg) | PDF: страниц 6 |
| 7 | 3-51 Книги не связаны: файл не собирается, есть ссылка | ✅ прошёл | 0.6 с | [07-3-51-knigi-ne-svyazany-fayl-ne-sobiraets](iphone/b32-semya-pdf-s-drevom-sem-i/07-3-51-knigi-ne-svyazany-fayl-ne-sobiraets.jpg) [07-3-51-knigi-ne-svyazany-fayl-ne-sobiraets-ves](iphone/b32-semya-pdf-s-drevom-sem-i/07-3-51-knigi-ne-svyazany-fayl-ne-sobiraets-ves.jpg) | Другие ваши книги пока не связаны с этой, поэтому древо вышло бы таким же, как в обычной книге. Свяжите книги и попробуйте снова. Как связаны книги |
| 8 | 3-52 По ссылке без входа: ни галочки, ни файла | ✅ прошёл | 0.3 с | [08-3-52-po-ssylke-bez-vhoda-ni-galochki-ni](iphone/b32-semya-pdf-s-drevom-sem-i/08-3-52-po-ssylke-bez-vhoda-ni-galochki-ni.jpg) [08-3-52-po-ssylke-bez-vhoda-ni-galochki-ni-ves](iphone/b32-semya-pdf-s-drevom-sem-i/08-3-52-po-ssylke-bez-vhoda-ni-galochki-ni-ves.jpg) |  |
| 9 | 3-52 По ссылке без входа: нет «Писать так…» | ✅ прошёл | 0.8 с | [09-3-52-po-ssylke-bez-vhoda-net-pisat-tak](iphone/b32-semya-pdf-s-drevom-sem-i/09-3-52-po-ssylke-bez-vhoda-net-pisat-tak.jpg) [09-3-52-po-ssylke-bez-vhoda-net-pisat-tak-ves](iphone/b32-semya-pdf-s-drevom-sem-i/09-3-52-po-ssylke-bez-vhoda-net-pisat-tak-ves.jpg) |  |
| 10 | 3-52 Соавтор: ни галочки, ни файла | ✅ прошёл | 0.2 с | [10-3-52-soavtor-ni-galochki-ni-fayla](iphone/b32-semya-pdf-s-drevom-sem-i/10-3-52-soavtor-ni-galochki-ni-fayla.jpg) [10-3-52-soavtor-ni-galochki-ni-fayla-ves](iphone/b32-semya-pdf-s-drevom-sem-i/10-3-52-soavtor-ni-galochki-ni-fayla-ves.jpg) |  |
| 11 | 3-52 Соавтор: нет «Писать так…» | ✅ прошёл | 0.7 с | [11-3-52-soavtor-net-pisat-tak](iphone/b32-semya-pdf-s-drevom-sem-i/11-3-52-soavtor-net-pisat-tak.jpg) [11-3-52-soavtor-net-pisat-tak-ves](iphone/b32-semya-pdf-s-drevom-sem-i/11-3-52-soavtor-net-pisat-tak-ves.jpg) |  |
| 12 | 3-52 Читатель: ни галочки, ни файла | ✅ прошёл | 0.2 с | [12-3-52-chitatel-ni-galochki-ni-fayla](iphone/b32-semya-pdf-s-drevom-sem-i/12-3-52-chitatel-ni-galochki-ni-fayla.jpg) [12-3-52-chitatel-ni-galochki-ni-fayla-ves](iphone/b32-semya-pdf-s-drevom-sem-i/12-3-52-chitatel-ni-galochki-ni-fayla-ves.jpg) |  |
| 13 | 3-52 Читатель: нет «Писать так…» | ✅ прошёл | 0.8 с | [13-3-52-chitatel-net-pisat-tak](iphone/b32-semya-pdf-s-drevom-sem-i/13-3-52-chitatel-net-pisat-tak.jpg) [13-3-52-chitatel-net-pisat-tak-ves](iphone/b32-semya-pdf-s-drevom-sem-i/13-3-52-chitatel-net-pisat-tak-ves.jpg) |  |
