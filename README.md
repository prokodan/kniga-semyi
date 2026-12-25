# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51794468453
- **Место:** mock
- **Версия продукта:** d6fbc4b
- **Сценарии с ветки:** pr2/progon-rodnya
- **Сценарий × устройство:** 9, прошло 7, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| PDF без древа семьи: имена выключены | android | 2. 3-53 Страница PDF: галочки «Добавить древо семьи» нет | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: /Собрать/ }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/02-3-53-stranica-pdf-galochki-dobavit-drevo-upal.jpg |
| PDF без древа семьи: имена выключены | iphone | 2. 3-53 Страница PDF: галочки «Добавить древо семьи» нет | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: /Собрать/ }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/02-3-53-stranica-pdf-galochki-dobavit-drevo-upal.jpg |

## Все шаги

### ✅ Оплата без скидки Рода — Телефон Android, вертикально

Роль: приглашённый · папка `android/b32-bez-menu-oplata-bez-skidki-roda`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 1.5 с |  |  |
| 2 | Приглашённая семья | ✅ прошёл | 1.0 с |  |  |
| 3 | 4-49 «Да, это наши»: Род работает | ✅ прошёл | 0.9 с | [03-4-49-da-eto-nashi-rod-rabotaet](android/b32-bez-menu-oplata-bez-skidki-roda/03-4-49-da-eto-nashi-rod-rabotaet.jpg) [03-4-49-da-eto-nashi-rod-rabotaet-ves](android/b32-bez-menu-oplata-bez-skidki-roda/03-4-49-da-eto-nashi-rod-rabotaet-ves.jpg) |  |
| 4 | 4-49 Оплата: 14 900 ₸, ни скидки, ни зачёта | ✅ прошёл | 0.2 с | [04-4-49-oplata-14-900-ni-skidki-ni-zacheta](android/b32-bez-menu-oplata-bez-skidki-roda/04-4-49-oplata-14-900-ni-skidki-ni-zacheta.jpg) [04-4-49-oplata-14-900-ni-skidki-ni-zacheta-ves](android/b32-bez-menu-oplata-bez-skidki-roda/04-4-49-oplata-14-900-ni-skidki-ni-zacheta-ves.jpg) |  |
| 5 | 4-49 «Тариф и покупки»: то же | ✅ прошёл | 0.2 с | [05-4-49-tarif-i-pokupki-to-zhe](android/b32-bez-menu-oplata-bez-skidki-roda/05-4-49-tarif-i-pokupki-to-zhe.jpg) [05-4-49-tarif-i-pokupki-to-zhe-ves](android/b32-bez-menu-oplata-bez-skidki-roda/05-4-49-tarif-i-pokupki-to-zhe-ves.jpg) |  |
| 6 | 4-49 Заказ на 14 900 ₸ | ✅ прошёл | 0.4 с | [06-4-49-zakaz-na-14-900](android/b32-bez-menu-oplata-bez-skidki-roda/06-4-49-zakaz-na-14-900.jpg) [06-4-49-zakaz-na-14-900-ves](android/b32-bez-menu-oplata-bez-skidki-roda/06-4-49-zakaz-na-14-900-ves.jpg) |  |

### ✅ Оплата без скидки Рода — Компьютер

