# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51781512416
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 46, прошло 43, не прошло 3

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | iphone | 3. Открыл ссылку снова на этом телефоне | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится 🎙 Чтобы телефон  | iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | iphone | 4. Открыл на другом телефоне: то же место | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? 🔊 Прослушать вопрос 🎙 Чтобы телефон не с | iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg |
| 1-36 Вернулся позже: слова о продолжении и тот же вопрос | iphone | 1. Открыл ссылку снова: сказано, что продолжаем | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /Продолжим\|остановились\|снова вас слышать/i Received string:  "ВКнига: Вымышленная Мария▾← К книгеВопросы: русский▾На каком языке спрашивать?Сменится со следующего вопроса. Записанное остаётся как есть.×По-ру | iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg |
| 2-17 Третий язык куплен: что стало с готовой главой и PDF | iphone | 3. Сразу после покупки: русская и корейская глава на месте | вкладок не меньше, чем до покупки expect(received).toBeGreaterThanOrEqual(expected) Expected: >= 2 Received:    0 | iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-upal.jpg |
| 2-17 Третий язык куплен: что стало с готовой главой и PDF | iphone | 4. Через две минуты в главе есть казахский | expect(received).toBe(expected) // Object.is equality Expected: 3 Received: 2 | iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal.jpg |

## Все шаги

