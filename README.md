# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51792733209
- **Место:** mock
- **Версия продукта:** d6fbc4b
- **Сценарии с ветки:** z7/pr1-semya
- **Сценарий × устройство:** 47, прошло 45, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | ipad | 3. Открыл ссылку снова на этом телефоне | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится 🎙 Чтобы телефон  | ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | ipad | 4. Открыл на другом телефоне: то же место | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? 🔊 Прослушать вопрос 🎙 Чтобы телефон не с | ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg |
| 1-36 Вернулся позже: слова о продолжении и тот же вопрос | ipad | 1. Открыл ссылку снова: сказано, что продолжаем | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /Продолжим\|остановились\|снова вас слышать/i Received string:  "ВКнига: Вымышленная Мария▾← К книгеВопросы: русский▾На каком языке спрашивать?Сменится со следующего вопроса. Записанное остаётся как есть.×По-ру | ipad/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg |

## Все шаги

### ✅ 1-06 Цены на сайте и в книге одинаковы — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Цены», раскрыл вопросы | ✅ прошёл | 1.2 с | [01-otkryl-ceny-raskryl-voprosy](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy.jpg) [01-otkryl-ceny-raskryl-voprosy-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy-ves.jpg) | на сайте: digital-1 — 12 900 ₸; digital-2 — 14 900 ₸; digital-3 — 16 900 ₸; print-1 — 39 900 ₸; print-2 — 59 900 ₸; extra.tale2 — 6 900 ₸; extra.lang — 4 900 ₸; extra.audiobook — 6 900 ₸; extra.audiobook.lang — 2 900 ₸; extra.audiobook.redo — 2 900 ₸; extra.little_story — В подарок |
| 2 | Кнопка создания ведёт на /start | ✅ прошёл | 0.1 с | [02-knopka-sozdaniya-vedet-na-start](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/02-knopka-sozdaniya-vedet-na-start.jpg) |  |
| 3 | Экран выбора версии внутри книги | ✅ прошёл | 0.3 с | [03-ekran-vybora-versii-vnutri-knigi](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi.jpg) [03-ekran-vybora-versii-vnutri-knigi-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi-ves.jpg) | в книге: В Книга: Вымышленная Мария ▾ Сохранить книгу ← К книге КНИГА СЕМЬИ Какой будет ваша книга? ПР-Семья цены ipad 51792733209 Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная 16 900 ₸ 8 глав + 2 главы родных о |
| 4 | На «Ценах» есть версии книги с ценой | ✅ прошёл | 0.0 с |  |  |
| 5 | Цена digital-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [05-cena-digital-1-iz-cen-stoit-i-na-oplate](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate.jpg) [05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 6 | Цена digital-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [06-cena-digital-2-iz-cen-stoit-i-na-oplate](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate.jpg) [06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 7 | Цена digital-3 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [07-cena-digital-3-iz-cen-stoit-i-na-oplate](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate.jpg) [07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 8 | Цена print-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [08-cena-print-1-iz-cen-stoit-i-na-oplate](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate.jpg) [08-cena-print-1-iz-cen-stoit-i-na-oplate-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 9 | Цена print-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.2 с | [09-cena-print-2-iz-cen-stoit-i-na-oplate](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate.jpg) [09-cena-print-2-iz-cen-stoit-i-na-oplate-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |

### ✅ 1-08 Оферта и возврат: открываются, ждут юриста, закрыты от поиска — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Документ /legal/offer | ✅ прошёл | 0.4 с | [01-dokument-legal-offer](ipad/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer.jpg) [01-dokument-legal-offer-ves](ipad/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer-ves.jpg) |  |
| 2 | Документ /legal/refund | ✅ прошёл | 0.1 с | [02-dokument-legal-refund](ipad/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund.jpg) [02-dokument-legal-refund-ves](ipad/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund-ves.jpg) |  |

### ✅ 1-10 1-13 1-15 Новая карточка /start: согласие, политика, возврат, книга как ввели — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил имя, год и название | ✅ прошёл | 0.8 с | [01-zapolnil-imya-god-i-nazvanie](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie.jpg) [01-zapolnil-imya-god-i-nazvanie-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie-ves.jpg) | карточка start_v3: нет (прежняя форма) |
| 2 | 1-13 Без галочки книга не создаётся, экран просит её поставить | ✅ прошёл | 1.0 с | [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek.jpg) [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves.jpg) | кнопка неактивна; подсказка: Поставьте галочку согласия — тогда можно будет создать книгу. |
| 3 | 1-13 Политика открывается отдельно, введённое на месте | ✅ прошёл | 0.4 с | [03-1-13-politika-otkryvaetsya-otdel-no-vved](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved.jpg) [03-1-13-politika-otkryvaetsya-otdel-no-vved-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved-ves.jpg) |  |
| 4 | 1-15 Обновил страницу: введённое на месте | ✅ прошёл | 0.2 с | [04-1-15-obnovil-stranicu-vvedennoe-na-meste](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste.jpg) [04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves.jpg) |  |
| 5 | 1-15 Ушёл на другую страницу и вернулся «Назад» | ✅ прошёл | 0.5 с | [05-1-15-ushel-na-druguyu-stranicu-i-vernuls](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls.jpg) [05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves.jpg) |  |
| 6 | 1-10 Согласие, «Создать книгу» | ✅ прошёл | 0.4 с | [06-1-10-soglasie-sozdat-knigu](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu.jpg) [06-1-10-soglasie-sozdat-knigu-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu-ves.jpg) |  |
| 7 | 1-10 Имя, год и название такие, как ввели | ✅ прошёл | 0.0 с | [07-1-10-imya-god-i-nazvanie-takie-kak-vveli](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli.jpg) [07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves.jpg) | в книге: Вымышленная Анна, 1948; на экране: В Книга: Вымышленная Анна ▾ Сохранить книгу КНИГА СЕМЬИ ПР-Семья старт ipad 51792733209 Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можно нажать и рассказывать. Отправить ра |
| 8 | 1-15 После создания /start пустой | ✅ прошёл | 0.3 с | [08-1-15-posle-sozdaniya-start-pustoy](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy.jpg) [08-1-15-posle-sozdaniya-start-pustoy-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy-ves.jpg) |  |

### ✅ 1-11 1-19 /start без новой карточки и без шага «Страна» — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-11-1-19-start-bez-novoy-kart`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие флаги включены | ✅ прошёл | 0.0 с |  | start_v3 вкл, country_gate_v1 вкл, family_region вкл; обе строки проверяются только в прогоне «как в проде»: эти флаги общие на сайт |

### ✅ 1-12 Почта на /start: с кодом — владелец, без кода — книга всё равно есть — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Позже», потом «Указать сейчас», почта, код | ✅ прошёл | 1.2 с | [01-pozzhe-potom-ukazat-seychas-pochta-kod](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod.jpg) [01-pozzhe-potom-ukazat-seychas-pochta-kod-ves](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod-ves.jpg) |  |
| 2 | Человек сразу владелец | ✅ прошёл | 0.0 с | [02-chelovek-srazu-vladelec](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec.jpg) [02-chelovek-srazu-vladelec-ves](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec-ves.jpg) |  |
| 3 | Второй раз: код запросил и пропустил | ✅ прошёл | 1.1 с | [03-vtoroy-raz-kod-zaprosil-i-propustil](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil.jpg) [03-vtoroy-raz-kod-zaprosil-i-propustil-ves](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil-ves.jpg) |  |
| 4 | Книга создана, владельца пока нет | ✅ прошёл | 0.0 с | [04-kniga-sozdana-vladel-ca-poka-net](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net.jpg) [04-kniga-sozdana-vladel-ca-poka-net-ves](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net-ves.jpg) | роли: нет; на экране:  ▾ Сохранить книгу КНИГА СЕМЬИ ПР-Семья почта без кода ipad 51792733209 Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можно нажать и ра |

### ✅ 1-14 Фото на /start: не картинка, больше 4 МБ, обычное — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму | ✅ прошёл | 0.7 с | [01-zapolnil-formu](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu.jpg) [01-zapolnil-formu-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu-ves.jpg) |  |
| 2 | Выбрал негодный файл (текстовый файл): понятное сообщение | ✅ прошёл | 0.1 с | [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony.jpg) [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves.jpg) |  |
| 3 | Выбрал снимок больше 4 МБ: принят, сообщение об ошибке ушло | ✅ прошёл | 1.5 с | [03-vybral-snimok-bol-she-4-mb-prinyat-soobs](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-snimok-bol-she-4-mb-prinyat-soobs.jpg) [03-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves.jpg) | размер снимка: 7.3 МБ |
| 4 | Поменял на обычный снимок | ✅ прошёл | 0.1 с | [04-pomenyal-na-obychnyy-snimok](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-pomenyal-na-obychnyy-snimok.jpg) [04-pomenyal-na-obychnyy-snimok-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-pomenyal-na-obychnyy-snimok-ves.jpg) |  |
| 5 | Создал книгу | ✅ прошёл | 0.4 с | [05-sozdal-knigu](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-sozdal-knigu.jpg) [05-sozdal-knigu-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-sozdal-knigu-ves.jpg) |  |
| 6 | Фото сохранилось и видно на странице книги | ✅ прошёл | 0.3 с | [06-foto-sohranilos-i-vidno-na-stranice-knig](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-foto-sohranilos-i-vidno-na-stranice-knig.jpg) [06-foto-sohranilos-i-vidno-na-stranice-knig-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-foto-sohranilos-i-vidno-na-stranice-knig-ves.jpg) | картинки: «» видна (файл семьи); «» видна; «» видна; «Вымышленная Мария» видна (файл семьи) |

### ✅ 1-16 «Создать книгу» дважды и без сети — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Два быстрых нажатия | ✅ прошёл | 0.9 с | [01-dva-bystryh-nazhatiya](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya.jpg) [01-dva-bystryh-nazhatiya-ves](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya-ves.jpg) |  |
| 2 | Книга одна | ✅ прошёл | 0.0 с | [02-kniga-odna](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna.jpg) [02-kniga-odna-ves](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna-ves.jpg) |  |
| 3 | Нажал без сети | ✅ прошёл | 3.5 с | [03-nazhal-bez-seti](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti.jpg) [03-nazhal-bez-seti-ves](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti-ves.jpg) |  |
| 4 | Экран говорит об ошибке, введённое на месте | ✅ прошёл | 0.0 с | [04-ekran-govorit-ob-oshibke-vvedennoe-na-me](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me.jpg) [04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves.jpg) | на экране: конфиденциальности и обработкой данных. Нет связи. Проверьте интернет и попробуйте ещё раз. Создать книгу Политика конфиденциальности |
| 5 | Сеть вернулась: повтор создаёт одну книгу | ✅ прошёл | 0.2 с | [05-set-vernulas-povtor-sozdaet-odnu-knigu](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu.jpg) [05-set-vernulas-povtor-sozdaet-odnu-knigu-ves](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-20 Приглашение команды: годное и негодное — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-20-priglashenie-komandy-godn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Годное приглашение: видно «По приглашению команды» | ✅ прошёл | 0.4 с | [01-godnoe-priglashenie-vidno-po-priglasheni](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni.jpg) [01-godnoe-priglashenie-vidno-po-priglasheni-ves](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni-ves.jpg) |  |
| 2 | Создал книгу | ✅ прошёл | 0.3 с | [02-sozdal-knigu](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu.jpg) [02-sozdal-knigu-ves](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu-ves.jpg) |  |
| 3 | Книга по приглашению одна, своих флагов ей не пишем | ✅ прошёл | 0.0 с | [03-kniga-po-priglasheniyu-odna-svoih-flagov](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/03-kniga-po-priglasheniyu-odna-svoih-flagov.jpg) [03-kniga-po-priglasheniyu-odna-svoih-flagov-ves](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/03-kniga-po-priglasheniyu-odna-svoih-flagov-ves.jpg) | книг 1, флаги книги: нет |
| 4 | Негодное приглашение (неверное): обычный старт | ✅ прошёл | 0.1 с | [04-negodnoe-priglashenie-nevernoe-obychnyy](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy.jpg) [04-negodnoe-priglashenie-nevernoe-obychnyy-ves](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy-ves.jpg) |  |
| 5 | Негодное приглашение (просроченный билет): обычный старт | ✅ прошёл | 0.2 с | [05-negodnoe-priglashenie-prosrochennyy-bile](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile.jpg) [05-negodnoe-priglashenie-prosrochennyy-bile-ves](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile-ves.jpg) |  |

### ✅ 1-22 1-57 Читатель: не записывает, свою книгу скачивает, чужую нет — iPad, вертикально

Роль: читатель · папка `ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Обе книги собраны в PDF | ✅ прошёл | 0.6 с |  |  |
| 2 | 1-22 Экран записи: «Вы читатель этой книги», кнопок записи нет | ✅ прошёл | 0.2 с | [02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi.jpg) |  |
| 3 | 1-22 Книга читается | ✅ прошёл | 0.2 с | [03-1-22-kniga-chitaetsya](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya.jpg) [03-1-22-kniga-chitaetsya-ves](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya-ves.jpg) | действия записи на странице книги: Подарок: история для самых маленьких Откроется, когда книга будет записана целиком: осталось 16 тем в 8 разделах → |
| 4 | 1-22 Прямой запрос на запись /api/sessions: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 5 | 1-22 Прямой запрос на запись /api/upload-url: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 6 | 1-22 Прямой запрос на запись /api/stories: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 7 | 1-22 Рассказов не прибавилось | ✅ прошёл | 0.0 с |  |  |
| 8 | 1-57 Читатель скачивает свою книгу | ✅ прошёл | 0.2 с | [08-1-57-chitatel-skachivaet-svoyu-knigu](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu.jpg) [08-pdf-str-01](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-01.jpg) [08-pdf-str-02](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-02.jpg) [08-pdf-str-03](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-03.jpg) [08-pdf-str-04](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-04.jpg) [08-pdf-str-05](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-05.jpg) [08-pdf-str-06](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-06.jpg) | PDF: страниц 6 |
| 9 | 1-57 PDF чужой книги по её номеру не отдаётся | ✅ прошёл | 0.0 с |  | со своим ключом 403, без ключа 403 |

### ✅ 1-23 Неверный ключ, без ключа, чужой рассказ — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл: книга с неверным ключом | ✅ прошёл | 0.3 с | [01-otkryl-kniga-s-nevernym-klyuchom](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/01-otkryl-kniga-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 2 | Открыл: запись с неверным ключом | ✅ прошёл | 0.2 с | [02-otkryl-zapis-s-nevernym-klyuchom](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/02-otkryl-zapis-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 3 | Открыл: PDF с неверным ключом | ✅ прошёл | 0.1 с | [03-otkryl-pdf-s-nevernym-klyuchom](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/03-otkryl-pdf-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 4 | Открыл: глава с неверным ключом | ✅ прошёл | 0.2 с | [04-otkryl-glava-s-nevernym-klyuchom](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/04-otkryl-glava-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 5 | Открыл: рассказ с неверным ключом | ✅ прошёл | 0.1 с | [05-otkryl-rasskaz-s-nevernym-klyuchom](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/05-otkryl-rasskaz-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 6 | Открыл: рассказ без ключа | ✅ прошёл | 0.1 с | [06-otkryl-rasskaz-bez-klyucha](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/06-otkryl-rasskaz-bez-klyucha.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 7 | Открыл: книга без ключа | ✅ прошёл | 0.2 с | [07-otkryl-kniga-bez-klyucha](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 8 | Открыл: запись без ключа | ✅ прошёл | 0.1 с | [08-otkryl-zapis-bez-klyucha](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 9 | Открыл: чужой рассказ со своим ключом | ✅ прошёл | 0.3 с | [09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 10 | Открыл: несуществующий рассказ | ✅ прошёл | 0.1 с | [10-otkryl-nesuschestvuyuschiy-rasskaz](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/10-otkryl-nesuschestvuyuschiy-rasskaz.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 11 | Открыл: несуществующая глава | ✅ прошёл | 0.2 с | [11-otkryl-nesuschestvuyuschaya-glava](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную; ссылок на главную: 1, кнопка «На главную»: есть |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 1-25 Вопрос вслух: начал запись — голос замолчал, следующий вопрос можно послушать — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись, нажал «Прослушать вопрос» | ✅ прошёл | 0.5 с | [01-otkryl-zapis-nazhal-proslushat-vopros](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros.jpg) [01-otkryl-zapis-nazhal-proslushat-vopros-ves](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros-ves.jpg) |  |
| 2 | Начал запись посреди вопроса: голос замолчал | ✅ прошёл | 1.1 с | [02-nachal-zapis-posredi-voprosa-golos-zamol](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol.jpg) [02-nachal-zapis-posredi-voprosa-golos-zamol-ves](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol-ves.jpg) | остановок звука было 1, стало 2 |
| 3 | Закончил и отправил | ✅ прошёл | 5.1 с | [03-zakonchil-i-otpravil](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil.jpg) [03-zakonchil-i-otpravil-ves](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil-ves.jpg) |  |
| 4 | Следующий вопрос: звучит сам или есть кнопка | ✅ прошёл | 15.0 с | [04-sleduyuschiy-vopros-zvuchit-sam-ili-est](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est.jpg) [04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves](ipad/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves.jpg) | после отправки прозвучало файлов: 0; кнопка «Прослушать»: есть; экран: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать в |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 1-26 Запись: пауза, продолжить, прослушать, отправить — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Начал запись, таймер идёт | ✅ прошёл | 4.0 с | [01-nachal-zapis-taymer-idet](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet.jpg) [01-nachal-zapis-taymer-idet-ves](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet-ves.jpg) | таймер: 0:03 |
| 2 | Пауза: таймер стоит | ✅ прошёл | 3.1 с | [02-pauza-taymer-stoit](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit.jpg) [02-pauza-taymer-stoit-ves](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit-ves.jpg) | на паузе 0:04, через 3 секунды 0:04 |
| 3 | Продолжил: таймер снова идёт | ✅ прошёл | 3.5 с | [03-prodolzhil-taymer-snova-idet](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet.jpg) [03-prodolzhil-taymer-snova-idet-ves](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet-ves.jpg) |  |
| 4 | «Готово»: запись целая, её можно прослушать | ✅ прошёл | 0.4 с | [04-gotovo-zapis-celaya-ee-mozhno-proslushat](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat.jpg) [04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves.jpg) | длина записи: 12.0 с |
| 5 | Отправил: «Записали.» и следующий шаг | ✅ прошёл | 1.0 с | [05-otpravil-zapisali-i-sleduyuschiy-shag](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag.jpg) [05-otpravil-zapisali-i-sleduyuschiy-shag-ves](ipad/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag-ves.jpg) | секунд в книге: 8.1 |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 1-27 «Записать заново»: уходит только вторая запись — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал 12 секунд, «Готово» | ✅ прошёл | 12.8 с | [01-zapisal-12-sekund-gotovo](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo.jpg) [01-zapisal-12-sekund-gotovo-ves](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo-ves.jpg) |  |
| 2 | «Записать заново», записал 5 секунд | ✅ прошёл | 5.2 с | [02-zapisat-zanovo-zapisal-5-sekund](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund.jpg) [02-zapisat-zanovo-zapisal-5-sekund-ves](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund-ves.jpg) |  |
| 3 | Отправил | ✅ прошёл | 1.1 с | [03-otpravil](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil.jpg) [03-otpravil-ves](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil-ves.jpg) |  |
| 4 | Отправлена одна запись — вторая | ✅ прошёл | 0.0 с | [04-otpravlena-odna-zapis-vtoraya](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya.jpg) [04-otpravlena-odna-zapis-vtoraya-ves](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya-ves.jpg) | запросов 1, длина в запросе 5.1; в книге: 5.1 с |
| 5 | Первая запись не всплыла как черновик | ✅ прошёл | 3.5 с | [05-pervaya-zapis-ne-vsplyla-kak-chernovik](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik.jpg) [05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR · повтор 2 — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал запись из памяти, отправил | ✅ прошёл | 1.5 с | [01-vybral-zapis-iz-pamyati-otpravil](ipad/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil.jpg) [01-vybral-zapis-iz-pamyati-otpravil-ves](ipad/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil-ves.jpg) |  |
| 2 | Открыл главу: этапы сборки | ✅ прошёл | 0.3 с | [02-otkryl-glavu-etapy-sborki](ipad/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki.jpg) [02-otkryl-glavu-etapy-sborki-ves](ipad/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki-ves.jpg) | сразу: Сохранить книгу ← Глава «Корни» КНИГА СЕМЬИ В Вымышленная Мария КОРНИ Кукси у печки «Это я помню так ясно, будто это было вчера.» Я родился в сороковом году в Уштобе. Отец — аппади — работал в колхозе, мы сажали рис. Зим |
| 3 | Глава собралась, звук отдаётся | ✅ прошёл | 0.5 с | [03-glava-sobralas-zvuk-otdaetsya](ipad/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya.jpg) |  |

### ✅ 1-29 Загрузить картинку и файл больше 50 МБ — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись | ✅ прошёл | 0.4 с | [01-otkryl-zapis](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis.jpg) [01-otkryl-zapis-ves](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis-ves.jpg) |  |
| 2 | Выбрал картинку: «Это не похоже на аудиозапись» | ✅ прошёл | 0.0 с | [02-vybral-kartinku-eto-ne-pohozhe-na-audioz](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz.jpg) [02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves.jpg) |  |
| 3 | Выбрал звук больше 50 МБ: «Файл больше 50 МБ» | ✅ прошёл | 0.1 с | [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5.jpg) [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves.jpg) |  |
| 4 | Выбрал хороший файл: отправился | ✅ прошёл | 1.1 с | [04-vybral-horoshiy-fayl-otpravilsya](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya.jpg) [04-vybral-horoshiy-fayl-otpravilsya-ves](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya-ves.jpg) |  |

### ✅ 1-33 Отправка без сети и повтор — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ | ✅ прошёл | 7.8 с | [01-zapisal-otvet](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet.jpg) [01-zapisal-otvet-ves](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet-ves.jpg) |  |
| 2 | Выключил сеть, «Отправить рассказ» | ✅ прошёл | 0.1 с | [02-vyklyuchil-set-otpravit-rasskaz](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz.jpg) [02-vyklyuchil-set-otpravit-rasskaz-ves](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz-ves.jpg) |  |
| 3 | Понятное сообщение, запись не пропала | ✅ прошёл | 0.0 с | [03-ponyatnoe-soobschenie-zapis-ne-propala](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala.jpg) [03-ponyatnoe-soobschenie-zapis-ne-propala-ves](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-ves.jpg) | на экране: а жила ваша семья? 🔊 Прослушать вопрос Нет связи. Проверьте интернет и попробуйте ещё раз. Запись готова · 0:07. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 4 | Сеть вернулась, нажал ещё раз: отправлено один раз | ✅ прошёл | 4.0 с | [04-set-vernulas-nazhal-esche-raz-otpravleno](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno.jpg) [04-set-vernulas-nazhal-esche-raz-otpravleno-ves](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-34 Микрофон запрещён, потом разрешён: подсказка, файл, запись идёт — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-p3-1-34-mikrofon-zapreschen-potom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Запретил микрофон, «Начать запись» | ✅ прошёл | 2.2 с | [01-zapretil-mikrofon-nachat-zapis](ipad/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis.jpg) [01-zapretil-mikrofon-nachat-zapis-ves](ipad/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis-ves.jpg) |  |
| 2 | Экран говорит, как разрешить микрофон, и предлагает файл | ✅ прошёл | 0.0 с | [02-ekran-govorit-kak-razreshit-mikrofon-i-p](ipad/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p.jpg) [02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves](ipad/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves.jpg) | на экране: е тогда жила ваша семья? 🔊 Прослушать вопрос Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 3 | Разрешил в настройках, вернулся на страницу, записал | ✅ прошёл | 6.5 с | [03-razreshil-v-nastroykah-vernulsya-na-stra](ipad/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra.jpg) [03-razreshil-v-nastroykah-vernulsya-na-stra-ves](ipad/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra-ves.jpg) |  |
| 4 | Рассказ отправлен и лежит в книге | ✅ прошёл | 1.2 с | [04-rasskaz-otpravlen-i-lezhit-v-knige](ipad/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige.jpg) [04-rasskaz-otpravlen-i-lezhit-v-knige-ves](ipad/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ❌ 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ответил на первый вопрос | ✅ прошёл | 1.8 с | [01-otvetil-na-pervyy-vopros](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros.jpg) [01-otvetil-na-pervyy-vopros-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros-ves.jpg) |  |
| 2 | Нажал «Вернуться позже» | ✅ прошёл | 4.0 с | [02-nazhal-vernut-sya-pozzhe](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe.jpg) [02-nazhal-vernut-sya-pozzhe-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe-ves.jpg) | после нажатия: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Хорошо, вернёмся к этому, когда захотите. Расскажите о вашей маме. Какой она была? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропус |
| 3 | Открыл ссылку снова на этом телефоне | ❌ упал | 0.4 с | [03-otkryl-ssylku-snova-na-etom-telefone-upal](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg) [03-otkryl-ssylku-snova-na-etom-telefone-upal-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 4 | Открыл на другом телефоне: то же место | ❌ упал | 0.5 с | [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg) [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 5 | Ответ в книге один | ✅ прошёл | 0.0 с | [05-otvet-v-knige-odin](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin.jpg) [05-otvet-v-knige-odin-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin-ves.jpg) |  |

### ❌ 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне — iPad, вертикально, попытка 2

Роль: рассказчик · папка `ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ответил на первый вопрос | ✅ прошёл | 1.6 с | [01-otvetil-na-pervyy-vopros](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2/01-otvetil-na-pervyy-vopros.jpg) [01-otvetil-na-pervyy-vopros-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2/01-otvetil-na-pervyy-vopros-ves.jpg) |  |
| 2 | Нажал «Вернуться позже» | ✅ прошёл | 4.1 с | [02-nazhal-vernut-sya-pozzhe](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2/02-nazhal-vernut-sya-pozzhe.jpg) [02-nazhal-vernut-sya-pozzhe-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2/02-nazhal-vernut-sya-pozzhe-ves.jpg) | после нажатия: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Хорошо, вернёмся к этому, когда захотите. Расскажите о вашей маме. Какой она была? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропус |
| 3 | Открыл ссылку снова на этом телефоне | ❌ упал | 0.4 с | [03-otkryl-ssylku-snova-na-etom-telefone-upal](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg) [03-otkryl-ssylku-snova-na-etom-telefone-upal-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2/03-otkryl-ssylku-snova-na-etom-telefone-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 4 | Открыл на другом телефоне: то же место | ❌ упал | 0.6 с | [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg) [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 5 | Ответ в книге один | ✅ прошёл | 0.0 с | [05-otvet-v-knige-odin](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2/05-otvet-v-knige-odin.jpg) [05-otvet-v-knige-odin-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz-popytka-2/05-otvet-v-knige-odin-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-p3-1-36-vernulsya-pozzhe-slova-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.6 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](ipad/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](ipad/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.6 с | [02-na-drugom-telefone-tot-zhe-vopros](ipad/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](ipad/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — iPad, вертикально, попытка 2

Роль: рассказчик · папка `ipad/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.5 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](ipad/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](ipad/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.4 с | [02-na-drugom-telefone-tot-zhe-vopros](ipad/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](ipad/b3-1-p3-1-36-vernulsya-pozzhe-slova-o-popytka-2/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ✅ 1-39 Долгое ожидание: «Дальше, не ждать» — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Отправил ответ, расшифровка «зависла» | ✅ прошёл | 0.7 с | [01-otpravil-otvet-rasshifrovka-zavisla](ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla.jpg) [01-otpravil-otvet-rasshifrovka-zavisla-ves](ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla-ves.jpg) |  |
| 2 | Появилась кнопка «Дальше, не ждать» | ✅ прошёл | 10.1 с | [02-poyavilas-knopka-dal-she-ne-zhdat](ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat.jpg) [02-poyavilas-knopka-dal-she-ne-zhdat-ves](ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat-ves.jpg) | кнопка через 10 с после отправки; на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Слушаем ваш рассказ и готовим следующий вопрос… Дальше, не ждать Сообщить о проблеме |
| 3 | Ведёт к следующему вопросу, рассказ сохранён | ✅ прошёл | 0.9 с | [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so](ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so.jpg) [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves](ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ 1-43 Рассказчик по ссылке у книги с владельцем: заплатить нельзя — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбор версии: «платит владелец», кнопки оплаты нет | ✅ прошёл | 0.2 с | [01-vybor-versii-platit-vladelec-knopki-opla](ipad/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k/01-vybor-versii-platit-vladelec-knopki-opla.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР-Семья платит владелец ipad 51792733209 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос оплаты отклонён, рассказы на месте | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ✅ 1-45 «Сообщить о проблеме»: спасибо и строка в админке — iPad, вертикально

Роль: семья · папка `ipad/b3-1-p8-1-45-soobschit-o-probleme-spas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плашка «Тестовый запуск» на странице книги | ✅ прошёл | 0.3 с | [01-plashka-testovyy-zapusk-na-stranice-knig](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig.jpg) [01-plashka-testovyy-zapusk-na-stranice-knig-ves](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig-ves.jpg) | плашка: Тестовый запуск: оплата демо, деньги не списываются. |
| 2 | Без выбора вида: понятная подсказка | ✅ прошёл | 0.1 с | [02-bez-vybora-vida-ponyatnaya-podskazka](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka.jpg) [02-bez-vybora-vida-ponyatnaya-podskazka-ves](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka-ves.jpg) |  |
| 3 | Без сети: по-русски | ✅ прошёл | 3.1 с | [03-bez-seti-po-russki](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki.jpg) [03-bez-seti-po-russki-ves](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-ves.jpg) | на форме: ывается или зависает Оплата или тариф Другое Пара слов (если хотите) Тексты ваших рассказов нам не нужны — только что пошло не так. Нет связи. Проверьте интернет и попробуйте ещё раз. Отправить Отмена |
| 4 | Отправил: экран благодарит | ✅ прошёл | 0.1 с | [04-otpravil-ekran-blagodarit](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit.jpg) [04-otpravil-ekran-blagodarit-ves](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit-ves.jpg) | Спасибо, что написали! Мы получили сообщение и посмотрим в ближайшее время. |
| 5 | В админке сообщение видно | ✅ прошёл | 0.6 с | [05-v-adminke-soobschenie-vidno](ipad/b3-1-p8-1-45-soobschit-o-probleme-spas/05-v-adminke-soobschenie-vidno.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-46 Плашка «Тестовый запуск» выключена у книги — iPad, вертикально

Роль: семья · папка `ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Флаг как есть | ✅ прошёл | 0.5 с | [01-flag-kak-est](ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est.jpg) [01-flag-kak-est-ves](ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est-ves.jpg) | плашка: 1, «Сообщить о проблеме»: 1 |
| 2 | Флаг выключен: плашки нет | ✅ прошёл | 0.2 с | [02-flag-vyklyuchen-plashki-net](ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net.jpg) [02-flag-vyklyuchen-plashki-net-ves](ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net-ves.jpg) |  |
| 3 | Есть ли у семьи другой путь пожаловаться | ✅ прошёл | 0.0 с | [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya](ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya.jpg) [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves](ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves.jpg) | «Сообщить о проблеме»: осталась; другие пути: нет |

### ✅ 1-48 Глава не собралась: «Перезапустить сборку» — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-48-glava-ne-sobralas-perezap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл рассказ: «Глава пока не собралась» | ✅ прошёл | 0.3 с | [01-otkryl-rasskaz-glava-poka-ne-sobralas](ipad/b3-1-s1x-1-48-glava-ne-sobralas-perezap/01-otkryl-rasskaz-glava-poka-ne-sobralas.jpg) | на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» КНИГА СЕМЬИ В Вымышленная Мария Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? ИИ не ответил вовремя Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |
| 2 | Нажал «Перезапустить сборку» | ✅ прошёл | 0.1 с | [02-nazhal-perezapustit-sborku](ipad/b3-1-s1x-1-48-glava-ne-sobralas-perezap/02-nazhal-perezapustit-sborku.jpg) |  |
| 3 | Глава собралась | ✅ прошёл | 2.4 с | [03-glava-sobralas](ipad/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas.jpg) [03-glava-sobralas-ves](ipad/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas-ves.jpg) |  |
| 4 | Второй копии нет, слова рассказчика те же | ✅ прошёл | 0.0 с |  |  |

### ✅ 1-51 Дополнение к готовой главе: пересобрать, «Точно пересобрать?» — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовая глава без правок: видно дополнение | ✅ прошёл | 0.3 с | [01-gotovaya-glava-bez-pravok-vidno-dopolnen](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen.jpg) [01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves.jpg) |  |
| 2 | «Пересобрать главу с дополнением»: плашка ушла | ✅ прошёл | 2.3 с | [02-peresobrat-glavu-s-dopolneniem-plashka-u](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u.jpg) [02-peresobrat-glavu-s-dopolneniem-plashka-u-ves](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u-ves.jpg) |  |
| 3 | Вторую главу поправил руками, потом пришло дополнение | ✅ прошёл | 0.8 с | [03-vtoruyu-glavu-popravil-rukami-potom-pris](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris.jpg) [03-vtoruyu-glavu-popravil-rukami-potom-pris-ves](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris-ves.jpg) |  |
| 4 | Пересборка переспрашивает «Точно пересобрать?» | ✅ прошёл | 0.1 с | [04-peresborka-peresprashivaet-tochno-pereso](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso.jpg) [04-peresborka-peresprashivaet-tochno-pereso-ves](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso-ves.jpg) |  |

### ✅ 1-52 Собранная глава: языки, голос, переходы, дозапись — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл главу «Корни» | ✅ прошёл | 0.4 с | [01-otkryl-glavu-korni](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni.jpg) [01-otkryl-glavu-korni-ves](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni-ves.jpg) |  |
| 2 | Переключил язык на казахский | ✅ прошёл | 0.1 с | [02-pereklyuchil-yazyk-na-kazahskiy](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy.jpg) [02-pereklyuchil-yazyk-na-kazahskiy-ves](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy-ves.jpg) |  |
| 3 | «Послушать главу» открывает страницу голосов | ✅ прошёл | 0.2 с | [03-poslushat-glavu-otkryvaet-stranicu-golos](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/03-poslushat-glavu-otkryvaet-stranicu-golos.jpg) | открылось: КНИГА СЕМЬИ В Вымышленная Мария ГЛАВА «Корни» Дом у дороги Записи скоро появятся здесь. РАССКАЗЫ ГЛАВЫ ПО ПОРЯДКУ ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер 1. Откуда мы нет записи 2. Кукси у печки нет записи 3. Тетрадь на двоих нет |
| 4 | «Следующая глава →» и «← Оглавление» | ✅ прошёл | 0.9 с | [04-sleduyuschaya-glava-i-oglavlenie](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie.jpg) [04-sleduyuschaya-glava-i-oglavlenie-ves](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie-ves.jpg) |  |
| 5 | Та же глава: владелец | ✅ прошёл | 0.2 с | [05-ta-zhe-glava-vladelec](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-ta-zhe-glava-vladelec.jpg) [05-ta-zhe-glava-vladelec-ves](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-ta-zhe-glava-vladelec-ves.jpg) |  |
| 6 | Та же глава: соавтор | ✅ прошёл | 0.2 с | [06-ta-zhe-glava-soavtor](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-ta-zhe-glava-soavtor.jpg) [06-ta-zhe-glava-soavtor-ves](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-ta-zhe-glava-soavtor-ves.jpg) |  |
| 7 | Дозаписал рассказ в «Корни» | ✅ прошёл | 1.3 с | [07-dozapisal-rasskaz-v-korni](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-dozapisal-rasskaz-v-korni.jpg) [07-dozapisal-rasskaz-v-korni-ves](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-dozapisal-rasskaz-v-korni-ves.jpg) | новый рассказ попал в раздел «roots» |
| 8 | Дозапись видна: «Записано после сборки…», ход новой сборки или уже новая глава | ✅ прошёл | 11.8 с | [08-dozapis-vidna-zapisano-posle-sborki-hod](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-dozapis-vidna-zapisano-posle-sborki-hod.jpg) [08-dozapis-vidna-zapisano-posle-sborki-hod-ves](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-dozapis-vidna-zapisano-posle-sborki-hod-ves.jpg) | глава уже с новым рассказом: true; «Записано после сборки»: 0; ход сборки: нет |

### ✅ 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 1-56 Книга без глав: экран объясняет, чего не хватает | ✅ прошёл | 0.3 с | [01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch.jpg) |  |
| 2 | 1-56 Нажал сборку без сети | ✅ прошёл | 6.1 с | [02-1-56-nazhal-sborku-bez-seti](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/02-1-56-nazhal-sborku-bez-seti.jpg) |  |
| 3 | 1-56 Сообщение о связи, можно нажать ещё раз | ✅ прошёл | 0.0 с | [03-1-56-soobschenie-o-svyazi-mozhno-nazhat](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat.jpg) |  |
| 4 | 1-55 1-56 Нажал «Собрать» дважды, виден ход | ✅ прошёл | 0.3 с | [04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho.jpg) | запросов на сборку с экрана: 1;  голос. Открыть книгу (PDF) Скачать PDF Собираем PDF… |
| 5 | 1-55 Книга готова: «Открыть» и «Скачать» | ✅ прошёл | 0.2 с | [05-1-55-kniga-gotova-otkryt-i-skachat](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat.jpg) | готово: га семьи: ПР-Семья PDF ipad 51792733209 Книга готова: 7 стр. формата A5, собрана 25 декабря в 18:52. Готово для книги: 2 главы (5 рассказов). В книге будут обложка, оглавление, главы на русском и каза |
| 6 | 1-55 PDF: обложка, главы, QR — страницы на снимках | ✅ прошёл | 0.0 с | [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s.jpg) [06-pdf-str-01](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-01.jpg) [06-pdf-str-02](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-02.jpg) [06-pdf-str-03](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-03.jpg) [06-pdf-str-04](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-04.jpg) [06-pdf-str-05](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-05.jpg) [06-pdf-str-06](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-06.jpg) [06-pdf-str-07](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-07.jpg) | PDF: страниц 7 |
| 7 | 1-56 Две сборки разом той же дорогой, что у кнопки: собирает одна | ✅ прошёл | 2.5 с |  | ответы: 202 {"state":"queued","progress":{"active":true,"stage":"queued","step":0,"of":3,"pct":0}}; 202 {"state":"duplicate","progress":{"active":true,"stage":"queued","step":0,"of":3,"pct":0}} |
| 8 | 1-55 Поправил рассказ главы | ✅ прошёл | 0.5 с | [08-1-55-popravil-rasskaz-glavy](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy.jpg) [08-1-55-popravil-rasskaz-glavy-ves](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy-ves.jpg) |  |
| 9 | 1-55 Страница предлагает собрать заново | ✅ прошёл | 21.7 с | [09-1-55-stranica-predlagaet-sobrat-zanovo](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo.jpg) | подсказка: а A5, собрана 25 декабря в 18:52. Главы обновились — пересоберите книгу, чтобы в PDF был новый текст. Готово для книги: 2 главы (5 рассказов). В книге будут обложка, оглавление, главы на русском и казахском, QR-коды на голос. Открыть книгу  |
| 10 | 1-55 Пересобрал: новый PDF открывается | ✅ прошёл | 3.3 с | [10-1-55-peresobral-novyy-pdf-otkryvaetsya](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya.jpg) [10-pdf-str-01](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-01.jpg) [10-pdf-str-02](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-02.jpg) [10-pdf-str-03](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-03.jpg) [10-pdf-str-04](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-04.jpg) [10-pdf-str-05](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-05.jpg) [10-pdf-str-06](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-06.jpg) [10-pdf-str-07](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-07.jpg) [10-pdf-str-08](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-08.jpg) | PDF: страниц 8 |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка — iPad, вертикально

Роль: система · папка `ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 1.4 с | [01-zapisal-rasskaz-glava-gotova](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova-ves.jpg) | files_enc включён |
| 2 | Послушал рассказ: звук отдаётся, перемотка работает | ✅ прошёл | 0.5 с | [02-poslushal-rasskaz-zvuk-otdaetsya-peremot](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot.jpg) | звук идёт через /api/media; ответы 200 и 206, audio/wav |
| 3 | Собрал и скачал PDF | ✅ прошёл | 0.1 с | [03-pdf-str-01](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-01.jpg) [03-pdf-str-02](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-02.jpg) [03-pdf-str-03](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-03.jpg) [03-pdf-str-04](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-04.jpg) [03-pdf-str-05](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-05.jpg) | PDF: страниц 5 |
| 4 | Негодная ссылка на файл: «Ссылка устарела — обновите страницу.» | ✅ прошёл | 0.0 с | [04-negodnaya-ssylka-na-fayl-ssylka-ustarela](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/04-negodnaya-ssylka-na-fayl-ssylka-ustarela.jpg) | срок истечь не ждали: у просроченной и испорченной ссылки один ответ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ✅ 1-59 Ошибка браузера на записи: экран не мешает, личного не шлём — iPad, вертикально

Роль: система · папка `ipad/b3-1-s1x-1-59-oshibka-brauzera-na-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Микрофон запрещён, нажал «Начать запись» | ✅ прошёл | 2.5 с | [01-mikrofon-zapreschen-nazhal-nachat-zapis](ipad/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis.jpg) [01-mikrofon-zapreschen-nazhal-nachat-zapis-ves](ipad/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis-ves.jpg) | на экране: В Книга: Вымышленная Аграфена ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Этот браузер не умеет записывать звук. Загрузите запись из диктофона кнопкой ниже. Начать запись |
| 2 | Ошибка в браузере: экран записи работает дальше | ✅ прошёл | 2.0 с | [02-oshibka-v-brauzere-ekran-zapisi-rabotaet](ipad/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet.jpg) [02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves](ipad/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves.jpg) |  |
| 3 | В отчёте об ошибке нет имени, ключа и почты | ✅ прошёл | 0.0 с |  | отчёт не ушёл: на стенде нет SENTRY_DSN, журнал ошибок проверить нечем |

Сайт сообщал:
- ошибка страницы: проба осмотра: Вымышленная Аграфена proba@example.com /record/<скрыто>

### ✅ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ✅ прошёл | 2.9 с | [01-turciya-rasskaz-po-turecki-podskazka-vid](ipad/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-ves](ipad/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-ves.jpg) |  |
| 2 | Нажал подсказку: лист традиций, само ничего не выбралось | ✅ прошёл | 0.1 с | [02-nazhal-podskazku-list-tradiciy-samo-nich](ipad/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich.jpg) [02-nazhal-podskazku-list-tradiciy-samo-nich-ves](ipad/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich-ves.jpg) | сразу после нажатия выбрано: general |
| 3 | Закрыл лист без выбора: традиции общие, подсказка на месте | ✅ прошёл | 0.0 с | [03-zakryl-list-bez-vybora-tradicii-obschie](ipad/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie.jpg) [03-zakryl-list-bez-vybora-tradicii-obschie-ves](ipad/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie-ves.jpg) |  |
| 4 | Подсказка → «Турецкая»: выбрана, подсказки больше нет | ✅ прошёл | 0.6 с | [04-podskazka-tureckaya-vybrana-podskazki-bo](ipad/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo.jpg) [04-podskazka-tureckaya-vybrana-podskazki-bo-ves](ipad/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo-ves.jpg) |  |
| 5 | Передумал: вернул общие вопросы, подсказка снова видна | ✅ прошёл | 0.4 с | [05-peredumal-vernul-obschie-voprosy-podskaz](ipad/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz.jpg) [05-peredumal-vernul-obschie-voprosy-podskaz-ves](ipad/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz-ves.jpg) |  |

### ✅ 2-04 Рассказ по-турецки, традиции корё-сарам — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ✅ прошёл | 4.2 с | [01-turciya-po-turecki-koreyskie-tradicii](ipad/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii.jpg) [01-turciya-po-turecki-koreyskie-tradicii-ves](ipad/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-ves.jpg) |  |
| 2 | Книга создана | ✅ прошёл | 1.0 с | [02-kniga-sozdana](ipad/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana.jpg) [02-kniga-sozdana-ves](ipad/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana-ves.jpg) |  |
| 3 | Вопрос про праздники: по-турецки, о корейском | ✅ прошёл | 0.5 с | [03-vopros-pro-prazdniki-po-turecki-o-koreys](ipad/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys.jpg) [03-vopros-pro-prazdniki-po-turecki-o-koreys-ves](ipad/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys-ves.jpg) | вопрос: «Ailenizde hangi bayramları kutlardınız — asyandi, hvangap, Hanşik?» |
| 4 | Вопрос про еда: по-турецки, о корейском | ✅ прошёл | 0.5 с | [04-vopros-pro-eda-po-turecki-o-koreyskom](ipad/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom.jpg) [04-vopros-pro-eda-po-turecki-o-koreyskom-ves](ipad/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom-ves.jpg) | вопрос: «Evinizde hangi Kore yemekleri pişerdi?» |

### ✅ 2-05 Пять книг с разными традициями: праздники только свои — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 0.9 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](ipad/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](ipad/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ✅ прошёл | 0.8 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede](ipad/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves](ipad/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома?» · «Как в вашей семье встречали Наурыз? Какие ещё праздники и той отмечали?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ✅ прошёл | 0.9 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede](ipad/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-ves](ipad/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие корейские блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье — асянди, хвангаб, Ханщи?» |
| 4 | украинская: вопросы о праздниках и еде | ✅ прошёл | 0.9 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede](ipad/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves](ipad/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — борщ, вареники, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как встречали Святвечір и Рождество, пели ли колядки?» |
| 5 | турецкая: вопросы о праздниках и еде | ✅ прошёл | 0.9 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede](ipad/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-ves](ipad/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — сарму, манты, бёрек, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как проходило у вас дома утро Рамазан-байрама или Курбан-байрама?» |

### ✅ 2-06 Книга на английском, на казахском и английском, на турецком — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 1.2 с | [01-start-kniga-en](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 1.2 с | [02-kniga-en-sozdana-yazyki-te-zhe](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ English Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пере |
| 3 | en: глава без русского | ✅ прошёл | 0.3 с | [03-en-glava-bez-russkogo](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.2 с | [04-en-pdf](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-pdf-str-01](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 1.1 с | [06-start-kniga-kk-en](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 1.0 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ Қазақша \| English Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски,  |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.3 с | [08-kk-en-glava-bez-russkogo](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.2 с | [09-kk-en-pdf](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-pdf-str-01](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 1.0 с | [11-start-kniga-tr](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 1.0 с | [12-kniga-tr-sozdana-yazyki-te-zhe](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](ipad/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ Türkçe Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом перев; дальше турецкую книгу не вести: база не принимает главу на турецком (проверяет П-16) |

### ✅ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — iPad, вертикально

Роль: ссылка · папка `ipad/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 0.5 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](ipad/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](ipad/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.4 с | [02-zapis-bez-lang-live-chipa-voprosy-net](ipad/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](ipad/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ✅ прошёл | 0.3 с | [03-posle-glavy-lista-dobavit-yazyk-net](ipad/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-ves](ipad/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-ves.jpg) | блок языков: Ещё один язык книги Главы останутся как есть, рядом появится ещё один перевод. Добавить казахский 4 900 ₸ Добавить корейский 4 900 ₸ |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.1 с | [04-glava-pravki-abzaca-net](ipad/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.1 с |  | en: ответ 400; tr: ответ 400 |

### ✅ 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык en, русских слов нет | ✅ прошёл | 0.7 с | [01-glavnaya-yazyk-en-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net.jpg) [01-glavnaya-yazyk-en-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык en, русских слов нет | ✅ прошёл | 0.4 с | [02-ceny-yazyk-en-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net.jpg) [02-ceny-yazyk-en-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык en, русских слов нет | ✅ прошёл | 0.4 с | [03-start-yazyk-en-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net.jpg) [03-start-yazyk-en-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык en, русских слов нет | ✅ прошёл | 0.3 с | [04-kniga-yazyk-en-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net.jpg) [04-kniga-yazyk-en-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык en, русских слов нет | ✅ прошёл | 0.5 с | [05-zapis-yazyk-en-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net.jpg) [05-zapis-yazyk-en-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык kk, русских слов нет | ✅ прошёл | 0.8 с | [01-glavnaya-yazyk-kk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net.jpg) [01-glavnaya-yazyk-kk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [02-ceny-yazyk-kk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net.jpg) [02-ceny-yazyk-kk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык kk, русских слов нет | ✅ прошёл | 0.2 с | [03-start-yazyk-kk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net.jpg) [03-start-yazyk-kk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [04-kniga-yazyk-kk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net.jpg) [04-kniga-yazyk-kk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-kk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net.jpg) [05-zapis-yazyk-kk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык ko, русских слов нет | ✅ прошёл | 0.6 с | [01-glavnaya-yazyk-ko-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net.jpg) [01-glavnaya-yazyk-ko-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: апа, асянди |
| 2 | цены: язык ko, русских слов нет | ✅ прошёл | 0.4 с | [02-ceny-yazyk-ko-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net.jpg) [02-ceny-yazyk-ko-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык ko, русских слов нет | ✅ прошёл | 0.4 с | [03-start-yazyk-ko-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net.jpg) [03-start-yazyk-ko-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык ko, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-ko-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net.jpg) [04-kniga-yazyk-ko-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык ko, русских слов нет | ✅ прошёл | 0.4 с | [05-zapis-yazyk-ko-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net.jpg) [05-zapis-yazyk-ko-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: Корни, КОРНИ |

### ✅ 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык tr, русских слов нет | ✅ прошёл | 0.7 с | [01-glavnaya-yazyk-tr-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net.jpg) [01-glavnaya-yazyk-tr-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык tr, русских слов нет | ✅ прошёл | 0.3 с | [02-ceny-yazyk-tr-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net.jpg) [02-ceny-yazyk-tr-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык tr, русских слов нет | ✅ прошёл | 0.3 с | [03-start-yazyk-tr-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net.jpg) [03-start-yazyk-tr-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык tr, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-tr-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net.jpg) [04-kniga-yazyk-tr-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык tr, русских слов нет | ✅ прошёл | 0.4 с | [05-zapis-yazyk-tr-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net.jpg) [05-zapis-yazyk-tr-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков — iPad, вертикально

Роль: гость · папка `ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык uk, русских слов нет | ✅ прошёл | 0.6 с | [01-glavnaya-yazyk-uk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net.jpg) [01-glavnaya-yazyk-uk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык uk, русских слов нет | ✅ прошёл | 0.3 с | [02-ceny-yazyk-uk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net.jpg) [02-ceny-yazyk-uk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык uk, русских слов нет | ✅ прошёл | 0.2 с | [03-start-yazyk-uk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net.jpg) [03-start-yazyk-uk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык uk, русских слов нет | ✅ прошёл | 0.2 с | [04-kniga-yazyk-uk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net.jpg) [04-kniga-yazyk-uk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык uk, русских слов нет | ✅ прошёл | 0.4 с | [05-zapis-yazyk-uk-russkih-slov-net](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net.jpg) [05-zapis-yazyk-uk-russkih-slov-net-ves](ipad/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-14 Смена языков до первой главы, закрыто после — iPad, вертикально

Роль: ссылка · папка `ipad/b3-1-p2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 0.6 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](ipad/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.2 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](ipad/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](ipad/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопросы записи открываются на языке рассказчика | ✅ прошёл | 0.4 с | [03-voprosy-zapisi-otkryvayutsya-na-yazyke-r](ipad/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-voprosy-zapisi-otkryvayutsya-na-yazyke-r.jpg) [03-voprosy-zapisi-otkryvayutsya-na-yazyke-r-ves](ipad/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-voprosy-zapisi-otkryvayutsya-na-yazyke-r-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ✅ прошёл | 0.6 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d](ipad/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d.jpg) [04-posle-pervoy-glavy-vybora-net-glava-na-d-ves](ipad/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-ves.jpg) | заголовок раздела: «Корни»; на странице: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни Дом у реки Мы жили в доме у реки. Утром пахло хлебом. Папа чинил лодку. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по порядку · 1 рассказ Выбрать книгу ← Оглавление |

### ✅ 2-17 Третий язык куплен: что стало с готовой главой и PDF — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До покупки: в главе две вкладки | ✅ прошёл | 2.4 с | [01-do-pokupki-v-glave-dve-vkladki](ipad/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki.jpg) [01-do-pokupki-v-glave-dve-vkladki-ves](ipad/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki-ves.jpg) | вкладки: Русский \| 한국어 |
| 2 | Купил казахский (демо) | ✅ прошёл | 0.4 с | [02-kupil-kazahskiy-demo](ipad/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo.jpg) [02-kupil-kazahskiy-demo-ves](ipad/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo-ves.jpg) |  |
| 3 | Сразу после покупки: глава на месте или собирается, рассказы читаются | ✅ прошёл | 2.2 с | [03-srazu-posle-pokupki-glava-na-meste-ili-s](ipad/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-glava-na-meste-ili-s.jpg) [03-srazu-posle-pokupki-glava-na-meste-ili-s-ves](ipad/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-glava-na-meste-ili-s-ves.jpg) | вкладки: ; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 Корни 뿌리 Собираем главу из ваших рассказов… обычно 1–2 минуты. ✓ собираем → ✓ проверяем → переводим Пока можно читать рассказы ниже — глава появится здесь сама. Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный ваг; кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |
| 4 | Через две минуты в главе есть казахский | ✅ прошёл | 11.0 с | [04-cherez-dve-minuty-v-glave-est-kazahskiy](ipad/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy.jpg) [04-cherez-dve-minuty-v-glave-est-kazahskiy-ves](ipad/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-ves.jpg) | вкладки: Русский \| Қазақша; в базе: ru ready, ko failed, kk ready; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни 뿌리 Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан. Ехали боль; кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |

### ✅ 2-18 Рассказчик по ссылке не может докупить язык — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-p3-2-18-rasskazchik-po-ssylke-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес оплаты языка: платит владелец | ✅ прошёл | 0.3 с | [01-adres-oplaty-yazyka-platit-vladelec](ipad/b3-1-p3-2-18-rasskazchik-po-ssylke-ne/01-adres-oplaty-yazyka-platit-vladelec.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР-Семья язык рассказчиком ipad 51792733209 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ✅ 2-22 Книга и оплата при выключенном book_editions — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги без версий | ✅ прошёл | 0.5 с | [01-stranica-knigi-bez-versiy](ipad/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy.jpg) [01-stranica-knigi-bez-versiy-ves](ipad/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР-Семья без версий ipad 51792733209 В 📷 Вымышленная Мария Глав начато: 1 из 8 ✓ Корни ○ Детство ○ Юность и учёба ○ Работа и дело ○ Любовь и семья ○ Трудные времена ○ Традиции и кухня ○ Слова внукам Готово для книги: 1 глава (3 рассказа) Продолжить запись Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сооб |
| 2 | Оплата открывается | ✅ прошёл | 0.3 с | [02-oplata-otkryvaetsya](ipad/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya.jpg) [02-oplata-otkryvaetsya-ves](ipad/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Выберите, какой будет ваша книга, — остальное можно добавить потом. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Цифровая книга «Короткая» 12 900 ₸ PDF на языке книги, QR с голосом к каждой главе Выбрать «Короткая» · 12 900 ₸ «Стандарт» 14 900 ₸ Вся жизнь по карте: детство, юность, семья, традиции Выбрать «Стандарт» · 14 900 ₸ «Полная» 16 900 ₸ Самая полная книга: больше глав, р |

### ✅ 2-25 Абзац главы: пустой возвращает прежний, длинный не теряется — iPad, вертикально

Роль: соавтор · папка `ipad/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил абзац | ✅ прошёл | 0.6 с | [01-popravil-abzac](ipad/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac.jpg) [01-popravil-abzac-ves](ipad/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac-ves.jpg) | в поле 21 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 2 | Пустой абзац возвращает прежний текст | ✅ прошёл | 0.6 с | [02-pustoy-abzac-vozvraschaet-prezhniy-tekst](ipad/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst.jpg) [02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves](ipad/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves.jpg) | в поле 0 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 3 | 4 200 знаков: текст остаётся в поле целиком, сказано сократить, «Сохранить» ждёт | ✅ прошёл | 0.8 с | [03-4-200-znakov-tekst-ostaetsya-v-pole-celi](ipad/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-tekst-ostaetsya-v-pole-celi.jpg) [03-4-200-znakov-tekst-ostaetsya-v-pole-celi-ves](ipad/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-tekst-ostaetsya-v-pole-celi-ves.jpg) | сообщение: «Не помещается: до 4000 знаков, сейчас 4200. Сократите или разделите на два абзаца.» |

Сайт сообщал:
- консоль: Failed to fetch RSC payload for http://localhost:3000/f/<скрыто>/chapter/roots. Falling back to browser navigation. TypeError: Load failed
- консоль: TypeError: Load failed
- консоль: [global-error]  Load failed

### ✅ 2-27 Читатель: решения, рецепты и прямые запросы — iPad, вертикально

Роль: читатель · папка `ipad/b3-1-p3-2-27-chitatel-resheniya-recept`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Решения: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [01-resheniya-chitaetsya-knopok-pravki-net](ipad/b3-1-p3-2-27-chitatel-resheniya-recept/01-resheniya-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← Оглавление |
| 2 | Рецепты: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [02-recepty-chitaetsya-knopok-pravki-net](ipad/b3-1-p3-2-27-chitatel-resheniya-recept/02-recepty-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← ПР-Семья читатель решения ipad 51792733209 |
| 3 | Прямые запросы на правку — отказ | ✅ прошёл | 0.1 с |  | имя: 403, новое имя: 403, решение: 403, рассказ: 403 |

### ✅ 2-29 «Это тот же…»: в словаре, главе и на древе остался один — iPad, вертикально

Роль: соавтор · папка `ipad/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Объединить» → «Да, объединить» | ✅ прошёл | 0.6 с | [01-eto-tot-zhe-ob-edinit-da-ob-edinit](ipad/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit.jpg) |  |
| 2 | После перезагрузки в словаре одна запись | ✅ прошёл | 0.1 с | [02-posle-perezagruzki-v-slovare-odna-zapis](ipad/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis.jpg) |  |
| 3 | В главе одно имя, оба рассказа целы | ✅ прошёл | 0.2 с | [03-v-glave-odno-imya-oba-rasskaza-cely](ipad/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely.jpg) | на экране: ← Оглавление ГЛАВА 1 Корни Два соседа Кузьма Лоскутов чинил лодки. Кузьма Лоскутов играл на гармони. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по поряд |
| 4 | Древо: второго имени нет | ✅ прошёл | 1.8 с | [04-drevo-vtorogo-imeni-net](ipad/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net.jpg) [04-drevo-vtorogo-imeni-net-ves](ipad/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net-ves.jpg) |  |

### ✅ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — iPad, вертикально

Роль: соавтор · папка `ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 0.9 с | [01-pravka-abzaca](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.7 с | [02-rasskazami-vybor-prinyat](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.2 с | [03-glava-pokazana-rasskazami](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.2 с | [04-pdf-rasskazami](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-str-01](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.4 с | [06-glavoy-vernul](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.1 с | [07-glava-snova-odnim-tekstom-pravka-cela](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) [07-glava-snova-odnim-tekstom-pravka-cela-ves](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela-ves.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.3 с | [08-pdf-glavoy](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-glavoy-ves](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy-ves.jpg) [08-pdf-str-01](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](ipad/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ✅ прошёл | 0.0 с |  | вокруг правки: рассказчикаНаведитекамерутелефонанакодМыжиливдомеуреки.Утромпахлопирогами.Папачиниллодку.4КНИГАСЕМЬИ |