Роль: приглашённый · папка `desktop/b32-bez-menu-oplata-bez-skidki-roda`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 2.2 с |  |  |
| 2 | Приглашённая семья | ✅ прошёл | 1.1 с |  |  |
| 3 | 4-49 «Да, это наши»: Род работает | ✅ прошёл | 1.1 с | [03-4-49-da-eto-nashi-rod-rabotaet](desktop/b32-bez-menu-oplata-bez-skidki-roda/03-4-49-da-eto-nashi-rod-rabotaet.jpg) [03-4-49-da-eto-nashi-rod-rabotaet-ves](desktop/b32-bez-menu-oplata-bez-skidki-roda/03-4-49-da-eto-nashi-rod-rabotaet-ves.jpg) |  |
| 4 | 4-49 Оплата: 14 900 ₸, ни скидки, ни зачёта | ✅ прошёл | 0.2 с | [04-4-49-oplata-14-900-ni-skidki-ni-zacheta](desktop/b32-bez-menu-oplata-bez-skidki-roda/04-4-49-oplata-14-900-ni-skidki-ni-zacheta.jpg) [04-4-49-oplata-14-900-ni-skidki-ni-zacheta-ves](desktop/b32-bez-menu-oplata-bez-skidki-roda/04-4-49-oplata-14-900-ni-skidki-ni-zacheta-ves.jpg) |  |
| 5 | 4-49 «Тариф и покупки»: то же | ✅ прошёл | 0.2 с | [05-4-49-tarif-i-pokupki-to-zhe](desktop/b32-bez-menu-oplata-bez-skidki-roda/05-4-49-tarif-i-pokupki-to-zhe.jpg) [05-4-49-tarif-i-pokupki-to-zhe-ves](desktop/b32-bez-menu-oplata-bez-skidki-roda/05-4-49-tarif-i-pokupki-to-zhe-ves.jpg) |  |
| 6 | 4-49 Заказ на 14 900 ₸ | ✅ прошёл | 0.5 с | [06-4-49-zakaz-na-14-900](desktop/b32-bez-menu-oplata-bez-skidki-roda/06-4-49-zakaz-na-14-900.jpg) [06-4-49-zakaz-na-14-900-ves](desktop/b32-bez-menu-oplata-bez-skidki-roda/06-4-49-zakaz-na-14-900-ves.jpg) |  |

### ✅ Оплата без скидки Рода — iPhone, вертикально

Роль: приглашённый · папка `iphone/b32-bez-menu-oplata-bez-skidki-roda`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 1.8 с |  |  |
| 2 | Приглашённая семья | ✅ прошёл | 1.7 с |  |  |
| 3 | 4-49 «Да, это наши»: Род работает | ✅ прошёл | 0.8 с | [03-4-49-da-eto-nashi-rod-rabotaet](iphone/b32-bez-menu-oplata-bez-skidki-roda/03-4-49-da-eto-nashi-rod-rabotaet.jpg) [03-4-49-da-eto-nashi-rod-rabotaet-ves](iphone/b32-bez-menu-oplata-bez-skidki-roda/03-4-49-da-eto-nashi-rod-rabotaet-ves.jpg) |  |
| 4 | 4-49 Оплата: 14 900 ₸, ни скидки, ни зачёта | ✅ прошёл | 0.2 с | [04-4-49-oplata-14-900-ni-skidki-ni-zacheta](iphone/b32-bez-menu-oplata-bez-skidki-roda/04-4-49-oplata-14-900-ni-skidki-ni-zacheta.jpg) [04-4-49-oplata-14-900-ni-skidki-ni-zacheta-ves](iphone/b32-bez-menu-oplata-bez-skidki-roda/04-4-49-oplata-14-900-ni-skidki-ni-zacheta-ves.jpg) |  |
| 5 | 4-49 «Тариф и покупки»: то же | ✅ прошёл | 0.2 с | [05-4-49-tarif-i-pokupki-to-zhe](iphone/b32-bez-menu-oplata-bez-skidki-roda/05-4-49-tarif-i-pokupki-to-zhe.jpg) [05-4-49-tarif-i-pokupki-to-zhe-ves](iphone/b32-bez-menu-oplata-bez-skidki-roda/05-4-49-tarif-i-pokupki-to-zhe-ves.jpg) |  |
| 6 | 4-49 Заказ на 14 900 ₸ | ✅ прошёл | 0.5 с | [06-4-49-zakaz-na-14-900](iphone/b32-bez-menu-oplata-bez-skidki-roda/06-4-49-zakaz-na-14-900.jpg) [06-4-49-zakaz-na-14-900-ves](iphone/b32-bez-menu-oplata-bez-skidki-roda/06-4-49-zakaz-na-14-900-ves.jpg) |  |

### ✅ Прежний кабинет: книги, настройки, архив, письма — Телефон Android, вертикально