### ✅ 1-06 Цены на сайте и в книге одинаковы — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Цены», раскрыл вопросы | ✅ прошёл | 1.1 с | [01-otkryl-ceny-raskryl-voprosy](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy.jpg) [01-otkryl-ceny-raskryl-voprosy-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy-ves.jpg) | на сайте: digital-1 — 12 900 ₸; digital-2 — 14 900 ₸; digital-3 — 16 900 ₸; print-1 — 39 900 ₸; print-2 — 59 900 ₸; extra.tale2 — 6 900 ₸; extra.lang — 4 900 ₸; extra.audiobook — 6 900 ₸; extra.audiobook.lang — 2 900 ₸; extra.audiobook.redo — 2 900 ₸; extra.little_story — В подарок |
| 2 | Кнопка создания ведёт на /start | ✅ прошёл | 0.2 с | [02-knopka-sozdaniya-vedet-na-start](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/02-knopka-sozdaniya-vedet-na-start.jpg) [02-knopka-sozdaniya-vedet-na-start-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/02-knopka-sozdaniya-vedet-na-start-ves.jpg) |  |
| 3 | Экран выбора версии внутри книги | ✅ прошёл | 0.2 с | [03-ekran-vybora-versii-vnutri-knigi](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi.jpg) [03-ekran-vybora-versii-vnutri-knigi-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi-ves.jpg) | в книге: В Книга: Вымышленная Мария ▾ Сохранить книгу ← К книге КНИГА СЕМЬИ Какой будет ваша книга? ПР0 цены iphone 51781512416 Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная 16 900 ₸ 8 глав + 2 главы родных окол |
| 4 | На «Ценах» есть версии книги с ценой | ✅ прошёл | 0.0 с |  |  |
| 5 | Цена digital-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [05-cena-digital-1-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate.jpg) [05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 6 | Цена digital-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [06-cena-digital-2-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate.jpg) [06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 7 | Цена digital-3 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [07-cena-digital-3-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate.jpg) [07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 8 | Цена print-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [08-cena-print-1-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate.jpg) [08-cena-print-1-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 9 | Цена print-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.2 с | [09-cena-print-2-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate.jpg) [09-cena-print-2-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |

### ✅ 1-08 Оферта и возврат: открываются, ждут юриста, закрыты от поиска — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Документ /legal/offer | ✅ прошёл | 0.3 с | [01-dokument-legal-offer](iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer.jpg) [01-dokument-legal-offer-ves](iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer-ves.jpg) |  |
| 2 | Документ /legal/refund | ✅ прошёл | 0.1 с | [02-dokument-legal-refund](iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund.jpg) [02-dokument-legal-refund-ves](iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund-ves.jpg) |  |

### ✅ 1-10 1-13 1-15 Новая карточка /start: согласие, политика, возврат, книга как ввели — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил имя, год и название | ✅ прошёл | 0.5 с | [01-zapolnil-imya-god-i-nazvanie](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie.jpg) [01-zapolnil-imya-god-i-nazvanie-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie-ves.jpg) | карточка start_v3: нет (прежняя форма) |
| 2 | 1-13 Без галочки книга не создаётся, экран просит её поставить | ✅ прошёл | 1.0 с | [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek.jpg) [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves.jpg) | кнопка неактивна; подсказка: Поставьте галочку согласия — тогда можно будет создать книгу. |
| 3 | 1-13 Политика открывается отдельно, введённое на месте | ✅ прошёл | 0.3 с | [03-1-13-politika-otkryvaetsya-otdel-no-vved](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved.jpg) [03-1-13-politika-otkryvaetsya-otdel-no-vved-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved-ves.jpg) |  |
| 4 | 1-15 Обновил страницу: введённое на месте | ✅ прошёл | 0.1 с | [04-1-15-obnovil-stranicu-vvedennoe-na-meste](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste.jpg) [04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves.jpg) |  |
| 5 | 1-15 Ушёл на другую страницу и вернулся «Назад» | ✅ прошёл | 0.3 с | [05-1-15-ushel-na-druguyu-stranicu-i-vernuls](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls.jpg) [05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves.jpg) |  |
| 6 | 1-10 Согласие, «Создать книгу» | ✅ прошёл | 0.3 с | [06-1-10-soglasie-sozdat-knigu](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu.jpg) [06-1-10-soglasie-sozdat-knigu-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu-ves.jpg) |  |
| 7 | 1-10 Имя, год и название такие, как ввели | ✅ прошёл | 0.0 с | [07-1-10-imya-god-i-nazvanie-takie-kak-vveli](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli.jpg) [07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves.jpg) | в книге: Вымышленная Анна, 1948; на экране: В Книга: Вымышленная Анна ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 старт iphone 51781512416 Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можно нажать и рассказывать. Отправить расск |
| 8 | 1-15 После создания /start пустой | ✅ прошёл | 0.2 с | [08-1-15-posle-sozdaniya-start-pustoy](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy.jpg) [08-1-15-posle-sozdaniya-start-pustoy-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy-ves.jpg) |  |

### ✅ 1-11 1-19 /start без новой карточки и без шага «Страна» — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-11-1-19-start-bez-novoy-kart`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие флаги включены | ✅ прошёл | 0.0 с |  | start_v3 вкл, country_gate_v1 вкл, family_region вкл; обе строки проверяются только в прогоне «как в проде»: эти флаги общие на сайт |

### ✅ 1-12 Почта на /start: с кодом — владелец, без кода — книга всё равно есть — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Позже», потом «Указать сейчас», почта, код | ✅ прошёл | 0.8 с | [01-pozzhe-potom-ukazat-seychas-pochta-kod](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod.jpg) [01-pozzhe-potom-ukazat-seychas-pochta-kod-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod-ves.jpg) |  |
| 2 | Человек сразу владелец | ✅ прошёл | 0.0 с | [02-chelovek-srazu-vladelec](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec.jpg) [02-chelovek-srazu-vladelec-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec-ves.jpg) |  |
| 3 | Второй раз: код запросил и пропустил | ✅ прошёл | 0.8 с | [03-vtoroy-raz-kod-zaprosil-i-propustil](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil.jpg) [03-vtoroy-raz-kod-zaprosil-i-propustil-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil-ves.jpg) |  |
| 4 | Книга создана, владельца пока нет | ✅ прошёл | 0.0 с | [04-kniga-sozdana-vladel-ca-poka-net](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net.jpg) [04-kniga-sozdana-vladel-ca-poka-net-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net-ves.jpg) | роли: нет; на экране: Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 почта без кода iphone 51781512416 Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можно нажать и  |

### ✅ 1-14 Фото на /start: не картинка, больше 4 МБ, обычное — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму | ✅ прошёл | 0.4 с | [01-zapolnil-formu](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu.jpg) [01-zapolnil-formu-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu-ves.jpg) |  |
| 2 | Выбрал негодный файл (текстовый файл): понятное сообщение | ✅ прошёл | 0.0 с | [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony.jpg) [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves.jpg) |  |
| 3 | Выбрал снимок больше 4 МБ: принят, сообщение об ошибке ушло | ✅ прошёл | 1.0 с | [03-vybral-snimok-bol-she-4-mb-prinyat-soobs](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-snimok-bol-she-4-mb-prinyat-soobs.jpg) [03-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves.jpg) | размер снимка: 7.3 МБ |
| 4 | Поменял на обычный снимок | ✅ прошёл | 0.1 с | [04-pomenyal-na-obychnyy-snimok](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-pomenyal-na-obychnyy-snimok.jpg) [04-pomenyal-na-obychnyy-snimok-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-pomenyal-na-obychnyy-snimok-ves.jpg) |  |
| 5 | Создал книгу | ✅ прошёл | 0.2 с | [05-sozdal-knigu](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-sozdal-knigu.jpg) [05-sozdal-knigu-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-sozdal-knigu-ves.jpg) |  |
| 6 | Фото сохранилось и видно на странице книги | ✅ прошёл | 0.2 с | [06-foto-sohranilos-i-vidno-na-stranice-knig](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-foto-sohranilos-i-vidno-na-stranice-knig.jpg) [06-foto-sohranilos-i-vidno-na-stranice-knig-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-foto-sohranilos-i-vidno-na-stranice-knig-ves.jpg) | картинки: «» видна (файл семьи); «» видна; «» видна; «Вымышленная Мария» видна (файл семьи) |

### ✅ 1-16 «Создать книгу» дважды и без сети — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Два быстрых нажатия | ✅ прошёл | 0.7 с | [01-dva-bystryh-nazhatiya](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya.jpg) [01-dva-bystryh-nazhatiya-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya-ves.jpg) |  |
| 2 | Книга одна | ✅ прошёл | 0.0 с | [02-kniga-odna](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna.jpg) [02-kniga-odna-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna-ves.jpg) |  |
| 3 | Нажал без сети | ✅ прошёл | 3.3 с | [03-nazhal-bez-seti](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti.jpg) [03-nazhal-bez-seti-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti-ves.jpg) |  |
| 4 | Экран говорит об ошибке, введённое на месте | ✅ прошёл | 0.0 с | [04-ekran-govorit-ob-oshibke-vvedennoe-na-me](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me.jpg) [04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves.jpg) | на экране: конфиденциальности и обработкой данных. Нет связи. Проверьте интернет и попробуйте ещё раз. Создать книгу Политика конфиденциальности |
| 5 | Сеть вернулась: повтор создаёт одну книгу | ✅ прошёл | 0.2 с | [05-set-vernulas-povtor-sozdaet-odnu-knigu](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu.jpg) [05-set-vernulas-povtor-sozdaet-odnu-knigu-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-20 Приглашение команды: годное и негодное — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-20-priglashenie-komandy-godn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Годное приглашение: видно «По приглашению команды» | ✅ прошёл | 0.3 с | [01-godnoe-priglashenie-vidno-po-priglasheni](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni.jpg) [01-godnoe-priglashenie-vidno-po-priglasheni-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni-ves.jpg) |  |
| 2 | Создал книгу | ✅ прошёл | 0.4 с | [02-sozdal-knigu](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu.jpg) [02-sozdal-knigu-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu-ves.jpg) |  |
| 3 | Книга по приглашению одна, своих флагов ей не пишем | ✅ прошёл | 0.0 с | [03-kniga-po-priglasheniyu-odna-svoih-flagov](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/03-kniga-po-priglasheniyu-odna-svoih-flagov.jpg) [03-kniga-po-priglasheniyu-odna-svoih-flagov-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/03-kniga-po-priglasheniyu-odna-svoih-flagov-ves.jpg) | книг 1, флаги книги: нет |
| 4 | Негодное приглашение (неверное): обычный старт | ✅ прошёл | 0.1 с | [04-negodnoe-priglashenie-nevernoe-obychnyy](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy.jpg) [04-negodnoe-priglashenie-nevernoe-obychnyy-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy-ves.jpg) |  |
| 5 | Негодное приглашение (просроченный билет): обычный старт | ✅ прошёл | 0.1 с | [05-negodnoe-priglashenie-prosrochennyy-bile](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile.jpg) [05-negodnoe-priglashenie-prosrochennyy-bile-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile-ves.jpg) |  |

### ✅ 1-22 1-57 Читатель: не записывает, свою книгу скачивает, чужую нет — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Обе книги собраны в PDF | ✅ прошёл | 1.1 с |  |  |
| 2 | 1-22 Экран записи: «Вы читатель этой книги», кнопок записи нет | ✅ прошёл | 0.3 с | [02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi.jpg) |  |
| 3 | 1-22 Книга читается | ✅ прошёл | 0.3 с | [03-1-22-kniga-chitaetsya](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya.jpg) [03-1-22-kniga-chitaetsya-ves](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya-ves.jpg) | действия записи на странице книги: Подарок: история для самых маленьких Откроется, когда книга будет записана целиком: осталось 16 тем в 8 разделах → |
| 4 | 1-22 Прямой запрос на запись /api/sessions: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 5 | 1-22 Прямой запрос на запись /api/upload-url: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 6 | 1-22 Прямой запрос на запись /api/stories: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 7 | 1-22 Рассказов не прибавилось | ✅ прошёл | 0.0 с |  |  |
| 8 | 1-57 Читатель скачивает свою книгу | ✅ прошёл | 0.3 с | [08-1-57-chitatel-skachivaet-svoyu-knigu](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu.jpg) [08-1-57-chitatel-skachivaet-svoyu-knigu-ves](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu-ves.jpg) [08-pdf-str-01](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-05.jpg) [08-pdf-str-06](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-06.jpg) | PDF: страниц 6 |
| 9 | 1-57 PDF чужой книги по её номеру не отдаётся | ✅ прошёл | 0.1 с |  | со своим ключом 403, без ключа 403 |

### ✅ 1-23 Неверный ключ, без ключа, чужой рассказ — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл: книга с неверным ключом | ✅ прошёл | 1.0 с | [01-otkryl-kniga-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/01-otkryl-kniga-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 2 | Открыл: запись с неверным ключом | ✅ прошёл | 0.2 с | [02-otkryl-zapis-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/02-otkryl-zapis-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 3 | Открыл: PDF с неверным ключом | ✅ прошёл | 0.3 с | [03-otkryl-pdf-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/03-otkryl-pdf-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 4 | Открыл: глава с неверным ключом | ✅ прошёл | 0.1 с | [04-otkryl-glava-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/04-otkryl-glava-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 5 | Открыл: рассказ с неверным ключом | ✅ прошёл | 0.3 с | [05-otkryl-rasskaz-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/05-otkryl-rasskaz-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 6 | Открыл: рассказ без ключа | ✅ прошёл | 0.2 с | [06-otkryl-rasskaz-bez-klyucha](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/06-otkryl-rasskaz-bez-klyucha.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 7 | Открыл: книга без ключа | ✅ прошёл | 0.2 с | [07-otkryl-kniga-bez-klyucha](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 8 | Открыл: запись без ключа | ✅ прошёл | 0.2 с | [08-otkryl-zapis-bez-klyucha](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 9 | Открыл: чужой рассказ со своим ключом | ✅ прошёл | 0.3 с | [09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 10 | Открыл: несуществующий рассказ | ✅ прошёл | 0.3 с | [10-otkryl-nesuschestvuyuschiy-rasskaz](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/10-otkryl-nesuschestvuyuschiy-rasskaz.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 11 | Открыл: несуществующая глава | ✅ прошёл | 0.2 с | [11-otkryl-nesuschestvuyuschaya-glava](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную; ссылок на главную: 1, кнопка «На главную»: есть |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 1-27 «Записать заново»: уходит только вторая запись — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал 12 секунд, «Готово» | ✅ прошёл | 13.5 с | [01-zapisal-12-sekund-gotovo](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo.jpg) [01-zapisal-12-sekund-gotovo-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo-ves.jpg) |  |
| 2 | «Записать заново», записал 5 секунд | ✅ прошёл | 5.3 с | [02-zapisat-zanovo-zapisal-5-sekund](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund.jpg) [02-zapisat-zanovo-zapisal-5-sekund-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund-ves.jpg) |  |
| 3 | Отправил | ✅ прошёл | 1.2 с | [03-otpravil](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil.jpg) [03-otpravil-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil-ves.jpg) |  |
| 4 | Отправлена одна запись — вторая | ✅ прошёл | 0.0 с | [04-otpravlena-odna-zapis-vtoraya](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya.jpg) [04-otpravlena-odna-zapis-vtoraya-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya-ves.jpg) | запросов 1, длина в запросе 5; в книге: 5 с |
| 5 | Первая запись не всплыла как черновик | ✅ прошёл | 3.6 с | [05-pervaya-zapis-ne-vsplyla-kak-chernovik](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik.jpg) [05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: /localhost:3000/api/voice/upcoming?session=bbdabee2… due to access control checks.

### ✅ 1-29 Загрузить картинку и файл больше 50 МБ — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись | ✅ прошёл | 0.6 с | [01-otkryl-zapis](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis.jpg) [01-otkryl-zapis-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis-ves.jpg) |  |
| 2 | Выбрал картинку: «Это не похоже на аудиозапись» | ✅ прошёл | 0.1 с | [02-vybral-kartinku-eto-ne-pohozhe-na-audioz](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz.jpg) [02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves.jpg) |  |
| 3 | Выбрал звук больше 50 МБ: «Файл больше 50 МБ» | ✅ прошёл | 0.1 с | [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5.jpg) [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves.jpg) |  |
| 4 | Выбрал хороший файл: отправился | ✅ прошёл | 2.1 с | [04-vybral-horoshiy-fayl-otpravilsya](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya.jpg) [04-vybral-horoshiy-fayl-otpravilsya-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 1-33 Отправка без сети и повтор — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ | ✅ прошёл | 7.9 с | [01-zapisal-otvet](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet.jpg) [01-zapisal-otvet-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet-ves.jpg) |  |
| 2 | Выключил сеть, «Отправить рассказ» | ✅ прошёл | 0.1 с | [02-vyklyuchil-set-otpravit-rasskaz](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz.jpg) [02-vyklyuchil-set-otpravit-rasskaz-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz-ves.jpg) |  |
| 3 | Понятное сообщение, запись не пропала | ✅ прошёл | 0.0 с | [03-ponyatnoe-soobschenie-zapis-ne-propala](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala.jpg) [03-ponyatnoe-soobschenie-zapis-ne-propala-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-ves.jpg) | на экране: а жила ваша семья? 🔊 Прослушать вопрос Нет связи. Проверьте интернет и попробуйте ещё раз. Запись готова · 0:07. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 4 | Сеть вернулась, нажал ещё раз: отправлено один раз | ✅ прошёл | 4.0 с | [04-set-vernulas-nazhal-esche-raz-otpravleno](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno.jpg) [04-set-vernulas-nazhal-esche-raz-otpravleno-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-34 Микрофон запрещён, потом разрешён: подсказка, файл, запись идёт — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Запретил микрофон, «Начать запись» | ✅ прошёл | 3.4 с | [01-zapretil-mikrofon-nachat-zapis](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis.jpg) [01-zapretil-mikrofon-nachat-zapis-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis-ves.jpg) |  |
| 2 | Экран говорит, как разрешить микрофон, и предлагает файл | ✅ прошёл | 0.0 с | [02-ekran-govorit-kak-razreshit-mikrofon-i-p](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p.jpg) [02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves.jpg) | на экране: е тогда жила ваша семья? 🔊 Прослушать вопрос Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 3 | Разрешил в настройках, вернулся на страницу, записал | ✅ прошёл | 6.5 с | [03-razreshil-v-nastroykah-vernulsya-na-stra](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra.jpg) [03-razreshil-v-nastroykah-vernulsya-na-stra-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra-ves.jpg) |  |
| 4 | Рассказ отправлен и лежит в книге | ✅ прошёл | 1.2 с | [04-rasskaz-otpravlen-i-lezhit-v-knige](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige.jpg) [04-rasskaz-otpravlen-i-lezhit-v-knige-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige-ves.jpg) |  |

### ❌ 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ответил на первый вопрос | ✅ прошёл | 2.1 с | [01-otvetil-na-pervyy-vopros](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros.jpg) [01-otvetil-na-pervyy-vopros-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros-ves.jpg) |  |
| 2 | Нажал «Вернуться позже» | ✅ прошёл | 4.1 с | [02-nazhal-vernut-sya-pozzhe](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe.jpg) [02-nazhal-vernut-sya-pozzhe-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe-ves.jpg) | после нажатия: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Хорошо, вернёмся к этому, когда захотите. Расскажите о вашей маме. Какой она была? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропус |
| 3 | Открыл ссылку снова на этом телефоне | ❌ упал | 0.6 с | [03-otkryl-ssylku-snova-na-etom-telefone-upal](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg) [03-otkryl-ssylku-snova-na-etom-telefone-upal-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 4 | Открыл на другом телефоне: то же место | ❌ упал | 0.6 с | [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg) [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 5 | Ответ в книге один | ✅ прошёл | 0.0 с | [05-otvet-v-knige-odin](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin.jpg) [05-otvet-v-knige-odin-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.3 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.3 с | [02-na-drugom-telefone-tot-zhe-vopros](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ✅ 1-39 Долгое ожидание: «Дальше, не ждать» — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Отправил ответ, расшифровка «зависла» | ✅ прошёл | 1.0 с | [01-otpravil-otvet-rasshifrovka-zavisla](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla.jpg) [01-otpravil-otvet-rasshifrovka-zavisla-ves](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla-ves.jpg) |  |
| 2 | Появилась кнопка «Дальше, не ждать» | ✅ прошёл | 10.1 с | [02-poyavilas-knopka-dal-she-ne-zhdat](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat.jpg) [02-poyavilas-knopka-dal-she-ne-zhdat-ves](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat-ves.jpg) | кнопка через 10 с после отправки; на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Слушаем ваш рассказ и готовим следующий вопрос… Дальше, не ждать Сообщить о проблеме |
| 3 | Ведёт к следующему вопросу, рассказ сохранён | ✅ прошёл | 0.9 с | [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so.jpg) [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ 1-43 Рассказчик по ссылке у книги с владельцем: заплатить нельзя — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбор версии: «платит владелец», кнопки оплаты нет | ✅ прошёл | 0.3 с | [01-vybor-versii-platit-vladelec-knopki-opla](iphone/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k/01-vybor-versii-platit-vladelec-knopki-opla.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 платит владелец iphone 51781512416 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос оплаты отклонён, рассказы на месте | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ✅ 1-46 Плашка «Тестовый запуск» выключена у книги — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Флаг как есть | ✅ прошёл | 0.4 с | [01-flag-kak-est](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est.jpg) [01-flag-kak-est-ves](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est-ves.jpg) | плашка: 1, «Сообщить о проблеме»: 1 |
| 2 | Флаг выключен: плашки нет | ✅ прошёл | 0.3 с | [02-flag-vyklyuchen-plashki-net](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net.jpg) [02-flag-vyklyuchen-plashki-net-ves](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net-ves.jpg) |  |
| 3 | Есть ли у семьи другой путь пожаловаться | ✅ прошёл | 0.0 с | [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya.jpg) [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves.jpg) | «Сообщить о проблеме»: осталась; другие пути: нет |

### ✅ 1-48 Глава не собралась: «Перезапустить сборку» — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл рассказ: «Глава пока не собралась» | ✅ прошёл | 0.5 с | [01-otkryl-rasskaz-glava-poka-ne-sobralas](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/01-otkryl-rasskaz-glava-poka-ne-sobralas.jpg) [01-otkryl-rasskaz-glava-poka-ne-sobralas-ves](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/01-otkryl-rasskaz-glava-poka-ne-sobralas-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» В Вымышленная Мария Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? ИИ не ответил вовремя Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |
| 2 | Нажал «Перезапустить сборку» | ✅ прошёл | 0.1 с | [02-nazhal-perezapustit-sborku](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/02-nazhal-perezapustit-sborku.jpg) [02-nazhal-perezapustit-sborku-ves](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/02-nazhal-perezapustit-sborku-ves.jpg) |  |
| 3 | Глава собралась | ✅ прошёл | 2.4 с | [03-glava-sobralas](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas.jpg) [03-glava-sobralas-ves](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas-ves.jpg) |  |
| 4 | Второй копии нет, слова рассказчика те же | ✅ прошёл | 0.0 с |  |  |

### ✅ 1-51 Дополнение к готовой главе: пересобрать, «Точно пересобрать?» — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовая глава без правок: видно дополнение | ✅ прошёл | 0.7 с | [01-gotovaya-glava-bez-pravok-vidno-dopolnen](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen.jpg) [01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves.jpg) |  |
| 2 | «Пересобрать главу с дополнением»: плашка ушла | ✅ прошёл | 2.4 с | [02-peresobrat-glavu-s-dopolneniem-plashka-u](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u.jpg) [02-peresobrat-glavu-s-dopolneniem-plashka-u-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u-ves.jpg) |  |
| 3 | Вторую главу поправил руками, потом пришло дополнение | ✅ прошёл | 1.2 с | [03-vtoruyu-glavu-popravil-rukami-potom-pris](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris.jpg) [03-vtoruyu-glavu-popravil-rukami-potom-pris-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris-ves.jpg) |  |
| 4 | Пересборка переспрашивает «Точно пересобрать?» | ✅ прошёл | 0.2 с | [04-peresborka-peresprashivaet-tochno-pereso](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso.jpg) [04-peresborka-peresprashivaet-tochno-pereso-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso-ves.jpg) |  |

### ✅ 1-52 Собранная глава: языки, голос, переходы, дозапись — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл главу «Корни» | ✅ прошёл | 0.6 с | [01-otkryl-glavu-korni](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni.jpg) [01-otkryl-glavu-korni-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni-ves.jpg) |  |
| 2 | Переключил язык на казахский | ✅ прошёл | 0.1 с | [02-pereklyuchil-yazyk-na-kazahskiy](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy.jpg) [02-pereklyuchil-yazyk-na-kazahskiy-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy-ves.jpg) |  |
| 3 | «Послушать главу» открывает страницу голосов | ✅ прошёл | 0.3 с | [03-poslushat-glavu-otkryvaet-stranicu-golos](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/03-poslushat-glavu-otkryvaet-stranicu-golos.jpg) [03-poslushat-glavu-otkryvaet-stranicu-golos-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/03-poslushat-glavu-otkryvaet-stranicu-golos-ves.jpg) | открылось: КНИГА СЕМЬИ В Вымышленная Мария ГЛАВА «Корни» Дом у дороги Записи скоро появятся здесь. РАССКАЗЫ ГЛАВЫ ПО ПОРЯДКУ ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер 1. Откуда мы нет записи 2. Кукси у печки нет записи 3. Тетрадь на двоих нет |
| 4 | «Следующая глава →» и «← Оглавление» | ✅ прошёл | 1.1 с | [04-sleduyuschaya-glava-i-oglavlenie](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie.jpg) [04-sleduyuschaya-glava-i-oglavlenie-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie-ves.jpg) |  |
| 5 | Та же глава: владелец | ✅ прошёл | 0.4 с | [05-ta-zhe-glava-vladelec](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-ta-zhe-glava-vladelec.jpg) [05-ta-zhe-glava-vladelec-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-ta-zhe-glava-vladelec-ves.jpg) |  |
| 6 | Та же глава: соавтор | ✅ прошёл | 0.3 с | [06-ta-zhe-glava-soavtor](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-ta-zhe-glava-soavtor.jpg) [06-ta-zhe-glava-soavtor-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-ta-zhe-glava-soavtor-ves.jpg) |  |
| 7 | Дозаписал рассказ в «Корни» | ✅ прошёл | 1.5 с | [07-dozapisal-rasskaz-v-korni](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-dozapisal-rasskaz-v-korni.jpg) [07-dozapisal-rasskaz-v-korni-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-dozapisal-rasskaz-v-korni-ves.jpg) | новый рассказ попал в раздел «roots» |
| 8 | Дозапись видна: «Записано после сборки…», ход новой сборки или уже новая глава | ✅ прошёл | 12.4 с | [08-dozapis-vidna-zapisano-posle-sborki-hod](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-dozapis-vidna-zapisano-posle-sborki-hod.jpg) [08-dozapis-vidna-zapisano-posle-sborki-hod-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-dozapis-vidna-zapisano-posle-sborki-hod-ves.jpg) | глава уже с новым рассказом: true; «Записано после сборки»: 0; ход сборки: нет |

### ✅ 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 1-56 Книга без глав: экран объясняет, чего не хватает | ✅ прошёл | 0.5 с | [01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch.jpg) [01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch-ves.jpg) |  |
| 2 | 1-56 Нажал сборку без сети | ✅ прошёл | 6.2 с | [02-1-56-nazhal-sborku-bez-seti](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/02-1-56-nazhal-sborku-bez-seti.jpg) [02-1-56-nazhal-sborku-bez-seti-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/02-1-56-nazhal-sborku-bez-seti-ves.jpg) |  |
| 3 | 1-56 Сообщение о связи, можно нажать ещё раз | ✅ прошёл | 0.0 с | [03-1-56-soobschenie-o-svyazi-mozhno-nazhat](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat.jpg) [03-1-56-soobschenie-o-svyazi-mozhno-nazhat-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat-ves.jpg) |  |
| 4 | 1-55 1-56 Нажал «Собрать» дважды, виден ход | ✅ прошёл | 0.3 с | [04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho.jpg) [04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho-ves.jpg) | запросов на сборку с экрана: 1;  голос. Открыть книгу (PDF) Скачать PDF Собираем PDF… |
| 5 | 1-55 Книга готова: «Открыть» и «Скачать» | ✅ прошёл | 0.2 с | [05-1-55-kniga-gotova-otkryt-i-skachat](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat.jpg) [05-1-55-kniga-gotova-otkryt-i-skachat-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat-ves.jpg) | готово: Книга семьи: ПР0 PDF iphone 51781512416 Книга готова: 7 стр. формата A5, собрана 25 декабря в 17:04. Готово для книги: 2 главы (5 рассказов). В книге будут обложка, оглавление, главы на русском и каза |
| 6 | 1-55 PDF: обложка, главы, QR — страницы на снимках | ✅ прошёл | 0.1 с | [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s.jpg) [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s-ves.jpg) [06-pdf-str-01](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-05.jpg) [06-pdf-str-06](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-06.jpg) [06-pdf-str-07](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-07.jpg) | PDF: страниц 7 |
| 7 | 1-56 Две сборки разом той же дорогой, что у кнопки: собирает одна | ✅ прошёл | 2.5 с |  | ответы: 202 {"state":"duplicate","progress":{"active":true,"stage":"queued","step":0,"of":3,"pct":0}}; 202 {"state":"queued","progress":{"active":true,"stage":"queued","step":0,"of":3,"pct":0}} |
| 8 | 1-55 Поправил рассказ главы | ✅ прошёл | 0.5 с | [08-1-55-popravil-rasskaz-glavy](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy.jpg) [08-1-55-popravil-rasskaz-glavy-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy-ves.jpg) |  |
| 9 | 1-55 Страница предлагает собрать заново | ✅ прошёл | 21.9 с | [09-1-55-stranica-predlagaet-sobrat-zanovo](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo.jpg) [09-1-55-stranica-predlagaet-sobrat-zanovo-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo-ves.jpg) | подсказка: а A5, собрана 25 декабря в 17:04. Главы обновились — пересоберите книгу, чтобы в PDF был новый текст. Готово для книги: 2 главы (5 рассказов). В книге будут обложка, оглавление, главы на русском и казахском, QR-коды на голос. Открыть книгу  |
| 10 | 1-55 Пересобрал: новый PDF открывается | ✅ прошёл | 3.3 с | [10-1-55-peresobral-novyy-pdf-otkryvaetsya](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya.jpg) [10-1-55-peresobral-novyy-pdf-otkryvaetsya-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya-ves.jpg) [10-pdf-str-01](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-01.jpg) [10-pdf-str-02](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-02.jpg) [10-pdf-str-03](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-03.jpg) [10-pdf-str-04](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-04.jpg) [10-pdf-str-05](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-05.jpg) [10-pdf-str-06](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-06.jpg) [10-pdf-str-07](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-07.jpg) [10-pdf-str-08](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-08.jpg) | PDF: страниц 8 |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 1.7 с | [01-zapisal-rasskaz-glava-gotova](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova-ves.jpg) | files_enc включён |
| 2 | Послушал рассказ: звук отдаётся, перемотка работает | ✅ прошёл | 0.6 с | [02-poslushal-rasskaz-zvuk-otdaetsya-peremot](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot.jpg) | звук идёт через /api/media; ответы 200 и 206, audio/wav |
| 3 | Собрал и скачал PDF | ✅ прошёл | 0.2 с | [03-pdf-str-01](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-05.jpg) | PDF: страниц 5 |
| 4 | Негодная ссылка на файл: «Ссылка устарела — обновите страницу.» | ✅ прошёл | 0.0 с | [04-negodnaya-ssylka-na-fayl-ssylka-ustarela](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/04-negodnaya-ssylka-na-fayl-ssylka-ustarela.jpg) | срок истечь не ждали: у просроченной и испорченной ссылки один ответ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ✅ 1-59 Ошибка браузера на записи: экран не мешает, личного не шлём — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Микрофон запрещён, нажал «Начать запись» | ✅ прошёл | 2.6 с | [01-mikrofon-zapreschen-nazhal-nachat-zapis](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis.jpg) [01-mikrofon-zapreschen-nazhal-nachat-zapis-ves](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis-ves.jpg) | на экране: В Книга: Вымышленная Аграфена ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Этот браузер не умеет записывать звук. Загрузите запись из диктофона кнопкой ниже. Начать запись |
| 2 | Ошибка в браузере: экран записи работает дальше | ✅ прошёл | 2.0 с | [02-oshibka-v-brauzere-ekran-zapisi-rabotaet](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet.jpg) [02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves.jpg) |  |
| 3 | В отчёте об ошибке нет имени, ключа и почты | ✅ прошёл | 0.0 с |  | отчёт не ушёл: на стенде нет SENTRY_DSN, журнал ошибок проверить нечем |

Сайт сообщал:
- ошибка страницы: проба осмотра: Вымышленная Аграфена proba@example.com /record/<скрыто>

### ✅ 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: нынешняя пара отмечена в списке | ✅ прошёл | 0.6 с | [01-do-glavy-nyneshnyaya-para-otmechena-v-sp](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp.jpg) [01-do-glavy-nyneshnyaya-para-otmechena-v-sp-ves](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-ves.jpg) | варианты: ✓ Қазақша \| English \| Русский и корейский глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |
| 2 | Выбрал другой вариант с согласием | ✅ прошёл | 0.7 с | [02-vybral-drugoy-variant-s-soglasiem](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem.jpg) [02-vybral-drugoy-variant-s-soglasiem-ves](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem-ves.jpg) |  |
| 3 | К паре «казахский и английский» можно вернуться | ✅ прошёл | 0.0 с | [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver.jpg) [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-ves](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-ves.jpg) | варианты после смены: Қазақша \| English \| Русский и корейский глава по-русски, рядом перевод на корейский \| ✓ Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |

### ✅ 2-16 Смена языков без согласия, когда lang_change выключен — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес согласия возвращает на книгу | ✅ прошёл | 0.7 с | [01-adres-soglasiya-vozvraschaet-na-knigu](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu.jpg) [01-adres-soglasiya-vozvraschaet-na-knigu-ves](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu-ves.jpg) |  |
| 2 | Языки меняются сразу | ✅ прошёл | 0.7 с | [02-yazyki-menyayutsya-srazu](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu.jpg) [02-yazyki-menyayutsya-srazu-ves](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Русский и корейский глава по-русски, рядом перевод на корейский ✓ Русский и казахский глава по-русски, рядом перевод на казахский Только русский без перевода Сохранено. |

### ✅ 2-17 2-19 Третий язык с промокодом: заплатил, рассказ и PDF — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «+ Добавить язык» → казахский → экран оплаты | ✅ прошёл | 2.1 с | [01-dobavit-yazyk-kazahskiy-ekran-oplaty](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty.jpg) [01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves.jpg) |  |
| 2 | Промокод −20 %: 3 920 ₸ | ✅ прошёл | 0.3 с | [02-promokod-20-3-920](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920.jpg) [02-promokod-20-3-920-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920-ves.jpg) |  |
| 3 | Согласен, оплатил (демо) | ✅ прошёл | 0.2 с | [03-soglasen-oplatil-demo](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo.jpg) [03-soglasen-oplatil-demo-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo-ves.jpg) |  |
| 4 | Заказ на 3 920 ₸, языков три | ✅ прошёл | 0.0 с |  | заказ: 3920 ₸, скидка 980 ₸; языки книги: ru, ko, kk |
| 5 | Рассказ: казахский отдельной страницей | ✅ прошёл | 0.9 с | [05-rasskaz-kazahskiy-otdel-noy-stranicey](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey.jpg) [05-rasskaz-kazahskiy-otdel-noy-stranicey-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey-ves.jpg) |  |
| 6 | PDF на трёх языках | ✅ прошёл | 0.4 с | [06-pdf-na-treh-yazykah](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-na-treh-yazykah.jpg) [06-pdf-na-treh-yazykah-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-na-treh-yazykah-ves.jpg) [06-pdf-str-01](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-05.jpg) [06-pdf-str-06](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-06.jpg) [06-pdf-str-07](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-07.jpg) [06-pdf-str-08](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-08.jpg) | сборка: ответ 200, страниц 8, глав 1; PDF: страниц 8 |
| 7 | В PDF есть русский, корейский и казахский текст | ✅ прошёл | 0.0 с |  | русский: есть, корейский: есть, казахский: есть |

### ❌ 2-17 Третий язык куплен: что стало с готовой главой и PDF — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До покупки: в главе две вкладки | ✅ прошёл | 2.6 с | [01-do-pokupki-v-glave-dve-vkladki](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki.jpg) [01-do-pokupki-v-glave-dve-vkladki-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki-ves.jpg) | вкладки: Русский \| 한국어 |
| 2 | Купил казахский (демо) | ✅ прошёл | 0.4 с | [02-kupil-kazahskiy-demo](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo.jpg) [02-kupil-kazahskiy-demo-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo-ves.jpg) |  |
| 3 | Сразу после покупки: русская и корейская глава на месте | ❌ упал | 2.3 с | [03-srazu-posle-pokupki-russkaya-i-koreyskay-upal](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-upal.jpg) [03-srazu-posle-pokupki-russkaya-i-koreyskay-upal-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-upal-ves.jpg) | вкладки: ; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 Корни 뿌리 Собираем главу из ваших рассказов… обычно 1–2 минуты. ✓ собираем → ✓ проверяем → переводим Пока можно читать рассказы ниже — глава появится здесь сама. Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный ваг; кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |
| 4 | Через две минуты в главе есть казахский | ❌ упал | 121.6 с | [04-cherez-dve-minuty-v-glave-est-kazahskiy-upal](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal.jpg) [04-cherez-dve-minuty-v-glave-est-kazahskiy-upal-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal-ves.jpg) | вкладки: Русский \| Қазақша; в базе: ru ready, ko failed, kk ready; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни 뿌리 Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан. Ехали боль; кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |

### ✅ 2-18 Рассказчик по ссылке не может докупить язык — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-2-18-rasskazchik-po-ssylke-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес оплаты языка: платит владелец | ✅ прошёл | 0.2 с | [01-adres-oplaty-yazyka-platit-vladelec](iphone/b3-1-p3-2-18-rasskazchik-po-ssylke-ne/01-adres-oplaty-yazyka-platit-vladelec.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 язык рассказчиком iphone 51781512416 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ✅ 2-18 Соавтор и рассказчик не могут докупить язык — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: экран говорит, что платит владелец | ✅ прошёл | 0.3 с | [01-soavtor-ekran-govorit-chto-platit-vladel](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/01-soavtor-ekran-govorit-chto-platit-vladel.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 язык не владельцем iphone 51781512416 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Соавтор: на странице книги «Добавить язык» нет | ✅ прошёл | 0.2 с | [02-soavtor-na-stranice-knigi-dobavit-yazyk](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk.jpg) [02-soavtor-na-stranice-knigi-dobavit-yazyk-ves](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-ves.jpg) | предложений добавить язык: 0:  |
| 3 | Соавтор: прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |
| 4 | Рассказчик: экран говорит, что платит владелец | ✅ прошёл | 0.2 с | [04-rasskazchik-ekran-govorit-chto-platit-vl](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/04-rasskazchik-ekran-govorit-chto-platit-vl.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 язык не владельцем iphone 51781512416 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 5 | Рассказчик: на странице книги «Добавить язык» нет | ✅ прошёл | 0.3 с | [05-rasskazchik-na-stranice-knigi-dobavit-ya](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/05-rasskazchik-na-stranice-knigi-dobavit-ya.jpg) [05-rasskazchik-na-stranice-knigi-dobavit-ya-ves](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/05-rasskazchik-na-stranice-knigi-dobavit-ya-ves.jpg) | предложений добавить язык: 0:  |
| 6 | Рассказчик: прямой запрос на оплату — отказ | ✅ прошёл | 0.1 с |  | ответ 403 |

### ✅ 2-20 PDF на всех языках: русский, с корейским, с казахским, английский, украинский, турецкий — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | PDF ru | ✅ прошёл | 0.2 с | [01-pdf-ru](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-ru.jpg) [01-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-01.jpg) [01-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-02.jpg) [01-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-03.jpg) [01-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-04.jpg) [01-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 2 | ru: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 3 | PDF ru + ko | ✅ прошёл | 0.2 с | [03-pdf-ru-ko](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-ru-ko.jpg) [03-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-05.jpg) [03-pdf-str-06](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | ru + ko: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 5 | PDF ru + kk | ✅ прошёл | 0.3 с | [05-pdf-ru-kk](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-ru-kk.jpg) [05-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-01.jpg) [05-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-02.jpg) [05-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-03.jpg) [05-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-04.jpg) [05-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-05.jpg) [05-pdf-str-06](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 6 | ru + kk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 7 | PDF en | ✅ прошёл | 0.2 с | [07-pdf-en](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-en.jpg) [07-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-01.jpg) [07-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-02.jpg) [07-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-03.jpg) [07-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-04.jpg) [07-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 8 | en: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 9 | PDF uk | ✅ прошёл | 0.1 с | [09-pdf-uk](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-uk.jpg) [09-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-01.jpg) [09-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-02.jpg) [09-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-03.jpg) [09-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-04.jpg) [09-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 10 | uk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 11 | PDF tr | ✅ прошёл | 0.1 с | [11-pdf-tr](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-tr.jpg) [11-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-01.jpg) [11-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-02.jpg) [11-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-03.jpg) [11-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-04.jpg) [11-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 12 | tr: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |

### ✅ 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыли на двух устройствах, первое сохранило | ✅ прошёл | 0.7 с | [01-otkryli-na-dvuh-ustroystvah-pervoe-sohra](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/01-otkryli-na-dvuh-ustroystvah-pervoe-sohra.jpg) [01-otkryli-na-dvuh-ustroystvah-pervoe-sohra-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/01-otkryli-na-dvuh-ustroystvah-pervoe-sohra-ves.jpg) |  |
| 2 | Второе сохраняет поверх: экран говорит, что текст изменился | ✅ прошёл | 0.1 с | [02-vtoroe-sohranyaet-poverh-ekran-govorit-c](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c.jpg) [02-vtoroe-sohranyaet-poverh-ekran-govorit-c-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c-ves.jpg) | в книге теперь «Правка первого»; экран второго: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. Сейчас в книге так: Правка первого Отец говорил: корень у нас там, а жить нам здесь. Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан. Ехали больше месяца, мама рассказывала, что в дороге умер её младший брат. Привезли их в Уштобе, осенью, в голую степь. Первую зиму жили в землянках, которые вырыли сами. Местные казахи приносили им молоко и лепёшки — отец до конца жизни это помнил и нам наказывал помнить. Отец говорил: корень у нас там, а жить нам здесь. Сохранить мой текст Оставить тот, что в книге |
| 3 | Без сети: понятная ошибка, правка на экране, потом сохраняется | ✅ прошёл | 0.5 с | [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek.jpg) [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves.jpg) | сообщение: «Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз.» |
| 4 | Сеть вернулась: сохранилось | ✅ прошёл | 0.2 с | [04-set-vernulas-sohranilos](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/04-set-vernulas-sohranilos.jpg) [04-set-vernulas-sohranilos-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/04-set-vernulas-sohranilos-ves.jpg) |  |
| 5 | Ушёл с несохранённой правкой: спросили или правка сохранилась | ✅ прошёл | 0.5 с | [05-ushel-s-nesohranennoy-pravkoy-sprosili-i](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i.jpg) [05-ushel-s-nesohranennoy-pravkoy-sprosili-i-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-ves.jpg) | вопрос перед уходом: был; после возврата в поле «Правка без сети» |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 2-25 Абзац главы: пустой возвращает прежний, длинный не теряется — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил абзац | ✅ прошёл | 0.8 с | [01-popravil-abzac](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac.jpg) [01-popravil-abzac-ves](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac-ves.jpg) | в поле 21 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 2 | Пустой абзац возвращает прежний текст | ✅ прошёл | 0.7 с | [02-pustoy-abzac-vozvraschaet-prezhniy-tekst](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst.jpg) [02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves.jpg) | в поле 0 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 3 | 4 200 знаков: текст остаётся в поле целиком, сказано сократить, «Сохранить» ждёт | ✅ прошёл | 0.8 с | [03-4-200-znakov-tekst-ostaetsya-v-pole-celi](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-tekst-ostaetsya-v-pole-celi.jpg) [03-4-200-znakov-tekst-ostaetsya-v-pole-celi-ves](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-tekst-ostaetsya-v-pole-celi-ves.jpg) | сообщение: «Не помещается: до 4000 знаков, сейчас 4200. Сократите или разделите на два абзаца.» |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed
- консоль: [global-error]  Load failed

### ✅ 2-25 Поправить абзац главы: отмена и правка — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Отмена»: текст прежний | ✅ прошёл | 1.0 с | [01-otmena-tekst-prezhniy](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy.jpg) [01-otmena-tekst-prezhniy-ves](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy-ves.jpg) |  |
| 2 | Поправил: «ваша правка», видно после перезагрузки | ✅ прошёл | 1.1 с | [02-popravil-vasha-pravka-vidno-posle-pereza](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza.jpg) [02-popravil-vasha-pravka-vidno-posle-pereza-ves](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza-ves.jpg) | сообщение: «Ваша правка сохранена — проверьте» |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [global-error]  Load failed

### ✅ 2-27 Читатель: глава и имена — читает, но не правит — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s2-2-27-chitatel-glava-i-imena-ch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Глава: читается, кнопок правки нет | ✅ прошёл | 0.3 с | [01-glava-chitaetsya-knopok-pravki-net](iphone/b3-1-s2-2-27-chitatel-glava-i-imena-ch/01-glava-chitaetsya-knopok-pravki-net.jpg) [01-glava-chitaetsya-knopok-pravki-net-ves](iphone/b3-1-s2-2-27-chitatel-glava-i-imena-ch/01-glava-chitaetsya-knopok-pravki-net-ves.jpg) | ответ 200; кнопки правки: нет |
| 2 | Словарь имён: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [02-slovar-imen-chitaetsya-knopok-pravki-net](iphone/b3-1-s2-2-27-chitatel-glava-i-imena-ch/02-slovar-imen-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки правки: нет |

### ✅ 2-27 Читатель: решения, рецепты и прямые запросы — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-p3-2-27-chitatel-resheniya-recept`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Решения: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [01-resheniya-chitaetsya-knopok-pravki-net](iphone/b3-1-p3-2-27-chitatel-resheniya-recept/01-resheniya-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← Оглавление |
| 2 | Рецепты: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [02-recepty-chitaetsya-knopok-pravki-net](iphone/b3-1-p3-2-27-chitatel-resheniya-recept/02-recepty-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← ПР0 читатель решения iphone 51781512416 |
| 3 | Прямые запросы на правку — отказ | ✅ прошёл | 0.1 с |  | имя: 403, новое имя: 403, решение: 403, рассказ: 403 |

### ✅ 2-28 2-30 Словарь имён: исправил человека, место и слово, подтвердил, добавил — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Исправил человека: «Анна Петровна» → «Анна Павловна» | ✅ прошёл | 0.5 с | [01-ispravil-cheloveka-anna-petrovna-anna-pa](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa.jpg) [01-ispravil-cheloveka-anna-petrovna-anna-pa-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 2 | Исправил место: «Уштобе» → «Уш-Тобе» | ✅ прошёл | 0.6 с | [02-ispravil-mesto-ushtobe-ush-tobe](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe.jpg) [02-ispravil-mesto-ushtobe-ush-tobe-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 3 | Исправил слово: «кукси» → «куксу» | ✅ прошёл | 0.5 с | [03-ispravil-slovo-kuksi-kuksu](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu.jpg) [03-ispravil-slovo-kuksi-kuksu-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 4 | «Имя верное»: появилось «✓ проверено семьёй» | ✅ прошёл | 0.4 с | [04-imya-vernoe-poyavilos-provereno-sem-ey](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey.jpg) [04-imya-vernoe-poyavilos-provereno-sem-ey-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey-ves.jpg) |  |
| 5 | В главе новые написания | ✅ прошёл | 0.3 с | [05-v-glave-novye-napisaniya](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya.jpg) [05-v-glave-novye-napisaniya-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya-ves.jpg) | кнопки ниже 48 px (1): «куксу» 26 |
| 6 | PDF после правок имён | ✅ прошёл | 0.3 с | [06-pdf-posle-pravok-imen](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen.jpg) [06-pdf-posle-pravok-imen-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen-ves.jpg) [06-pdf-str-01](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-05.jpg) [06-pdf-str-06](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-06.jpg) [06-pdf-str-07](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-07.jpg) | сборка: ответ 200, страниц 7, глав 1; кнопки ниже 48 px (1): «куксу» 26; PDF: страниц 7 |
| 7 | В PDF новые написания | ✅ прошёл | 0.0 с |  | не нашлось: всё на месте; старое «Анна Петровна»: нет |
| 8 | «Добавить в словарь»: новое слово в списке | ✅ прошёл | 0.5 с | [08-dobavit-v-slovar-novoe-slovo-v-spiske](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske.jpg) [08-dobavit-v-slovar-novoe-slovo-v-spiske-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske-ves.jpg) |  |
| 9 | Новое имя без корейского: через полминуты есть перевод или поле для руки | ✅ прошёл | 30.8 с | [09-novoe-imya-bez-koreyskogo-cherez-polminu](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu.jpg) [09-novoe-imya-bez-koreyskogo-cherez-polminu-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu-ves.jpg) | второй язык за 30 с не появился (на стенде живого ИИ нет) |

### ✅ 2-29 «Это тот же…»: в словаре, главе и на древе остался один — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Объединить» → «Да, объединить» | ✅ прошёл | 0.5 с | [01-eto-tot-zhe-ob-edinit-da-ob-edinit](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit.jpg) [01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves.jpg) |  |
| 2 | После перезагрузки в словаре одна запись | ✅ прошёл | 0.1 с | [02-posle-perezagruzki-v-slovare-odna-zapis](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis.jpg) [02-posle-perezagruzki-v-slovare-odna-zapis-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis-ves.jpg) |  |
| 3 | В главе одно имя, оба рассказа целы | ✅ прошёл | 0.2 с | [03-v-glave-odno-imya-oba-rasskaza-cely](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely.jpg) [03-v-glave-odno-imya-oba-rasskaza-cely-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely-ves.jpg) | на экране: ← Оглавление ГЛАВА 1 Корни Два соседа Кузьма Лоскутов чинил лодки. Кузьма Лоскутов играл на гармони. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по поряд |
| 4 | Древо: второго имени нет | ✅ прошёл | 1.7 с | [04-drevo-vtorogo-imeni-net](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net.jpg) [04-drevo-vtorogo-imeni-net-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net-ves.jpg) |  |

### ✅ 2-32 Факты: как в анкете, вернуть, как в рассказе, оставить как есть — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две карточки в «Фактах» | ✅ прошёл | 0.3 с | [01-dve-kartochki-v-faktah](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/01-dve-kartochki-v-faktah.jpg) [01-dve-kartochki-v-faktah-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/01-dve-kartochki-v-faktah-ves.jpg) | счётчик: 2 |
| 2 | Год рождения: «Как в анкете» — карточка ушла, год прежний | ✅ прошёл | 0.3 с | [02-god-rozhdeniya-kak-v-ankete-kartochka-us](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/02-god-rozhdeniya-kak-v-ankete-kartochka-us.jpg) [02-god-rozhdeniya-kak-v-ankete-kartochka-us-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/02-god-rozhdeniya-kak-v-ankete-kartochka-us-ves.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 3 | «Вернуть вопрос»: снова ждёт ответа | ✅ прошёл | 0.9 с | [03-vernut-vopros-snova-zhdet-otveta](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/03-vernut-vopros-snova-zhdet-otveta.jpg) [03-vernut-vopros-snova-zhdet-otveta-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/03-vernut-vopros-snova-zhdet-otveta-ves.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 4 | «Как в рассказе»: в анкете 1941 | ✅ прошёл | 0.6 с | [04-kak-v-rasskaze-v-ankete-1941](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941.jpg) [04-kak-v-rasskaze-v-ankete-1941-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941-ves.jpg) | сообщение: «Готово — книга пересоберётся.»; на странице книги 1941: есть, 1940: нет |
| 5 | Две главы спорят: «Исправить: …» открывает рассказ | ✅ прошёл | 0.9 с | [05-dve-glavy-sporyat-ispravit-otkryvaet-ras](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras.jpg) [05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves.jpg) | ссылки: Как в главе «Корни» \| Как в главе «Трудные времена» \| Исправить: «Уштобе, сорок первый» · Корни \| Исправить: «Вагоны» · Трудные времена |
| 6 | «Оставить как есть», потом «Вернуть вопрос» | ✅ прошёл | 1.2 с | [06-ostavit-kak-est-potom-vernut-vopros](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/06-ostavit-kak-est-potom-vernut-vopros.jpg) [06-ostavit-kak-est-potom-vernut-vopros-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/06-ostavit-kak-est-potom-vernut-vopros-ves.jpg) | сообщение: «Готово — книга пересоберётся.»; сообщение: «Готово — книга пересоберётся.» |

### ✅ 2-36 2-27 Рецепт: послушать, не печатать, вернуть в книгу; читатель — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рецепт голосом до конца | ✅ прошёл | 12.6 с | [01-zapisal-recept-golosom-do-konca](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/01-zapisal-recept-golosom-do-konca.jpg) [01-zapisal-recept-golosom-do-konca-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/01-zapisal-recept-golosom-do-konca-ves.jpg) |  |
| 2 | Страница рецептов | ✅ прошёл | 0.2 с | [02-stranica-receptov](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/02-stranica-receptov.jpg) [02-stranica-receptov-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/02-stranica-receptov-ves.jpg) | рецепт: «кукси» |
| 3 | PDF с рецептом | ✅ прошёл | 0.3 с | [03-pdf-s-receptom](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-s-receptom.jpg) [03-pdf-s-receptom-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-s-receptom-ves.jpg) [03-pdf-str-01](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-05.jpg) [03-pdf-str-06](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | «Послушать рецепт»: голос звучит | ✅ прошёл | 1.0 с | [04-poslushat-recept-golos-zvuchit](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/04-poslushat-recept-golos-zvuchit.jpg) |  |
| 5 | «Не печатать этот рецепт» | ✅ прошёл | 0.5 с | [05-ne-pechatat-etot-recept](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/05-ne-pechatat-etot-recept.jpg) [05-ne-pechatat-etot-recept-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/05-ne-pechatat-etot-recept-ves.jpg) |  |
| 6 | PDF без рецепта | ✅ прошёл | 0.2 с | [06-pdf-bez-recepta](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-bez-recepta.jpg) [06-pdf-bez-recepta-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-bez-recepta-ves.jpg) [06-pdf-str-01](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 7 | «Печатать в книге»: вернул | ✅ прошёл | 0.6 с | [07-pechatat-v-knige-vernul](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/07-pechatat-v-knige-vernul.jpg) [07-pechatat-v-knige-vernul-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/07-pechatat-v-knige-vernul-ves.jpg) |  |
| 8 | PDF: рецепт вернулся | ✅ прошёл | 0.2 с | [08-pdf-recept-vernulsya](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-recept-vernulsya.jpg) [08-pdf-recept-vernulsya-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-recept-vernulsya-ves.jpg) [08-pdf-str-01](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-05.jpg) [08-pdf-str-06](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 9 | Рецепт в PDF: был, пропал, вернулся | ✅ прошёл | 0.0 с |  | «кукси» в PDF: есть → нет → есть |
| 10 | Читатель: рецепт читает, кнопок нет | ✅ прошёл | 0.2 с | [10-chitatel-recept-chitaet-knopok-net](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/10-chitatel-recept-chitaet-knopok-net.jpg) [10-chitatel-recept-chitaet-knopok-net-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/10-chitatel-recept-chitaet-knopok-net-ves.jpg) |  |

### ✅ 2-37 Рецепты выключены: адреса, приглашения и карточки нет — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес записи рецепта — «страницы нет» | ✅ прошёл | 0.2 с | [01-adres-zapisi-recepta-stranicy-net](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/01-adres-zapisi-recepta-stranicy-net.jpg) | ответ 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или ве |
| 2 | Страница книги: рецептов нет | ✅ прошёл | 0.2 с | [02-stranica-knigi-receptov-net](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net.jpg) [02-stranica-knigi-receptov-net-ves](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net-ves.jpg) |  |
| 3 | Адрес рецептов и «Решения»: карточки нет | ✅ прошёл | 0.2 с | [03-adres-receptov-i-resheniya-kartochki-net](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/03-adres-receptov-i-resheniya-kartochki-net.jpg) | /recipes: ответ 404 |
| 4 | PDF без рецептов | ✅ прошёл | 0.2 с | [04-pdf-bez-receptov](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-bez-receptov.jpg) [04-pdf-str-01](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 2; PDF: страниц 6 |
| 5 | В PDF нет карточки рецепта | ✅ прошёл | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Без флага 2-02 2-07 /start без языков рассказа и книги — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-bez-flaga-2-02-2-07-start-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Языки рассказа в листе | ✅ прошёл | 0.5 с | [01-yazyki-rasskaza-v-liste](iphone/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste.jpg) [01-yazyki-rasskaza-v-liste-ves](iphone/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste-ves.jpg) | включено всему сайту: spoken_kk, spoken_en, spoken_uk, spoken_ko, spoken_tr, book_any_lang, start_v3 — «выключено» проверяет прогон «как в проде»; в листе: ru,koryo \| ru \| ru,kk \| kk \| en \| uk \| ko \| tr |

### ✅ Без флага 2-13 Сайт с браузером на английском — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Главная с языком браузера en | ✅ прошёл | 0.4 с | [01-glavnaya-s-yazykom-brauzera-en](iphone/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en.jpg) [01-glavnaya-s-yazykom-brauzera-en-ves](iphone/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en-ves.jpg) | включено всему сайту: i18n_v1, lang_tr, lang_live — «выключено» проверяет прогон «как в проде»; язык страницы: en; начало: Family Book Start Menu FAMILY STORIES, IN THEIR OWN VOICE Your elders' voices in a book to pass down Grandma or Grandpa tell their stories in their own language |

### ✅ Без флага 5-34 Скидка ушла другой книге, пока открыт экран оплаты — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s2-bez-flaga-5-34-skidka-ushla-dr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ Без флага 5-53 Возврат первой книги, когда вторая куплена со скидкой — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-s2-bez-flaga-5-53-vozvrat-pervoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
