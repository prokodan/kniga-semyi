# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51781067596
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 1, прошло 0, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Прежний кабинет: книги, настройки, архив, письма | iphone | 9. 9-38 PDF небольшой книги: кнопка не зависает | ответ PDF expect(received).toBe(expected) // Object.is equality Expected: 200 Received: 404 | iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-upal.jpg |

## Все шаги

### ❌ Прежний кабинет: книги, настройки, архив, письма — iPhone, вертикально

Роль: владелец · папка `iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две книги владельца | ✅ прошёл | 1.6 с |  |  |
| 2 | 3-07 «Мои книги»: прежний простой список | ✅ прошёл | 0.1 с | [02-3-07-moi-knigi-prezhniy-prostoy-spisok](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/02-3-07-moi-knigi-prezhniy-prostoy-spisok.jpg) [02-3-07-moi-knigi-prezhniy-prostoy-spisok-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/02-3-07-moi-knigi-prezhniy-prostoy-spisok-ves.jpg) | ПР0 вторая iphone 51781067596 Вы — владелец Открыть книгу Участники, оплата, архив и удаление ПР0 первая iphone 51781067596 Вы — владелец Открыть книгу Участники, оплата, архив и удаление Создать ещё книгу |
| 3 | 3-07 «Открыть книгу» ведёт в книгу | ✅ прошёл | 0.3 с | [03-3-07-otkryt-knigu-vedet-v-knigu](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/03-3-07-otkryt-knigu-vedet-v-knigu.jpg) [03-3-07-otkryt-knigu-vedet-v-knigu-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/03-3-07-otkryt-knigu-vedet-v-knigu-ves.jpg) |  |
| 4 | 9-16 «Настройки», «Покупки», передача: страницы нет | ✅ прошёл | 0.2 с | [04-9-16-nastroyki-pokupki-peredacha-stranic](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/04-9-16-nastroyki-pokupki-peredacha-stranic.jpg) | /account/settings 404 · /account/orders 404 · /account/transfer/… 404 |
| 5 | 9-16 В кабинете книги нет «Передать книгу» | ✅ прошёл | 0.2 с | [05-9-16-v-kabinete-knigi-net-peredat-knigu](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/05-9-16-v-kabinete-knigi-net-peredat-knigu.jpg) [05-9-16-v-kabinete-knigi-net-peredat-knigu-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/05-9-16-v-kabinete-knigi-net-peredat-knigu-ves.jpg) |  |
| 6 | 9-52 Переключателя напоминаний нет ни в кабинете, ни на своей странице | ✅ прошёл | 0.1 с | [06-9-52-pereklyuchatelya-napominaniy-net-ni](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/06-9-52-pereklyuchatelya-napominaniy-net-ni.jpg) [06-9-52-pereklyuchatelya-napominaniy-net-ni-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/06-9-52-pereklyuchatelya-napominaniy-net-ni-ves.jpg) |  |
| 7 | 9-52 Неделя без записи: напоминаний нет, код и чек приходят | ✅ прошёл | 7.5 с | [07-9-52-nedelya-bez-zapisi-napominaniy-net](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/07-9-52-nedelya-bez-zapisi-napominaniy-net.jpg) [07-9-52-nedelya-bez-zapisi-napominaniy-net-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/07-9-52-nedelya-bez-zapisi-napominaniy-net-ves.jpg) | письма: login_code, owner_claimed, owner_claimed, receipt |
| 8 | 9-38 «Собрать архив» одним проходом | ✅ прошёл | 0.7 с | [08-9-38-sobrat-arhiv-odnim-prohodom](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/08-9-38-sobrat-arhiv-odnim-prohodom.jpg) [08-9-38-sobrat-arhiv-odnim-prohodom-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/08-9-38-sobrat-arhiv-odnim-prohodom-ves.jpg) | Собираем архив. Это займёт несколько минут — пришлём письмо, когда он будет готов. |
| 9 | 9-38 PDF небольшой книги: кнопка не зависает | ❌ упал | 0.6 с | [09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-upal](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-upal.jpg) [09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-upal-ves](iphone/b32-bez-menu-prezhniy-kabinet-knigi-nastroy/09-9-38-pdf-nebol-shoy-knigi-knopka-ne-zavi-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