Роль: владелец · папка `android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две книги владельца | ✅ прошёл | 1.6 с |  |  |
| 2 | 3-07 «Мои книги»: прежний простой список | ✅ прошёл | 0.2 с | [02-3-07-moi-knigi-prezhniy-prostoy-spisok](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/02-3-07-moi-knigi-prezhniy-prostoy-spisok.jpg) [02-3-07-moi-knigi-prezhniy-prostoy-spisok-ves](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/02-3-07-moi-knigi-prezhniy-prostoy-spisok-ves.jpg) | ПР-Родня и аккаунт вторая android 51794468453 Вы — владелец Открыть книгу Участники, оплата, архив и удаление ПР-Родня и аккаунт первая android 51794468453 Вы — владелец Открыть книгу Участники, оплата, архив и удаление Создать ещё книгу |
| 3 | 3-07 «Открыть книгу» ведёт в книгу | ✅ прошёл | 0.1 с | [03-3-07-otkryt-knigu-vedet-v-knigu](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/03-3-07-otkryt-knigu-vedet-v-knigu.jpg) [03-3-07-otkryt-knigu-vedet-v-knigu-ves](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/03-3-07-otkryt-knigu-vedet-v-knigu-ves.jpg) |  |
| 4 | 9-16 «Настройки», «Покупки», передача: страницы нет | ✅ прошёл | 0.2 с | [04-9-16-nastroyki-pokupki-peredacha-stranic](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/04-9-16-nastroyki-pokupki-peredacha-stranic.jpg) | /account/settings 404 · /account/orders 404 · /account/transfer/… 404 |
| 5 | 9-16 В кабинете книги нет «Передать книгу» | ✅ прошёл | 0.1 с | [05-9-16-v-kabinete-knigi-net-peredat-knigu](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/05-9-16-v-kabinete-knigi-net-peredat-knigu.jpg) [05-9-16-v-kabinete-knigi-net-peredat-knigu-ves](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/05-9-16-v-kabinete-knigi-net-peredat-knigu-ves.jpg) |  |
| 6 | 9-52 Переключателя напоминаний нет ни в кабинете, ни на своей странице | ✅ прошёл | 0.1 с | [06-9-52-pereklyuchatelya-napominaniy-net-ni](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/06-9-52-pereklyuchatelya-napominaniy-net-ni.jpg) [06-9-52-pereklyuchatelya-napominaniy-net-ni-ves](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/06-9-52-pereklyuchatelya-napominaniy-net-ni-ves.jpg) |  |
| 7 | 9-52 Неделя без записи: напоминаний нет, код и чек приходят | ✅ прошёл | 7.2 с | [07-9-52-nedelya-bez-zapisi-napominaniy-net](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/07-9-52-nedelya-bez-zapisi-napominaniy-net.jpg) [07-9-52-nedelya-bez-zapisi-napominaniy-net-ves](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/07-9-52-nedelya-bez-zapisi-napominaniy-net-ves.jpg) | письма: login_code, owner_claimed, owner_claimed, receipt |
| 8 | 9-38 «Собрать архив» одним проходом | ✅ прошёл | 0.8 с | [08-9-38-sobrat-arhiv-odnim-prohodom](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/08-9-38-sobrat-arhiv-odnim-prohodom.jpg) [08-9-38-sobrat-arhiv-odnim-prohodom-ves](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/08-9-38-sobrat-arhiv-odnim-prohodom-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов. |
| 9 | 9-38 PDF небольшой книги: кнопка не зависает | ✅ прошёл | 0.6 с | [09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi.jpg) [09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-ves](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-ves.jpg) [09-pdf-str-01](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-pdf-str-01.jpg) [09-pdf-str-02](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-pdf-str-02.jpg) [09-pdf-str-03](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-pdf-str-03.jpg) [09-pdf-str-04](android/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-pdf-str-04.jpg) | заданий book.pdf в очереди: 0; PDF: страниц 4 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Прежний кабинет: книги, настройки, архив, письма — Компьютер

Роль: владелец · папка `desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две книги владельца | ✅ прошёл | 2.4 с |  |  |
| 2 | 3-07 «Мои книги»: прежний простой список | ✅ прошёл | 0.3 с | [02-3-07-moi-knigi-prezhniy-prostoy-spisok](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/02-3-07-moi-knigi-prezhniy-prostoy-spisok.jpg) [02-3-07-moi-knigi-prezhniy-prostoy-spisok-ves](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/02-3-07-moi-knigi-prezhniy-prostoy-spisok-ves.jpg) | ПР-Родня и аккаунт вторая desktop 51794468453 Вы — владелец Открыть книгу Участники, оплата, архив и удаление ПР-Родня и аккаунт первая desktop 51794468453 Вы — владелец Открыть книгу Участники, оплата, архив и удаление Создать ещё книгу |
| 3 | 3-07 «Открыть книгу» ведёт в книгу | ✅ прошёл | 0.1 с | [03-3-07-otkryt-knigu-vedet-v-knigu](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/03-3-07-otkryt-knigu-vedet-v-knigu.jpg) [03-3-07-otkryt-knigu-vedet-v-knigu-ves](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/03-3-07-otkryt-knigu-vedet-v-knigu-ves.jpg) |  |
| 4 | 9-16 «Настройки», «Покупки», передача: страницы нет | ✅ прошёл | 0.2 с | [04-9-16-nastroyki-pokupki-peredacha-stranic](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/04-9-16-nastroyki-pokupki-peredacha-stranic.jpg) | /account/settings 404 · /account/orders 404 · /account/transfer/… 404 |
| 5 | 9-16 В кабинете книги нет «Передать книгу» | ✅ прошёл | 0.1 с | [05-9-16-v-kabinete-knigi-net-peredat-knigu](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/05-9-16-v-kabinete-knigi-net-peredat-knigu.jpg) [05-9-16-v-kabinete-knigi-net-peredat-knigu-ves](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/05-9-16-v-kabinete-knigi-net-peredat-knigu-ves.jpg) |  |
| 6 | 9-52 Переключателя напоминаний нет ни в кабинете, ни на своей странице | ✅ прошёл | 0.1 с | [06-9-52-pereklyuchatelya-napominaniy-net-ni](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/06-9-52-pereklyuchatelya-napominaniy-net-ni.jpg) [06-9-52-pereklyuchatelya-napominaniy-net-ni-ves](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/06-9-52-pereklyuchatelya-napominaniy-net-ni-ves.jpg) |  |
| 7 | 9-52 Неделя без записи: напоминаний нет, код и чек приходят | ✅ прошёл | 7.3 с | [07-9-52-nedelya-bez-zapisi-napominaniy-net](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/07-9-52-nedelya-bez-zapisi-napominaniy-net.jpg) [07-9-52-nedelya-bez-zapisi-napominaniy-net-ves](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/07-9-52-nedelya-bez-zapisi-napominaniy-net-ves.jpg) | письма: login_code, owner_claimed, owner_claimed, receipt |
| 8 | 9-38 «Собрать архив» одним проходом | ✅ прошёл | 0.8 с | [08-9-38-sobrat-arhiv-odnim-prohodom](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/08-9-38-sobrat-arhiv-odnim-prohodom.jpg) [08-9-38-sobrat-arhiv-odnim-prohodom-ves](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/08-9-38-sobrat-arhiv-odnim-prohodom-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов. |
| 9 | 9-38 PDF небольшой книги: кнопка не зависает | ✅ прошёл | 0.7 с | [09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi.jpg) [09-pdf-str-01](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-pdf-str-01.jpg) [09-pdf-str-02](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-pdf-str-02.jpg) [09-pdf-str-03](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-pdf-str-03.jpg) [09-pdf-str-04](desktop/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-pdf-str-04.jpg) | заданий book.pdf в очереди: 0; PDF: страниц 4 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Прежний кабинет: книги, настройки, архив, письма — iPhone, вертикально

Роль: владелец · папка `iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две книги владельца | ✅ прошёл | 2.0 с |  |  |
| 2 | 3-07 «Мои книги»: прежний простой список | ✅ прошёл | 0.2 с | [02-3-07-moi-knigi-prezhniy-prostoy-spisok](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/02-3-07-moi-knigi-prezhniy-prostoy-spisok.jpg) [02-3-07-moi-knigi-prezhniy-prostoy-spisok-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/02-3-07-moi-knigi-prezhniy-prostoy-spisok-ves.jpg) | ПР-Родня и аккаунт вторая iphone 51794468453 Вы — владелец Открыть книгу Участники, оплата, архив и удаление ПР-Родня и аккаунт первая iphone 51794468453 Вы — владелец Открыть книгу Участники, оплата, архив и удаление Создать ещё книгу |
| 3 | 3-07 «Открыть книгу» ведёт в книгу | ✅ прошёл | 0.3 с | [03-3-07-otkryt-knigu-vedet-v-knigu](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/03-3-07-otkryt-knigu-vedet-v-knigu.jpg) [03-3-07-otkryt-knigu-vedet-v-knigu-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/03-3-07-otkryt-knigu-vedet-v-knigu-ves.jpg) |  |
| 4 | 9-16 «Настройки», «Покупки», передача: страницы нет | ✅ прошёл | 0.3 с | [04-9-16-nastroyki-pokupki-peredacha-stranic](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/04-9-16-nastroyki-pokupki-peredacha-stranic.jpg) | /account/settings 404 · /account/orders 404 · /account/transfer/… 404 |
| 5 | 9-16 В кабинете книги нет «Передать книгу» | ✅ прошёл | 0.2 с | [05-9-16-v-kabinete-knigi-net-peredat-knigu](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/05-9-16-v-kabinete-knigi-net-peredat-knigu.jpg) [05-9-16-v-kabinete-knigi-net-peredat-knigu-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/05-9-16-v-kabinete-knigi-net-peredat-knigu-ves.jpg) |  |
| 6 | 9-52 Переключателя напоминаний нет ни в кабинете, ни на своей странице | ✅ прошёл | 0.1 с | [06-9-52-pereklyuchatelya-napominaniy-net-ni](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/06-9-52-pereklyuchatelya-napominaniy-net-ni.jpg) [06-9-52-pereklyuchatelya-napominaniy-net-ni-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/06-9-52-pereklyuchatelya-napominaniy-net-ni-ves.jpg) |  |
| 7 | 9-52 Неделя без записи: напоминаний нет, код и чек приходят | ✅ прошёл | 7.4 с | [07-9-52-nedelya-bez-zapisi-napominaniy-net](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/07-9-52-nedelya-bez-zapisi-napominaniy-net.jpg) [07-9-52-nedelya-bez-zapisi-napominaniy-net-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/07-9-52-nedelya-bez-zapisi-napominaniy-net-ves.jpg) | письма: login_code, owner_claimed, owner_claimed, receipt |
| 8 | 9-38 «Собрать архив» одним проходом | ✅ прошёл | 0.8 с | [08-9-38-sobrat-arhiv-odnim-prohodom](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/08-9-38-sobrat-arhiv-odnim-prohodom.jpg) [08-9-38-sobrat-arhiv-odnim-prohodom-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/08-9-38-sobrat-arhiv-odnim-prohodom-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов. |
| 9 | 9-38 PDF небольшой книги: кнопка не зависает | ✅ прошёл | 0.8 с | [09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi.jpg) [09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-ves.jpg) [09-pdf-str-01](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-pdf-str-01.jpg) [09-pdf-str-02](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-pdf-str-02.jpg) [09-pdf-str-03](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-pdf-str-03.jpg) [09-pdf-str-04](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-pdf-str-04.jpg) | заданий book.pdf в очереди: 0; PDF: страниц 4 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ PDF без древа семьи: имена выключены — Телефон Android, вертикально

Роль: владелец · папка `android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две связанные книги | ✅ прошёл | 0.5 с |  |  |
| 2 | 3-53 Страница PDF: галочки «Добавить древо семьи» нет | ❌ упал | 20.1 с | [02-3-53-stranica-pdf-galochki-dobavit-drevo-upal](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/02-3-53-stranica-pdf-galochki-dobavit-drevo-upal.jpg) [02-3-53-stranica-pdf-galochki-dobavit-drevo-upal-ves](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/02-3-53-stranica-pdf-galochki-dobavit-drevo-upal-ves.jpg) |  |
| 3 | 3-53 Адрес файла с древом отказывает, обычная книга собирается | ✅ прошёл | 0.2 с | [03-pdf-str-01](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-01.jpg) [03-pdf-str-02](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-02.jpg) [03-pdf-str-03](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-03.jpg) [03-pdf-str-04](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-04.jpg) [03-pdf-str-05](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-05.jpg) | ответ на адрес файла с древом: 404; PDF: страниц 5 |

### ❌ PDF без древа семьи: имена выключены — Телефон Android, вертикально, попытка 2

Роль: владелец · папка `android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две связанные книги | ✅ прошёл | 0.7 с |  |  |
| 2 | 3-53 Страница PDF: галочки «Добавить древо семьи» нет | ❌ упал | 20.1 с | [02-3-53-stranica-pdf-galochki-dobavit-drevo-upal](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/02-3-53-stranica-pdf-galochki-dobavit-drevo-upal.jpg) [02-3-53-stranica-pdf-galochki-dobavit-drevo-upal-ves](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/02-3-53-stranica-pdf-galochki-dobavit-drevo-upal-ves.jpg) |  |
| 3 | 3-53 Адрес файла с древом отказывает, обычная книга собирается | ✅ прошёл | 0.2 с | [03-pdf-str-01](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/03-pdf-str-01.jpg) [03-pdf-str-02](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/03-pdf-str-02.jpg) [03-pdf-str-03](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/03-pdf-str-03.jpg) [03-pdf-str-04](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/03-pdf-str-04.jpg) [03-pdf-str-05](android/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/03-pdf-str-05.jpg) | ответ на адрес файла с древом: 404; PDF: страниц 5 |

### ✅ PDF без древа семьи: имена выключены — Компьютер

Роль: владелец · папка `desktop/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две связанные книги | ✅ прошёл | 0.7 с |  |  |
| 2 | 3-53 Страница PDF: галочки «Добавить древо семьи» нет | ✅ прошёл | 0.3 с | [02-3-53-stranica-pdf-galochki-dobavit-drevo](desktop/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/02-3-53-stranica-pdf-galochki-dobavit-drevo.jpg) |  |
| 3 | 3-53 Адрес файла с древом отказывает, обычная книга собирается | ✅ прошёл | 0.2 с | [03-pdf-str-01](desktop/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-01.jpg) [03-pdf-str-02](desktop/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-02.jpg) [03-pdf-str-03](desktop/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-03.jpg) [03-pdf-str-04](desktop/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-04.jpg) [03-pdf-str-05](desktop/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-05.jpg) | ответ на адрес файла с древом: 404; PDF: страниц 5 |

### ❌ PDF без древа семьи: имена выключены — iPhone, вертикально

Роль: владелец · папка `iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две связанные книги | ✅ прошёл | 0.8 с |  |  |
| 2 | 3-53 Страница PDF: галочки «Добавить древо семьи» нет | ❌ упал | 20.1 с | [02-3-53-stranica-pdf-galochki-dobavit-drevo-upal](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/02-3-53-stranica-pdf-galochki-dobavit-drevo-upal.jpg) [02-3-53-stranica-pdf-galochki-dobavit-drevo-upal-ves](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/02-3-53-stranica-pdf-galochki-dobavit-drevo-upal-ves.jpg) |  |
| 3 | 3-53 Адрес файла с древом отказывает, обычная книга собирается | ✅ прошёл | 0.2 с | [03-pdf-str-01](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-05.jpg) | ответ на адрес файла с древом: 404; PDF: страниц 5 |

### ❌ PDF без древа семьи: имена выключены — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две связанные книги | ✅ прошёл | 1.0 с |  |  |
| 2 | 3-53 Страница PDF: галочки «Добавить древо семьи» нет | ❌ упал | 20.1 с | [02-3-53-stranica-pdf-galochki-dobavit-drevo-upal](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/02-3-53-stranica-pdf-galochki-dobavit-drevo-upal.jpg) [02-3-53-stranica-pdf-galochki-dobavit-drevo-upal-ves](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/02-3-53-stranica-pdf-galochki-dobavit-drevo-upal-ves.jpg) |  |
| 3 | 3-53 Адрес файла с древом отказывает, обычная книга собирается | ✅ прошёл | 0.2 с | [03-pdf-str-01](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl-popytka-2/03-pdf-str-05.jpg) | ответ на адрес файла с древом: 404; PDF: страниц 5 |
