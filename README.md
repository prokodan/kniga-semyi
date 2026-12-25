# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51773446066
- **Место:** mock
- **Версия продукта:** d03ca5d
- **Сценарии с ветки:** z6/pr0-progon
- **Сценарий × устройство:** 3, прошло 2, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Меню «Меню» на узком экране, прежние адреса, «Сегодня» | iphone | 3. Прежние адреса ведут на новые страницы | /admin/languages/sandbox?lang=kk expect(page).toHaveURL(expected) failed Expected pattern: /\/admin\/languages\/kk\/story_book\?view=compare/ Received string:  "http://localhost:3000/admin/languages/kk/story_book?lang=kk&view=compare" Timeout: 20000ms  | iphone/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/03-prezhnie-adresa-vedut-na-novye-stranicy-upal.jpg |
| Меню «Меню» на узком экране, прежние адреса, «Сегодня» | iphone | 4. «Сегодня»: у каждого дела есть число, и каждое открывается | /admin/families#requests expect(received).toBe(expected) // Object.is equality Expected: "200" Received: "200 → /admin/families" | iphone/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/04-segodnya-u-kazhdogo-dela-est-chislo-i-ka-upal.jpg |

## Все шаги

### ❌ Меню «Меню» на узком экране, прежние адреса, «Сегодня» — iPhone, вертикально

Роль: суперадмин · папка `iphone/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню на ширине телефона: открывается, ссылка видна и ведёт | ✅ прошёл | 1.2 с | [01-menyu-na-shirine-telefona-otkryvaetsya-s](iphone/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/01-menyu-na-shirine-telefona-otkryvaetsya-s.jpg) [01-menyu-na-shirine-telefona-otkryvaetsya-s-ves](iphone/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/01-menyu-na-shirine-telefona-otkryvaetsya-s-ves.jpg) |  |
| 2 | Меню открыто | ✅ прошёл | 0.0 с | [02-menyu-otkryto](iphone/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/02-menyu-otkryto.jpg) [02-menyu-otkryto-ves](iphone/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/02-menyu-otkryto-ves.jpg) |  |
| 3 | Прежние адреса ведут на новые страницы | ❌ упал | 20.8 с | [03-prezhnie-adresa-vedut-na-novye-stranicy-upal](iphone/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/03-prezhnie-adresa-vedut-na-novye-stranicy-upal.jpg) [03-prezhnie-adresa-vedut-na-novye-stranicy-upal-ves](iphone/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/03-prezhnie-adresa-vedut-na-novye-stranicy-upal-ves.jpg) |  |
| 4 | «Сегодня»: у каждого дела есть число, и каждое открывается | ❌ упал | 1.1 с | [04-segodnya-u-kazhdogo-dela-est-chislo-i-ka-upal](iphone/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/04-segodnya-u-kazhdogo-dela-est-chislo-i-ka-upal.jpg) [04-segodnya-u-kazhdogo-dela-est-chislo-i-ka-upal-ves](iphone/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/04-segodnya-u-kazhdogo-dela-est-chislo-i-ka-upal-ves.jpg) | строк: 9; Печать: книги, которые ещё не отправлены1Просят вернуть деньги0Просьбы родни «уберите меня»0Новые заявки центров0Обращения центров без ответа0Сообщения о проблемах за 7 дней0Книги, которые скоро удалим по просьбе семьи0Решения по языкам0Правки текстов готовы к выпуску0 |

### ✅ Пересборка по списку: «было и стало» ничего не меняет — iPhone, вертикально

Роль: суперадмин · папка `iphone/n3-adminka-peresborka-po-spisku-bylo-i-st`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница открыта, книга в списке, просмотр показывает итог по ней | ✅ прошёл | 0.8 с | [01-stranica-otkryta-kniga-v-spiske-prosmotr](iphone/n3-adminka-peresborka-po-spisku-bylo-i-st/01-stranica-otkryta-kniga-v-spiske-prosmotr.jpg) [01-stranica-otkryta-kniga-v-spiske-prosmotr-ves](iphone/n3-adminka-peresborka-po-spisku-bylo-i-st/01-stranica-otkryta-kniga-v-spiske-prosmotr-ves.jpg) | fam-ugpyft рассказчик ничего не изменится |
| 2 | Без галочки «посмотрел» пересборка не уходит, глава прежняя | ✅ прошёл | 0.0 с | [02-bez-galochki-posmotrel-peresborka-ne-uho](iphone/n3-adminka-peresborka-po-spisku-bylo-i-st/02-bez-galochki-posmotrel-peresborka-ne-uho.jpg) [02-bez-galochki-posmotrel-peresborka-ne-uho-ves](iphone/n3-adminka-peresborka-po-spisku-bylo-i-st/02-bez-galochki-posmotrel-peresborka-ne-uho-ves.jpg) | менять в этой книге нечего: кнопки нет |

### ✅ Печать: адрес по кнопке и с записью в журнал — iPhone, вертикально

Роль: оператор · папка `iphone/n3-adminka-pechat-adres-po-knopke-i-s-zap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес спрятан, по кнопке виден, в журнале одна запись | ✅ прошёл | 0.5 с | [01-adres-spryatan-po-knopke-viden-v-zhurnal](iphone/n3-adminka-pechat-adres-po-knopke-i-s-zap/01-adres-spryatan-po-knopke-viden-v-zhurnal.jpg) [01-adres-spryatan-po-knopke-viden-v-zhurnal-ves](iphone/n3-adminka-pechat-adres-po-knopke-i-s-zap/01-adres-spryatan-po-knopke-viden-v-zhurnal-ves.jpg) |  |
