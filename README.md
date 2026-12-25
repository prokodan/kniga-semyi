# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51775992652
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon
- **Сценарий × устройство:** 3, прошло 2, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Прежний кабинет: книги, настройки, архив, письма | iphone | 9. 9-38 PDF небольшой книги: кнопка не зависает | locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByRole('button', { name: /Собрать/ }).first()  | iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-upal.jpg |

## Все шаги

### ✅ Оплата без скидки Рода — iPhone, вертикально

Роль: приглашённый · папка `iphone/b32-bez-menu-oplata-bez-skidki-roda`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласившая семья | ✅ прошёл | 3.4 с |  |  |
| 2 | Приглашённая семья | ✅ прошёл | 3.4 с |  |  |
| 3 | 4-49 «Да, это наши»: Род работает | ✅ прошёл | 1.2 с | [03-4-49-da-eto-nashi-rod-rabotaet](iphone/b32-bez-menu-oplata-bez-skidki-roda/03-4-49-da-eto-nashi-rod-rabotaet.jpg) [03-4-49-da-eto-nashi-rod-rabotaet-ves](iphone/b32-bez-menu-oplata-bez-skidki-roda/03-4-49-da-eto-nashi-rod-rabotaet-ves.jpg) |  |
| 4 | 4-49 Оплата: 14 900 ₸, ни скидки, ни зачёта | ✅ прошёл | 0.3 с | [04-4-49-oplata-14-900-ni-skidki-ni-zacheta](iphone/b32-bez-menu-oplata-bez-skidki-roda/04-4-49-oplata-14-900-ni-skidki-ni-zacheta.jpg) [04-4-49-oplata-14-900-ni-skidki-ni-zacheta-ves](iphone/b32-bez-menu-oplata-bez-skidki-roda/04-4-49-oplata-14-900-ni-skidki-ni-zacheta-ves.jpg) |  |
| 5 | 4-49 «Тариф и покупки»: то же | ✅ прошёл | 0.2 с | [05-4-49-tarif-i-pokupki-to-zhe](iphone/b32-bez-menu-oplata-bez-skidki-roda/05-4-49-tarif-i-pokupki-to-zhe.jpg) [05-4-49-tarif-i-pokupki-to-zhe-ves](iphone/b32-bez-menu-oplata-bez-skidki-roda/05-4-49-tarif-i-pokupki-to-zhe-ves.jpg) |  |
| 6 | 4-49 Заказ на 14 900 ₸ | ✅ прошёл | 0.5 с | [06-4-49-zakaz-na-14-900](iphone/b32-bez-menu-oplata-bez-skidki-roda/06-4-49-zakaz-na-14-900.jpg) [06-4-49-zakaz-na-14-900-ves](iphone/b32-bez-menu-oplata-bez-skidki-roda/06-4-49-zakaz-na-14-900-ves.jpg) |  |

### ❌ Прежний кабинет: книги, настройки, архив, письма — iPhone, вертикально

Роль: владелец · папка `iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две книги владельца | ✅ прошёл | 3.9 с |  |  |
| 2 | 3-07 «Мои книги»: прежний простой список | ✅ прошёл | 0.3 с | [02-3-07-moi-knigi-prezhniy-prostoy-spisok](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/02-3-07-moi-knigi-prezhniy-prostoy-spisok.jpg) [02-3-07-moi-knigi-prezhniy-prostoy-spisok-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/02-3-07-moi-knigi-prezhniy-prostoy-spisok-ves.jpg) | ПР0 вторая iphone 51775992652 Вы — владелец Открыть книгу Участники, оплата, архив и удаление ПР0 первая iphone 51775992652 Вы — владелец Открыть книгу Участники, оплата, архив и удаление Создать ещё книгу |
| 3 | 3-07 «Открыть книгу» ведёт в книгу | ✅ прошёл | 0.7 с | [03-3-07-otkryt-knigu-vedet-v-knigu](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/03-3-07-otkryt-knigu-vedet-v-knigu.jpg) [03-3-07-otkryt-knigu-vedet-v-knigu-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/03-3-07-otkryt-knigu-vedet-v-knigu-ves.jpg) |  |
| 4 | 9-16 «Настройки», «Покупки», передача: страницы нет | ✅ прошёл | 0.3 с | [04-9-16-nastroyki-pokupki-peredacha-stranic](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/04-9-16-nastroyki-pokupki-peredacha-stranic.jpg) | /account/settings 404 · /account/orders 404 · /account/transfer/… 404 |
| 5 | 9-16 В кабинете книги нет «Передать книгу» | ✅ прошёл | 0.4 с | [05-9-16-v-kabinete-knigi-net-peredat-knigu](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/05-9-16-v-kabinete-knigi-net-peredat-knigu.jpg) [05-9-16-v-kabinete-knigi-net-peredat-knigu-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/05-9-16-v-kabinete-knigi-net-peredat-knigu-ves.jpg) |  |
| 6 | 9-52 Переключателя напоминаний нет ни в кабинете, ни на своей странице | ✅ прошёл | 0.3 с | [06-9-52-pereklyuchatelya-napominaniy-net-ni](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/06-9-52-pereklyuchatelya-napominaniy-net-ni.jpg) [06-9-52-pereklyuchatelya-napominaniy-net-ni-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/06-9-52-pereklyuchatelya-napominaniy-net-ni-ves.jpg) |  |
| 7 | 9-52 Неделя без записи: напоминаний нет, код и чек приходят | ✅ прошёл | 7.8 с | [07-9-52-nedelya-bez-zapisi-napominaniy-net](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/07-9-52-nedelya-bez-zapisi-napominaniy-net.jpg) [07-9-52-nedelya-bez-zapisi-napominaniy-net-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/07-9-52-nedelya-bez-zapisi-napominaniy-net-ves.jpg) | письма: login_code, owner_claimed, owner_claimed, receipt |
| 8 | 9-38 «Собрать архив» одним проходом | ✅ прошёл | 0.8 с | [08-9-38-sobrat-arhiv-odnim-prohodom](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/08-9-38-sobrat-arhiv-odnim-prohodom.jpg) [08-9-38-sobrat-arhiv-odnim-prohodom-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/08-9-38-sobrat-arhiv-odnim-prohodom-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов. |
| 9 | 9-38 PDF небольшой книги: кнопка не зависает | ❌ упал | 20.1 с | [09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-upal](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-upal.jpg) [09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-upal-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ PDF без древа семьи: имена выключены — iPhone, вертикально

Роль: владелец · папка `iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две связанные книги | ✅ прошёл | 1.1 с |  |  |
| 2 | 3-53 Страница PDF: галочки «Добавить древо семьи» нет | ✅ прошёл | 0.4 с | [02-3-53-stranica-pdf-galochki-dobavit-drevo](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/02-3-53-stranica-pdf-galochki-dobavit-drevo.jpg) [02-3-53-stranica-pdf-galochki-dobavit-drevo-ves](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/02-3-53-stranica-pdf-galochki-dobavit-drevo-ves.jpg) |  |
| 3 | 3-53 Адрес файла с древом отказывает, обычная книга собирается | ✅ прошёл | 0.3 с | [03-pdf-str-01](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b32-bez-menu-pdf-bez-dreva-sem-i-imena-vykl/03-pdf-str-05.jpg) | ответ на адрес файла с древом: 404; PDF: страниц 5 |
