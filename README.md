# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51776580105
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon
- **Сценарий × устройство:** 143, прошло 128, не прошло 15

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 1-14 Битая картинка на /start: книга с ней | iphone | 2. Сказали, что фото не открылось, или показали снимок | сообщение или видимый снимок expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | iphone | 3. Открыл ссылку снова на этом телефоне | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится 🎙 Чтобы телефон  | iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | iphone | 4. Открыл на другом телефоне: то же место | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? 🔊 Прослушать вопрос 🎙 Чтобы телефон не с | iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg |
| 1-36 Вернулся позже: слова о продолжении и тот же вопрос | iphone | 1. Открыл ссылку снова: сказано, что продолжаем | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /Продолжим\|остановились\|снова вас слышать/i Received string:  "ВКнига: Вымышленная Мария▾← К книгеВопросы: русский▾На каком языке спрашивать?Сменится со следующего вопроса. Записанное остаётся как есть.×По-ру | iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg |
| 1-52 Собранная глава: языки, голос, переходы, дозапись | iphone | 8. Дозапись видна: «Записано после сборки…», ход новой сборки или уже новая глава | expect(locator).toBeVisible() failed Locator: getByText(/Записано после сборки главы/).or(getByTestId('chapter-progress')).first() Expected: visible Timeout: 3000ms Error: element(s) not found Call log: | iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-dozapis-vidna-zapisano-posle-sborki-hod-upal.jpg |
| 12-07 12-09 Ссылка с ошибкой, отозванная, с истёкшим сроком: ответы не принимаются | iphone | 11. Прежняя ссылка отозвана кнопкой: страница закрыта, ответ 410 | locator.click: Test ended. Call log: - waiting for locator('[data-review-link]').filter({ hasText: 'О. Н.' }).filter({ has: getByRole('button', { name: 'Отозвать' }) }).first().getByRole('button', { name: 'Отозвать' })  | нет |
| 12-07 12-09 Ссылка с ошибкой, отозванная, с истёкшим сроком: ответы не принимаются | iphone | 12. Прежняя ссылка истекла: 410 expired | apiRequestContext.post: Test timeout of 420000ms exceeded. | нет |
| 12-29 Рассказ застрял: очередь доделала сама, безнадёжный — с понятным статусом · ещё раз | iphone | 4. Глава раздела обновилась сама | глава «Корни» готова expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/04-glava-razdela-obnovilas-sama-upal.jpg |
| 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков | iphone | 1. главная: язык en, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   5 | iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков | iphone | 1. главная: язык ko, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   7 | iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal.jpg |
| 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков | iphone | 1. главная: язык tr, русских слов нет | русские слова на экране expect(received).toBeLessThan(expected) Expected: < 3 Received:   5 | iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal.jpg |
| 2-17 Третий язык куплен: что стало с готовой главой и PDF | iphone | 3. Сразу после покупки: русская и корейская глава на месте | expect(locator).toBeVisible() failed Locator: getByTestId('chapter-text-ru') Expected: visible Timeout: 5000ms Error: element(s) not found Call log: | iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-upal.jpg |
| 2-17 Третий язык куплен: что стало с готовой главой и PDF | iphone | 4. Через две минуты в главе есть казахский | expect(received).toBe(expected) // Object.is equality Expected: 3 Received: 0 | iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal.jpg |
| 5-23 5-24 П-27 Кривая ссылка промокода и шесть неверных кодов | iphone | 2. Ссылка с кодом %25 | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/02-ssylka-s-kodom-25-upal.jpg |
| 5-23 5-24 П-27 Кривая ссылка промокода и шесть неверных кодов | iphone | 3. Ссылка с кодом %E0%A4%A | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/03-ssylka-s-kodom-e0-a4-a-upal.jpg |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 | iphone | 4. Закрыл и вернулся: «Продолжаем с места» | expect(locator).toBeVisible() failed Locator:  getByTestId('ab-resume') Expected: visible Received: undefined  | нет |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 | iphone | 5. 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | locator.scrollIntoViewIfNeeded: Target page, context or browser has been closed | нет |
| 6-30 Возврат за аудиокнигу до озвучки и отказ после начала | iphone | 2. Семья видит: деньги вернули, сборка остановлена | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /вернули/i Received string:  "ВКнига: Вымышленная Мария▾Язык сайта: Русский▾Язык сайтаМеняется сразу на этом устройстве. На книгу и голос вопросов не влияет.×РусскийEnglishҚазақша한국어УкраїнськаTürkçeГотовоСохран | iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg |
| П-16 Турецкий — второй язык книги: глава собирается | iphone | 2. Глава «Корни» собрана по-русски и на uk | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s1b-p-16-tureckiy-vtoroy-yazyk-kni/02-glava-korni-sobrana-po-russki-i-na-uk-upal.jpg |
| П-16 Турецкий — второй язык книги: глава собирается | iphone | 3. Глава «Корни» собрана по-русски и на tr | expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s1b-p-16-tureckiy-vtoroy-yazyk-kni/03-glava-korni-sobrana-po-russki-i-na-tr-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | iphone | 1. Ссылка /checkout/promo/50%25: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg |
| П-27 Ссылка скидки с процентом в коде | iphone | 4. Ссылка /checkout/promo/%E0%A4%A: не падает | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg |

## Все шаги

### ✅ 1-06 Цены на сайте и в книге одинаковы — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Цены», раскрыл вопросы | ✅ прошёл | 1.1 с | [01-otkryl-ceny-raskryl-voprosy](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy.jpg) [01-otkryl-ceny-raskryl-voprosy-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy-ves.jpg) | на сайте: digital-1 — 12 900 ₸; digital-2 — 14 900 ₸; digital-3 — 16 900 ₸; print-1 — 39 900 ₸; print-2 — 59 900 ₸; extra.tale2 — 6 900 ₸; extra.lang — 4 900 ₸; extra.audiobook — 6 900 ₸; extra.audiobook.lang — 2 900 ₸; extra.audiobook.redo — 2 900 ₸; extra.little_story — В подарок |
| 2 | Кнопка создания ведёт на /start | ✅ прошёл | 0.1 с | [02-knopka-sozdaniya-vedet-na-start](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/02-knopka-sozdaniya-vedet-na-start.jpg) [02-knopka-sozdaniya-vedet-na-start-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/02-knopka-sozdaniya-vedet-na-start-ves.jpg) |  |
| 3 | Экран выбора версии внутри книги | ✅ прошёл | 0.2 с | [03-ekran-vybora-versii-vnutri-knigi](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi.jpg) [03-ekran-vybora-versii-vnutri-knigi-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi-ves.jpg) | в книге: В Книга: Вымышленная Мария ▾ Сохранить книгу ← К книге КНИГА СЕМЬИ Какой будет ваша книга? ПР0 цены iphone 51776580105 Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная 16 900 ₸ 8 глав + 2 главы родных окол |
| 4 | На «Ценах» есть версии книги с ценой | ✅ прошёл | 0.0 с |  |  |
| 5 | Цена digital-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [05-cena-digital-1-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate.jpg) [05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 6 | Цена digital-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [06-cena-digital-2-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate.jpg) [06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 7 | Цена digital-3 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [07-cena-digital-3-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate.jpg) [07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 8 | Цена print-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [08-cena-print-1-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate.jpg) [08-cena-print-1-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 9 | Цена print-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.1 с | [09-cena-print-2-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate.jpg) [09-cena-print-2-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |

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
| 1 | Заполнил имя, год и название | ✅ прошёл | 0.8 с | [01-zapolnil-imya-god-i-nazvanie](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie.jpg) [01-zapolnil-imya-god-i-nazvanie-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie-ves.jpg) | карточка start_v3: нет (прежняя форма) |
| 2 | 1-13 Без галочки книга не создаётся, экран просит её поставить | ✅ прошёл | 1.0 с | [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek.jpg) [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves.jpg) | кнопка неактивна; подсказка: Поставьте галочку согласия — тогда можно будет создать книгу. |
| 3 | 1-13 Политика открывается отдельно, введённое на месте | ✅ прошёл | 0.4 с | [03-1-13-politika-otkryvaetsya-otdel-no-vved](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved.jpg) [03-1-13-politika-otkryvaetsya-otdel-no-vved-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved-ves.jpg) |  |
| 4 | 1-15 Обновил страницу: введённое на месте | ✅ прошёл | 0.2 с | [04-1-15-obnovil-stranicu-vvedennoe-na-meste](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste.jpg) [04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves.jpg) |  |
| 5 | 1-15 Ушёл на другую страницу и вернулся «Назад» | ✅ прошёл | 0.4 с | [05-1-15-ushel-na-druguyu-stranicu-i-vernuls](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls.jpg) [05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves.jpg) |  |
| 6 | 1-10 Согласие, «Создать книгу» | ✅ прошёл | 0.3 с | [06-1-10-soglasie-sozdat-knigu](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu.jpg) [06-1-10-soglasie-sozdat-knigu-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu-ves.jpg) |  |
| 7 | 1-10 Имя, год и название такие, как ввели | ✅ прошёл | 0.0 с | [07-1-10-imya-god-i-nazvanie-takie-kak-vveli](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli.jpg) [07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves.jpg) | в книге: Вымышленная Анна, 1948; на экране: В Книга: Вымышленная Анна ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 старт iphone 51776580105 Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можно нажать и рассказывать. Отправить расск |
| 8 | 1-15 После создания /start пустой | ✅ прошёл | 0.2 с | [08-1-15-posle-sozdaniya-start-pustoy](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy.jpg) [08-1-15-posle-sozdaniya-start-pustoy-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy-ves.jpg) |  |

### ✅ 1-11 1-19 /start без новой карточки и без шага «Страна» — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-11-1-19-start-bez-novoy-kart`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие флаги включены | ✅ прошёл | 0.1 с |  | start_v3 вкл, country_gate_v1 вкл, family_region вкл; обе строки проверяются только в прогоне «как в проде»: эти флаги общие на сайт |

### ✅ 1-12 Почта на /start: с кодом — владелец, без кода — книга всё равно есть — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Позже», потом «Указать сейчас», почта, код | ✅ прошёл | 2.2 с | [01-pozzhe-potom-ukazat-seychas-pochta-kod](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod.jpg) [01-pozzhe-potom-ukazat-seychas-pochta-kod-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod-ves.jpg) |  |
| 2 | Человек сразу владелец | ✅ прошёл | 0.1 с | [02-chelovek-srazu-vladelec](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec.jpg) [02-chelovek-srazu-vladelec-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec-ves.jpg) |  |
| 3 | Второй раз: код запросил и пропустил | ✅ прошёл | 1.5 с | [03-vtoroy-raz-kod-zaprosil-i-propustil](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil.jpg) [03-vtoroy-raz-kod-zaprosil-i-propustil-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil-ves.jpg) |  |
| 4 | Книга создана, владельца пока нет | ✅ прошёл | 0.0 с | [04-kniga-sozdana-vladel-ca-poka-net](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net.jpg) [04-kniga-sozdana-vladel-ca-poka-net-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net-ves.jpg) | роли: нет; на экране: Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 почта без кода iphone 51776580105 Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Рассказчику Ссылка открывает сразу вопросы: можно нажать и  |

### ❌ 1-14 Битая картинка на /start: книга с ней — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p4-1-14-bitaya-kartinka-na-start`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму, выбрал битую картинку | ✅ прошёл | 2.6 с | [01-zapolnil-formu-vybral-bituyu-kartinku](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku.jpg) [01-zapolnil-formu-vybral-bituyu-kartinku-ves](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku-ves.jpg) | на экране: Подсказали по имени — можно изменить. Год и место рождения, фото, дата подарка (можно пропустить) Год рождения Где родились Другое фото Когда хотите подарить книгу? (можно пропустить) Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая |
| 2 | Сказали, что фото не открылось, или показали снимок | ❌ упал | 0.0 с | [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg) [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves.jpg) | ширина снимка на экране: 0 |
| 3 | Создал книгу | ✅ прошёл | 0.5 с | [03-sozdal-knigu](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu.jpg) [03-sozdal-knigu-ves](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu-ves.jpg) | книга создана; книг: 1, фото в книге есть |

### ✅ 1-14 Фото на /start: не картинка, больше 4 МБ, обычное — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму | ✅ прошёл | 1.2 с | [01-zapolnil-formu](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu.jpg) [01-zapolnil-formu-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu-ves.jpg) |  |
| 2 | Выбрал негодный файл (текстовый файл): понятное сообщение | ✅ прошёл | 0.1 с | [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony.jpg) [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves.jpg) |  |
| 3 | Выбрал снимок больше 4 МБ: принят, сообщение об ошибке ушло | ✅ прошёл | 2.2 с | [03-vybral-snimok-bol-she-4-mb-prinyat-soobs](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-snimok-bol-she-4-mb-prinyat-soobs.jpg) [03-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves.jpg) | размер снимка: 7.3 МБ |
| 4 | Поменял на обычный снимок | ✅ прошёл | 0.2 с | [04-pomenyal-na-obychnyy-snimok](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-pomenyal-na-obychnyy-snimok.jpg) [04-pomenyal-na-obychnyy-snimok-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-pomenyal-na-obychnyy-snimok-ves.jpg) |  |
| 5 | Создал книгу | ✅ прошёл | 0.8 с | [05-sozdal-knigu](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-sozdal-knigu.jpg) [05-sozdal-knigu-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-sozdal-knigu-ves.jpg) |  |
| 6 | Фото сохранилось и видно на странице книги | ✅ прошёл | 0.4 с | [06-foto-sohranilos-i-vidno-na-stranice-knig](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-foto-sohranilos-i-vidno-na-stranice-knig.jpg) [06-foto-sohranilos-i-vidno-na-stranice-knig-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-foto-sohranilos-i-vidno-na-stranice-knig-ves.jpg) | картинки: «» видна (файл семьи); «» видна; «» видна; «Вымышленная Мария» видна (файл семьи) |

### ✅ 1-16 «Создать книгу» дважды и без сети — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Два быстрых нажатия | ✅ прошёл | 1.1 с | [01-dva-bystryh-nazhatiya](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya.jpg) [01-dva-bystryh-nazhatiya-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya-ves.jpg) |  |
| 2 | Книга одна | ✅ прошёл | 0.0 с | [02-kniga-odna](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna.jpg) [02-kniga-odna-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna-ves.jpg) |  |
| 3 | Нажал без сети | ✅ прошёл | 3.4 с | [03-nazhal-bez-seti](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti.jpg) [03-nazhal-bez-seti-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti-ves.jpg) |  |
| 4 | Экран говорит об ошибке, введённое на месте | ✅ прошёл | 0.0 с | [04-ekran-govorit-ob-oshibke-vvedennoe-na-me](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me.jpg) [04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves.jpg) | на экране: конфиденциальности и обработкой данных. Нет связи. Проверьте интернет и попробуйте ещё раз. Создать книгу Политика конфиденциальности |
| 5 | Сеть вернулась: повтор создаёт одну книгу | ✅ прошёл | 0.2 с | [05-set-vernulas-povtor-sozdaet-odnu-knigu](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu.jpg) [05-set-vernulas-povtor-sozdaet-odnu-knigu-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-20 Приглашение команды: годное и негодное — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-20-priglashenie-komandy-godn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Годное приглашение: видно «По приглашению команды» | ✅ прошёл | 0.6 с | [01-godnoe-priglashenie-vidno-po-priglasheni](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni.jpg) [01-godnoe-priglashenie-vidno-po-priglasheni-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni-ves.jpg) |  |
| 2 | Создал книгу | ✅ прошёл | 0.4 с | [02-sozdal-knigu](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu.jpg) [02-sozdal-knigu-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu-ves.jpg) |  |
| 3 | Книга по приглашению одна, своих флагов ей не пишем | ✅ прошёл | 0.0 с | [03-kniga-po-priglasheniyu-odna-svoih-flagov](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/03-kniga-po-priglasheniyu-odna-svoih-flagov.jpg) [03-kniga-po-priglasheniyu-odna-svoih-flagov-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/03-kniga-po-priglasheniyu-odna-svoih-flagov-ves.jpg) | книг 1, флаги книги: нет |
| 4 | Негодное приглашение (неверное): обычный старт | ✅ прошёл | 0.1 с | [04-negodnoe-priglashenie-nevernoe-obychnyy](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy.jpg) [04-negodnoe-priglashenie-nevernoe-obychnyy-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy-ves.jpg) |  |
| 5 | Негодное приглашение (просроченный билет): обычный старт | ✅ прошёл | 0.1 с | [05-negodnoe-priglashenie-prosrochennyy-bile](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile.jpg) [05-negodnoe-priglashenie-prosrochennyy-bile-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile-ves.jpg) |  |

### ✅ 1-22 1-57 Читатель: не записывает, свою книгу скачивает, чужую нет — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Обе книги собраны в PDF | ✅ прошёл | 0.3 с |  |  |
| 2 | 1-22 Экран записи: «Вы читатель этой книги», кнопок записи нет | ✅ прошёл | 0.3 с | [02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi.jpg) |  |
| 3 | 1-22 Книга читается | ✅ прошёл | 0.2 с | [03-1-22-kniga-chitaetsya](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya.jpg) [03-1-22-kniga-chitaetsya-ves](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya-ves.jpg) | действия записи на странице книги: Подарок: история для самых маленьких Откроется, когда книга будет записана целиком: осталось 16 тем в 8 разделах → |
| 4 | 1-22 Прямой запрос на запись /api/sessions: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 5 | 1-22 Прямой запрос на запись /api/upload-url: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 6 | 1-22 Прямой запрос на запись /api/stories: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 7 | 1-22 Рассказов не прибавилось | ✅ прошёл | 0.0 с |  |  |
| 8 | 1-57 Читатель скачивает свою книгу | ✅ прошёл | 0.3 с | [08-1-57-chitatel-skachivaet-svoyu-knigu](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu.jpg) [08-1-57-chitatel-skachivaet-svoyu-knigu-ves](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu-ves.jpg) [08-pdf-str-01](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-05.jpg) [08-pdf-str-06](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-06.jpg) | PDF: страниц 6 |
| 9 | 1-57 PDF чужой книги по её номеру не отдаётся | ✅ прошёл | 0.0 с |  | со своим ключом 403, без ключа 403 |

### ✅ 1-23 Неверный ключ, без ключа, чужой рассказ — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл: книга с неверным ключом | ✅ прошёл | 0.3 с | [01-otkryl-kniga-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/01-otkryl-kniga-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 2 | Открыл: запись с неверным ключом | ✅ прошёл | 0.1 с | [02-otkryl-zapis-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/02-otkryl-zapis-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 3 | Открыл: PDF с неверным ключом | ✅ прошёл | 0.1 с | [03-otkryl-pdf-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/03-otkryl-pdf-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 4 | Открыл: глава с неверным ключом | ✅ прошёл | 0.2 с | [04-otkryl-glava-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/04-otkryl-glava-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 5 | Открыл: рассказ с неверным ключом | ✅ прошёл | 0.3 с | [05-otkryl-rasskaz-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/05-otkryl-rasskaz-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 6 | Открыл: рассказ без ключа | ✅ прошёл | 0.2 с | [06-otkryl-rasskaz-bez-klyucha](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/06-otkryl-rasskaz-bez-klyucha.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 7 | Открыл: книга без ключа | ✅ прошёл | 0.1 с | [07-otkryl-kniga-bez-klyucha](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 8 | Открыл: запись без ключа | ✅ прошёл | 0.1 с | [08-otkryl-zapis-bez-klyucha](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 9 | Открыл: чужой рассказ со своим ключом | ✅ прошёл | 0.2 с | [09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 10 | Открыл: несуществующий рассказ | ✅ прошёл | 0.1 с | [10-otkryl-nesuschestvuyuschiy-rasskaz](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/10-otkryl-nesuschestvuyuschiy-rasskaz.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 11 | Открыл: несуществующая глава | ✅ прошёл | 0.2 с | [11-otkryl-nesuschestvuyuschaya-glava](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную; ссылок на главную: 1, кнопка «На главную»: есть |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 1-25 Вопрос вслух: начал запись — голос замолчал, следующий вопрос можно послушать — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись, нажал «Прослушать вопрос» | ✅ прошёл | 0.7 с | [01-otkryl-zapis-nazhal-proslushat-vopros](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros.jpg) [01-otkryl-zapis-nazhal-proslushat-vopros-ves](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/01-otkryl-zapis-nazhal-proslushat-vopros-ves.jpg) |  |
| 2 | Начал запись посреди вопроса: голос замолчал | ✅ прошёл | 1.1 с | [02-nachal-zapis-posredi-voprosa-golos-zamol](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol.jpg) [02-nachal-zapis-posredi-voprosa-golos-zamol-ves](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/02-nachal-zapis-posredi-voprosa-golos-zamol-ves.jpg) | остановок звука было 1, стало 2 |
| 3 | Закончил и отправил | ✅ прошёл | 5.1 с | [03-zakonchil-i-otpravil](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil.jpg) [03-zakonchil-i-otpravil-ves](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/03-zakonchil-i-otpravil-ves.jpg) |  |
| 4 | Следующий вопрос: звучит сам или есть кнопка | ✅ прошёл | 15.0 с | [04-sleduyuschiy-vopros-zvuchit-sam-ili-est](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est.jpg) [04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves](iphone/b3-1-p8-1-25-vopros-vsluh-nachal-zapis/04-sleduyuschiy-vopros-zvuchit-sam-ili-est-ves.jpg) | после отправки прозвучало файлов: 0; кнопка «Прослушать»: есть; экран: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Спасибо, это очень ценно. Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать в |

### ✅ 1-26 Запись: пауза, продолжить, прослушать, отправить — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Начал запись, таймер идёт | ✅ прошёл | 4.1 с | [01-nachal-zapis-taymer-idet](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet.jpg) [01-nachal-zapis-taymer-idet-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/01-nachal-zapis-taymer-idet-ves.jpg) | таймер: 0:03 |
| 2 | Пауза: таймер стоит | ✅ прошёл | 3.0 с | [02-pauza-taymer-stoit](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit.jpg) [02-pauza-taymer-stoit-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/02-pauza-taymer-stoit-ves.jpg) | на паузе 0:03, через 3 секунды 0:03 |
| 3 | Продолжил: таймер снова идёт | ✅ прошёл | 3.5 с | [03-prodolzhil-taymer-snova-idet](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet.jpg) [03-prodolzhil-taymer-snova-idet-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/03-prodolzhil-taymer-snova-idet-ves.jpg) |  |
| 4 | «Готово»: запись целая, её можно прослушать | ✅ прошёл | 0.2 с | [04-gotovo-zapis-celaya-ee-mozhno-proslushat](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat.jpg) [04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/04-gotovo-zapis-celaya-ee-mozhno-proslushat-ves.jpg) | длина записи: 12.0 с |
| 5 | Отправил: «Записали.» и следующий шаг | ✅ прошёл | 0.9 с | [05-otpravil-zapisali-i-sleduyuschiy-shag](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag.jpg) [05-otpravil-zapisali-i-sleduyuschiy-shag-ves](iphone/b3-1-p8-1-26-zapis-pauza-prodolzhit-pr/05-otpravil-zapisali-i-sleduyuschiy-shag-ves.jpg) | секунд в книге: 7.9 |

### ✅ 1-27 «Записать заново»: уходит только вторая запись — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал 12 секунд, «Готово» | ✅ прошёл | 12.9 с | [01-zapisal-12-sekund-gotovo](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo.jpg) [01-zapisal-12-sekund-gotovo-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo-ves.jpg) |  |
| 2 | «Записать заново», записал 5 секунд | ✅ прошёл | 5.2 с | [02-zapisat-zanovo-zapisal-5-sekund](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund.jpg) [02-zapisat-zanovo-zapisal-5-sekund-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund-ves.jpg) |  |
| 3 | Отправил | ✅ прошёл | 0.9 с | [03-otpravil](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil.jpg) [03-otpravil-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil-ves.jpg) |  |
| 4 | Отправлена одна запись — вторая | ✅ прошёл | 0.0 с | [04-otpravlena-odna-zapis-vtoraya](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya.jpg) [04-otpravlena-odna-zapis-vtoraya-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya-ves.jpg) | запросов 1, длина в запросе 5; в книге: 5 с |
| 5 | Первая запись не всплыла как черновик | ✅ прошёл | 3.4 с | [05-pervaya-zapis-ne-vsplyla-kak-chernovik](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik.jpg) [05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR · повтор 2 — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал запись из памяти, отправил | ✅ прошёл | 1.6 с | [01-vybral-zapis-iz-pamyati-otpravil](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil.jpg) [01-vybral-zapis-iz-pamyati-otpravil-ves](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil-ves.jpg) |  |
| 2 | Открыл главу: этапы сборки | ✅ прошёл | 0.3 с | [02-otkryl-glavu-etapy-sborki](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki.jpg) [02-otkryl-glavu-etapy-sborki-ves](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki-ves.jpg) | сразу: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» В Вымышленная Мария КОРНИ Кукси у печки «Это я помню так ясно, будто это было вчера.» Я родился в сороковом году в Уштобе. Отец — аппади — работал в колхозе, м |
| 3 | Глава собралась, звук отдаётся | ✅ прошёл | 0.5 с | [03-glava-sobralas-zvuk-otdaetsya](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya.jpg) |  |

### ✅ 1-29 Загрузить картинку и файл больше 50 МБ — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись | ✅ прошёл | 0.5 с | [01-otkryl-zapis](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis.jpg) [01-otkryl-zapis-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis-ves.jpg) |  |
| 2 | Выбрал картинку: «Это не похоже на аудиозапись» | ✅ прошёл | 0.0 с | [02-vybral-kartinku-eto-ne-pohozhe-na-audioz](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz.jpg) [02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves.jpg) |  |
| 3 | Выбрал звук больше 50 МБ: «Файл больше 50 МБ» | ✅ прошёл | 0.1 с | [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5.jpg) [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves.jpg) |  |
| 4 | Выбрал хороший файл: отправился | ✅ прошёл | 1.3 с | [04-vybral-horoshiy-fayl-otpravilsya](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya.jpg) [04-vybral-horoshiy-fayl-otpravilsya-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 1-33 Отправка без сети и повтор — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ | ✅ прошёл | 7.8 с | [01-zapisal-otvet](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet.jpg) [01-zapisal-otvet-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet-ves.jpg) |  |
| 2 | Выключил сеть, «Отправить рассказ» | ✅ прошёл | 0.1 с | [02-vyklyuchil-set-otpravit-rasskaz](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz.jpg) [02-vyklyuchil-set-otpravit-rasskaz-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz-ves.jpg) |  |
| 3 | Понятное сообщение, запись не пропала | ✅ прошёл | 0.0 с | [03-ponyatnoe-soobschenie-zapis-ne-propala](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala.jpg) [03-ponyatnoe-soobschenie-zapis-ne-propala-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-ves.jpg) | на экране: а жила ваша семья? 🔊 Прослушать вопрос Нет связи. Проверьте интернет и попробуйте ещё раз. Запись готова · 0:07. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 4 | Сеть вернулась, нажал ещё раз: отправлено один раз | ✅ прошёл | 3.9 с | [04-set-vernulas-nazhal-esche-raz-otpravleno](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno.jpg) [04-set-vernulas-nazhal-esche-raz-otpravleno-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-33 Отправка без сети: слова на экране — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ, выключил сеть, отправил | ✅ прошёл | 28.0 с | [01-zapisal-otvet-vyklyuchil-set-otpravil](iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil.jpg) [01-zapisal-otvet-vyklyuchil-set-otpravil-ves](iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Нет связи. Проверьте интернет и попробуйте ещё раз. Запись готова · 0:07. Прослушайте перед отправкой: Отправить рассказ Записать заново или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | Сообщение на русском: нет связи, запись цела | ✅ прошёл | 0.0 с | [02-soobschenie-na-russkom-net-svyazi-zapis](iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis.jpg) [02-soobschenie-na-russkom-net-svyazi-zapis-ves](iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-34 Микрофон запрещён, потом разрешён: подсказка, файл, запись идёт — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Запретил микрофон, «Начать запись» | ✅ прошёл | 5.0 с | [01-zapretil-mikrofon-nachat-zapis](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis.jpg) [01-zapretil-mikrofon-nachat-zapis-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis-ves.jpg) |  |
| 2 | Экран говорит, как разрешить микрофон, и предлагает файл | ✅ прошёл | 0.0 с | [02-ekran-govorit-kak-razreshit-mikrofon-i-p](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p.jpg) [02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves.jpg) | на экране: е тогда жила ваша семья? 🔊 Прослушать вопрос Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 3 | Разрешил в настройках, вернулся на страницу, записал | ✅ прошёл | 6.6 с | [03-razreshil-v-nastroykah-vernulsya-na-stra](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra.jpg) [03-razreshil-v-nastroykah-vernulsya-na-stra-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra-ves.jpg) |  |
| 4 | Рассказ отправлен и лежит в книге | ✅ прошёл | 1.5 с | [04-rasskaz-otpravlen-i-lezhit-v-knige](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige.jpg) [04-rasskaz-otpravlen-i-lezhit-v-knige-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige-ves.jpg) |  |

### ❌ 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ответил на первый вопрос | ✅ прошёл | 1.7 с | [01-otvetil-na-pervyy-vopros](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros.jpg) [01-otvetil-na-pervyy-vopros-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros-ves.jpg) |  |
| 2 | Нажал «Вернуться позже» | ✅ прошёл | 4.1 с | [02-nazhal-vernut-sya-pozzhe](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe.jpg) [02-nazhal-vernut-sya-pozzhe-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe-ves.jpg) | после нажатия: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Хорошо, вернёмся к этому, когда захотите. Расскажите о вашей маме. Какой она была? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропус |
| 3 | Открыл ссылку снова на этом телефоне | ❌ упал | 0.4 с | [03-otkryl-ssylku-snova-na-etom-telefone-upal](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg) [03-otkryl-ssylku-snova-na-etom-telefone-upal-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 4 | Открыл на другом телефоне: то же место | ❌ упал | 0.6 с | [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg) [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 5 | Ответ в книге один | ✅ прошёл | 0.0 с | [05-otvet-v-knige-odin](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin.jpg) [05-otvet-v-knige-odin-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.6 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.6 с | [02-na-drugom-telefone-tot-zhe-vopros](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ✅ 1-39 Долгое ожидание: «Дальше, не ждать» — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Отправил ответ, расшифровка «зависла» | ✅ прошёл | 0.7 с | [01-otpravil-otvet-rasshifrovka-zavisla](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla.jpg) [01-otpravil-otvet-rasshifrovka-zavisla-ves](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla-ves.jpg) |  |
| 2 | Появилась кнопка «Дальше, не ждать» | ✅ прошёл | 10.0 с | [02-poyavilas-knopka-dal-she-ne-zhdat](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat.jpg) [02-poyavilas-knopka-dal-she-ne-zhdat-ves](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat-ves.jpg) | кнопка через 10 с после отправки; на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Слушаем ваш рассказ и готовим следующий вопрос… Дальше, не ждать Сообщить о проблеме |
| 3 | Ведёт к следующему вопросу, рассказ сохранён | ✅ прошёл | 0.9 с | [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so.jpg) [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ 1-43 Рассказчик по ссылке у книги с владельцем: заплатить нельзя — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбор версии: «платит владелец», кнопки оплаты нет | ✅ прошёл | 0.4 с | [01-vybor-versii-platit-vladelec-knopki-opla](iphone/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k/01-vybor-versii-platit-vladelec-knopki-opla.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 платит владелец iphone 51776580105 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос оплаты отклонён, рассказы на месте | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ✅ 1-45 «Сообщить о проблеме»: спасибо и строка в админке — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-p8-1-45-soobschit-o-probleme-spas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плашка «Тестовый запуск» на странице книги | ✅ прошёл | 0.4 с | [01-plashka-testovyy-zapusk-na-stranice-knig](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig.jpg) [01-plashka-testovyy-zapusk-na-stranice-knig-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/01-plashka-testovyy-zapusk-na-stranice-knig-ves.jpg) | плашка: Тестовый запуск: оплата демо, деньги не списываются. |
| 2 | Без выбора вида: понятная подсказка | ✅ прошёл | 0.1 с | [02-bez-vybora-vida-ponyatnaya-podskazka](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka.jpg) [02-bez-vybora-vida-ponyatnaya-podskazka-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/02-bez-vybora-vida-ponyatnaya-podskazka-ves.jpg) |  |
| 3 | Без сети: по-русски | ✅ прошёл | 3.2 с | [03-bez-seti-po-russki](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki.jpg) [03-bez-seti-po-russki-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/03-bez-seti-po-russki-ves.jpg) | на форме: ывается или зависает Оплата или тариф Другое Пара слов (если хотите) Тексты ваших рассказов нам не нужны — только что пошло не так. Нет связи. Проверьте интернет и попробуйте ещё раз. Отправить Отмена |
| 4 | Отправил: экран благодарит | ✅ прошёл | 0.1 с | [04-otpravil-ekran-blagodarit](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit.jpg) [04-otpravil-ekran-blagodarit-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/04-otpravil-ekran-blagodarit-ves.jpg) | Спасибо, что написали! Мы получили сообщение и посмотрим в ближайшее время. |
| 5 | В админке сообщение видно | ✅ прошёл | 0.5 с | [05-v-adminke-soobschenie-vidno](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/05-v-adminke-soobschenie-vidno.jpg) [05-v-adminke-soobschenie-vidno-ves](iphone/b3-1-p8-1-45-soobschit-o-probleme-spas/05-v-adminke-soobschenie-vidno-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-46 Плашка «Тестовый запуск» выключена у книги — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Флаг как есть | ✅ прошёл | 0.4 с | [01-flag-kak-est](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est.jpg) [01-flag-kak-est-ves](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est-ves.jpg) | плашка: 1, «Сообщить о проблеме»: 1 |
| 2 | Флаг выключен: плашки нет | ✅ прошёл | 0.2 с | [02-flag-vyklyuchen-plashki-net](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net.jpg) [02-flag-vyklyuchen-plashki-net-ves](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net-ves.jpg) |  |
| 3 | Есть ли у семьи другой путь пожаловаться | ✅ прошёл | 0.0 с | [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya.jpg) [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves.jpg) | «Сообщить о проблеме»: осталась; другие пути: нет |

### ✅ 1-48 Глава не собралась: «Перезапустить сборку» — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл рассказ: «Глава пока не собралась» | ✅ прошёл | 0.4 с | [01-otkryl-rasskaz-glava-poka-ne-sobralas](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/01-otkryl-rasskaz-glava-poka-ne-sobralas.jpg) [01-otkryl-rasskaz-glava-poka-ne-sobralas-ves](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/01-otkryl-rasskaz-glava-poka-ne-sobralas-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» В Вымышленная Мария Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? ИИ не ответил вовремя Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |
| 2 | Нажал «Перезапустить сборку» | ✅ прошёл | 0.1 с | [02-nazhal-perezapustit-sborku](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/02-nazhal-perezapustit-sborku.jpg) [02-nazhal-perezapustit-sborku-ves](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/02-nazhal-perezapustit-sborku-ves.jpg) |  |
| 3 | Глава собралась | ✅ прошёл | 2.4 с | [03-glava-sobralas](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas.jpg) [03-glava-sobralas-ves](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas-ves.jpg) |  |
| 4 | Второй копии нет, слова рассказчика те же | ✅ прошёл | 0.0 с |  |  |

### ✅ 1-51 «Вписать руками»: дополнение вошло в правленую главу · повтор 2 — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил заголовок, потом пришло дополнение | ✅ прошёл | 1.2 с | [01-popravil-zagolovok-potom-prishlo-dopolne](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne.jpg) [01-popravil-zagolovok-potom-prishlo-dopolne-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne-ves.jpg) |  |
| 2 | «Пересобрать» → «Точно пересобрать?» → «Вписать руками» | ✅ прошёл | 0.4 с | [02-peresobrat-tochno-peresobrat-vpisat-ruka](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka.jpg) [02-peresobrat-tochno-peresobrat-vpisat-ruka-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka-ves.jpg) |  |
| 3 | Дописал в текст главы и сохранил | ✅ прошёл | 0.3 с | [03-dopisal-v-tekst-glavy-i-sohranil](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil.jpg) [03-dopisal-v-tekst-glavy-i-sohranil-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil-ves.jpg) |  |
| 4 | Вписанное в главе, своя правка цела, плашка ушла | ✅ прошёл | 0.0 с | [04-vpisannoe-v-glave-svoya-pravka-cela-plas](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas.jpg) [04-vpisannoe-v-glave-svoya-pravka-cela-plas-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-ves.jpg) | «Глава готовится» после правки: 0 с; плашка после сохранения: ушла; заголовок: Самовар · моя правка |

### ✅ 1-51 Дополнение к готовой главе: пересобрать, «Точно пересобрать?» — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовая глава без правок: видно дополнение | ✅ прошёл | 0.6 с | [01-gotovaya-glava-bez-pravok-vidno-dopolnen](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen.jpg) [01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves.jpg) |  |
| 2 | «Пересобрать главу с дополнением»: плашка ушла | ✅ прошёл | 2.4 с | [02-peresobrat-glavu-s-dopolneniem-plashka-u](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u.jpg) [02-peresobrat-glavu-s-dopolneniem-plashka-u-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u-ves.jpg) |  |
| 3 | Вторую главу поправил руками, потом пришло дополнение | ✅ прошёл | 1.0 с | [03-vtoruyu-glavu-popravil-rukami-potom-pris](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris.jpg) [03-vtoruyu-glavu-popravil-rukami-potom-pris-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris-ves.jpg) |  |
| 4 | Пересборка переспрашивает «Точно пересобрать?» | ✅ прошёл | 0.1 с | [04-peresborka-peresprashivaet-tochno-pereso](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso.jpg) [04-peresborka-peresprashivaet-tochno-pereso-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso-ves.jpg) |  |

### ❌ 1-52 Собранная глава: языки, голос, переходы, дозапись — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл главу «Корни» | ✅ прошёл | 0.5 с | [01-otkryl-glavu-korni](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni.jpg) [01-otkryl-glavu-korni-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni-ves.jpg) |  |
| 2 | Переключил язык на казахский | ✅ прошёл | 0.1 с | [02-pereklyuchil-yazyk-na-kazahskiy](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy.jpg) [02-pereklyuchil-yazyk-na-kazahskiy-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy-ves.jpg) |  |
| 3 | «Послушать главу» открывает страницу голосов | ✅ прошёл | 0.2 с | [03-poslushat-glavu-otkryvaet-stranicu-golos](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/03-poslushat-glavu-otkryvaet-stranicu-golos.jpg) [03-poslushat-glavu-otkryvaet-stranicu-golos-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/03-poslushat-glavu-otkryvaet-stranicu-golos-ves.jpg) | открылось: КНИГА СЕМЬИ В Вымышленная Мария ГЛАВА «Корни» Дом у дороги Записи скоро появятся здесь. РАССКАЗЫ ГЛАВЫ ПО ПОРЯДКУ ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер 1. Откуда мы нет записи 2. Кукси у печки нет записи 3. Тетрадь на двоих нет |
| 4 | «Следующая глава →» и «← Оглавление» | ✅ прошёл | 0.9 с | [04-sleduyuschaya-glava-i-oglavlenie](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie.jpg) [04-sleduyuschaya-glava-i-oglavlenie-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie-ves.jpg) |  |
| 5 | Та же глава: владелец | ✅ прошёл | 0.4 с | [05-ta-zhe-glava-vladelec](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-ta-zhe-glava-vladelec.jpg) [05-ta-zhe-glava-vladelec-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-ta-zhe-glava-vladelec-ves.jpg) |  |
| 6 | Та же глава: соавтор | ✅ прошёл | 0.3 с | [06-ta-zhe-glava-soavtor](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-ta-zhe-glava-soavtor.jpg) [06-ta-zhe-glava-soavtor-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-ta-zhe-glava-soavtor-ves.jpg) |  |
| 7 | Дозаписал рассказ в «Корни» | ✅ прошёл | 1.4 с | [07-dozapisal-rasskaz-v-korni](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-dozapisal-rasskaz-v-korni.jpg) [07-dozapisal-rasskaz-v-korni-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-dozapisal-rasskaz-v-korni-ves.jpg) | новый рассказ попал в раздел «roots» |
| 8 | Дозапись видна: «Записано после сборки…», ход новой сборки или уже новая глава | ❌ упал | 103.5 с | [08-dozapis-vidna-zapisano-posle-sborki-hod-upal](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-dozapis-vidna-zapisano-posle-sborki-hod-upal.jpg) [08-dozapis-vidna-zapisano-posle-sborki-hod-upal-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-dozapis-vidna-zapisano-posle-sborki-hod-upal-ves.jpg) |  |

### ✅ 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 1-56 Книга без глав: экран объясняет, чего не хватает | ✅ прошёл | 0.4 с | [01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch.jpg) [01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch-ves.jpg) |  |
| 2 | 1-56 Нажал сборку без сети | ✅ прошёл | 6.1 с | [02-1-56-nazhal-sborku-bez-seti](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/02-1-56-nazhal-sborku-bez-seti.jpg) [02-1-56-nazhal-sborku-bez-seti-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/02-1-56-nazhal-sborku-bez-seti-ves.jpg) |  |
| 3 | 1-56 Сообщение о связи, можно нажать ещё раз | ✅ прошёл | 0.0 с | [03-1-56-soobschenie-o-svyazi-mozhno-nazhat](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat.jpg) [03-1-56-soobschenie-o-svyazi-mozhno-nazhat-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat-ves.jpg) |  |
| 4 | 1-55 1-56 Нажал «Собрать» дважды, виден ход | ✅ прошёл | 0.4 с | [04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho.jpg) [04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho-ves.jpg) | запросов на сборку с экрана: 1;  голос. Открыть книгу (PDF) Скачать PDF Собираем PDF… |
| 5 | 1-55 Книга готова: «Открыть» и «Скачать» | ✅ прошёл | 0.2 с | [05-1-55-kniga-gotova-otkryt-i-skachat](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat.jpg) [05-1-55-kniga-gotova-otkryt-i-skachat-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat-ves.jpg) | готово: Книга семьи: ПР0 PDF iphone 51776580105 Книга готова: 7 стр. формата A5, собрана 25 декабря в 16:34. Готово для книги: 2 главы (5 рассказов). В книге будут обложка, оглавление, главы на русском и каза |
| 6 | 1-55 PDF: обложка, главы, QR — страницы на снимках | ✅ прошёл | 0.0 с | [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s.jpg) [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s-ves.jpg) [06-pdf-str-01](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-05.jpg) [06-pdf-str-06](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-06.jpg) [06-pdf-str-07](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-07.jpg) | PDF: страниц 7 |
| 7 | 1-56 Две сборки разом той же дорогой, что у кнопки: собирает одна | ✅ прошёл | 2.5 с |  | ответы: 202 {"state":"queued","progress":{"active":true,"stage":"queued","step":0,"of":3,"pct":0}}; 202 {"state":"duplicate","progress":{"active":true,"stage":"queued","step":0,"of":3,"pct":0}} |
| 8 | 1-55 Поправил рассказ главы | ✅ прошёл | 0.5 с | [08-1-55-popravil-rasskaz-glavy](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy.jpg) [08-1-55-popravil-rasskaz-glavy-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy-ves.jpg) |  |
| 9 | 1-55 Страница предлагает собрать заново | ✅ прошёл | 21.7 с | [09-1-55-stranica-predlagaet-sobrat-zanovo](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo.jpg) [09-1-55-stranica-predlagaet-sobrat-zanovo-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo-ves.jpg) | подсказка: а A5, собрана 25 декабря в 16:34. Главы обновились — пересоберите книгу, чтобы в PDF был новый текст. Готово для книги: 2 главы (5 рассказов). В книге будут обложка, оглавление, главы на русском и казахском, QR-коды на голос. Открыть книгу  |
| 10 | 1-55 Пересобрал: новый PDF открывается | ✅ прошёл | 3.2 с | [10-1-55-peresobral-novyy-pdf-otkryvaetsya](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya.jpg) [10-1-55-peresobral-novyy-pdf-otkryvaetsya-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya-ves.jpg) [10-pdf-str-01](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-01.jpg) [10-pdf-str-02](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-02.jpg) [10-pdf-str-03](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-03.jpg) [10-pdf-str-04](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-04.jpg) [10-pdf-str-05](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-05.jpg) [10-pdf-str-06](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-06.jpg) [10-pdf-str-07](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-07.jpg) [10-pdf-str-08](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-08.jpg) [10-pdf-str-09](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-09.jpg) [10-pdf-str-10](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-10.jpg) | PDF: страниц 10 |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-56 Сборка без сети: что на экране через полсекунды и через 10 секунд — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл книгу, выключил сеть, нажал «Собрать» | ✅ прошёл | 6.8 с | [01-otkryl-knigu-vyklyuchil-set-nazhal-sobra](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/01-otkryl-knigu-vyklyuchil-set-nazhal-sobra.jpg) [01-otkryl-knigu-vyklyuchil-set-nazhal-sobra-ves](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/01-otkryl-knigu-vyklyuchil-set-nazhal-sobra-ves.jpg) | через полсекунды: крыть книгу (PDF) Скачать PDF Пересобрать с новыми главами Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 2 | Страница книги на месте, сообщение про связь видно | ✅ прошёл | 9.5 с | [02-stranica-knigi-na-meste-soobschenie-pro](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro.jpg) [02-stranica-knigi-na-meste-soobschenie-pro-ves](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro-ves.jpg) | через 10 секунд адрес http:, экран: крыть книгу (PDF) Скачать PDF Пересобрать с новыми главами Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | Сеть вернулась: книга собирается с той же страницы | ✅ прошёл | 0.0 с | [03-set-vernulas-kniga-sobiraetsya-s-toy-zhe](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe.jpg) [03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-ves](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-58 Послушать рассказ при включённом files_enc: звук и перемотка · повтор 2 — iPhone, вертикально

Роль: система · папка `iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 8.9 с | [01-zapisal-rasskaz-glava-gotova](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova-ves.jpg) |  |
| 2 | В главе звук отдаётся, перемотка работает | ✅ прошёл | 0.7 с | [02-v-glave-zvuk-otdaetsya-peremotka-rabotae](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae.jpg) | звук через /api/media, ответы 200 и 206, audio/mp4 |

### ✅ 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 1.6 с | [01-zapisal-rasskaz-glava-gotova](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova-ves.jpg) | files_enc включён |
| 2 | Послушал рассказ: звук отдаётся, перемотка работает | ✅ прошёл | 0.6 с | [02-poslushal-rasskaz-zvuk-otdaetsya-peremot](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot.jpg) | звук идёт через /api/media; ответы 200 и 206, audio/wav |
| 3 | Собрал и скачал PDF | ✅ прошёл | 0.2 с | [03-pdf-str-01](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-05.jpg) | PDF: страниц 5 |
| 4 | Негодная ссылка на файл: «Ссылка устарела — обновите страницу.» | ✅ прошёл | 0.0 с | [04-negodnaya-ssylka-na-fayl-ssylka-ustarela](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/04-negodnaya-ssylka-na-fayl-ssylka-ustarela.jpg) | срок истечь не ждали: у просроченной и испорченной ссылки один ответ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ✅ 1-59 Ошибка браузера на записи: экран не мешает, личного не шлём — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Микрофон запрещён, нажал «Начать запись» | ✅ прошёл | 2.5 с | [01-mikrofon-zapreschen-nazhal-nachat-zapis](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis.jpg) [01-mikrofon-zapreschen-nazhal-nachat-zapis-ves](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis-ves.jpg) | на экране: В Книга: Вымышленная Аграфена ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Этот браузер не умеет записывать звук. Загрузите запись из диктофона кнопкой ниже. Начать запись |
| 2 | Ошибка в браузере: экран записи работает дальше | ✅ прошёл | 2.0 с | [02-oshibka-v-brauzere-ekran-zapisi-rabotaet](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet.jpg) [02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves.jpg) |  |
| 3 | В отчёте об ошибке нет имени, ключа и почты | ✅ прошёл | 0.0 с |  | отчёт не ушёл: на стенде нет SENTRY_DSN, журнал ошибок проверить нечем |

Сайт сообщал:
- ошибка страницы: проба осмотра: Вымышленная Аграфена proba@example.com /record/<скрыто>

### ✅ 12-01 Старая ссылка носителя: правка, оценка, пропуск, вернулся на то же место — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-01-staraya-ssylka-nositelya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Команда создала ссылку прежнего вида | ✅ прошёл | 1.6 с | [01-komanda-sozdala-ssylku-prezhnego-vida](iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/01-komanda-sozdala-ssylku-prezhnego-vida.jpg) [01-komanda-sozdala-ssylku-prezhnego-vida-ves](iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/01-komanda-sozdala-ssylku-prezhnego-vida-ves.jpg) |  |
| 2 | Носитель открыл ссылку | ✅ прошёл | 0.9 с | [02-nositel-otkryl-ssylku](iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/02-nositel-otkryl-ssylku.jpg) [02-nositel-otkryl-ssylku-ves](iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/02-nositel-otkryl-ssylku-ves.jpg) |  |
| 3 | Поправил абзац, поставил оценку, написал комментарий | ✅ прошёл | 1.9 с | [03-popravil-abzac-postavil-ocenku-napisal-k](iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/03-popravil-abzac-postavil-ocenku-napisal-k.jpg) [03-popravil-abzac-postavil-ocenku-napisal-k-ves](iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/03-popravil-abzac-postavil-ocenku-napisal-k-ves.jpg) |  |
| 4 | Закрыл и открыл в другом окне: счётчик и правка на месте, открыт следующий текст | ✅ прошёл | 0.6 с | [04-zakryl-i-otkryl-v-drugom-okne-schetchik](iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/04-zakryl-i-otkryl-v-drugom-okne-schetchik.jpg) [04-zakryl-i-otkryl-v-drugom-okne-schetchik-ves](iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/04-zakryl-i-otkryl-v-drugom-okne-schetchik-ves.jpg) | комментарий сохранён: Осмотр: комментарий носителя |
| 5 | Команда видит ответы | ✅ прошёл | 0.3 с | [05-komanda-vidit-otvety](iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/05-komanda-vidit-otvety.jpg) [05-komanda-vidit-otvety-ves](iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/05-komanda-vidit-otvety-ves.jpg) | О. Н. ru-ko тексты · demo активна Проверено 1 из 22 · правок абзацев 1 · комментариев 1 Средние: смысл 4.0 создана 25.12, 16:33 · до 08.01, 16:33 · последний отзыв 25.12, 16:33 · id 27372956 Отозвать |

### ✅ 12-03 12-04 12-09 Задание носителю: ответы, звук, диктовка, закрыл и продолжил, итог · повтор 2 — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Команда создала задание «Фразы», русский, S | ✅ прошёл | 1.0 с | [01-komanda-sozdala-zadanie-frazy-russkiy-s](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/01-komanda-sozdala-zadanie-frazy-russkiy-s.jpg) [01-komanda-sozdala-zadanie-frazy-russkiy-s-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/01-komanda-sozdala-zadanie-frazy-russkiy-s-ves.jpg) |  |
| 2 | Открыл задание, «Начать» | ✅ прошёл | 0.8 с | [02-otkryl-zadanie-nachat](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/02-otkryl-zadanie-nachat.jpg) |  |
| 3 | 12-04 «Послушать»: звук или честное «Голоса пока нет» | ✅ прошёл | 2.6 с | [03-12-04-poslushat-zvuk-ili-chestnoe-golosa](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/03-12-04-poslushat-zvuk-ili-chestnoe-golosa.jpg) | после касания: «Голоса пока нет» |
| 4 | «Звучит нормально» | ✅ прошёл | 0.2 с | [04-zvuchit-normal-no](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/04-zvuchit-normal-no.jpg) |  |
| 5 | 12-04 Пустая правка не сохраняется | ✅ прошёл | 0.2 с | [05-12-04-pustaya-pravka-ne-sohranyaetsya](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/05-12-04-pustaya-pravka-ne-sohranyaetsya.jpg) [05-12-04-pustaya-pravka-ne-sohranyaetsya-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/05-12-04-pustaya-pravka-ne-sohranyaetsya-ves.jpg) |  |
| 6 | 12-04 Надиктовал: текст в поле, его можно поправить | ✅ прошёл | 3.1 с | [06-12-04-nadiktoval-tekst-v-pole-ego-mozhno](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/06-12-04-nadiktoval-tekst-v-pole-ego-mozhno.jpg) [06-12-04-nadiktoval-tekst-v-pole-ego-mozhno-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/06-12-04-nadiktoval-tekst-v-pole-ego-mozhno-ves.jpg) | услышано: Здравствуйте! Рады снова вас слышать. Продолжим с того места, где остановились.  |
| 7 | 12-04 Отметил ударение, произношение, интонацию, темп; сохранил правку | ✅ прошёл | 0.4 с | [07-12-04-otmetil-udarenie-proiznoshenie-int](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/07-12-04-otmetil-udarenie-proiznoshenie-int.jpg) | отметок голоса: 4 |
| 8 | «Не понял» и «Не уверен — пропустить» | ✅ прошёл | 0.3 с | [08-ne-ponyal-i-ne-uveren-propustit](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/08-ne-ponyal-i-ne-uveren-propustit.jpg) |  |
| 9 | 12-03 Закрыл вкладку, открыл в другом окне: продолжает с той же карточки | ✅ прошёл | 0.9 с | [09-12-03-zakryl-vkladku-otkryl-v-drugom-okn](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/09-12-03-zakryl-vkladku-otkryl-v-drugom-okn.jpg) | 5 из 10 40% |
| 10 | 12-04 Без микрофона: понятная подсказка | ✅ прошёл | 0.1 с | [10-12-04-bez-mikrofona-ponyatnaya-podskazka](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/10-12-04-bez-mikrofona-ponyatnaya-podskazka.jpg) [10-12-04-bez-mikrofona-ponyatnaya-podskazka-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/10-12-04-bez-mikrofona-ponyatnaya-podskazka-ves.jpg) | кнопки «Надиктовать» нет: браузер не умеет записывать |
| 11 | 12-03 Остальные ответил, итог «Что изменится благодаря вам» | ✅ прошёл | 1.5 с | [11-12-03-ostal-nye-otvetil-itog-chto-izmeni](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/11-12-03-ostal-nye-otvetil-itog-chto-izmeni.jpg) [11-12-03-ostal-nye-otvetil-itog-chto-izmeni-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/11-12-03-ostal-nye-otvetil-itog-chto-izmeni-ves.jpg) | ● 7 — звучит нормально: оставляем как есть ● 1 — ваши правки: команда посмотрит, и принятые изменят текст в продукте ● 1 — непонятные места: перепишем проще ● 1 — замечания к голосу: переозвучим ● 1 — пропустили |
| 12 | 12-03 Почту можно оставить, но не обязательно | ✅ прошёл | 0.1 с | [12-12-03-pochtu-mozhno-ostavit-no-ne-obyaza](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/12-12-03-pochtu-mozhno-ostavit-no-ne-obyaza.jpg) |  |
| 13 | 12-09 Ссылка не попала в адреса запросов, страница закрыта от поиска | ✅ прошёл | 0.0 с |  | адресов со ссылкой, кроме самой страницы: нет; X-Robots-Tag: noindex, nofollow; Referrer-Policy: same-origin |

### ✅ 12-05 12-06 12-09 Сравнение версий, «Живой диалог», «Нас понимают?» · ещё раз — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Команда отправила сравнение | ✅ прошёл | 1.2 с | [01-komanda-otpravila-sravnenie](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/01-komanda-otpravila-sravnenie.jpg) [01-komanda-otpravila-sravnenie-ves](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/01-komanda-otpravila-sravnenie-ves.jpg) |  |
| 2 | 12-05 Две версии вслепую, выбрал «Б» | ✅ прошёл | 1.1 с | [02-12-05-dve-versii-vslepuyu-vybral-b](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/02-12-05-dve-versii-vslepuyu-vybral-b.jpg) |  |
| 3 | 12-05 Повторить завершённое нельзя | ✅ прошёл | 0.6 с | [03-12-05-povtorit-zavershennoe-nel-zya](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/03-12-05-povtorit-zavershennoe-nel-zya.jpg) | снова по ссылке: MEMOROOTS · КНИГА СЕМЬИ Which version sounds more alive? Thank you! Your answers help the book sound natural in your language. Email — so we can say thank you (optional) Stored encrypted only; we'll write nothing but a thank-you. Send |
| 4 | 12-05 Ответ виден команде в «Языках» | ✅ прошёл | 0.2 с | [04-12-05-otvet-viden-komande-v-yazykah](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/04-12-05-otvet-viden-komande-v-yazykah.jpg) [04-12-05-otvet-viden-komande-v-yazykah-ves](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/04-12-05-otvet-viden-komande-v-yazykah-ves.jpg) | книга: сравнение Н. готово ответов 1 из 1 · 25.12, 16:34 · id 8c814e47 Принять работу — на странице «Решить» |
| 5 | Команда отправила «Живой диалог» | ✅ прошёл | 0.8 с | [05-komanda-otpravila-zhivoy-dialog](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/05-komanda-otpravila-zhivoy-dialog.jpg) [05-komanda-otpravila-zhivoy-dialog-ves](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/05-komanda-otpravila-zhivoy-dialog-ves.jpg) |  |
| 6 | 12-05 Оценил все реплики ведущего | ✅ прошёл | 2.0 с | [06-12-05-ocenil-vse-repliki-veduschego](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/06-12-05-ocenil-vse-repliki-veduschego.jpg) |  |
| 7 | Команда отправила «Нас понимают?» | ✅ прошёл | 0.9 с | [07-komanda-otpravila-nas-ponimayut](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/07-komanda-otpravila-nas-ponimayut.jpg) [07-komanda-otpravila-nas-ponimayut-ves](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/07-komanda-otpravila-nas-ponimayut-ves.jpg) |  |
| 8 | 12-06 Без согласия записи нет | ✅ прошёл | 0.6 с | [08-12-06-bez-soglasiya-zapisi-net](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/08-12-06-bez-soglasiya-zapisi-net.jpg) |  |
| 9 | 12-06 Согласился, записал: видно, что услышала модель | ✅ прошёл | 3.2 с | [09-12-06-soglasilsya-zapisal-vidno-chto-usl](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/09-12-06-soglasilsya-zapisal-vidno-chto-usl.jpg) | 1 of 5 You may use my voice to check speech recognition. The recording isn't kept — only the text. What year were you born? Make up a short answer — the way an older person might reply. Please don't give your real personal details. 🎙 Answer by voice Here's what we heard. Correct it if it's wrong: N |
| 10 | 12-06 Поправил услышанное и сохранил | ✅ прошёл | 0.2 с | [10-12-06-popravil-uslyshannoe-i-sohranil](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/10-12-06-popravil-uslyshannoe-i-sohranil.jpg) |  |
| 11 | 12-06 Снял согласие: запись снова закрыта | ✅ прошёл | 0.1 с | [11-12-06-snyal-soglasie-zapis-snova-zakryta](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/11-12-06-snyal-soglasie-zapis-snova-zakryta.jpg) |  |

### ✅ 12-07 12-09 Ссылка на проверку качества: пропуск, отзыв, 410 — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-07-12-09-ssylka-na-proverku`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Команда создала ссылку «текст», русский экран | ✅ прошёл | 1.1 с | [01-komanda-sozdala-ssylku-tekst-russkiy-ekr](iphone/b3-1-s12-12-07-12-09-ssylka-na-proverku/01-komanda-sozdala-ssylku-tekst-russkiy-ekr.jpg) [01-komanda-sozdala-ssylku-tekst-russkiy-ekr-ves](iphone/b3-1-s12-12-07-12-09-ssylka-na-proverku/01-komanda-sozdala-ssylku-tekst-russkiy-ekr-ves.jpg) |  |
| 2 | Носитель открыл и начал | ✅ прошёл | 0.9 с | [02-nositel-otkryl-i-nachal](iphone/b3-1-s12-12-07-12-09-ssylka-na-proverku/02-nositel-otkryl-i-nachal.jpg) [02-nositel-otkryl-i-nachal-ves](iphone/b3-1-s12-12-07-12-09-ssylka-na-proverku/02-nositel-otkryl-i-nachal-ves.jpg) |  |
| 3 | 12-09 Ссылки нет в адресах запросов, поиску закрыто | ✅ прошёл | 0.0 с |  | лишних адресов нет |
| 4 | Отозвали в таблице: страница закрыта, ответ 410 | ✅ прошёл | 0.1 с | [04-otozvali-v-tablice-stranica-zakryta-otve](iphone/b3-1-s12-12-07-12-09-ssylka-na-proverku/04-otozvali-v-tablice-stranica-zakryta-otve.jpg) | Ссылка истекла или отозвана. Попросите новую у того, кто её прислал.; 410 {"error":"revoked"} |

### ❌ 12-07 12-09 Ссылка с ошибкой, отозванная, с истёкшим сроком: ответы не принимаются — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Задание нового вида | ✅ прошёл | 1.0 с | [01-zadanie-novogo-vida](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/01-zadanie-novogo-vida.jpg) [01-zadanie-novogo-vida-ves](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/01-zadanie-novogo-vida-ves.jpg) |  |
| 2 | Ссылка прежнего вида | ✅ прошёл | 0.4 с | [02-ssylka-prezhnego-vida](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/02-ssylka-prezhnego-vida.jpg) [02-ssylka-prezhnego-vida-ves](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/02-ssylka-prezhnego-vida-ves.jpg) |  |
| 3 | Ошибка в адресе: «Ссылка не найдена» | ✅ прошёл | 0.2 с | [03-oshibka-v-adrese-ssylka-ne-naydena](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/03-oshibka-v-adrese-ssylka-ne-naydena.jpg) | 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |
| 4 | Короткий и чужой адрес: то же, без сбоя | ✅ прошёл | 0.1 с | [04-korotkiy-i-chuzhoy-adres-to-zhe-bez-sboy](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/04-korotkiy-i-chuzhoy-adres-to-zhe-bez-sboy.jpg) | 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |
| 5 | Ответ по неверной ссылке: 404 у обеих ручек | ✅ прошёл | 0.0 с |  | review 404 {"error":"not_found"} \| check 404 {"error":"not_found"} \| без заголовка 404 {"error":"not_found"} |
| 6 | Живая прежняя ссылка: мусор вместо ответа отклонён | ✅ прошёл | 0.0 с |  | 400 {"error":"bad_request","message":"пустой запрос"} |
| 7 | Носитель уже открыл задание, команда отозвала ссылку | ✅ прошёл | 0.7 с | [07-nositel-uzhe-otkryl-zadanie-komanda-otoz](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/07-nositel-uzhe-otkryl-zadanie-komanda-otoz.jpg) |  |
| 8 | Ответ после отзыва не принят, человеку сказано | ✅ прошёл | 3.1 с | [08-otvet-posle-otzyva-ne-prinyat-cheloveku](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/08-otvet-posle-otzyva-ne-prinyat-cheloveku.jpg) | MEMOROOTS · КНИГА СЕМЬИ Проверка языка 1 из 10 0% ФРАЗА · ПЕРЕХОД Спасибо! Теперь давайте поговорим о любви и семье. ▶ Послушать 👍 Звучит нормально ✏️ Поправить ❓ Не понял Не сохранилось — попробуйте ещё раз. ← Назад Не уверен — пропустить |
| 9 | Отозванное задание закрыто | ✅ прошёл | 0.2 с | [09-otozvannoe-zadanie-zakryto](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/09-otozvannoe-zadanie-zakryto.jpg) | Срок ссылки закончился. Спасибо за помощь! |
| 10 | Истёкшее задание закрыто | ✅ прошёл | 0.1 с | [10-istekshee-zadanie-zakryto](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/10-istekshee-zadanie-zakryto.jpg) | Срок ссылки закончился. Спасибо за помощь! |
| 11 | Прежняя ссылка отозвана кнопкой: страница закрыта, ответ 410 | ❌ упал | 409.8 с |  |  |
| 12 | Прежняя ссылка истекла: 410 expired | ❌ упал | 0.0 с |  |  |

### ✅ 12-08 Без флага проверки носителями: ссылка нового вида не найдена — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-08-bez-flaga-proverki-nosit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 12-08 «Ссылка не найдена», ни текстов, ни формы | ✅ прошёл | 0.2 с | [01-12-08-ssylka-ne-naydena-ni-tekstov-ni-fo](iphone/b3-1-s12-12-08-bez-flaga-proverki-nosit/01-12-08-ssylka-ne-naydena-ni-tekstov-ni-fo.jpg) | 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |

### ✅ 12-14 12-19 robots.txt, sitemap.xml и health без лишнего — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s12-12-14-12-19-robots-txt-sitemap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 12-14 robots: закрыты книги, админка, центр, носители | ✅ прошёл | 0.0 с |  | User-Agent: * · Allow: / · Disallow: /f/ · Disallow: /record/ · Disallow: /book/ · Disallow: /checkout/ · Disallow: /extras/ · Disallow: /consent/ · Disallow: /chapter/ · Disallow: /draft/ · Disallow: /api/ · Disallow: /kiosk/ · Disallow: /center/ · Disallow: /admin/ · Disallow: /rod/ · Disallow: /review/ · Disallow: /listen/ · Disallow: /take/ · Disallow: /gift/ · Disallow: /community/ · Disallow: /account · Disallow: /login · Sitemap: http://localhost:3000/sitemap.xml ·  |
| 2 | 12-14 sitemap: только страницы сайта, все открываются | ✅ прошёл | 0.1 с |  | 4: / /pricing /centers /contacts |
| 3 | 12-14 Страницы со ссылками отдают noindex | ✅ прошёл | 0.2 с |  | /f/x 200 закрыта · /record/x 200 закрыта · /review/x 200 закрыта · /center 200 закрыта · /admin 200 закрыта · /kiosk 200 закрыта · /listen/x 404 закрыта · /voices/x 200 закрыта · /gift/x 200 закрыта · /community/x 200 закрыта · /take/x 200 закрыта · /moving 200 закрыта · /login 200 закрыта · /account 307 закрыта |
| 4 | 12-19 health: ok, версия, флаги; значений секретов нет | ✅ прошёл | 0.0 с |  | /api/health: 200 ok, база ok, версия local, флагов 62; поля status, db, env, supabase_ref, ai_usage_sink, ai_mode, ai_routes_hash, stage_mode, flags_on, config, cron_kick, tokens, mail, sql, commit, region, regions, files_enc, launch, latency_ms; /api/health?deep=1: 200 ok, база ok, версия local, флагов 62; поля status, db, env, supabase_ref, ai_usage_sink, ai_mode, ai_routes_hash, stage_mode, flags_on, config, cron_kick, tokens, mail, sql, commit, region, regions, files_enc, launch, latency_ms |
| 5 | 12-13 Неизвестный адрес: спокойная страница без технических слов | ✅ прошёл | 0.3 с | [05-12-13-neizvestnyy-adres-spokoynaya-stran](iphone/b3-1-s12-12-14-12-19-robots-txt-sitemap/05-12-13-neizvestnyy-adres-spokoynaya-stran.jpg) | 404 КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 12-15 12-16 12-17 Книга переезжает: читать можно, запись ждёт, чужой адрес не уводит — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 12-15 Читать книгу можно | ✅ прошёл | 0.4 с | [01-12-15-chitat-knigu-mozhno](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/01-12-15-chitat-knigu-mozhno.jpg) [01-12-15-chitat-knigu-mozhno-ves](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/01-12-15-chitat-knigu-mozhno-ves.jpg) |  |
| 2 | 12-15 record: «Книга переезжает» | ✅ прошёл | 0.1 с | [02-12-15-record-kniga-pereezzhaet](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/02-12-15-record-kniga-pereezzhaet.jpg) | КНИГА СЕМЬИ Книга переезжает Мы переносим книгу вашей семьи в новое хранилище. Это займёт 5–15 минут. Читать книгу можно и сейчас, а запись откроется сама — ничего не потеряется. Проверить ещё раз |
| 3 | 12-15 checkout: «Книга переезжает» | ✅ прошёл | 0.1 с | [03-12-15-checkout-kniga-pereezzhaet](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/03-12-15-checkout-kniga-pereezzhaet.jpg) | КНИГА СЕМЬИ Книга переезжает Мы переносим книгу вашей семьи в новое хранилище. Это займёт 5–15 минут. Читать книгу можно и сейчас, а запись откроется сама — ничего не потеряется. Проверить ещё раз |
| 4 | 12-15 extras: «Книга переезжает» | ✅ прошёл | 0.1 с | [04-12-15-extras-kniga-pereezzhaet](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/04-12-15-extras-kniga-pereezzhaet.jpg) | КНИГА СЕМЬИ Книга переезжает Мы переносим книгу вашей семьи в новое хранилище. Это займёт 5–15 минут. Читать книгу можно и сейчас, а запись откроется сама — ничего не потеряется. Проверить ещё раз |
| 5 | 12-15 Сервер не принимает запись: 423 | ✅ прошёл | 0.0 с |  | 423 {"error":"moving","message":"Книга переезжает — это займёт 5–15 минут. Запись откроется сама, ничего не потеряется."} |
| 6 | 12-15 «Проверить ещё раз» во время переезда: снова этот экран | ✅ прошёл | 3.7 с | [06-12-15-proverit-esche-raz-vo-vremya-peree](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/06-12-15-proverit-esche-raz-vo-vremya-peree.jpg) |  |
| 7 | 12-15 12-17 Переезд закончился: тот же экран записи, рассказы на месте | ✅ прошёл | 0.2 с | [07-12-15-12-17-pereezd-zakonchilsya-tot-zhe](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/07-12-15-12-17-pereezd-zakonchilsya-tot-zhe.jpg) [07-12-15-12-17-pereezd-zakonchilsya-tot-zhe-ves](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/07-12-15-12-17-pereezd-zakonchilsya-tot-zhe-ves.jpg) |  |
| 8 | 12-16 Адрес возврата «https://» не уводит на другой сайт | ✅ прошёл | 3.2 с | [08-12-16-adres-vozvrata-https-ne-uvodit-na](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/08-12-16-adres-vozvrata-https-ne-uvodit-na.jpg) [08-12-16-adres-vozvrata-https-ne-uvodit-na-ves](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/08-12-16-adres-vozvrata-https-ne-uvodit-na-ves.jpg) | оказался на своём сайте, путь / |
| 9 | 12-16 Адрес возврата «//» не уводит на другой сайт | ✅ прошёл | 3.2 с | [09-12-16-adres-vozvrata-ne-uvodit-na-drugoy](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/09-12-16-adres-vozvrata-ne-uvodit-na-drugoy.jpg) [09-12-16-adres-vozvrata-ne-uvodit-na-drugoy-ves](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/09-12-16-adres-vozvrata-ne-uvodit-na-drugoy-ves.jpg) | оказался на своём сайте, путь / |
| 10 | 12-16 Адрес возврата «/ и обратная черта» не уводит на другой сайт | ✅ прошёл | 3.2 с | [10-12-16-adres-vozvrata-i-obratnaya-cherta](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/10-12-16-adres-vozvrata-i-obratnaya-cherta.jpg) [10-12-16-adres-vozvrata-i-obratnaya-cherta-ves](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/10-12-16-adres-vozvrata-i-obratnaya-cherta-ves.jpg) | оказался на своём сайте, путь / |
| 11 | 12-16 Адрес возврата «закодированные //» не уводит на другой сайт | ✅ прошёл | 3.2 с | [11-12-16-adres-vozvrata-zakodirovannye-ne-u](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/11-12-16-adres-vozvrata-zakodirovannye-ne-u.jpg) [11-12-16-adres-vozvrata-zakodirovannye-ne-u-ves](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/11-12-16-adres-vozvrata-zakodirovannye-ne-u-ves.jpg) | оказался на своём сайте, путь / |
| 12 | 12-16 Адрес возврата «табуляция между чертами» не уводит на другой сайт | ✅ прошёл | 3.2 с | [12-12-16-adres-vozvrata-tabulyaciya-mezhdu](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/12-12-16-adres-vozvrata-tabulyaciya-mezhdu.jpg) [12-12-16-adres-vozvrata-tabulyaciya-mezhdu-ves](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/12-12-16-adres-vozvrata-tabulyaciya-mezhdu-ves.jpg) | оказался на своём сайте, путь / |
| 13 | 12-16 Адрес возврата «перевод строки между чертами» не уводит на другой сайт | ✅ прошёл | 3.2 с | [13-12-16-adres-vozvrata-perevod-stroki-mezh](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/13-12-16-adres-vozvrata-perevod-stroki-mezh.jpg) [13-12-16-adres-vozvrata-perevod-stroki-mezh-ves](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/13-12-16-adres-vozvrata-perevod-stroki-mezh-ves.jpg) | оказался на своём сайте, путь / |
| 14 | 12-16 Адрес возврата «javascript:» не уводит на другой сайт | ✅ прошёл | 3.2 с | [14-12-16-adres-vozvrata-javascript-ne-uvodi](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/14-12-16-adres-vozvrata-javascript-ne-uvodi.jpg) [14-12-16-adres-vozvrata-javascript-ne-uvodi-ves](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/14-12-16-adres-vozvrata-javascript-ne-uvodi-ves.jpg) | оказался на своём сайте, путь / |
| 15 | 12-16 Адрес возврата «битая кодировка» не уводит на другой сайт | ✅ прошёл | 3.2 с | [15-12-16-adres-vozvrata-bitaya-kodirovka-ne](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/15-12-16-adres-vozvrata-bitaya-kodirovka-ne.jpg) [15-12-16-adres-vozvrata-bitaya-kodirovka-ne-ves](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/15-12-16-adres-vozvrata-bitaya-kodirovka-ne-ves.jpg) | оказался на своём сайте, путь / |

### ✅ 12-18 12-20 12-21 12-23 12-26 12-27 12-28 Служебные ручки без секрета и с чужим — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s12-12-18-12-20-12-21-12-23-12-26`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 12-21 Задания по расписанию: 401 (POST) | ✅ прошёл | 0.2 с |  | все 9 ручек (post): 401, данных в ответе нет |
| 2 | 12-21 Задания по расписанию: 401 (GET) | ✅ прошёл | 0.2 с |  | все 9 ручек (get): 401, данных в ответе нет |
| 3 | 12-21 Секрет в адресе не принимается | ✅ прошёл | 0.0 с |  | 401 {"error":"forbidden"} |
| 4 | 12-23 Обслуживание файлов и ключей: 401 | ✅ прошёл | 0.1 с |  | все 4 ручек (post): 401, данных в ответе нет |
| 5 | 12-18 Переезд семьи: 401 | ✅ прошёл | 0.0 с |  | все 1 ручек (post): 401, данных в ответе нет |
| 6 | 12-18 Регионы без подписи: отказ | ✅ прошёл | 0.0 с |  | /api/regions/index: 503 {"error":"not_configured","message":"REGIONS_SECRET не задан"}; /api/regions/peer: 503 {"error":"not_configured","message":"REGIONS_SECRET не задан"} |
| 7 | 12-20 Расход ИИ: чисел без входа нет | ✅ прошёл | 0.0 с |  | summary 401 {"error":"forbidden","message":"Нужен вход по PIN на /admin/ai"} \| usage POST 503 {"error":"not_configured"} \| usage GET 405  |
| 8 | 12-26 Бот: без секрета и с выдуманным 401 | ✅ прошёл | 0.0 с |  | /api/telegram: 401 {"ok":false}; /api/telegram: 401 {"ok":false}; /api/telegram/notify: 401 {"ok":false}; /api/telegram/notify: 401 {"ok":false} |
| 9 | 12-27 Озвучка: без секрета 401, синтез не начат | ✅ прошёл | 0.0 с |  | все 2 ручек (post): 401, данных в ответе нет |
| 10 | 12-28 Дубль голоса: чужой сайт 403, без входа 401 | ✅ прошёл | 0.0 с |  | чужой 403 {"ok":false,"error":"forbidden","message":"Запрос не со страницы админки."} \| свой 401 {"ok":false,"error":"forbidden","message":"Нужен вход в админку."} |
| 11 | 12-28 Пустая отметка голоса 200, ошибка браузера 204 | ✅ прошёл | 0.0 с |  | отметка 200 {"ok":false} \| с чужого сайта 200 {"ok":false} \| ошибка браузера 204  |

### ✅ 12-18 12-21 12-22 12-23 Служебные ручки с верным секретом: счёт без записи — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s12-12-18-12-21-12-22-12-23-sluzhe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 12-21 Очередь: счёт, тик, пульс | ✅ прошёл | 0.1 с |  | dry 200 {"ok":true,"dry_run":true,"queue":{"ready":0,"delayed":0,"running":0,"oldestReadyMin":null,"deadDay":0,"doneDay":28,"lastFinishedAt":1798198458567,"deadKinds":{}}}; tick 200 {"ok":true,"done":0,"scheduled":[],"ran":0,"retried":0,"deferred":0,"dead":0,"lost":0,"forwarded":0,"waiting":0,"kinds":{},"more":false,"ms":53}; pulse 200 {"ok":false,"issues":[{"key":"digest_late","text":"Сводка 09:00 не ушла к 09:15 (pg_cron bot-digest)"}],"kick_age_min":null,"kick_scheduled":true,"digest_scheduled":true,"digest_late":true,"env":"development","tick_age_min":0,"jobs_ready":0,"jobs_dead_day":0,"ms":11} |
| 2 | 12-22 Прежние ручки молчат, ничего дважды | ✅ прошёл | 0.0 с |  | kick: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; alerts: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; assemble: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; tale: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; digest: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; weekly: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; quality-digest: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; заданий бота в очереди до вызова: 1 |
| 3 | 12-23 Обслуживание без разрешения на запись: только числа | ✅ прошёл | 0.0 с |  | audio-compat: 200 {"files":0,"notNeeded":0,"exists":0,"plain":0,"need":0,"made":0,"tooBig":0,"failed":0,"disabled":0,"bytes":0,"apply":false,"families":0,"codes":{},"next":null,"ms":2}; files-reencrypt: 200 {"families":0,"files":0,"already":0,"plain":0,"encrypted":0,"skipped":0,"failed":0,"bytes":0,"apply":false,"stopped":false,"next":null,"ms":1}; dek-rotate: 200 {"families":0,"noKeys":0,"noKey":0,"toRotate":0,"rotated":0,"fresh":0,"rotating":0,"oldVersions":0,"queued":0,"failed":0,"apply":false,"next":null,"before":"2026-12-25T11:34:39.771Z","ms":1}; kek-rotate: 200 {"total":16,"current":16,"pending":0,"rewrapped":0,"failed":0,"unknownKek":0,"kekId":"env-1","next":null,"ms":3} |
| 4 | 12-18 Переезд: без семьи и без региона 400, по умолчанию только план | ✅ прошёл | 0.0 с |  | пусто 400 {"error":"bad_request","message":"нужен полный id семьи (uuid)"} \| без региона 400 {"error":"bad_request","message":"нужен регион-приёмник (to)"} \| план 200 {"dryRun":true,"plan":{"family":"56b2b76b","from":"eu","to":"kz","verdict":"preflight:target_unknown","rows":{},"files":0,"tables":44}} |

### ✅ 12-24 Файлы до шифрования и после: голос открывается, прямой ссылки нет — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s12-12-24-fayly-do-shifrovaniya-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Старая запись лежит открыто, как до включения | ✅ прошёл | 0.0 с |  |  |
| 2 | Новая запись загружена через сайт | ✅ прошёл | 0.0 с |  | загрузка идёт /api/media/upload/… |
| 3 | В хранилище новая запись зашифрована, старая открыта | ✅ прошёл | 0.0 с |  | старая начинается с RIFF, новая — шифр |
| 4 | старая запись звучит со страницы голоса | ✅ прошёл | 0.3 с | [04-staraya-zapis-zvuchit-so-stranicy-golosa](iphone/b3-1-s12-12-24-fayly-do-shifrovaniya-i/04-staraya-zapis-zvuchit-so-stranicy-golosa.jpg) | звук 200, 48044 из 48044 байт, audio/wav |
| 5 | новая запись звучит со страницы голоса | ✅ прошёл | 0.2 с | [05-novaya-zapis-zvuchit-so-stranicy-golosa](iphone/b3-1-s12-12-24-fayly-do-shifrovaniya-i/05-novaya-zapis-zvuchit-so-stranicy-golosa.jpg) | звук 200, 48044 из 48044 байт, audio/wav |
| 6 | Без подписи файл не отдаётся | ✅ прошёл | 0.0 с |  | выдуманный 403, испорченный 403, хранилище напрямую 400, страница голоса 404 |

### ❌ 12-29 Рассказ застрял: очередь доделала сама, безнадёжный — с понятным статусом · ещё раз — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Семья видит, что глава ещё собирается | ✅ прошёл | 0.4 с | [01-sem-ya-vidit-chto-glava-esche-sobiraetsy](iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/01-sem-ya-vidit-chto-glava-esche-sobiraetsy.jpg) [01-sem-ya-vidit-chto-glava-esche-sobiraetsy-ves](iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/01-sem-ya-vidit-chto-glava-esche-sobiraetsy-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 застрял iphone 51776580105 В 📷 Вымышленная Мария Глава «Корни» — бесплатно. Дальше — 5 или 8 глав, по версии книги. Сравнить версии книги Записано рассказов: 1 Продолжить запись Тестовый запуск: оплата демо, деньги не списываются. Если чт |
| 2 | Без открытой вкладки рассказ доделан | ✅ прошёл | 0.0 с |  | статус ready, перезапусков 0, ошибка нет |
| 3 | После трёх неудач — понятный статус, рассказ цел | ✅ прошёл | 0.2 с | [03-posle-treh-neudach-ponyatnyy-status-rass](iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/03-posle-treh-neudach-ponyatnyy-status-rass.jpg) [03-posle-treh-neudach-ponyatnyy-status-rass-ves](iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/03-posle-treh-neudach-ponyatnyy-status-rass-ves.jpg) | stories.stuck: done, попыток 1, итог {"found":1,"failed":1,"kicked":0}; статус failed: Глава не собралась за 3 попытки (шаг «редактура»): шаг не успел запуститься. Запись сохранена — нажмите «Перезапустить сборку».; В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 безнадёжный iphone 51776580105 В 📷 Вымышленная Мария Глава «Корни» — бесплатно. Дальше — 5 или 8 глав, по версии книги. Сравнить версии книги Записано рассказов: 1 Продолжить запись Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она |
| 4 | Глава раздела обновилась сама | ❌ упал | 48.7 с | [04-glava-razdela-obnovilas-sama-upal](iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/04-glava-razdela-obnovilas-sama-upal.jpg) [04-glava-razdela-obnovilas-sama-upal-ves](iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/04-glava-razdela-obnovilas-sama-upal-ves.jpg) | chapters.queue: done, попыток 1, итог {"empty":true} \| chapters.due: done, попыток 1, итог {"due":1,"queued":1}; главы: roots rejected ; В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Кукси у печки читать → Тетрадь на двоих читать → Сорок лет на рисовых полях читать → Выбрать книгу ← Оглавление |

### ✅ 12-30 Архив и PDF собираются без открытой вкладки, второй раз не пересобираются — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Попросил архив и закрыл вкладку | ✅ прошёл | 0.6 с | [01-poprosil-arhiv-i-zakryl-vkladku](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/01-poprosil-arhiv-i-zakryl-vkladku.jpg) |  |
| 2 | Архив готов: ссылка в кабинете, внутри ZIP | ✅ прошёл | 0.2 с | [02-arhiv-gotov-ssylka-v-kabinete-vnutri-zip](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/02-arhiv-gotov-ssylka-v-kabinete-vnutri-zip.jpg) [02-arhiv-gotov-ssylka-v-kabinete-vnutri-zip-ves](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/02-arhiv-gotov-ssylka-v-kabinete-vnutri-zip-ves.jpg) | архив 200, 1499 байт |
| 3 | PDF: нажал дважды — в очереди одно задание, собран без вкладки | ✅ прошёл | 0.6 с |  | первое 202 {"state":"queued","progress":{"active":true,"stage":"queued","step":0,"of":3,"pct":0}} \| второе 202 {"state":"queued","progress":{"active":true,"stage":"queued","step":0,"of":3,"pct":0}} |
| 4 | PDF открывается на странице книги | ✅ прошёл | 0.3 с | [04-pdf-otkryvaetsya-na-stranice-knigi](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-otkryvaetsya-na-stranice-knigi.jpg) [04-pdf-otkryvaetsya-na-stranice-knigi-ves](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-otkryvaetsya-na-stranice-knigi-ves.jpg) [04-pdf-str-01](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-06.jpg) [04-pdf-str-07](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-07.jpg) [04-pdf-str-08](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-08.jpg) | В Книга: Вымышленная Мария ▾ O ← ПР0 архив iphone 51776580105 КНИГА СЕМЬИ Вымышленная Мария Книга семьи: ПР0 архив iphone 51776580105 Книга готова: 8 стр. формата A5, собрана 25 декабря в 16:36. Готово для книги: 3 главы (4 рассказа). Книга будет полнее с 5 ра; PDF 85981 байт; PDF: страниц 8 |
| 5 | Тот же состав ещё раз: книга осталась прежней, не пересобрана | ✅ прошёл | 0.1 с |  | 202 {"state":"queued","progress":{"active":true,"stage":"queued","step":0,"of":3,"pct":0}}; book.pdf: done, попыток 1, итог {"step":1} \| book.pdf: done, попыток 1, итог {"step":2,"bytes":85981,"pages":8} \| book.pdf: done, попыток 1, итог {"step":3,"pages":8} \| book.pdf: done, попыток 1, итог {"step":3,"reused":1} \| book.pdf: done, попыток 1, итог {"step":3,"reused":1} |

### ✅ 12-31 Срок удаления вышел: рассказы, файлы, ссылка стёрты, заказ остался без имени — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Запланировал удаление в кабинете | ✅ прошёл | 0.5 с | [01-zaplaniroval-udalenie-v-kabinete](iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra/01-zaplaniroval-udalenie-v-kabinete.jpg) [01-zaplaniroval-udalenie-v-kabinete-ves](iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra/01-zaplaniroval-udalenie-v-kabinete-ves.jpg) |  |
| 2 | Ночное задание удалило книгу | ✅ прошёл | 0.1 с |  | families.deletion_due: done, попыток 1, итог {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0} |
| 3 | Книга, у которой прошло 6 дней, ещё цела | ✅ прошёл | 0.0 с |  |  |
| 4 | Рассказов, глав, ссылок и голоса больше нет | ✅ прошёл | 0.0 с |  | stories 0, storytellers 0, book_chapters 0, books 0, family_tokens 0, family_members 0, family_keys нет таблицы; файлов голоса 0 |
| 5 | Старая ссылка не открывает книгу | ✅ прошёл | 0.4 с | [05-staraya-ssylka-ne-otkryvaet-knigu](iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra/05-staraya-ssylka-ne-otkryvaet-knigu.jpg) [05-staraya-ssylka-ne-otkryvaet-knigu-ves](iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra/05-staraya-ssylka-ne-otkryvaet-knigu-ves.jpg) | 200 Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут. Создать книгу семь |
| 6 | Заказ остался, имени семьи в нём нет | ✅ прошёл | 0.0 с |  | заказ paid 12900 ₸, семья указана |
| 7 | В кабинете книги больше нет, кабинет цел | ✅ прошёл | 0.1 с | [07-v-kabinete-knigi-bol-she-net-kabinet-cel](iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra/07-v-kabinete-knigi-bol-she-net-kabinet-cel.jpg) [07-v-kabinete-knigi-bol-she-net-kabinet-cel-ves](iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra/07-v-kabinete-knigi-bol-she-net-kabinet-cel-ves.jpg) |  |

### ✅ 12-33 Письма заботы, сказка, аудиокнига, новости Рода — по одному разу; отписка · ещё раз — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s12-12-33-pis-ma-zaboty-skazka-aud`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Письмо «книга создана» отмечено один раз, повтор молчит | ✅ прошёл | 0.1 с |  | первый раз mail.lifecycle: done, попыток 1, итог {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; второй раз mail.lifecycle: done, попыток 1, итог {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; отметки: book_created ×1 |
| 2 | Сказки, аудиокнига, Род: по два запуска без ошибок | ✅ прошёл | 0.1 с |  | 1: tales.due: done, попыток 1, итог {"writing":0} \| audiobook.sweep: done, попыток 1, итог {"requeued":0,"refreshed":0} \| rod.notify: done, попыток 1, итог {"sent":0,"closed":0,"cutOff":false,"failed":0,"overdue":0,"regions":1,"resumed":0,"skipped":0,"requests":0,"reminders":0,"retryLater":0}; 2: tales.due: done, попыток 1, итог {"writing":0} \| audiobook.sweep: done, попыток 1, итог {"requeued":0,"refreshed":0} \| rod.notify: done, попыток 1, итог {"sent":0,"closed":0,"cutOff":false,"failed":0,"overdue":0,"regions":1,"resumed":0,"skipped":0,"requests":0,"reminders":0,"retryLater":0} |
| 3 | Подделанная и старая ссылка отписки не отписывают | ✅ прошёл | 0.3 с | [03-poddelannaya-i-staraya-ssylka-otpiski-ne](iphone/b3-1-s12-12-33-pis-ma-zaboty-skazka-aud/03-poddelannaya-i-staraya-ssylka-otpiski-ne.jpg) | старая: КНИГА СЕМЬИ Ссылка устарела Она действует три месяца с письма. Отключить напоминания можно и вручную: войдите в кабинет и выберите «Напоминания о книге». Открыть кабинет; подделанная: КНИГА СЕМЬИ Ссылка не сработала Возможно, она повреждена. Отключить напоминания можно и вручную: войдите в кабинет и выберите «Напоминания о книге». Открыть кабинет |
| 4 | Проверка ссылки почтовым сканером (HEAD) не отписывает | ✅ прошёл | 0.0 с |  |  |
| 5 | Отписался одним касанием, без входа; второй раз — тоже спокойно | ✅ прошёл | 0.2 с | [05-otpisalsya-odnim-kasaniem-bez-vhoda-vtor](iphone/b3-1-s12-12-33-pis-ma-zaboty-skazka-aud/05-otpisalsya-odnim-kasaniem-bez-vhoda-vtor.jpg) | КНИГА СЕМЬИ Напоминания отключены Мы больше не будем напоминать о книге. Письма с кодом входа, чеками и об удалении книги по-прежнему приходят — они нужны для безопасности. Передумаете — включите напоминания в кабинете. Открыть кабинет |
| 6 | В кабинете напоминания выключены, их можно вернуть | ✅ прошёл | 0.3 с | [06-v-kabinete-napominaniya-vyklyucheny-ih-m](iphone/b3-1-s12-12-33-pis-ma-zaboty-skazka-aud/06-v-kabinete-napominaniya-vyklyucheny-ih-m.jpg) [06-v-kabinete-napominaniya-vyklyucheny-ih-m-ves](iphone/b3-1-s12-12-33-pis-ma-zaboty-skazka-aud/06-v-kabinete-napominaniya-vyklyucheny-ih-m-ves.jpg) | Напоминания о книге Иногда мы напоминаем вернуться к книге: когда давно не было новых рассказов и когда готова глава «Корни». Сейчас напоминания отключены. Коды входа, чеки и письма об удалении книги приходят всегда. Включить напоминания |

### ✅ 12-34 Ночные дела центра: списание один раз, просроченная передача, забытый день — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s12-12-34-nochnye-dela-centra-spis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вымышленный центр: 5 книг, одна отложена, ссылка передачи просрочена, день не закрыт | ✅ прошёл | 0.0 с |  |  |
| 2 | Первая глава готова: книга списана один раз и при повторе | ✅ прошёл | 0.1 с |  | centers.charge: done, попыток 1, итог {"low":0,"again":0,"mails":0,"spent":1,"failed":0,"returned":0}; centers.charge: done, попыток 1, итог {"low":0,"again":0,"mails":0,"spent":0,"failed":0,"returned":0}; доступно 4, отложено 0, списаний 1 |
| 3 | Просроченная ссылка передачи погасла, живая цела | ✅ прошёл | 0.0 с |  | centers.handover: done, попыток 1, итог {"ended":0,"mailed":0,"remind":0,"expired":1} |
| 4 | Забытый день закрыт ночью | ✅ прошёл | 0.0 с |  | centers.night: done, попыток 1, итог {"closed":1,"recording":0} |
| 5 | Сверка баланса, списки пожилых и уход центра проходят без ошибок | ✅ прошёл | 0.0 с |  | centers.leave: done, попыток 1, итог {"books":0,"closed":0,"failed":0,"mailed":0} \| centers.balance_check: done, попыток 1, итог {"mismatches":0} \| centers.elders: done, попыток 1, итог {"elders":0,"phones":0,"recipients":0} |

### ✅ 12-35 Служебные задания очереди проходят без ошибок, очередь не растёт — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s12-12-35-sluzhebnye-zadaniya-oche`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Каждое задание выполнено с первого раза | ✅ прошёл | 0.1 с |  | auth.cleanup: done, попыток 1, итог {"mail":0,"rate":0,"codes":0,"batches":1,"changes":0,"partial":false,"sessions":0,"transfers":0}; audio.compat: done, попыток 1, итог {"skipped":"payload"}; region_index.write: done, попыток 1, итог {"skipped":"payload"}; ai_cache.purge: done, попыток 1, итог {"rows":0,"files":0}; chapter.refresh: done, попыток 1, итог {"skipped":"payload"}; jobs.cleanup: done, попыток 1, итог {"removed":0} |
| 2 | Тик по расписанию: упавших нет, очередь не копится | ✅ прошёл | 0.1 с |  | тик 200 {"ok":true,"done":7,"scheduled":["stories.stuck","chapters.due","chapters.queue","centers.charge","tales.due","payments.reconcile","bot.alerts"],"ran":7,"retried":0,"deferred":0,"dead":0,"lost":0,"forwarded":0,"waiting":0,"kinds":{"chapters.queue":1,"stories.stuck":1,"centers.charge":1,"tales.due":1,"chapters.due":1,"bot.alerts":1,"payments.reconcile":1},"more":false,"ms":97}; пульс 200 {"ok":false,"issues":[{"key":"digest_late","text":"Сводка 09:00 не ушла к 09:15 (pg_cron bot-digest)"}],"kick_age_min":1,"kick_scheduled":true,"digest_scheduled":true,"digest_late":true,"env":"development","tick_age_min":0,"jobs_ready":0,"jobs_dead_day":0,"ms":9}; в очереди было 0, стало 0; упавших было 0, стало 0 |
| 3 | Упавшее задание видно в пульсе | ✅ прошёл | 0.0 с |  | упавших за сутки 1, замечания [{"key":"digest_late","text":"Сводка 09:00 не ушла к 09:15 (pg_cron bot-digest)"}] |

### ❌ 2-12 Язык сайта en: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык en, русских слов нет | ❌ упал | 0.8 с | [01-glavnaya-yazyk-en-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-en-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/01-glavnaya-yazyk-en-russkih-slov-net-upal-ves.jpg) | русские слова: Каким, был, дом, котором, росли |
| 2 | цены: язык en, русских слов нет | ✅ прошёл | 0.3 с | [02-ceny-yazyk-en-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net.jpg) [02-ceny-yazyk-en-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/02-ceny-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык en, русских слов нет | ✅ прошёл | 0.3 с | [03-start-yazyk-en-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net.jpg) [03-start-yazyk-en-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/03-start-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык en, русских слов нет | ✅ прошёл | 0.3 с | [04-kniga-yazyk-en-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net.jpg) [04-kniga-yazyk-en-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/04-kniga-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык en, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-en-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net.jpg) [05-zapis-yazyk-en-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-en-glavnaya-s/05-zapis-yazyk-en-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта kk: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык kk, русских слов нет | ✅ прошёл | 0.9 с | [01-glavnaya-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net.jpg) [01-glavnaya-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/01-glavnaya-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык kk, русских слов нет | ✅ прошёл | 0.4 с | [02-ceny-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net.jpg) [02-ceny-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/02-ceny-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [03-start-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net.jpg) [03-start-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/03-start-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [04-kniga-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net.jpg) [04-kniga-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/04-kniga-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык kk, русских слов нет | ✅ прошёл | 0.3 с | [05-zapis-yazyk-kk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net.jpg) [05-zapis-yazyk-kk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-kk-glavnaya-s/05-zapis-yazyk-kk-russkih-slov-net-ves.jpg) | русские слова: нет |

### ❌ 2-12 Язык сайта ko: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык ko, русских слов нет | ❌ упал | 0.8 с | [01-glavnaya-yazyk-ko-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-ko-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/01-glavnaya-yazyk-ko-russkih-slov-net-upal-ves.jpg) | русские слова: Каким, был, дом, котором, росли, апа, асянди |
| 2 | цены: язык ko, русских слов нет | ✅ прошёл | 0.3 с | [02-ceny-yazyk-ko-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net.jpg) [02-ceny-yazyk-ko-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/02-ceny-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык ko, русских слов нет | ✅ прошёл | 0.3 с | [03-start-yazyk-ko-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net.jpg) [03-start-yazyk-ko-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/03-start-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык ko, русских слов нет | ✅ прошёл | 0.3 с | [04-kniga-yazyk-ko-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net.jpg) [04-kniga-yazyk-ko-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/04-kniga-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык ko, русских слов нет | ✅ прошёл | 0.4 с | [05-zapis-yazyk-ko-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net.jpg) [05-zapis-yazyk-ko-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-ko-glavnaya-s/05-zapis-yazyk-ko-russkih-slov-net-ves.jpg) | русские слова: Корни, КОРНИ |

### ❌ 2-12 Язык сайта tr: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык tr, русских слов нет | ❌ упал | 1.7 с | [01-glavnaya-yazyk-tr-russkih-slov-net-upal](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal.jpg) [01-glavnaya-yazyk-tr-russkih-slov-net-upal-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/01-glavnaya-yazyk-tr-russkih-slov-net-upal-ves.jpg) | русские слова: Каким, был, дом, котором, росли |
| 2 | цены: язык tr, русских слов нет | ✅ прошёл | 0.4 с | [02-ceny-yazyk-tr-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net.jpg) [02-ceny-yazyk-tr-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/02-ceny-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык tr, русских слов нет | ✅ прошёл | 0.3 с | [03-start-yazyk-tr-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net.jpg) [03-start-yazyk-tr-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/03-start-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык tr, русских слов нет | ✅ прошёл | 0.4 с | [04-kniga-yazyk-tr-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net.jpg) [04-kniga-yazyk-tr-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/04-kniga-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык tr, русских слов нет | ✅ прошёл | 0.6 с | [05-zapis-yazyk-tr-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net.jpg) [05-zapis-yazyk-tr-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-tr-glavnaya-s/05-zapis-yazyk-tr-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-12 Язык сайта uk: главная, старт, книга, запись без русских остатков — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | главная: язык uk, русских слов нет | ✅ прошёл | 1.4 с | [01-glavnaya-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net.jpg) [01-glavnaya-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/01-glavnaya-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 2 | цены: язык uk, русских слов нет | ✅ прошёл | 0.6 с | [02-ceny-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net.jpg) [02-ceny-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/02-ceny-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 3 | старт: язык uk, русских слов нет | ✅ прошёл | 0.5 с | [03-start-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net.jpg) [03-start-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/03-start-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 4 | книга: язык uk, русских слов нет | ✅ прошёл | 0.5 с | [04-kniga-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net.jpg) [04-kniga-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/04-kniga-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |
| 5 | запись: язык uk, русских слов нет | ✅ прошёл | 0.4 с | [05-zapis-yazyk-uk-russkih-slov-net](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net.jpg) [05-zapis-yazyk-uk-russkih-slov-net-ves](iphone/b3-1-p8-2-12-yazyk-sayta-uk-glavnaya-s/05-zapis-yazyk-uk-russkih-slov-net-ves.jpg) | русские слова: нет |

### ✅ 2-15 Книга на казахском и английском: своя пара отмечена, к ней можно вернуться — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: нынешняя пара отмечена в списке | ✅ прошёл | 0.4 с | [01-do-glavy-nyneshnyaya-para-otmechena-v-sp](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp.jpg) [01-do-glavy-nyneshnyaya-para-otmechena-v-sp-ves](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/01-do-glavy-nyneshnyaya-para-otmechena-v-sp-ves.jpg) | варианты: ✓ Қазақша \| English \| Русский и корейский глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |
| 2 | Выбрал другой вариант с согласием | ✅ прошёл | 0.8 с | [02-vybral-drugoy-variant-s-soglasiem](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem.jpg) [02-vybral-drugoy-variant-s-soglasiem-ves](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/02-vybral-drugoy-variant-s-soglasiem-ves.jpg) |  |
| 3 | К паре «казахский и английский» можно вернуться | ✅ прошёл | 0.0 с | [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver.jpg) [03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-ves](iphone/b3-1-s2-2-15-kniga-na-kazahskom-i-angl/03-k-pare-kazahskiy-i-angliyskiy-mozhno-ver-ves.jpg) | варианты после смены: Қазақша \| English \| Русский и корейский глава по-русски, рядом перевод на корейский \| ✓ Русский и казахский глава по-русски, рядом перевод на казахский \| Только русский без перевода |

### ✅ 2-16 Смена языков без согласия, когда lang_change выключен — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес согласия возвращает на книгу | ✅ прошёл | 0.4 с | [01-adres-soglasiya-vozvraschaet-na-knigu](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu.jpg) [01-adres-soglasiya-vozvraschaet-na-knigu-ves](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/01-adres-soglasiya-vozvraschaet-na-knigu-ves.jpg) |  |
| 2 | Языки меняются сразу | ✅ прошёл | 0.5 с | [02-yazyki-menyayutsya-srazu](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu.jpg) [02-yazyki-menyayutsya-srazu-ves](iphone/b3-1-s2-2-16-smena-yazykov-bez-soglasi/02-yazyki-menyayutsya-srazu-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Русский и корейский глава по-русски, рядом перевод на корейский ✓ Русский и казахский глава по-русски, рядом перевод на казахский Только русский без перевода Сохранено. |

### ✅ 2-17 2-19 Третий язык с промокодом: заплатил, рассказ и PDF — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «+ Добавить язык» → казахский → экран оплаты | ✅ прошёл | 0.9 с | [01-dobavit-yazyk-kazahskiy-ekran-oplaty](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty.jpg) [01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/01-dobavit-yazyk-kazahskiy-ekran-oplaty-ves.jpg) |  |
| 2 | Промокод −20 %: 3 920 ₸ | ✅ прошёл | 0.2 с | [02-promokod-20-3-920](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920.jpg) [02-promokod-20-3-920-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/02-promokod-20-3-920-ves.jpg) |  |
| 3 | Согласен, оплатил (демо) | ✅ прошёл | 0.2 с | [03-soglasen-oplatil-demo](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo.jpg) [03-soglasen-oplatil-demo-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/03-soglasen-oplatil-demo-ves.jpg) |  |
| 4 | Заказ на 3 920 ₸, языков три | ✅ прошёл | 0.0 с |  | заказ: 3920 ₸, скидка 980 ₸; языки книги: ru, ko, kk |
| 5 | Рассказ: казахский отдельной страницей | ✅ прошёл | 0.5 с | [05-rasskaz-kazahskiy-otdel-noy-stranicey](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey.jpg) [05-rasskaz-kazahskiy-otdel-noy-stranicey-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/05-rasskaz-kazahskiy-otdel-noy-stranicey-ves.jpg) |  |
| 6 | PDF на трёх языках | ✅ прошёл | 0.4 с | [06-pdf-na-treh-yazykah](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-na-treh-yazykah.jpg) [06-pdf-na-treh-yazykah-ves](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-na-treh-yazykah-ves.jpg) [06-pdf-str-01](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-05.jpg) [06-pdf-str-06](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-06.jpg) [06-pdf-str-07](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-07.jpg) [06-pdf-str-08](iphone/b3-1-s2-2-17-2-19-tretiy-yazyk-s-promo/06-pdf-str-08.jpg) | сборка: ответ 200, страниц 8, глав 1; PDF: страниц 8 |
| 7 | В PDF есть русский, корейский и казахский текст | ✅ прошёл | 0.0 с |  | русский: есть, корейский: есть, казахский: есть |

### ❌ 2-17 Третий язык куплен: что стало с готовой главой и PDF — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До покупки: в главе две вкладки | ✅ прошёл | 3.5 с | [01-do-pokupki-v-glave-dve-vkladki](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki.jpg) [01-do-pokupki-v-glave-dve-vkladki-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki-ves.jpg) | вкладки: Русский \| 한국어 |
| 2 | Купил казахский (демо) | ✅ прошёл | 0.6 с | [02-kupil-kazahskiy-demo](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo.jpg) [02-kupil-kazahskiy-demo-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo-ves.jpg) |  |
| 3 | Сразу после покупки: русская и корейская глава на месте | ❌ упал | 7.2 с | [03-srazu-posle-pokupki-russkaya-i-koreyskay-upal](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-upal.jpg) [03-srazu-posle-pokupki-russkaya-i-koreyskay-upal-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-upal-ves.jpg) | вкладки: ; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни 뿌리 Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Кукси у печки читать → Тетрадь на двоих читать → Сорок лет на рисовых полях читать → Выбрать книгу ← Оглавление |
| 4 | Через две минуты в главе есть казахский | ❌ упал | 123.5 с | [04-cherez-dve-minuty-v-glave-est-kazahskiy-upal](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal.jpg) [04-cherez-dve-minuty-v-glave-est-kazahskiy-upal-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal-ves.jpg) | вкладки: нет; в базе: ru rejected; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни 뿌리 Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Кукси у печки читать → Тетрадь на двоих читать → Сорок лет на рисовых полях читать → Выбрать книгу ← Оглавление |

### ✅ 2-18 Рассказчик по ссылке не может докупить язык — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-2-18-rasskazchik-po-ssylke-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес оплаты языка: платит владелец | ✅ прошёл | 0.3 с | [01-adres-oplaty-yazyka-platit-vladelec](iphone/b3-1-p3-2-18-rasskazchik-po-ssylke-ne/01-adres-oplaty-yazyka-platit-vladelec.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 язык рассказчиком iphone 51776580105 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ✅ 2-18 Соавтор и рассказчик не могут докупить язык — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: экран говорит, что платит владелец | ✅ прошёл | 0.2 с | [01-soavtor-ekran-govorit-chto-platit-vladel](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/01-soavtor-ekran-govorit-chto-platit-vladel.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 язык не владельцем iphone 51776580105 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Соавтор: на странице книги «Добавить язык» нет | ✅ прошёл | 0.2 с | [02-soavtor-na-stranice-knigi-dobavit-yazyk](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk.jpg) [02-soavtor-na-stranice-knigi-dobavit-yazyk-ves](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/02-soavtor-na-stranice-knigi-dobavit-yazyk-ves.jpg) | предложений добавить язык: 0:  |
| 3 | Соавтор: прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |
| 4 | Рассказчик: экран говорит, что платит владелец | ✅ прошёл | 0.3 с | [04-rasskazchik-ekran-govorit-chto-platit-vl](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/04-rasskazchik-ekran-govorit-chto-platit-vl.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 язык не владельцем iphone 51776580105 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 5 | Рассказчик: на странице книги «Добавить язык» нет | ✅ прошёл | 0.2 с | [05-rasskazchik-na-stranice-knigi-dobavit-ya](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/05-rasskazchik-na-stranice-knigi-dobavit-ya.jpg) [05-rasskazchik-na-stranice-knigi-dobavit-ya-ves](iphone/b3-1-s2-2-18-soavtor-i-rasskazchik-ne/05-rasskazchik-na-stranice-knigi-dobavit-ya-ves.jpg) | предложений добавить язык: 0:  |
| 6 | Рассказчик: прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ✅ 2-20 PDF на всех языках: русский, с корейским, с казахским, английский, украинский, турецкий — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | PDF ru | ✅ прошёл | 0.2 с | [01-pdf-ru](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-ru.jpg) [01-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-01.jpg) [01-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-02.jpg) [01-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-03.jpg) [01-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-04.jpg) [01-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/01-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 2 | ru: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 3 | PDF ru + ko | ✅ прошёл | 0.2 с | [03-pdf-ru-ko](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-ru-ko.jpg) [03-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-05.jpg) [03-pdf-str-06](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | ru + ko: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 5 | PDF ru + kk | ✅ прошёл | 0.2 с | [05-pdf-ru-kk](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-ru-kk.jpg) [05-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-01.jpg) [05-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-02.jpg) [05-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-03.jpg) [05-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-04.jpg) [05-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-05.jpg) [05-pdf-str-06](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/05-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 6 | ru + kk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 7 | PDF en | ✅ прошёл | 0.1 с | [07-pdf-en](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-en.jpg) [07-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-01.jpg) [07-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-02.jpg) [07-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-03.jpg) [07-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-04.jpg) [07-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/07-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 8 | en: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 9 | PDF uk | ✅ прошёл | 0.1 с | [09-pdf-uk](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-uk.jpg) [09-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-01.jpg) [09-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-02.jpg) [09-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-03.jpg) [09-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-04.jpg) [09-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/09-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 10 | uk: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |
| 11 | PDF tr | ✅ прошёл | 0.1 с | [11-pdf-tr](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-tr.jpg) [11-pdf-str-01](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-01.jpg) [11-pdf-str-02](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-02.jpg) [11-pdf-str-03](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-03.jpg) [11-pdf-str-04](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-04.jpg) [11-pdf-str-05](iphone/b3-1-s2-2-20-pdf-na-vseh-yazykah-russk/11-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 12 | tr: все буквы на месте | ✅ прошёл | 0.0 с |  | заголовок и абзацы главы нашлись все |

### ✅ 2-22 Книга и оплата при выключенном book_editions — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги без версий | ✅ прошёл | 0.5 с | [01-stranica-knigi-bez-versiy](iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy.jpg) [01-stranica-knigi-bez-versiy-ves](iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/01-stranica-knigi-bez-versiy-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 без версий iphone 51776580105 В 📷 Вымышленная Мария Глав начато: 1 из 8 ✓ Корни ○ Детство ○ Юность и учёба ○ Работа и дело ○ Любовь и семья ○ Трудные времена ○ Традиции и кухня ○ Слова внукам Готово для книги: 1 глава (3 рассказа) Продолжить запись Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщит |
| 2 | Оплата открывается | ✅ прошёл | 0.2 с | [02-oplata-otkryvaetsya](iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya.jpg) [02-oplata-otkryvaetsya-ves](iphone/b3-1-p8-2-22-kniga-i-oplata-pri-vyklyu/02-oplata-otkryvaetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Выберите, какой будет ваша книга, — остальное можно добавить потом. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Цифровая книга «Короткая» 12 900 ₸ PDF на языке книги, QR с голосом к каждой главе Выбрать «Короткая» · 12 900 ₸ «Стандарт» 14 900 ₸ Вся жизнь по карте: детство, юность, семья, традиции Выбрать «Стандарт» · 14 900 ₸ «Полная» 16 900 ₸ Самая полная книга: больше глав, р |

### ✅ 2-24 Один рассказ правят с двух устройств, без сети и уходят не сохранив — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыли на двух устройствах, первое сохранило | ✅ прошёл | 0.7 с | [01-otkryli-na-dvuh-ustroystvah-pervoe-sohra](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/01-otkryli-na-dvuh-ustroystvah-pervoe-sohra.jpg) [01-otkryli-na-dvuh-ustroystvah-pervoe-sohra-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/01-otkryli-na-dvuh-ustroystvah-pervoe-sohra-ves.jpg) |  |
| 2 | Второе сохраняет поверх: экран говорит, что текст изменился | ✅ прошёл | 0.2 с | [02-vtoroe-sohranyaet-poverh-ekran-govorit-c](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c.jpg) [02-vtoroe-sohranyaet-poverh-ekran-govorit-c-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/02-vtoroe-sohranyaet-poverh-ekran-govorit-c-ves.jpg) | в книге теперь «Правка первого»; экран второго: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. Сейчас в книге так: Правка первого Отец говорил: корень у нас там, а жить нам здесь. Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан. Ехали больше месяца, мама рассказывала, что в дороге умер её младший брат. Привезли их в Уштобе, осенью, в голую степь. Первую зиму жили в землянках, которые вырыли сами. Местные казахи приносили им молоко и лепёшки — отец до конца жизни это помнил и нам наказывал помнить. Отец говорил: корень у нас там, а жить нам здесь. Сохранить мой текст Оставить тот, что в книге |
| 3 | Без сети: понятная ошибка, правка на экране, потом сохраняется | ✅ прошёл | 0.3 с | [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek.jpg) [03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/03-bez-seti-ponyatnaya-oshibka-pravka-na-ek-ves.jpg) | сообщение: «Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз.» |
| 4 | Сеть вернулась: сохранилось | ✅ прошёл | 0.2 с | [04-set-vernulas-sohranilos](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/04-set-vernulas-sohranilos.jpg) [04-set-vernulas-sohranilos-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/04-set-vernulas-sohranilos-ves.jpg) |  |
| 5 | Ушёл с несохранённой правкой: спросили или правка сохранилась | ✅ прошёл | 0.6 с | [05-ushel-s-nesohranennoy-pravkoy-sprosili-i](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i.jpg) [05-ushel-s-nesohranennoy-pravkoy-sprosili-i-ves](iphone/b3-1-s2-2-24-odin-rasskaz-pravyat-s-dv/05-ushel-s-nesohranennoy-pravkoy-sprosili-i-ves.jpg) | вопрос перед уходом: был; после возврата в поле «Правка без сети» |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 2-25 Абзац главы: пустой возвращает прежний, длинный не теряется — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил абзац | ✅ прошёл | 1.1 с | [01-popravil-abzac](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac.jpg) [01-popravil-abzac-ves](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac-ves.jpg) | в поле 21 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 2 | Пустой абзац возвращает прежний текст | ✅ прошёл | 0.8 с | [02-pustoy-abzac-vozvraschaet-prezhniy-tekst](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst.jpg) [02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves.jpg) | в поле 0 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 3 | 4 200 знаков: текст остаётся в поле целиком, сказано сократить, «Сохранить» ждёт | ✅ прошёл | 1.0 с | [03-4-200-znakov-tekst-ostaetsya-v-pole-celi](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-tekst-ostaetsya-v-pole-celi.jpg) [03-4-200-znakov-tekst-ostaetsya-v-pole-celi-ves](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-tekst-ostaetsya-v-pole-celi-ves.jpg) | сообщение: «Не помещается: до 4000 знаков, сейчас 4200. Сократите или разделите на два абзаца.» |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ✅ 2-25 Поправить абзац главы: отмена и правка — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Отмена»: текст прежний | ✅ прошёл | 0.8 с | [01-otmena-tekst-prezhniy](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy.jpg) [01-otmena-tekst-prezhniy-ves](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/01-otmena-tekst-prezhniy-ves.jpg) |  |
| 2 | Поправил: «ваша правка», видно после перезагрузки | ✅ прошёл | 1.0 с | [02-popravil-vasha-pravka-vidno-posle-pereza](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza.jpg) [02-popravil-vasha-pravka-vidno-posle-pereza-ves](iphone/b3-1-s2-2-25-popravit-abzac-glavy-otme/02-popravil-vasha-pravka-vidno-posle-pereza-ves.jpg) | сообщение: «Ваша правка сохранена — проверьте» |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [global-error]  Load failed

### ✅ 2-27 Читатель: глава и имена — читает, но не правит — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s2-2-27-chitatel-glava-i-imena-ch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Глава: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [01-glava-chitaetsya-knopok-pravki-net](iphone/b3-1-s2-2-27-chitatel-glava-i-imena-ch/01-glava-chitaetsya-knopok-pravki-net.jpg) [01-glava-chitaetsya-knopok-pravki-net-ves](iphone/b3-1-s2-2-27-chitatel-glava-i-imena-ch/01-glava-chitaetsya-knopok-pravki-net-ves.jpg) | ответ 200; кнопки правки: нет |
| 2 | Словарь имён: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [02-slovar-imen-chitaetsya-knopok-pravki-net](iphone/b3-1-s2-2-27-chitatel-glava-i-imena-ch/02-slovar-imen-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки правки: нет |

### ✅ 2-27 Читатель: решения, рецепты и прямые запросы — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-p3-2-27-chitatel-resheniya-recept`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Решения: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [01-resheniya-chitaetsya-knopok-pravki-net](iphone/b3-1-p3-2-27-chitatel-resheniya-recept/01-resheniya-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← Оглавление |
| 2 | Рецепты: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [02-recepty-chitaetsya-knopok-pravki-net](iphone/b3-1-p3-2-27-chitatel-resheniya-recept/02-recepty-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← ПР0 читатель решения iphone 51776580105 |
| 3 | Прямые запросы на правку — отказ | ✅ прошёл | 0.1 с |  | имя: 403, новое имя: 403, решение: 403, рассказ: 403 |

### ✅ 2-28 2-30 Словарь имён: исправил человека, место и слово, подтвердил, добавил — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Исправил человека: «Анна Петровна» → «Анна Павловна» | ✅ прошёл | 0.5 с | [01-ispravil-cheloveka-anna-petrovna-anna-pa](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa.jpg) [01-ispravil-cheloveka-anna-petrovna-anna-pa-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/01-ispravil-cheloveka-anna-petrovna-anna-pa-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 2 | Исправил место: «Уштобе» → «Уш-Тобе» | ✅ прошёл | 0.5 с | [02-ispravil-mesto-ushtobe-ush-tobe](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe.jpg) [02-ispravil-mesto-ushtobe-ush-tobe-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/02-ispravil-mesto-ushtobe-ush-tobe-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 3 | Исправил слово: «кукси» → «куксу» | ✅ прошёл | 0.5 с | [03-ispravil-slovo-kuksi-kuksu](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu.jpg) [03-ispravil-slovo-kuksi-kuksu-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/03-ispravil-slovo-kuksi-kuksu-ves.jpg) | сообщение: «✓ Сохранили — имя обновится во всех главах, рассказах, книге и сказках» |
| 4 | «Имя верное»: появилось «✓ проверено семьёй» | ✅ прошёл | 0.5 с | [04-imya-vernoe-poyavilos-provereno-sem-ey](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey.jpg) [04-imya-vernoe-poyavilos-provereno-sem-ey-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/04-imya-vernoe-poyavilos-provereno-sem-ey-ves.jpg) |  |
| 5 | В главе новые написания | ✅ прошёл | 0.3 с | [05-v-glave-novye-napisaniya](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya.jpg) [05-v-glave-novye-napisaniya-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/05-v-glave-novye-napisaniya-ves.jpg) | кнопки ниже 48 px (1): «куксу» 26 |
| 6 | PDF после правок имён | ✅ прошёл | 0.2 с | [06-pdf-posle-pravok-imen](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen.jpg) [06-pdf-posle-pravok-imen-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-posle-pravok-imen-ves.jpg) [06-pdf-str-01](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-05.jpg) [06-pdf-str-06](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-06.jpg) [06-pdf-str-07](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/06-pdf-str-07.jpg) | сборка: ответ 200, страниц 7, глав 1; кнопки ниже 48 px (1): «куксу» 26; PDF: страниц 7 |
| 7 | В PDF новые написания | ✅ прошёл | 0.0 с |  | не нашлось: всё на месте; старое «Анна Петровна»: нет |
| 8 | «Добавить в словарь»: новое слово в списке | ✅ прошёл | 0.5 с | [08-dobavit-v-slovar-novoe-slovo-v-spiske](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske.jpg) [08-dobavit-v-slovar-novoe-slovo-v-spiske-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/08-dobavit-v-slovar-novoe-slovo-v-spiske-ves.jpg) |  |
| 9 | Новое имя без корейского: через полминуты есть перевод или поле для руки | ✅ прошёл | 30.9 с | [09-novoe-imya-bez-koreyskogo-cherez-polminu](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu.jpg) [09-novoe-imya-bez-koreyskogo-cherez-polminu-ves](iphone/b3-1-s2-2-28-2-30-slovar-imen-ispravil/09-novoe-imya-bez-koreyskogo-cherez-polminu-ves.jpg) | второй язык за 30 с не появился (на стенде живого ИИ нет) |

### ✅ 2-29 «Это тот же…»: в словаре, главе и на древе остался один — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Объединить» → «Да, объединить» | ✅ прошёл | 0.7 с | [01-eto-tot-zhe-ob-edinit-da-ob-edinit](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit.jpg) [01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves.jpg) |  |
| 2 | После перезагрузки в словаре одна запись | ✅ прошёл | 0.1 с | [02-posle-perezagruzki-v-slovare-odna-zapis](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis.jpg) [02-posle-perezagruzki-v-slovare-odna-zapis-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis-ves.jpg) |  |
| 3 | В главе одно имя, оба рассказа целы | ✅ прошёл | 0.3 с | [03-v-glave-odno-imya-oba-rasskaza-cely](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely.jpg) [03-v-glave-odno-imya-oba-rasskaza-cely-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely-ves.jpg) | на экране: ← Оглавление ГЛАВА 1 Корни Два соседа Кузьма Лоскутов чинил лодки. Кузьма Лоскутов играл на гармони. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по поряд |
| 4 | Древо: второго имени нет | ✅ прошёл | 1.8 с | [04-drevo-vtorogo-imeni-net](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net.jpg) [04-drevo-vtorogo-imeni-net-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net-ves.jpg) |  |

### ✅ 2-32 Факты: как в анкете, вернуть, как в рассказе, оставить как есть — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Две карточки в «Фактах» | ✅ прошёл | 0.4 с | [01-dve-kartochki-v-faktah](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/01-dve-kartochki-v-faktah.jpg) [01-dve-kartochki-v-faktah-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/01-dve-kartochki-v-faktah-ves.jpg) | счётчик: 2 |
| 2 | Год рождения: «Как в анкете» — карточка ушла, год прежний | ✅ прошёл | 0.3 с | [02-god-rozhdeniya-kak-v-ankete-kartochka-us](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/02-god-rozhdeniya-kak-v-ankete-kartochka-us.jpg) [02-god-rozhdeniya-kak-v-ankete-kartochka-us-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/02-god-rozhdeniya-kak-v-ankete-kartochka-us-ves.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 3 | «Вернуть вопрос»: снова ждёт ответа | ✅ прошёл | 1.0 с | [03-vernut-vopros-snova-zhdet-otveta](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/03-vernut-vopros-snova-zhdet-otveta.jpg) [03-vernut-vopros-snova-zhdet-otveta-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/03-vernut-vopros-snova-zhdet-otveta-ves.jpg) | сообщение: «Готово — книга пересоберётся.» |
| 4 | «Как в рассказе»: в анкете 1941 | ✅ прошёл | 0.9 с | [04-kak-v-rasskaze-v-ankete-1941](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941.jpg) [04-kak-v-rasskaze-v-ankete-1941-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/04-kak-v-rasskaze-v-ankete-1941-ves.jpg) | сообщение: «Готово — книга пересоберётся.»; на странице книги 1941: есть, 1940: нет |
| 5 | Две главы спорят: «Исправить: …» открывает рассказ | ✅ прошёл | 0.8 с | [05-dve-glavy-sporyat-ispravit-otkryvaet-ras](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras.jpg) [05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/05-dve-glavy-sporyat-ispravit-otkryvaet-ras-ves.jpg) | ссылки: Как в главе «Корни» \| Как в главе «Трудные времена» \| Исправить: «Уштобе, сорок первый» · Корни \| Исправить: «Вагоны» · Трудные времена |
| 6 | «Оставить как есть», потом «Вернуть вопрос» | ✅ прошёл | 1.4 с | [06-ostavit-kak-est-potom-vernut-vopros](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/06-ostavit-kak-est-potom-vernut-vopros.jpg) [06-ostavit-kak-est-potom-vernut-vopros-ves](iphone/b3-1-s2-2-32-fakty-kak-v-ankete-vernut/06-ostavit-kak-est-potom-vernut-vopros-ves.jpg) | сообщение: «Готово — книга пересоберётся.»; сообщение: «Готово — книга пересоберётся.» |

### ✅ 2-36 2-27 Рецепт: послушать, не печатать, вернуть в книгу; читатель — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рецепт голосом до конца | ✅ прошёл | 13.4 с | [01-zapisal-recept-golosom-do-konca](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/01-zapisal-recept-golosom-do-konca.jpg) [01-zapisal-recept-golosom-do-konca-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/01-zapisal-recept-golosom-do-konca-ves.jpg) |  |
| 2 | Страница рецептов | ✅ прошёл | 0.3 с | [02-stranica-receptov](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/02-stranica-receptov.jpg) [02-stranica-receptov-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/02-stranica-receptov-ves.jpg) | рецепт: «кукси» |
| 3 | PDF с рецептом | ✅ прошёл | 0.2 с | [03-pdf-s-receptom](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-s-receptom.jpg) [03-pdf-s-receptom-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-s-receptom-ves.jpg) [03-pdf-str-01](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-05.jpg) [03-pdf-str-06](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/03-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 4 | «Послушать рецепт»: голос звучит | ✅ прошёл | 1.1 с | [04-poslushat-recept-golos-zvuchit](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/04-poslushat-recept-golos-zvuchit.jpg) |  |
| 5 | «Не печатать этот рецепт» | ✅ прошёл | 0.7 с | [05-ne-pechatat-etot-recept](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/05-ne-pechatat-etot-recept.jpg) [05-ne-pechatat-etot-recept-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/05-ne-pechatat-etot-recept-ves.jpg) |  |
| 6 | PDF без рецепта | ✅ прошёл | 0.3 с | [06-pdf-bez-recepta](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-bez-recepta.jpg) [06-pdf-bez-recepta-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-bez-recepta-ves.jpg) [06-pdf-str-01](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/06-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 7 | «Печатать в книге»: вернул | ✅ прошёл | 0.5 с | [07-pechatat-v-knige-vernul](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/07-pechatat-v-knige-vernul.jpg) [07-pechatat-v-knige-vernul-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/07-pechatat-v-knige-vernul-ves.jpg) |  |
| 8 | PDF: рецепт вернулся | ✅ прошёл | 0.2 с | [08-pdf-recept-vernulsya](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-recept-vernulsya.jpg) [08-pdf-recept-vernulsya-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-recept-vernulsya-ves.jpg) [08-pdf-str-01](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-05.jpg) [08-pdf-str-06](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/08-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 9 | Рецепт в PDF: был, пропал, вернулся | ✅ прошёл | 0.0 с |  | «кукси» в PDF: есть → нет → есть |
| 10 | Читатель: рецепт читает, кнопок нет | ✅ прошёл | 0.2 с | [10-chitatel-recept-chitaet-knopok-net](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/10-chitatel-recept-chitaet-knopok-net.jpg) [10-chitatel-recept-chitaet-knopok-net-ves](iphone/b3-1-s2-2-36-2-27-recept-poslushat-ne/10-chitatel-recept-chitaet-knopok-net-ves.jpg) |  |

### ✅ 2-37 Рецепты выключены: адреса, приглашения и карточки нет — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес записи рецепта — «страницы нет» | ✅ прошёл | 0.3 с | [01-adres-zapisi-recepta-stranicy-net](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/01-adres-zapisi-recepta-stranicy-net.jpg) | ответ 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или ве |
| 2 | Страница книги: рецептов нет | ✅ прошёл | 0.3 с | [02-stranica-knigi-receptov-net](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net.jpg) [02-stranica-knigi-receptov-net-ves](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/02-stranica-knigi-receptov-net-ves.jpg) |  |
| 3 | Адрес рецептов и «Решения»: карточки нет | ✅ прошёл | 0.3 с | [03-adres-receptov-i-resheniya-kartochki-net](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/03-adres-receptov-i-resheniya-kartochki-net.jpg) | /recipes: ответ 404 |
| 4 | PDF без рецептов | ✅ прошёл | 0.3 с | [04-pdf-bez-receptov](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-bez-receptov.jpg) [04-pdf-str-01](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-s2-2-37-recepty-vyklyucheny-adres/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 2; PDF: страниц 6 |
| 5 | В PDF нет карточки рецепта | ✅ прошёл | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 5-04 5-05 Полная со страницы книги, второй раз не продаётся — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф и покупки до оплаты | ✅ прошёл | 0.3 с | [01-tarif-i-pokupki-do-oplaty](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/01-tarif-i-pokupki-do-oplaty.jpg) [01-tarif-i-pokupki-do-oplaty-ves](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/01-tarif-i-pokupki-do-oplaty-ves.jpg) |  |
| 2 | Оплатил Полную 16 900 ₸ | ✅ прошёл | 2.0 с | [02-oplatil-polnuyu-16-900](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/02-oplatil-polnuyu-16-900.jpg) [02-oplatil-polnuyu-16-900-ves](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/02-oplatil-polnuyu-16-900-ves.jpg) |  |
| 3 | Страница книги после оплаты | ✅ прошёл | 0.2 с | [03-stranica-knigi-posle-oplaty](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/03-stranica-knigi-posle-oplaty.jpg) [03-stranica-knigi-posle-oplaty-ves](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/03-stranica-knigi-posle-oplaty-ves.jpg) |  |
| 4 | Экран оплаты ещё раз: уже оплачено | ✅ прошёл | 0.2 с | [04-ekran-oplaty-esche-raz-uzhe-oplacheno](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/04-ekran-oplaty-esche-raz-uzhe-oplacheno.jpg) [04-ekran-oplaty-esche-raz-uzhe-oplacheno-ves](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/04-ekran-oplaty-esche-raz-uzhe-oplacheno-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ← Тариф и покупки КНИГА СЕМЬИ Какой будет ваша книга? ПР0 полная iphone 51776580105 Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Оплачено (демо) ✓ · Цифровая · Полная · 16 900 ₸ К книге Цифровая книга Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Уже входит в вашу версию 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная 16 900 ₸ Ваша версия |
| 5 | Та же книга вторым запросом: нового заказа нет | ✅ прошёл | 0.1 с | [05-ta-zhe-kniga-vtorym-zaprosom-novogo-zaka](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/05-ta-zhe-kniga-vtorym-zaprosom-novogo-zaka.jpg) [05-ta-zhe-kniga-vtorym-zaprosom-novogo-zaka-ves](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/05-ta-zhe-kniga-vtorym-zaprosom-novogo-zaka-ves.jpg) | ответ 200: {"orderId":"d0f877b4…","number":2,"status":"paid","amountKzt":16900,"discountKzt":0,"plan":"digital-3","demo":true,"repeated":true,"redirectUrl":null} |
| 6 | 5-09 Версии ниже купить нельзя | ✅ прошёл | 0.4 с | [06-5-09-versii-nizhe-kupit-nel-zya](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/06-5-09-versii-nizhe-kupit-nel-zya.jpg) [06-5-09-versii-nizhe-kupit-nel-zya-ves](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/06-5-09-versii-nizhe-kupit-nel-zya-ves.jpg) |  |

### ✅ 5-06 5-08 Доплата до Полной: 2 000 и 4 000 ₸ — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | После Стандарта: тариф | ✅ прошёл | 0.4 с | [01-posle-standarta-tarif](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/01-posle-standarta-tarif.jpg) [01-posle-standarta-tarif-ves](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/01-posle-standarta-tarif-ves.jpg) |  |
| 2 | Доплатил 2 000 ₸ | ✅ прошёл | 1.9 с | [02-doplatil-2-000](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/02-doplatil-2-000.jpg) [02-doplatil-2-000-ves](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/02-doplatil-2-000-ves.jpg) |  |
| 3 | Книга показана как Полная | ✅ прошёл | 0.1 с | [03-kniga-pokazana-kak-polnaya](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/03-kniga-pokazana-kak-polnaya.jpg) [03-kniga-pokazana-kak-polnaya-ves](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/03-kniga-pokazana-kak-polnaya-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Уже входит в вашу версию 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнит |
| 4 | Короткая: тариф с доплатами | ✅ прошёл | 0.1 с | [04-korotkaya-tarif-s-doplatami](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/04-korotkaya-tarif-s-doplatami.jpg) [04-korotkaya-tarif-s-doplatami-ves](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/04-korotkaya-tarif-s-doplatami-ves.jpg) |  |
| 5 | Доплатил 4 000 ₸ одним заказом | ✅ прошёл | 2.0 с | [05-doplatil-4-000-odnim-zakazom](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/05-doplatil-4-000-odnim-zakazom.jpg) [05-doplatil-4-000-odnim-zakazom-ves](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/05-doplatil-4-000-odnim-zakazom-ves.jpg) |  |
| 6 | Заказов два, книга одна | ✅ прошёл | 0.0 с | [06-zakazov-dva-kniga-odna](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/06-zakazov-dva-kniga-odna.jpg) [06-zakazov-dva-kniga-odna-ves](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/06-zakazov-dva-kniga-odna-ves.jpg) |  |

### ✅ 5-10 5-12 5-45 Печать после цифры: 25 000 и 45 000 ₸, чек — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: печать с зачётом | ✅ прошёл | 0.2 с | [01-tarif-pechat-s-zachetom](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/01-tarif-pechat-s-zachetom.jpg) [01-tarif-pechat-s-zachetom-ves](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/01-tarif-pechat-s-zachetom-ves.jpg) |  |
| 2 | Подарочная: к оплате 45 000 ₸ | ✅ прошёл | 0.1 с | [02-podarochnaya-k-oplate-45-000](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/02-podarochnaya-k-oplate-45-000.jpg) [02-podarochnaya-k-oplate-45-000-ves](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/02-podarochnaya-k-oplate-45-000-ves.jpg) |  |
| 3 | Печать Стандарт: заплатил 25 000 ₸ | ✅ прошёл | 1.9 с | [03-pechat-standart-zaplatil-25-000](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/03-pechat-standart-zaplatil-25-000.jpg) [03-pechat-standart-zaplatil-25-000-ves](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/03-pechat-standart-zaplatil-25-000-ves.jpg) |  |
| 4 | Чек в кабинете: номер, позиции, зачёт, итог | ✅ прошёл | 0.7 с | [04-chek-v-kabinete-nomer-pozicii-zachet-ito](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/04-chek-v-kabinete-nomer-pozicii-zachet-ito.jpg) [04-chek-v-kabinete-nomer-pozicii-zachet-ito-ves](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/04-chek-v-kabinete-nomer-pozicii-zachet-ito-ves.jpg) |  |

### ✅ 5-16 5-20 Вторая книга 11 920 ₸, код общины не складывается, третья полная — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вторая книга: 11 920 ₸ | ✅ прошёл | 0.2 с | [01-vtoraya-kniga-11-920](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/01-vtoraya-kniga-11-920.jpg) [01-vtoraya-kniga-11-920-ves](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/01-vtoraya-kniga-11-920-ves.jpg) |  |
| 2 | Код общины поверх: всё равно 11 920 ₸ | ✅ прошёл | 2.2 с | [02-kod-obschiny-poverh-vse-ravno-11-920](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/02-kod-obschiny-poverh-vse-ravno-11-920.jpg) [02-kod-obschiny-poverh-vse-ravno-11-920-ves](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/02-kod-obschiny-poverh-vse-ravno-11-920-ves.jpg) |  |
| 3 | Заплатил 11 920 ₸ | ✅ прошёл | 0.2 с | [03-zaplatil-11-920](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/03-zaplatil-11-920.jpg) [03-zaplatil-11-920-ves](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/03-zaplatil-11-920-ves.jpg) |  |
| 4 | Третья книга: 14 900 ₸, скидку не обещают | ✅ прошёл | 0.1 с | [04-tret-ya-kniga-14-900-skidku-ne-obeschayu](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/04-tret-ya-kniga-14-900-skidku-ne-obeschayu.jpg) [04-tret-ya-kniga-14-900-skidku-ne-obeschayu-ves](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/04-tret-ya-kniga-14-900-skidku-ne-obeschayu-ves.jpg) |  |
| 5 | 5-42 «Покупки» с двумя книгами | ✅ прошёл | 0.1 с | [05-5-42-pokupki-s-dvumya-knigami](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/05-5-42-pokupki-s-dvumya-knigami.jpg) [05-5-42-pokupki-s-dvumya-knigami-ves](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/05-5-42-pokupki-s-dvumya-knigami-ves.jpg) | Язык сайта: Русский ▾ O ← Мои книги КНИГА СЕМЬИ Покупки Все оплаты по книгам, где вы владелец: книга, состав заказа, сумма и чек. Книга «ПР0 вторая iphone 51776580105» Заказ № EU-8 оплачен Оплачен 25 декабря 2026 г. • Цифровая · Стандарт — 14 900 ₸ Скидка: −2 980 ₸ Сумма: 11 920 ₸ Это демо-оплата — деньги не списывались, чека нет. Тариф и покупки книги Книга «ПР0 первая iphone 51776580105» Заказ № EU-7 оплачен Оплачен 25 декабря 2026 г. • Цифровая · Стандарт — 14 900 ₸ Сумма: 14 900 ₸ Это демо-оплата — деньги не списывались, чека нет. Тариф и покупки книги |

### ✅ 5-17 5-18 Код общины: неверный и 12 665 ₸ — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Неверный код: ошибка, 14 900 ₸ | ✅ прошёл | 2.6 с | [01-nevernyy-kod-oshibka-14-900](iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny/01-nevernyy-kod-oshibka-14-900.jpg) [01-nevernyy-kod-oshibka-14-900-ves](iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny/01-nevernyy-kod-oshibka-14-900-ves.jpg) |  Цифровая книга Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная 16 900 ₸ 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, и о традициях семьи Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Глава «Внуки спрашивают» Глава «Голоса семьи» Печатная книга — от 39 900 ₸ Код общины или промокод Код общины (если есть) Применить Код не подошёл — проверьте, пожалуйста, написание Промокод Применить Промокод не складывается с другими скидками — остаётся бо́льшая |
| 2 | Код АКНЦ: 12 665 ₸ | ✅ прошёл | 2.1 с | [02-kod-aknc-12-665](iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny/02-kod-aknc-12-665.jpg) [02-kod-aknc-12-665-ves](iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny/02-kod-aknc-12-665-ves.jpg) |  |
| 3 | Заплатил 12 665 ₸ | ✅ прошёл | 1.7 с | [03-zaplatil-12-665](iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny/03-zaplatil-12-665.jpg) [03-zaplatil-12-665-ves](iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny/03-zaplatil-12-665-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 5-19 Книга центра: печать 33 915 и 50 915 ₸ без кода — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: печать со скидкой центра | ✅ прошёл | 0.2 с | [01-tarif-pechat-so-skidkoy-centra](iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91/01-tarif-pechat-so-skidkoy-centra.jpg) [01-tarif-pechat-so-skidkoy-centra-ves](iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91/01-tarif-pechat-so-skidkoy-centra-ves.jpg) |  |
| 2 | Цифра | ✅ прошёл | 0.1 с | [02-cifra](iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91/02-cifra.jpg) [02-cifra-ves](iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91/02-cifra-ves.jpg) | Стандарт цифра: 12 665 ₸; 15 % 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, и о традициях семьи Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Глава «Внуки спрашивают» Глава «Голоса семьи» Печатная книга — от 33 915 ₸ Код общины или промокод Код общины (если есть) Применить Код АКНЦ подставлен: −15 % Промокод Применить Промокод не складывается с другими скидками — остаётся бо́льшая. Коды на 100 % работают после входа по почте. Подарок и что появится позже Языки книги, аудиокнига и сказка → Код общины −2 235 ₸ Итого 12 665 ₸ Оплатить (демо) Демо: деньги не списываются |
| 3 | Подарочная: заплатил 50 915 ₸ | ✅ прошёл | 1.9 с | [03-podarochnaya-zaplatil-50-915](iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91/03-podarochnaya-zaplatil-50-915.jpg) [03-podarochnaya-zaplatil-50-915-ves](iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91/03-podarochnaya-zaplatil-50-915-ves.jpg) |  |

### ✅ 5-21 5-22 5-26 Промокод по ссылке: 11 920 ₸, второй раз не действует — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка с кодом ведёт на главную | ✅ прошёл | 0.3 с | [01-ssylka-s-kodom-vedet-na-glavnuyu](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/01-ssylka-s-kodom-vedet-na-glavnuyu.jpg) [01-ssylka-s-kodom-vedet-na-glavnuyu-ves](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/01-ssylka-s-kodom-vedet-na-glavnuyu-ves.jpg) |  |
| 2 | Код подставлен: −2 980, к оплате 11 920 ₸ | ✅ прошёл | 0.4 с | [02-kod-podstavlen-2-980-k-oplate-11-920](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/02-kod-podstavlen-2-980-k-oplate-11-920.jpg) [02-kod-podstavlen-2-980-k-oplate-11-920-ves](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/02-kod-podstavlen-2-980-k-oplate-11-920-ves.jpg) |  |
| 3 | Заплатил 11 920 ₸ | ✅ прошёл | 1.7 с | [03-zaplatil-11-920](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/03-zaplatil-11-920.jpg) [03-zaplatil-11-920-ves](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/03-zaplatil-11-920-ves.jpg) |  |
| 4 | Тот же код на второй книге | ✅ прошёл | 0.5 с | [04-tot-zhe-kod-na-vtoroy-knige](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/04-tot-zhe-kod-na-vtoroy-knige.jpg) [04-tot-zhe-kod-na-vtoroy-knige-ves](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/04-tot-zhe-kod-na-vtoroy-knige-ves.jpg) | строка: Код не подошёл; итог 31 920 ₸ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ❌ 5-23 5-24 П-27 Кривая ссылка промокода и шесть неверных кодов — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка с кодом NOPE0000 | ✅ прошёл | 0.5 с | [01-ssylka-s-kodom-nope0000](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/01-ssylka-s-kodom-nope0000.jpg) [01-ssylka-s-kodom-nope0000-ves](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/01-ssylka-s-kodom-nope0000-ves.jpg) | NOPE0000: 200 → / |
| 2 | Ссылка с кодом %25 | ❌ упал | 0.0 с | [02-ssylka-s-kodom-25-upal](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/02-ssylka-s-kodom-25-upal.jpg) | %25: 500 → /checkout/promo/%25 |
| 3 | Ссылка с кодом %E0%A4%A | ❌ упал | 0.0 с | [03-ssylka-s-kodom-e0-a4-a-upal](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/03-ssylka-s-kodom-e0-a4-a-upal.jpg) | %E0%A4%A: 500 → /checkout/promo/%E0%A4%A |
| 4 | Ссылка с кодом %D0%B7%D0%B8%D0%BC%D0%B0 | ✅ прошёл | 0.1 с | [04-ssylka-s-kodom-d0-b7-d0-b8-d0-bc-d0-b0](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/04-ssylka-s-kodom-d0-b7-d0-b8-d0-bc-d0-b0.jpg) [04-ssylka-s-kodom-d0-b7-d0-b8-d0-bc-d0-b0-ves](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/04-ssylka-s-kodom-d0-b7-d0-b8-d0-bc-d0-b0-ves.jpg) | %D0%B7%D0%B8%D0%BC%D0%B0: 200 → / |
| 5 | Оплата: цена полная | ✅ прошёл | 0.2 с | [05-oplata-cena-polnaya](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/05-oplata-cena-polnaya.jpg) [05-oplata-cena-polnaya-ves](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/05-oplata-cena-polnaya-ves.jpg) |  |
| 6 | Шесть неверных кодов: просят подождать | ✅ прошёл | 9.2 с | [06-shest-nevernyh-kodov-prosyat-podozhdat](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/06-shest-nevernyh-kodov-prosyat-podozhdat.jpg) [06-shest-nevernyh-kodov-prosyat-podozhdat-ves](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/06-shest-nevernyh-kodov-prosyat-podozhdat-ves.jpg) | Код не подошёл \| Код не подошёл \| Код не подошёл \| Код не подошёл \| Слишком много попыток — попробуйте, пожалуйста, через 10 минут \| Слишком много попыток — попробуйте, пожалуйста, через 10 минут \| Слишком много попыток — попробуйте, пожалуйста, через 10 минут |

Сайт сообщал:
- ответ 500: GET /checkout/promo/%25
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- ответ 500: GET /checkout/promo/%E0%A4%A
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 5-25 5-32 Промокод у второй книги и подарочный код в обычном поле — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-25-5-32-promokod-u-vtoroy-kn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Скидка второй книги больше: код не нужен | ✅ прошёл | 0.6 с | [01-skidka-vtoroy-knigi-bol-she-kod-ne-nuzhe](iphone/b3-1-s5-5-25-5-32-promokod-u-vtoroy-kn/01-skidka-vtoroy-knigi-bol-she-kod-ne-nuzhe.jpg) [01-skidka-vtoroy-knigi-bol-she-kod-ne-nuzhe-ves](iphone/b3-1-s5-5-25-5-32-promokod-u-vtoroy-kn/01-skidka-vtoroy-knigi-bol-she-kod-ne-nuzhe-ves.jpg) | У вас уже скидка больше — оставили её |
| 2 | Подарочный код в поле промокода | ✅ прошёл | 0.6 с | [02-podarochnyy-kod-v-pole-promokoda](iphone/b3-1-s5-5-25-5-32-promokod-u-vtoroy-kn/02-podarochnyy-kod-v-pole-promokoda.jpg) [02-podarochnyy-kod-v-pole-promokoda-ves](iphone/b3-1-s5-5-25-5-32-promokod-u-vtoroy-kn/02-podarochnyy-kod-v-pole-promokoda-ves.jpg) | Это подарочный код. Активировать подарок → |

### ✅ 5-28 5-30 5-31 Подарок 100 % для одной из двух книг — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран подарка: выбор книги | ✅ прошёл | 0.4 с | [01-ekran-podarka-vybor-knigi](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/01-ekran-podarka-vybor-knigi.jpg) [01-ekran-podarka-vybor-knigi-ves](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/01-ekran-podarka-vybor-knigi-ves.jpg) |  |
| 2 | Проверил код | ✅ прошёл | 0.1 с | [02-proveril-kod](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/02-proveril-kod.jpg) [02-proveril-kod-ves](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/02-proveril-kod-ves.jpg) |  |
| 3 | Активировал | ✅ прошёл | 0.1 с | [03-aktiviroval](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/03-aktiviroval.jpg) |  |
| 4 | Заказ 0 ₸ только у выбранной книги | ✅ прошёл | 0.0 с | [04-zakaz-0-tol-ko-u-vybrannoy-knigi](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/04-zakaz-0-tol-ko-u-vybrannoy-knigi.jpg) |  |
| 5 | «Покупки»: заказ на 0 ₸ | ✅ прошёл | 0.1 с | [05-pokupki-zakaz-na-0](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/05-pokupki-zakaz-na-0.jpg) [05-pokupki-zakaz-na-0-ves](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/05-pokupki-zakaz-na-0-ves.jpg) | Язык сайта: Русский ▾ O ← Мои книги КНИГА СЕМЬИ Покупки Все оплаты по книгам, где вы владелец: книга, состав заказа, сумма и чек. Книга «ПР0 вторая iphone 51776580105» Заказ № EU-17 оплачен Оплачен 25 декабря 2026 г. • Цифровая · Стандарт — 14 900 ₸ Скидка: −14 900 ₸ Сумма: 0 ₸ Отправить чек на почту Тариф и покупки книги |
| 6 | Книга уже есть: подарок не тратится | ✅ прошёл | 0.4 с | [06-kniga-uzhe-est-podarok-ne-tratitsya](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/06-kniga-uzhe-est-podarok-ne-tratitsya.jpg) [06-kniga-uzhe-est-podarok-ne-tratitsya-ves](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/06-kniga-uzhe-est-podarok-ne-tratitsya-ves.jpg) |  |
| 7 | Использованный код не подходит | ✅ прошёл | 0.4 с | [07-ispol-zovannyy-kod-ne-podhodit](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/07-ispol-zovannyy-kod-ne-podhodit.jpg) [07-ispol-zovannyy-kod-ne-podhodit-ves](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/07-ispol-zovannyy-kod-ne-podhodit-ves.jpg) | Код не подошёл |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 5-29 5-27 5-02 Подарок без входа; выключенные флаги промокода и версий — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарок без входа: зовут войти | ✅ прошёл | 0.3 с | [01-podarok-bez-vhoda-zovut-voyti](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/01-podarok-bez-vhoda-zovut-voyti.jpg) [01-podarok-bez-vhoda-zovut-voyti-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/01-podarok-bez-vhoda-zovut-voyti-ves.jpg) |  |
| 2 | Код без входа: подарок не активируется | ✅ прошёл | 2.1 с | [02-kod-bez-vhoda-podarok-ne-aktiviruetsya](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/02-kod-bez-vhoda-podarok-ne-aktiviruetsya.jpg) [02-kod-bez-vhoda-podarok-ne-aktiviruetsya-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/02-kod-bez-vhoda-podarok-ne-aktiviruetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ · ПОДАРОК Активировать подарок Введите код подарка — книга откроется без оплаты. Подарок будет для этой книги: «ПР0 без входа iphone 51776580105». Подарки активируются после входа по почте. Войти → Код подарка Проверить Код не подошёл Активировать подарок ← К выбору книги |
| 3 | Промокоды выключены: строки нет, оплата идёт | ✅ прошёл | 0.7 с | [03-promokody-vyklyucheny-stroki-net-oplata](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata.jpg) [03-promokody-vyklyucheny-stroki-net-oplata-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/03-promokody-vyklyucheny-stroki-net-oplata-ves.jpg) |  |
| 4 | Оплатил без промокода | ✅ прошёл | 1.9 с | [04-oplatil-bez-promokoda](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda.jpg) [04-oplatil-bez-promokoda-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/04-oplatil-bez-promokoda-ves.jpg) |  |
| 5 | Версии выключены: карточек нет | ✅ прошёл | 0.2 с | [05-versii-vyklyucheny-kartochek-net](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net.jpg) [05-versii-vyklyucheny-kartochek-net-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/05-versii-vyklyucheny-kartochek-net-ves.jpg) |  |
| 6 | Тариф без карточек версий | ✅ прошёл | 0.2 с | [06-tarif-bez-kartochek-versiy](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy.jpg) [06-tarif-bez-kartochek-versiy-ves](iphone/b3-1-p5-5-29-5-27-5-02-podarok-bez-vho/06-tarif-bez-kartochek-versiy-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 5-35 5-37 5-38 Страница банка, уведомления и сверка — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница банка: 14 900 ₸ | ✅ прошёл | 0.2 с | [01-stranica-banka-14-900](iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka/01-stranica-banka-14-900.jpg) |  |
| 2 | Вернулся без оплаты | ✅ прошёл | 0.2 с | [02-vernulsya-bez-oplaty](iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka/02-vernulsya-bez-oplaty.jpg) [02-vernulsya-bez-oplaty-ves](iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka/02-vernulsya-bez-oplaty-ves.jpg) |  |
| 3 | Оплатил на странице банка | ✅ прошёл | 0.4 с | [03-oplatil-na-stranice-banka](iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka/03-oplatil-na-stranice-banka.jpg) [03-oplatil-na-stranice-banka-ves](iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka/03-oplatil-na-stranice-banka-ves.jpg) |  |
| 4 | Неверная подпись: 400, прав нет | ✅ прошёл | 0.0 с |  |  |
| 5 | Чужая сумма: 400, прав нет | ✅ прошёл | 0.0 с |  | 400 {"ok":false,"code":"amount_mismatch"} |
| 6 | Верное дважды: права одни | ✅ прошёл | 0.0 с |  | 200 {"ok":true,"status":"paid","duplicate":false} \| 200 {"ok":true,"status":"paid","duplicate":true} \| прав 1 |
| 7 | Сверка раз в 5 минут: оплаченный открыт, суточный истёк | ✅ прошёл | 0.3 с |  | tick 200 |

### ✅ 5-41 5-43 5-47 Чужие роли: не платят, не видят покупок, не возвращают — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | editor: экран оплаты без кнопки | ✅ прошёл | 0.2 с | [01-editor-ekran-oplaty-bez-knopki](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/01-editor-ekran-oplaty-bez-knopki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 роли iphone 51776580105 Оплату делает владелец книги. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | editor: сервер отказал, заказа нет | ✅ прошёл | 0.0 с |  |  |
| 3 | editor: «Покупки» без чужих заказов | ✅ прошёл | 0.1 с | [03-editor-pokupki-bez-chuzhih-zakazov](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/03-editor-pokupki-bez-chuzhih-zakazov.jpg) | Язык сайта: Русский ▾ O ← Мои книги КНИГА СЕМЬИ Покупки Все оплаты по книгам, где вы владелец: книга, состав заказа, сумма и чек. Покупок пока нет. Когда вы оплатите книгу или дополнение, заказ появится здесь. Книги, где вы соавтор или читатель, оплачивает их владелец — его покупок здесь нет. |
| 4 | editor: в кабинете книги нет возврата | ✅ прошёл | 0.1 с | [04-editor-v-kabinete-knigi-net-vozvrata](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/04-editor-v-kabinete-knigi-net-vozvrata.jpg) [04-editor-v-kabinete-knigi-net-vozvrata-ves](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/04-editor-v-kabinete-knigi-net-vozvrata-ves.jpg) |  |
| 5 | viewer: экран оплаты без кнопки | ✅ прошёл | 0.2 с | [05-viewer-ekran-oplaty-bez-knopki](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/05-viewer-ekran-oplaty-bez-knopki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 роли iphone 51776580105 Оплату делает владелец книги. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 6 | viewer: сервер отказал, заказа нет | ✅ прошёл | 0.0 с |  |  |
| 7 | viewer: «Покупки» без чужих заказов | ✅ прошёл | 0.1 с | [07-viewer-pokupki-bez-chuzhih-zakazov](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/07-viewer-pokupki-bez-chuzhih-zakazov.jpg) | Язык сайта: Русский ▾ O ← Мои книги КНИГА СЕМЬИ Покупки Все оплаты по книгам, где вы владелец: книга, состав заказа, сумма и чек. Покупок пока нет. Когда вы оплатите книгу или дополнение, заказ появится здесь. Книги, где вы соавтор или читатель, оплачивает их владелец — его покупок здесь нет. |
| 8 | viewer: в кабинете книги нет возврата | ✅ прошёл | 0.1 с | [08-viewer-v-kabinete-knigi-net-vozvrata](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/08-viewer-v-kabinete-knigi-net-vozvrata.jpg) [08-viewer-v-kabinete-knigi-net-vozvrata-ves](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/08-viewer-v-kabinete-knigi-net-vozvrata-ves.jpg) |  |

### ✅ 5-46 5-48 5-49 Заявка без причины, часть 5 000 ₸, возврат сказки · ещё раз — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Покупки» до первой оплаты | ✅ прошёл | 0.2 с | [01-pokupki-do-pervoy-oplaty](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/01-pokupki-do-pervoy-oplaty.jpg) |  |
| 2 | Без причины заявка не уходит | ✅ прошёл | 1.9 с | [02-bez-prichiny-zayavka-ne-uhodit](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit.jpg) [02-bez-prichiny-zayavka-ne-uhodit-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/02-bez-prichiny-zayavka-ne-uhodit-ves.jpg) |  |
| 3 | С причиной заявка ушла | ✅ прошёл | 0.2 с | [03-s-prichinoy-zayavka-ushla](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla.jpg) [03-s-prichinoy-zayavka-ushla-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/03-s-prichinoy-zayavka-ushla-ves.jpg) |  |
| 4 | Команда вернула 5 000 ₸ | ✅ прошёл | 1.7 с | [04-komanda-vernula-5-000](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000.jpg) [04-komanda-vernula-5-000-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/04-komanda-vernula-5-000-ves.jpg) | Заказ № 3: возвращено 5000 ₸ из 14900 ₸, права остаются |
| 5 | Больше остатка вернуть нельзя | ✅ прошёл | 20.8 с | [05-bol-she-ostatka-vernut-nel-zya](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya.jpg) [05-bol-she-ostatka-vernut-nel-zya-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/05-bol-she-ostatka-vernut-nel-zya-ves.jpg) | форма не пустила: page.waitForURL: Timeout 20000ms exceeded. =========================== logs ==== |
| 6 | У семьи «возвращена часть», книга открыта | ✅ прошёл | 0.5 с | [06-u-sem-i-vozvraschena-chast-kniga-otkryta](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta.jpg) [06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/06-u-sem-i-vozvraschena-chast-kniga-otkryta-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша верси; покупка сказки: 200 {"kind":"tale2","threshold":{"sections":7,"needSections":4,"stories":14,"needStories":12,"open":true},"access":{"open":true,"source":"purchase","rewritesLeft":1 |
| 7 | Возврат сказки 6 900 ₸, книга осталась | ✅ прошёл | 1.6 с | [07-vozvrat-skazki-6-900-kniga-ostalas](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas.jpg) [07-vozvrat-skazki-6-900-kniga-ostalas-ves](iphone/b3-1-p5-5-46-5-48-5-49-zayavka-bez-pri/07-vozvrat-skazki-6-900-kniga-ostalas-ves.jpg) | Заказ № 6: возврат проведён, права сняты |

### ✅ 5-50 Зачтённую книгу вернуть нельзя — iPhone, вертикально

Роль: команда · папка `iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие формы возврата видит команда | ✅ прошёл | 21.1 с | [01-kakie-formy-vozvrata-vidit-komanda](iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda.jpg) [01-kakie-formy-vozvrata-vidit-komanda-ves](iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut/01-kakie-formy-vozvrata-vidit-komanda-ves.jpg) | формы возврата Стандарта на карточке нет, пока оплачена печать |
| 2 | Возврат Стандарта: отказ с номером печати | ✅ прошёл | 1.2 с | [02-vozvrat-standarta-otkaz-s-nomerom-pechat](iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat.jpg) [02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves](iphone/b3-1-p5-5-50-zachtennuyu-knigu-vernut/02-vozvrat-standarta-otkaz-s-nomerom-pechat-ves.jpg) | отказ: Эта покупка зачтена в заказе № 5 — сначала верните его, потом этот |

### ✅ 5-51 5-52 5-34 Возврат первой книги с вычетом, потом второй — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Семья видит вычет до заявки | ✅ прошёл | 0.3 с | [01-sem-ya-vidit-vychet-do-zayavki](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/01-sem-ya-vidit-vychet-do-zayavki.jpg) [01-sem-ya-vidit-vychet-do-zayavki-ves](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/01-sem-ya-vidit-vychet-do-zayavki-ves.jpg) |  |
| 2 | Команда без отметки: сначала сумма | ✅ прошёл | 1.5 с | [02-komanda-bez-otmetki-snachala-summa](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/02-komanda-bez-otmetki-snachala-summa.jpg) [02-komanda-bez-otmetki-snachala-summa-ves](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/02-komanda-bez-otmetki-snachala-summa-ves.jpg) | отказ: Заказ № 25 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 26). Согласны — отметьте «Скидку проверил» и нажмите ещё раз. |
| 3 | С отметкой: вернули 11 920 ₸ | ✅ прошёл | 1.3 с | [03-s-otmetkoy-vernuli-11-920](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/03-s-otmetkoy-vernuli-11-920.jpg) [03-s-otmetkoy-vernuli-11-920-ves](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/03-s-otmetkoy-vernuli-11-920-ves.jpg) | Заказ № 25: возвращено 11920 ₸ из 14900 ₸, удержана скидка второй книги, права сняты |
| 4 | Вернули вторую: дослали удержанное | ✅ прошёл | 1.6 с | [04-vernuli-vtoruyu-doslali-uderzhannoe](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/04-vernuli-vtoruyu-doslali-uderzhannoe.jpg) [04-vernuli-vtoruyu-doslali-uderzhannoe-ves](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/04-vernuli-vtoruyu-doslali-uderzhannoe-ves.jpg) | Заказ № 26: возврат проведён, права сняты |
| 5 | У семьи в «Покупках» | ✅ прошёл | 0.1 с | [05-u-sem-i-v-pokupkah](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/05-u-sem-i-v-pokupkah.jpg) [05-u-sem-i-v-pokupkah-ves](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/05-u-sem-i-v-pokupkah-ves.jpg) | Язык сайта: Русский ▾ O ← Мои книги КНИГА СЕМЬИ Покупки Все оплаты по книгам, где вы владелец: книга, состав заказа, сумма и чек. Книга «ПР0 вторая iphone 51776580105» Заказ № EU-26 деньги возвращены Оплачен 25 декабря 2026 г. • Цифровая · Стандарт — 14 900 ₸ Скидка: −2 980 ₸ Сумма: 11 920 ₸ Возвращено: 11 920 ₸ Это демо-оплата — деньги не списывались, чека нет. Тариф и покупки книги Книга «ПР0 первая iphone 51776580105» Заказ № EU-25 деньги возвращены Оплачен 25 декабря 2026 г. • Цифровая · Стандарт — 14 900 ₸ Сумма: 14 900 ₸ Возвращено: 14 900 ₸ Это демо-оплата — деньги не списывались, чека  |

### ✅ 5-55 Докупить язык: 4 900 ₸ и заказ в «Покупках» — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран языка | ✅ прошёл | 0.4 с | [01-ekran-yazyka](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/01-ekran-yazyka.jpg) [01-ekran-yazyka-ves](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/01-ekran-yazyka-ves.jpg) |  |
| 2 | Заплатил 4 900 ₸ | ✅ прошёл | 1.7 с | [02-zaplatil-4-900](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/02-zaplatil-4-900.jpg) [02-zaplatil-4-900-ves](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/02-zaplatil-4-900-ves.jpg) |  |
| 3 | Заказ виден в «Покупках» | ✅ прошёл | 0.1 с | [03-zakaz-viden-v-pokupkah](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/03-zakaz-viden-v-pokupkah.jpg) [03-zakaz-viden-v-pokupkah-ves](iphone/b3-1-p5-5-55-dokupit-yazyk-4-900-i-zak/03-zakaz-viden-v-pokupkah-ves.jpg) |  |

### ✅ 6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Можно купить: «Сказки и истории» | ✅ прошёл | 0.7 с | [01-mozhno-kupit-skazki-i-istorii](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii.jpg) [01-mozhno-kupit-skazki-i-istorii-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/01-mozhno-kupit-skazki-i-istorii-ves.jpg) |  |
| 2 | Куплена и подарок открыт | ✅ прошёл | 1.6 с | [02-kuplena-i-podarok-otkryt](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt.jpg) [02-kuplena-i-podarok-otkryt-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/02-kuplena-i-podarok-otkryt-ves.jpg) |  |
| 3 | Сказка готова | ✅ прошёл | 0.1 с | [03-skazka-gotova](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova.jpg) [03-skazka-gotova-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/03-skazka-gotova-ves.jpg) | Детям от 4–5 лет · 6 900 ₸ оформлена Сказка Свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц, обложка и мораль. Открыть сказку Что внутри |
| 4 | Старый адрес ведёт на нужную сказку | ✅ прошёл | 0.4 с | [04-staryy-adres-vedet-na-nuzhnuyu-skazku](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku.jpg) [04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/04-staryy-adres-vedet-na-nuzhnuyu-skazku-ves.jpg) |  |
| 5 | 6-05 Без флага: допы | ✅ прошёл | 0.2 с | [05-6-05-bez-flaga-dopy](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy.jpg) [05-6-05-bez-flaga-dopy-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/05-6-05-bez-flaga-dopy-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ← К книге Дополнения Здесь всё, что уже есть у вашей книги: купленное и подарки. Пока здесь пусто. Когда вы выберете книгу или что-то добавите к ней, всё появится здесь. Аудиокнига Язык — русский, две дорожки: живой голос рассказчика с вопросами и книга вслух — диктор читает текст по главам. Оформить аудиокнигу · 6 900 ₸ Тариф и покупки ← Сказки и истор |
| 6 | 6-05 /tale2 ведёт на допы, «История» работает | ✅ прошёл | 0.3 с | [06-6-05-tale2-vedet-na-dopy-istoriya-rabota](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/06-6-05-tale2-vedet-na-dopy-istoriya-rabota.jpg) [06-6-05-tale2-vedet-na-dopy-istoriya-rabota-ves](iphone/b3-1-p6-6-05-6-17-skazki-iz-knigi-star/06-6-05-tale2-vedet-na-dopy-istoriya-rabota-ves.jpg) | адрес после /tale2: /extras/… |

### ✅ 6-06 6-07 6-08 6-11 Купил Сказку, снял внука, написал, переписал один раз — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: сказку можно оформить | ✅ прошёл | 0.5 с | [01-tarif-skazku-mozhno-oformit](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/01-tarif-skazku-mozhno-oformit.jpg) [01-tarif-skazku-mozhno-oformit-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/01-tarif-skazku-mozhno-oformit-ves.jpg) |  |
| 2 | Нажал «Оформить» дважды подряд: одно списание 6 900 ₸ | ✅ прошёл | 0.2 с | [02-nazhal-oformit-dvazhdy-podryad-odno-spis](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/02-nazhal-oformit-dvazhdy-podryad-odno-spis.jpg) [02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves.jpg) | заказов: paid 6900 |
| 3 | Страница сказки: кому и финал | ✅ прошёл | 0.1 с | [03-stranica-skazki-komu-i-final](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/03-stranica-skazki-komu-i-final.jpg) [03-stranica-skazki-komu-i-final-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/03-stranica-skazki-komu-i-final-ves.jpg) |  |
| 4 | Снял галочку с Тимура | ✅ прошёл | 0.0 с | [04-snyal-galochku-s-timura](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/04-snyal-galochku-s-timura.jpg) [04-snyal-galochku-s-timura-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/04-snyal-galochku-s-timura-ves.jpg) |  |
| 5 | Сказка пишется | ✅ прошёл | 0.8 с | [05-skazka-pishetsya](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/05-skazka-pishetsya.jpg) [05-skazka-pishetsya-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/05-skazka-pishetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Рисуем картинки: 8 из 11 СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Алина Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он  |
| 6 | Сказка готова | ✅ прошёл | 4.0 с | [06-skazka-gotova](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/06-skazka-gotova.jpg) [06-skazka-gotova-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/06-skazka-gotova-ves.jpg) |  |
| 7 | 10 страниц, обложка и мораль; посвящение только Алине | ✅ прошёл | 0.0 с | [07-10-stranic-oblozhka-i-moral-posvyascheni](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/07-10-stranic-oblozhka-i-moral-posvyascheni.jpg) [07-10-stranic-oblozhka-i-moral-posvyascheni-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/07-10-stranic-oblozhka-i-moral-posvyascheni-ves.jpg) |  |
| 8 | Листаю до страницы 3 | ✅ прошёл | 1.4 с | [08-listayu-do-stranicy-3](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/08-listayu-do-stranicy-3.jpg) [08-listayu-do-stranicy-3-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/08-listayu-do-stranicy-3-ves.jpg) |  |
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ✅ прошёл | 6.4 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-ves.jpg) | картинок в хранилище: 11 |
| 10 | Переписать: спрашивает «точно?» | ✅ прошёл | 0.1 с | [10-perepisat-sprashivaet-tochno](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/10-perepisat-sprashivaet-tochno.jpg) [10-perepisat-sprashivaet-tochno-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/10-perepisat-sprashivaet-tochno-ves.jpg) | ырастешь, эту сказку расскажешь уже ты. 10 / 10 ЧЕМУ УЧИТ ЭТА СКАЗКА Кто умеет ждать и делиться, тот нигде не останется один. Конец ← → Скачать PDF · A5 Скачать PDF · A4 PDF — на выбранном языке. Картинки одни на все языки — меняется только текст. Для кого сказка? Отметьте внуков — сказка обратится к ним по имени Алина Тимур Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо. В конце сказать: «эта девочка — твоя бабушка» Поменяли внуков или финал — это попадёт в сказку, если написать её заново. Можно переписать ещё 1 раз — заново и текст, и картинки. Точно написать заново? Эта версия сказки не сохранится. Оставить как есть Да, написать заново ← Сказки и истории К книге семьи |
| 11 | Подтвердил: сказка переписана, права кончились | ✅ прошёл | 3.2 с | [11-podtverdil-skazka-perepisana-prava-konch](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/11-podtverdil-skazka-perepisana-prava-konch.jpg) [11-podtverdil-skazka-perepisana-prava-konch-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/11-podtverdil-skazka-perepisana-prava-konch-ves.jpg) |  |
| 12 | Второй раз нельзя: «эта версия окончательная», кнопки нет | ✅ прошёл | 0.5 с | [12-vtoroy-raz-nel-zya-eta-versiya-okonchate](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/12-vtoroy-raz-nel-zya-eta-versiya-okonchate.jpg) [12-vtoroy-raz-nel-zya-eta-versiya-okonchate-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/12-vtoroy-raz-nel-zya-eta-versiya-okonchate-ves.jpg) |  |

### ✅ 6-09 Сбой ИИ посреди сказки, «Попробовать ещё раз» — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка не получилась: понятно, что делать | ✅ прошёл | 0.2 с | [01-skazka-ne-poluchilas-ponyatno-chto-delat](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/01-skazka-ne-poluchilas-ponyatno-chto-delat.jpg) [01-skazka-ne-poluchilas-ponyatno-chto-delat-ves](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/01-skazka-ne-poluchilas-ponyatno-chto-delat-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Для кого сказка? Отметьте внуков — сказка обратится к ним по имени Алина Тимур Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо. В конце сказать: «эта девочка — твоя бабушка» Попробовать ещё раз Сказка не получилась — нажмите «Попробовать ещё раз». ← Сказки и истории К книге семьи |
| 2 | Нажал «Попробовать ещё раз»: сказка готова | ✅ прошёл | 3.2 с | [02-nazhal-poprobovat-esche-raz-skazka-gotov](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/02-nazhal-poprobovat-esche-raz-skazka-gotov.jpg) [02-nazhal-poprobovat-esche-raz-skazka-gotov-ves](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/02-nazhal-poprobovat-esche-raz-skazka-gotov-ves.jpg) |  |
| 3 | Попытка «заново» цела, второй раз не платили | ✅ прошёл | 0.0 с | [03-popytka-zanovo-cela-vtoroy-raz-ne-platil](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/03-popytka-zanovo-cela-vtoroy-raz-ne-platil.jpg) [03-popytka-zanovo-cela-vtoroy-raz-ne-platil-ves](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/03-popytka-zanovo-cela-vtoroy-raz-ne-platil-ves.jpg) | осталось переписываний: 1 |
| 4 | Сбой при «Написать заново»: прежняя сказка на месте, попытка вернулась | ✅ прошёл | 0.3 с | [04-sboy-pri-napisat-zanovo-prezhnyaya-skazk](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/04-sboy-pri-napisat-zanovo-prezhnyaya-skazk.jpg) [04-sboy-pri-napisat-zanovo-prezhnyaya-skazk-ves](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/04-sboy-pri-napisat-zanovo-prezhnyaya-skazk-ves.jpg) | шаг со сбоем: 409 {"error":"not_ready","message":"Сказка не получилась — нажмите «Попробовать ещё раз»."} |

### ✅ 6-10 Закрыл вкладку, сказка дописалась сама — iPhone, вертикально

Роль: система · папка `iphone/b3-1-p6-6-10-zakryl-vkladku-skazka-dop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вкладка закрыта: ждём расписание | ✅ прошёл | 125.9 с |  | тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; writing {"next":"text","clean":false,"tries":0,"people":{"packs":["g; тик 200; ready {} |
| 2 | Вернулся: сказка готова, начинать заново не нужно | ✅ прошёл | 3.5 с | [02-vernulsya-skazka-gotova-nachinat-zanovo](iphone/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo.jpg) [02-vernulsya-skazka-gotova-nachinat-zanovo-ves](iphone/b3-1-p6-6-10-zakryl-vkladku-skazka-dop/02-vernulsya-skazka-gotova-nachinat-zanovo-ves.jpg) |  |

### ✅ 6-11 Картинка из набора: «Нарисовать свою» · ещё раз — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: сказку можно оформить | ✅ прошёл | 0.6 с | [01-tarif-skazku-mozhno-oformit](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/01-tarif-skazku-mozhno-oformit.jpg) [01-tarif-skazku-mozhno-oformit-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/01-tarif-skazku-mozhno-oformit-ves.jpg) |  |
| 2 | Нажал «Оформить» дважды подряд: одно списание 6 900 ₸ | ✅ прошёл | 0.2 с | [02-nazhal-oformit-dvazhdy-podryad-odno-spis](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/02-nazhal-oformit-dvazhdy-podryad-odno-spis.jpg) [02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves.jpg) | заказов: paid 6900 |
| 3 | Страница сказки: кому и финал | ✅ прошёл | 0.2 с | [03-stranica-skazki-komu-i-final](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/03-stranica-skazki-komu-i-final.jpg) [03-stranica-skazki-komu-i-final-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/03-stranica-skazki-komu-i-final-ves.jpg) |  |
| 4 | Снял галочку с Тимура | ✅ прошёл | 0.1 с | [04-snyal-galochku-s-timura](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/04-snyal-galochku-s-timura.jpg) [04-snyal-galochku-s-timura-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/04-snyal-galochku-s-timura-ves.jpg) |  |
| 5 | Сказка пишется | ✅ прошёл | 0.8 с | [05-skazka-pishetsya](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/05-skazka-pishetsya.jpg) [05-skazka-pishetsya-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/05-skazka-pishetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Алина Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет |
| 6 | Сказка готова | ✅ прошёл | 4.0 с | [06-skazka-gotova](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/06-skazka-gotova.jpg) [06-skazka-gotova-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/06-skazka-gotova-ves.jpg) |  |
| 7 | 10 страниц, обложка и мораль; посвящение только Алине | ✅ прошёл | 0.0 с | [07-10-stranic-oblozhka-i-moral-posvyascheni](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/07-10-stranic-oblozhka-i-moral-posvyascheni.jpg) [07-10-stranic-oblozhka-i-moral-posvyascheni-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/07-10-stranic-oblozhka-i-moral-posvyascheni-ves.jpg) |  |
| 8 | Листаю до страницы 3 | ✅ прошёл | 1.6 с | [08-listayu-do-stranicy-3](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/08-listayu-do-stranicy-3.jpg) [08-listayu-do-stranicy-3-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/08-listayu-do-stranicy-3-ves.jpg) |  |
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ✅ прошёл | 6.5 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-ves](iphone/b3-1-p6-6-11-kartinka-iz-nabora-nariso/09-6-11-kartinka-iz-nabora-narisovat-svoyu-ves.jpg) | картинок в хранилище: 11 |

### ✅ 6-14 6-15 Внук «Белов Яков»: в сказке Яков, экран и PDF одинаковы — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка для Якова | ✅ прошёл | 2.2 с | [01-skazka-dlya-yakova](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/01-skazka-dlya-yakova.jpg) [01-skazka-dlya-yakova-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/01-skazka-dlya-yakova-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Яков Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит», — говорила мама Журавлиха. 1 / 10 Однаж |
| 2 | Обращение «Яков», не «Белов» | ✅ прошёл | 0.0 с | [02-obraschenie-yakov-ne-belov](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/02-obraschenie-yakov-ne-belov.jpg) [02-obraschenie-yakov-ne-belov-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/02-obraschenie-yakov-ne-belov-ves.jpg) | обращение: Яков |
| 3 | В древе прибавилась внучка: посвящение прежнее, предложили переписать | ✅ прошёл | 3.3 с | [03-v-dreve-pribavilas-vnuchka-posvyaschenie](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/03-v-dreve-pribavilas-vnuchka-posvyaschenie.jpg) [03-v-dreve-pribavilas-vnuchka-posvyaschenie-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/03-v-dreve-pribavilas-vnuchka-posvyaschenie-ves.jpg) |  |
| 4 | PDF: посвящение то же | ✅ прошёл | 0.1 с | [04-pdf-posvyaschenie-to-zhe](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-posvyaschenie-to-zhe.jpg) [04-pdf-posvyaschenie-to-zhe-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-posvyaschenie-to-zhe-ves.jpg) [04-pdf-str-01](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-06.jpg) [04-pdf-str-07](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-07.jpg) [04-pdf-str-08](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-08.jpg) [04-pdf-str-09](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-09.jpg) [04-pdf-str-10](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-10.jpg) [04-pdf-str-11](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-11.jpg) [04-pdf-str-12](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-12.jpg) | PDF: страниц 12 |
| 5 | 6-15 Без флага имён: сказка пишется и открывается | ✅ прошёл | 1.2 с | [05-6-15-bez-flaga-imen-skazka-pishetsya-i-o](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/05-6-15-bez-flaga-imen-skazka-pishetsya-i-o.jpg) [05-6-15-bez-flaga-imen-skazka-pishetsya-i-o-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/05-6-15-bez-flaga-imen-skazka-pishetsya-i-o-ves.jpg) | обращение: Белов |

### ✅ 6-16 Читатель: сказку читает, но не пишет и не покупает — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель открыл сказку | ✅ прошёл | 3.3 с | [01-chitatel-otkryl-skazku](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku.jpg) [01-chitatel-otkryl-skazku-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/01-chitatel-otkryl-skazku-ves.jpg) |  |
| 2 | Кнопок «заново», «перерисовать», «оформить» нет | ✅ прошёл | 0.0 с | [02-knopok-zanovo-pererisovat-oformit-net](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net.jpg) [02-knopok-zanovo-pererisovat-oformit-net-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/02-knopok-zanovo-pererisovat-oformit-net-ves.jpg) | ВКнига: Вымышленная Мария▾ \| ← \| → \| Скачать PDF · A5 \| Скачать PDF · A4 \| ← Сказки и истории \| К книге семьи |
| 3 | Нажал «Нарисовать»: что увидел читатель | ✅ прошёл | 0.0 с | [03-nazhal-narisovat-chto-uvidel-chitatel](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel.jpg) [03-nazhal-narisovat-chto-uvidel-chitatel-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/03-nazhal-narisovat-chto-uvidel-chitatel-ves.jpg) | кнопки нет |
| 4 | Нажал «Написать заново» и подтвердил: что увидел читатель | ✅ прошёл | 0.0 с | [04-nazhal-napisat-zanovo-i-podtverdil-chto](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto.jpg) [04-nazhal-napisat-zanovo-i-podtverdil-chto-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/04-nazhal-napisat-zanovo-i-podtverdil-chto-ves.jpg) | кнопки нет |
| 5 | Сервер: написать и купить — отказ, PDF — можно | ✅ прошёл | 0.2 с | [05-server-napisat-i-kupit-otkaz-pdf-mozhno](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno.jpg) [05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves](iphone/b3-1-p6-6-16-chitatel-skazku-chitaet-n/05-server-napisat-i-kupit-otkaz-pdf-mozhno-ves.jpg) | write: 403 {"error":"forbidden","message":"У вашей роли нет прав на это действие."}; buy: 403 {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ✅ 6-18 6-20 Аудиокнига: нет, оформил, проверил, начал озвучку — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Аудиокниги пока нет | ✅ прошёл | 0.2 с | [01-audioknigi-poka-net](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/01-audioknigi-poka-net.jpg) |  |
| 2 | Экран покупки: 6 900 ₸ | ✅ прошёл | 0.2 с | [02-ekran-pokupki-6-900](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/02-ekran-pokupki-6-900.jpg) [02-ekran-pokupki-6-900-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/02-ekran-pokupki-6-900-ves.jpg) | адрес: /checkout/…/audiobook |
| 3 | Оплатил | ✅ прошёл | 2.1 с | [03-oplatil](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/03-oplatil.jpg) [03-oplatil-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/03-oplatil-ves.jpg) |  |
| 4 | Обе дорожки на экране | ✅ прошёл | 0.1 с | [04-obe-dorozhki-na-ekrane](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/04-obe-dorozhki-na-ekrane.jpg) [04-obe-dorozhki-na-ekrane-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/04-obe-dorozhki-na-ekrane-ves.jpg) |  |
| 5 | «Проверьте перед озвучкой»: кнопка просит отметить | ✅ прошёл | 0.1 с | [05-prover-te-pered-ozvuchkoy-knopka-prosit](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/05-prover-te-pered-ozvuchkoy-knopka-prosit.jpg) [05-prover-te-pered-ozvuchkoy-knopka-prosit-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/05-prover-te-pered-ozvuchkoy-knopka-prosit-ves.jpg) |  |
| 6 | «Прослушать имена» отвечает | ✅ прошёл | 0.1 с | [06-proslushat-imena-otvechaet](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/06-proslushat-imena-otvechaet.jpg) [06-proslushat-imena-otvechaet-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/06-proslushat-imena-otvechaet-ves.jpg) | Диктор читает имена… |
| 7 | Отметил четыре пункта и начал озвучку | ✅ прошёл | 2.6 с | [07-otmetil-chetyre-punkta-i-nachal-ozvuchku](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/07-otmetil-chetyre-punkta-i-nachal-ozvuchku.jpg) [07-otmetil-chetyre-punkta-i-nachal-ozvuchku-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/07-otmetil-chetyre-punkta-i-nachal-ozvuchku-ves.jpg) |  |
| 8 | Все пункты отмечены | ✅ прошёл | 0.0 с | [08-vse-punkty-otmecheny](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/08-vse-punkty-otmecheny.jpg) [08-vse-punkty-otmecheny-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/08-vse-punkty-otmecheny-ves.jpg) |  |
| 9 | После тиков: что стало с «Книгой вслух» | ✅ прошёл | 24.7 с | [09-posle-tikov-chto-stalo-s-knigoy-vsluh](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/09-posle-tikov-chto-stalo-s-knigoy-vsluh.jpg) [09-posle-tikov-chto-stalo-s-knigoy-vsluh-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/09-posle-tikov-chto-stalo-s-knigoy-vsluh-ves.jpg) | B: queued, A: ready; [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}] |
| 10 | Второй раз подтверждать не нужно | ✅ прошёл | 0.0 с | [10-vtoroy-raz-podtverzhdat-ne-nuzhno](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/10-vtoroy-raz-podtverzhdat-ne-nuzhno.jpg) [10-vtoroy-raz-podtverzhdat-ne-nuzhno-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/10-vtoroy-raz-podtverzhdat-ne-nuzhno-ves.jpg) |  |

### ✅ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу · повтор 2 — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ✅ прошёл | 0.4 с | [01-ekran-pokupki-otkryl-est-promokod](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod.jpg) [01-ekran-pokupki-otkryl-est-promokod-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod-ves.jpg) |  |
| 2 | Код −20 %: 5 520 ₸ | ✅ прошёл | 0.1 с | [02-kod-20-5-520](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520.jpg) [02-kod-20-5-520-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520-ves.jpg) |  |
| 3 | Оплатил 5 520 ₸ | ✅ прошёл | 1.7 с | [03-oplatil-5-520](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520.jpg) [03-oplatil-5-520-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520-ves.jpg) |  |
| 4 | Готовая аудиокнига: что докупить | ✅ прошёл | 0.3 с | [04-gotovaya-audiokniga-chto-dokupit](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit.jpg) [04-gotovaya-audiokniga-chto-dokupit-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная +2 000 ₸ доплата к вашей версии · полная цена 16 900 ₸ 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, |
| 5 | Кнопки докупок на странице тарифа | ✅ прошёл | 1.1 с | [05-knopki-dokupok-na-stranice-tarifa](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa.jpg) [05-knopki-dokupok-na-stranice-tarifa-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa-ves.jpg) | Аудиокнига Аудиокнига есть ✓ Ваша аудиокнига — русский: голос рассказчика и книга вслух. Книга вслух — казахский Диктор прочитает книгу по главам и на этом языке. Голос рассказчика остаётся в его настоящих записях. Добавить казахский · 2 900 ₸ Переозвучка — русский Если вы поправили текст книги, диктор прочитает её заново. Перед озвучкой вы ещё раз всё проверите. Переозвучить · 2 900 ₸ |
| 6 | Второй язык и переозвучка оплачены | ✅ прошёл | 0.5 с | [06-vtoroy-yazyk-i-pereozvuchka-oplacheny](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny.jpg) [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves.jpg) |  |
| 7 | Пока новая собирается, прежняя слушается | ✅ прошёл | 0.0 с | [07-poka-novaya-sobiraetsya-prezhnyaya-slush](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush.jpg) [07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves.jpg) |  |

### ❌ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 0.4 с | [01-pleer-s-dvumya-dorozhkami](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:40 Скорость 1× Главы 1 0:40 2 0:40 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать сс |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.1 с | [02-smenil-dorozhku-yazyk-i-skorost](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ✅ прошёл | 7.4 с | [03-sleduyuschaya-glava-idet-sama](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama.jpg) [03-sleduyuschaya-glava-idet-sama-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-ves.jpg) | звук: пауза false, место 3.7, длина 40, готов 4, ошибка нет; было «1», стало «2» |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ❌ упал | 410.1 с |  | после возврата: глава «2», дорожка Книга вслух, язык один |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ❌ упал | 0.0 с |  |  |

### ✅ 6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Текст ошибки и «Повторить» | ✅ прошёл | 0.3 с | [01-tekst-oshibki-i-povtorit](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit.jpg) [01-tekst-oshibki-i-povtorit-ves](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/01-tekst-oshibki-i-povtorit-ves.jpg) | Книга вслух · русский Диктор не смог прочитать часть текста. Нажмите «Повторить» — это бесплатно, готовые главы сохранятся. Повторить |
| 2 | Нажал «Повторить»: снова в очереди, бесплатно | ✅ прошёл | 0.2 с | [02-nazhal-povtorit-snova-v-ocheredi-besplat](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat.jpg) [02-nazhal-povtorit-snova-v-ocheredi-besplat-ves](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/02-nazhal-povtorit-snova-v-ocheredi-besplat-ves.jpg) | {"status":"building","error":null} |
| 3 | 6-26 Сборка двигается по расписанию | ✅ прошёл | 32.7 с | [03-6-26-sborka-dvigaetsya-po-raspisaniyu](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu.jpg) [03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves](iphone/b3-1-p6-6-25-6-26-sborka-ostanovilas-p/03-6-26-sborka-dvigaetsya-po-raspisaniyu-ves.jpg) | [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}]; В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Страницу можно закрыть: главы появятся здесь по мере готовности. Глава 1. Корни 0:00 0:05 Скорость 1× Главы Глава 1. Корни 0:05 Глава 2. Детство 0:04 Глава 3. Юность и учёба 0:04 Глава 4. Работа и дело 0:04 Скачать Книга вслух · русский Вся книга, .m4b (Apple Books) MP3 по главам, .zip Поделиться с родными По этой ссылке мо |

### ✅ 6-29 Соавтор и читатель: слушают, не подтверждают и не покупают — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: аудиокнига | ✅ прошёл | 0.4 с | [01-soavtor-audiokniga](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/01-soavtor-audiokniga.jpg) [01-soavtor-audiokniga-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/01-soavtor-audiokniga-ves.jpg) |  |
| 2 | Соавтор: нет кнопок проверить, купить, отозвать | ✅ прошёл | 0.0 с | [02-soavtor-net-knopok-proverit-kupit-otozva](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/02-soavtor-net-knopok-proverit-kupit-otozva.jpg) [02-soavtor-net-knopok-proverit-kupit-otozva-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/02-soavtor-net-knopok-proverit-kupit-otozva-ves.jpg) |  |
| 3 | Соавтор: адреса и сервер отказывают | ✅ прошёл | 0.3 с | [03-soavtor-adresa-i-server-otkazyvayut](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/03-soavtor-adresa-i-server-otkazyvayut.jpg) [03-soavtor-adresa-i-server-otkazyvayut-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/03-soavtor-adresa-i-server-otkazyvayut-ves.jpg) | Соавтор: {"подтвердить":403,"купить":403,"отозвать":403}; экран проверки: 200 В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начн |
| 4 | Соавтор: экран покупки | ✅ прошёл | 0.1 с | [04-soavtor-ekran-pokupki](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/04-soavtor-ekran-pokupki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 аудио для родных iphone 51776580105 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как  |
| 5 | Читатель: аудиокнига | ✅ прошёл | 0.2 с | [05-chitatel-audiokniga](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/05-chitatel-audiokniga.jpg) [05-chitatel-audiokniga-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/05-chitatel-audiokniga-ves.jpg) |  |
| 6 | Читатель: нет кнопок проверить, купить, отозвать | ✅ прошёл | 0.0 с | [06-chitatel-net-knopok-proverit-kupit-otozv](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/06-chitatel-net-knopok-proverit-kupit-otozv.jpg) [06-chitatel-net-knopok-proverit-kupit-otozv-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/06-chitatel-net-knopok-proverit-kupit-otozv-ves.jpg) |  |
| 7 | Читатель: адреса и сервер отказывают | ✅ прошёл | 0.2 с | [07-chitatel-adresa-i-server-otkazyvayut](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/07-chitatel-adresa-i-server-otkazyvayut.jpg) [07-chitatel-adresa-i-server-otkazyvayut-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/07-chitatel-adresa-i-server-otkazyvayut-ves.jpg) | Читатель: {"подтвердить":403,"купить":403,"отозвать":403}; экран проверки: 200 В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский Ждём книгу: соберём, к |
| 8 | Читатель: экран покупки | ✅ прошёл | 0.1 с | [08-chitatel-ekran-pokupki](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/08-chitatel-ekran-pokupki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 аудио для родных iphone 51776580105 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как  |

### ❌ 6-30 Возврат за аудиокнигу до озвучки и отказ после начала — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернули 6 900 ₸ до озвучки | ✅ прошёл | 1.7 с | [01-vernuli-6-900-do-ozvuchki](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki.jpg) [01-vernuli-6-900-do-ozvuchki-ves](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/01-vernuli-6-900-do-ozvuchki-ves.jpg) | Заказ № 23: возврат проведён, права сняты |
| 2 | Семья видит: деньги вернули, сборка остановлена | ❌ упал | 20.3 с | [02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/02-sem-ya-vidit-den-gi-vernuli-sborka-ostan-upal.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Аудиокниги у этой книги пока нет. Оформить аудиокнигу |
| 3 | После начала чтения вернуть нельзя, причина видна | ✅ прошёл | 1.5 с | [03-posle-nachala-chteniya-vernut-nel-zya-pr](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr.jpg) [03-posle-nachala-chteniya-vernut-nel-zya-pr-ves](iphone/b3-1-p6-6-30-vozvrat-za-audioknigu-do/03-posle-nachala-chteniya-vernut-nel-zya-pr-ves.jpg) | отказ: Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод. |

### ✅ 6-31 Аудиокнига с выключенным флагом — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница аудиокниги: книга | ✅ прошёл | 0.1 с | [01-stranica-audioknigi-kniga](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/01-stranica-audioknigi-kniga.jpg) [01-stranica-audioknigi-kniga-ves](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/01-stranica-audioknigi-kniga-ves.jpg) | адрес: /f/… |
| 2 | Покупка: тоже нет | ✅ прошёл | 0.1 с | [02-pokupka-tozhe-net](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/02-pokupka-tozhe-net.jpg) [02-pokupka-tozhe-net-ves](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/02-pokupka-tozhe-net-ves.jpg) | адрес: /checkout/…/plan |
| 3 | Ссылка родным: такой страницы нет | ✅ прошёл | 0.0 с | [03-ssylka-rodnym-takoy-stranicy-net](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/03-ssylka-rodnym-takoy-stranicy-net.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-33 6-34 Голоса семьи: ссылка с экрана, родной записал голос — iPhone, вертикально

Роль: родные-голос · папка `iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Голоса семьи: ссылки ещё нет | ✅ прошёл | 0.2 с | [01-golosa-sem-i-ssylki-esche-net](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/01-golosa-sem-i-ssylki-esche-net.jpg) [01-golosa-sem-i-ssylki-esche-net-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/01-golosa-sem-i-ssylki-esche-net-ves.jpg) |  |
| 2 | Получил ссылку, скопировал | ✅ прошёл | 0.8 с | [02-poluchil-ssylku-skopiroval](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/02-poluchil-ssylku-skopiroval.jpg) [02-poluchil-ssylku-skopiroval-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/02-poluchil-ssylku-skopiroval-ves.jpg) |  |
| 3 | Родной открыл ссылку | ✅ прошёл | 0.2 с | [03-rodnoy-otkryl-ssylku](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/03-rodnoy-otkryl-ssylku.jpg) [03-rodnoy-otkryl-ssylku-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/03-rodnoy-otkryl-ssylku-ves.jpg) |  |
| 4 | Без имени и согласия к записи не пускают | ✅ прошёл | 0.0 с | [04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay.jpg) [04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay-ves.jpg) | Чтобы начать запись, напишите имя, выберите, кем приходитесь, и отметьте согласие. |
| 5 | Имя, кем приходится, согласие | ✅ прошёл | 0.1 с | [05-imya-kem-prihoditsya-soglasie](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/05-imya-kem-prihoditsya-soglasie.jpg) [05-imya-kem-prihoditsya-soglasie-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/05-imya-kem-prihoditsya-soglasie-ves.jpg) |  |
| 6 | Записал 8 секунд | ✅ прошёл | 8.7 с | [06-zapisal-8-sekund](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/06-zapisal-8-sekund.jpg) [06-zapisal-8-sekund-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/06-zapisal-8-sekund-ves.jpg) |  |
| 7 | «Спасибо! Ваш голос в книге» | ✅ прошёл | 0.2 с | [07-spasibo-vash-golos-v-knige](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/07-spasibo-vash-golos-v-knige.jpg) [07-spasibo-vash-golos-v-knige-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/07-spasibo-vash-golos-v-knige-ves.jpg) |  |
| 8 | Семья видит голос Алии, внучки | ✅ прошёл | 0.2 с | [08-sem-ya-vidit-golos-alii-vnuchki](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/08-sem-ya-vidit-golos-alii-vnuchki.jpg) [08-sem-ya-vidit-golos-alii-vnuchki-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/08-sem-ya-vidit-golos-alii-vnuchki-ves.jpg) |  |
| 9 | 6-33 Сделал новую ссылку | ✅ прошёл | 0.1 с | [09-6-33-sdelal-novuyu-ssylku](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/09-6-33-sdelal-novuyu-ssylku.jpg) [09-6-33-sdelal-novuyu-ssylku-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/09-6-33-sdelal-novuyu-ssylku-ves.jpg) |  |
| 10 | Старая ссылка не открывает запись | ✅ прошёл | 1.6 с | [10-staraya-ssylka-ne-otkryvaet-zapis](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/10-staraya-ssylka-ne-otkryvaet-zapis.jpg) | Голос для книги семьи Ссылка больше не действует. Попросите семью прислать новую. |

### ✅ 6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса — iPhone, вертикально

Роль: родные-голос · папка `iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Свободно 1 из 3 | ✅ прошёл | 0.4 с | [01-svobodno-1-iz-3](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3.jpg) [01-svobodno-1-iz-3-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/01-svobodno-1-iz-3-ves.jpg) |  |
| 2 | С этого телефона записала Дана | ✅ прошёл | 9.0 с | [02-s-etogo-telefona-zapisala-dana](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana.jpg) [02-s-etogo-telefona-zapisala-dana-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/02-s-etogo-telefona-zapisala-dana-ves.jpg) |  |
| 3 | 6-36 Четвёртый: все места заняты | ✅ прошёл | 0.3 с | [03-6-36-chetvertyy-vse-mesta-zanyaty](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty.jpg) [03-6-36-chetvertyy-vse-mesta-zanyaty-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/03-6-36-chetvertyy-vse-mesta-zanyaty-ves.jpg) | запрос: 409 {"error":"limit","message":"Все места в главе «Голоса семьи» уже заняты. Спасибо, что хотели рассказать!"} |
| 4 | 6-37 Давняя запись: «Разрешить в аудиокниге» | ✅ прошёл | 2.4 с | [04-6-37-davnyaya-zapis-razreshit-v-audiokni](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/04-6-37-davnyaya-zapis-razreshit-v-audiokni.jpg) [04-6-37-davnyaya-zapis-razreshit-v-audiokni-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/04-6-37-davnyaya-zapis-razreshit-v-audiokni-ves.jpg) | семья видит «ждёт согласия»: 0 |
| 5 | Чужую запись удалить нельзя | ✅ прошёл | 0.0 с | [05-chuzhuyu-zapis-udalit-nel-zya](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya.jpg) [05-chuzhuyu-zapis-udalit-nel-zya-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/05-chuzhuyu-zapis-udalit-nel-zya-ves.jpg) |  |
| 6 | Удалила свою запись с телефона | ✅ прошёл | 1.3 с | [06-udalila-svoyu-zapis-s-telefona](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona.jpg) [06-udalila-svoyu-zapis-s-telefona-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/06-udalila-svoyu-zapis-s-telefona-ves.jpg) |  |
| 7 | 6-40 QR голоса: имя и только этот голос | ✅ прошёл | 0.3 с | [07-6-40-qr-golosa-imya-i-tol-ko-etot-golos](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/07-6-40-qr-golosa-imya-i-tol-ko-etot-golos.jpg) [07-6-40-qr-golosa-imya-i-tol-ko-etot-golos-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/07-6-40-qr-golosa-imya-i-tol-ko-etot-golos-ves.jpg) |  |
| 8 | Испорченный адрес: нет ни страницы, ни звука | ✅ прошёл | 0.1 с | [08-isporchennyy-adres-net-ni-stranicy-ni-zv](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/08-isporchennyy-adres-net-ni-stranicy-ni-zv.jpg) | звук с испорченной подписью: 404, настоящий: 200 |
| 9 | 6-38 Семья: послушать и «Убрать из книги» | ✅ прошёл | 0.4 с | [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi.jpg) [09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/09-6-38-sem-ya-poslushat-i-ubrat-iz-knigi-ves.jpg) |  |
| 10 | Убранный голос по QR не открывается, место свободно | ✅ прошёл | 0.1 с | [10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes](iphone/b3-1-p6-6-36-6-37-6-38-6-40-mest-net-u/10-ubrannyy-golos-po-qr-ne-otkryvaetsya-mes.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-39 6-48 Читатель и соавтор: голоса и вопросы родных — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель: голоса семьи | ✅ прошёл | 0.2 с | [01-chitatel-golosa-sem-i](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/01-chitatel-golosa-sem-i.jpg) |  |
| 2 | Читатель: ни ссылки, ни «Убрать» | ✅ прошёл | 0.0 с | [02-chitatel-ni-ssylki-ni-ubrat](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/02-chitatel-ni-ssylki-ni-ubrat.jpg) | ссылка 403, убрать 403 |
| 3 | Читатель: «Внуки спрашивают» закрыты | ✅ прошёл | 0.1 с | [03-chitatel-vnuki-sprashivayut-zakryty](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/03-chitatel-vnuki-sprashivayut-zakryty.jpg) | страница 200: В Книга: Вымышленная Мария ▾ Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — е; сервер: 403, 403 |
| 4 | Читатель: в меню книги | ✅ прошёл | 0.1 с | [04-chitatel-v-menyu-knigi](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/04-chitatel-v-menyu-knigi.jpg) [04-chitatel-v-menyu-knigi-ves](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/04-chitatel-v-menyu-knigi-ves.jpg) | есть «Внуки спрашивают»: 0 |
| 5 | Соавтор: голоса семьи | ✅ прошёл | 0.2 с | [05-soavtor-golosa-sem-i](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/05-soavtor-golosa-sem-i.jpg) [05-soavtor-golosa-sem-i-ves](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/05-soavtor-golosa-sem-i-ves.jpg) |  |
| 6 | Соавтор: «Внуки спрашивают» закрыты | ✅ прошёл | 0.1 с | [06-soavtor-vnuki-sprashivayut-zakryty](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/06-soavtor-vnuki-sprashivayut-zakryty.jpg) | страница 200: В Книга: Вымышленная Мария ▾ Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — е; сервер: 403, 403 |
| 7 | Соавтор: в меню книги | ✅ прошёл | 0.1 с | [07-soavtor-v-menyu-knigi](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/07-soavtor-v-menyu-knigi.jpg) [07-soavtor-v-menyu-knigi-ves](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/07-soavtor-v-menyu-knigi-ves.jpg) | есть «Внуки спрашивают»: 0 |

### ✅ 6-41 6-42 Голоса и вопросы без Полной и без флага — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Стандарт: в меню книги их нет | ✅ прошёл | 0.4 с | [01-standart-v-menyu-knigi-ih-net](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net.jpg) [01-standart-v-menyu-knigi-ih-net-ves](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/01-standart-v-menyu-knigi-ih-net-ves.jpg) | голоса: true, внуки: true |
| 2 | Стандарт: адрес голосов | ✅ прошёл | 0.1 с | [02-standart-adres-golosov](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/02-standart-adres-golosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 3 | Стандарт: адрес вопросов | ✅ прошёл | 0.1 с | [03-standart-adres-voprosov](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/03-standart-adres-voprosov.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную |
| 4 | 6-42 Без флага версий: разделов нет, адреса закрыты | ✅ прошёл | 0.7 с | [04-6-42-bez-flaga-versiy-razdelov-net-adres](iphone/b3-1-p6-6-41-6-42-golosa-i-voprosy-bez/04-6-42-bez-flaga-versiy-razdelov-net-adres.jpg) | в меню: false; голоса, вопросы, запись, вопрос, QR: 404, 404, 404, 200, 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 6-43 6-45 6-46 6-47 Внук задал вопрос, подсказки, трудная тема, убрать и вернуть — iPhone, вертикально

Роль: родные-вопрос · папка `iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Семья: ссылка для вопросов, скопировал | ✅ прошёл | 0.9 с | [01-sem-ya-ssylka-dlya-voprosov-skopiroval](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/01-sem-ya-ssylka-dlya-voprosov-skopiroval.jpg) [01-sem-ya-ssylka-dlya-voprosov-skopiroval-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/01-sem-ya-ssylka-dlya-voprosov-skopiroval-ves.jpg) |  |
| 2 | Внук открыл ссылку | ✅ прошёл | 0.2 с | [02-vnuk-otkryl-ssylku](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/02-vnuk-otkryl-ssylku.jpg) |  |
| 3 | 6-46 Очень короткий: подсказка, текст на месте | ✅ прошёл | 0.2 с | [03-6-46-ochen-korotkiy-podskazka-tekst-na-m](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/03-6-46-ochen-korotkiy-podskazka-tekst-na-m.jpg) [03-6-46-ochen-korotkiy-podskazka-tekst-na-m-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/03-6-46-ochen-korotkiy-podskazka-tekst-na-m-ves.jpg) | Вопрос получился совсем коротким. Напишите хотя бы пару слов. |
| 4 | 6-46 Со ссылкой: подсказка, текст на месте | ✅ прошёл | 0.1 с | [04-6-46-so-ssylkoy-podskazka-tekst-na-meste](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/04-6-46-so-ssylkoy-podskazka-tekst-na-meste.jpg) [04-6-46-so-ssylkoy-podskazka-tekst-na-meste-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/04-6-46-so-ssylkoy-podskazka-tekst-na-meste-ves.jpg) | В вопросе не нужны ссылки, почта и телефоны. Уберите их, пожалуйста. |
| 5 | 6-46 С телефоном: подсказка, текст на месте | ✅ прошёл | 0.1 с | [05-6-46-s-telefonom-podskazka-tekst-na-mest](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/05-6-46-s-telefonom-podskazka-tekst-na-mest.jpg) [05-6-46-s-telefonom-podskazka-tekst-na-mest-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/05-6-46-s-telefonom-podskazka-tekst-na-mest-ves.jpg) | В вопросе не нужны ссылки, почта и телефоны. Уберите их, пожалуйста. |
| 6 | 6-46 Возраст 0: подсказка, текст на месте | ✅ прошёл | 0.1 с | [06-6-46-vozrast-0-podskazka-tekst-na-meste](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/06-6-46-vozrast-0-podskazka-tekst-na-meste.jpg) [06-6-46-vozrast-0-podskazka-tekst-na-meste-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/06-6-46-vozrast-0-podskazka-tekst-na-meste-ves.jpg) | Возраст — числом от 1 до 120, или оставьте поле пустым. |
| 7 | 6-46 Пустой и длиннее 300 знаков | ✅ прошёл | 0.3 с | [07-6-46-pustoy-i-dlinnee-300-znakov](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/07-6-46-pustoy-i-dlinnee-300-znakov.jpg) [07-6-46-pustoy-i-dlinnee-300-znakov-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/07-6-46-pustoy-i-dlinnee-300-znakov-ves.jpg) | в поле осталось знаков: 300; 320 знаков запросом: 400 {"error":"long","message":"Вопрос получился длинным. Сократите его, пожалуйста, до 300 знаков."} |
| 8 | 6-43 «Спасибо! Вопрос отправлен.» | ✅ прошёл | 0.2 с | [08-6-43-spasibo-vopros-otpravlen](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/08-6-43-spasibo-vopros-otpravlen.jpg) |  |
| 9 | 6-47 Трудная тема: мягкий ответ | ✅ прошёл | 0.1 с | [09-6-47-trudnaya-tema-myagkiy-otvet](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/09-6-47-trudnaya-tema-myagkiy-otvet.jpg) | Спасибо! Вопрос отправлен. Тема непростая: в разговоре он не прозвучит сам, семья увидит его в списке. Задать ещё вопрос |
| 10 | Семья: подпись и состояния | ✅ прошёл | 0.1 с | [10-sem-ya-podpis-i-sostoyaniya](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/10-sem-ya-podpis-i-sostoyaniya.jpg) [10-sem-ya-podpis-i-sostoyaniya-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/10-sem-ya-podpis-i-sostoyaniya-ves.jpg) | рашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Тимур, 12 → Вымышленная Трудная тема — сам не прозвучит Убрать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 → Вымышленная Прозвучит в разговоре Убрать |
| 11 | 6-45 Убрал вопрос | ✅ прошёл | 0.1 с | [11-6-45-ubral-vopros](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/11-6-45-ubral-vopros.jpg) [11-6-45-ubral-vopros-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/11-6-45-ubral-vopros-ves.jpg) |  |
| 12 | Вернул вопрос | ✅ прошёл | 0.1 с | [12-vernul-vopros](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/12-vernul-vopros.jpg) [12-vernul-vopros-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/12-vernul-vopros-ves.jpg) |  |
| 13 | Сделал новую ссылку | ✅ прошёл | 0.3 с | [13-sdelal-novuyu-ssylku](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/13-sdelal-novuyu-ssylku.jpg) [13-sdelal-novuyu-ssylku-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/13-sdelal-novuyu-ssylku-ves.jpg) |  |
| 14 | Старая ссылка не работает | ✅ прошёл | 0.1 с | [14-staraya-ssylka-ne-rabotaet](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/14-staraya-ssylka-ne-rabotaet.jpg) | 200: Задайте вопрос рассказчику Ссылка для вопросов не подходит. Попросите у семьи новую. |
| 15 | 6-46 Двадцать первый вопрос | ✅ прошёл | 0.5 с | [15-6-46-dvadcat-pervyy-vopros](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/15-6-46-dvadcat-pervyy-vopros.jpg) [15-6-46-dvadcat-pervyy-vopros-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/15-6-46-dvadcat-pervyy-vopros-ves.jpg) | 19-й: 409 {"error":"limit","message":"Вопросов уже много. Когда рассказчик ответит на них, можно будет прислать новые."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ 6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран записи: вопрос с подписью, кто спрашивает | ✅ прошёл | 0.4 с | [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra.jpg) [01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/01-ekran-zapisi-vopros-s-podpis-yu-kto-spra-ves.jpg) |  |
| 2 | Ответил голосом | ✅ прошёл | 15.9 с | [02-otvetil-golosom](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom.jpg) [02-otvetil-golosom-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/02-otvetil-golosom-ves.jpg) |  |
| 3 | Дальше: второй вопрос пропустил | ✅ прошёл | 2.7 с | [03-dal-she-vtoroy-vopros-propustil](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil.jpg) [03-dal-she-vtoroy-vopros-propustil-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/03-dal-she-vtoroy-vopros-propustil-ves.jpg) | второй вопрос родных: не прозвучал |
| 4 | Семья: «Есть ответ» и «не стал отвечать» | ✅ прошёл | 0.2 с | [04-sem-ya-est-otvet-i-ne-stal-otvechat](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat.jpg) [04-sem-ya-est-otvet-i-ne-stal-otvechat-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/04-sem-ya-est-otvet-i-ne-stal-otvechat-ves.jpg) | е не увидят. Получить ссылку Голосов в главе: 0 из 3 Внуки спрашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Дана, 9 Трудная тема — сам не прозвучит Убрать «Какую песню ты пела маме перед сном?» спрашивает Тимур, 9 Рассказчик не стал отвечать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 Есть ответ |
| 5 | Ответ стал рассказом книги | ✅ прошёл | 0.3 с | [05-otvet-stal-rasskazom-knigi](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi.jpg) [05-otvet-stal-rasskazom-knigi-ves](iphone/b3-1-p6-6-44-6-47-rasskazchik-na-vopro/05-otvet-stal-rasskazom-knigi-ves.jpg) | legacy: ready, youth: ready, childhood: ready, roots: ready |

### ✅ 6-46 Форма вопроса по-казахски и корейски — iPhone, вертикально

Роль: родные-вопрос · папка `iphone/b3-1-s6-6-46-forma-voprosa-po-kazahski`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма на kk | ✅ прошёл | 0.2 с | [01-forma-na-kk](iphone/b3-1-s6-6-46-forma-voprosa-po-kazahski/01-forma-na-kk.jpg) [01-forma-na-kk-ves](iphone/b3-1-s6-6-46-forma-voprosa-po-kazahski/01-forma-na-kk-ves.jpg) | ОТБАСЫ КІТАБЫ Сұрақ қойыңыз: Вымышленная Сіздің сұрағыңыз әңгіменің соңына қарай қойылады. Жауап кітаптағы «Немерелер сұрайды» тарауына әңгімешінің өз сөзімен енеді. Бұл сілтеме арқылы тек сұрақ қоюға |
| 2 | Форма на ko | ✅ прошёл | 0.1 с | [02-forma-na-ko](iphone/b3-1-s6-6-46-forma-voprosa-po-kazahski/02-forma-na-ko.jpg) | 가족의 책 질문하기: Вымышленная 질문은 대화가 끝나갈 무렵에 전해져요. 대답은 책의 「손주들이 묻습니다」 장에 들려주신 그대로 실려요. 이 링크로는 질문만 보낼 수 있어요. 책과 이야기는 열리지 않아요. 질문 이름 나이 (원하시면) 질문 보내기 |

### ✅ абзац главы: чужая правка, нет связи, слишком длинный — текст остаётся в поле — iPhone, вертикально

Роль: владелец · папка `iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('chapter-edit').locator('summary') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-chapter-ed](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/01-ekran-pered-click-getbytestid-chapter-ed.jpg) [01-ekran-pered-click-getbytestid-chapter-ed-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/01-ekran-pered-click-getbytestid-chapter-ed-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('chapter-edit').getByTestId('chapter-edit-save') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-chapter-ed](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/02-ekran-pered-click-getbytestid-chapter-ed.jpg) [02-ekran-pered-click-getbytestid-chapter-ed-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/02-ekran-pered-click-getbytestid-chapter-ed-ves.jpg) |  |
| 3 | Экран перед «close» [object Object] | ✅ прошёл | 0.0 с | [03-ekran-pered-close-object-object](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/03-ekran-pered-close-object-object.jpg) [03-ekran-pered-close-object-object-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/03-ekran-pered-close-object-object-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('chapter-edit').getByTestId('chapter-edit-save') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-chapter-ed](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/04-ekran-pered-click-getbytestid-chapter-ed.jpg) [04-ekran-pered-click-getbytestid-chapter-ed-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/04-ekran-pered-click-getbytestid-chapter-ed-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('chapter-edit').getByRole('button', { name: 'Отм | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-chapter-ed](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/05-ekran-pered-click-getbytestid-chapter-ed.jpg) [05-ekran-pered-click-getbytestid-chapter-ed-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/05-ekran-pered-click-getbytestid-chapter-ed-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('chapter-edit').getByTestId('chapter-edit-elsewh | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-chapter-ed](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/06-ekran-pered-click-getbytestid-chapter-ed.jpg) [06-ekran-pered-click-getbytestid-chapter-ed-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/06-ekran-pered-click-getbytestid-chapter-ed-ves.jpg) |  |
| 7 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [07-ekran-pered-reload-object-object](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/07-ekran-pered-reload-object-object.jpg) [07-ekran-pered-reload-object-object-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/07-ekran-pered-reload-object-object-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/08-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Без флага 2-02 2-07 /start без языков рассказа и книги — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-bez-flaga-2-02-2-07-start-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Языки рассказа в листе | ✅ прошёл | 0.7 с | [01-yazyki-rasskaza-v-liste](iphone/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste.jpg) [01-yazyki-rasskaza-v-liste-ves](iphone/b3-1-s2-bez-flaga-2-02-2-07-start-bez/01-yazyki-rasskaza-v-liste-ves.jpg) | включено всему сайту: spoken_kk, spoken_en, spoken_uk, spoken_ko, spoken_tr, book_any_lang, start_v3 — «выключено» проверяет прогон «как в проде»; в листе: ru,koryo \| ru \| ru,kk \| kk \| en \| uk \| ko \| tr |

### ✅ Без флага 2-13 Сайт с браузером на английском — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Главная с языком браузера en | ✅ прошёл | 0.7 с | [01-glavnaya-s-yazykom-brauzera-en](iphone/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en.jpg) [01-glavnaya-s-yazykom-brauzera-en-ves](iphone/b3-1-s2-bez-flaga-2-13-sayt-s-brauzero/01-glavnaya-s-yazykom-brauzera-en-ves.jpg) | включено всему сайту: i18n_v1, lang_tr, lang_live — «выключено» проверяет прогон «как в проде»; язык страницы: en; начало: Family Book Start Menu FAMILY STORIES, IN THEIR OWN VOICE Your elders' voices in a book to pass down Grandma or Grandpa tell their stories in their own language |

### ✅ Без флага 5-34 Скидка ушла другой книге, пока открыт экран оплаты — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s2-bez-flaga-5-34-skidka-ushla-dr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ Без флага 5-53 Возврат первой книги, когда вторая куплена со скидкой — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-s2-bez-flaga-5-53-vozvrat-pervoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ голос родного: запись цела после закрытия вкладки, но только с новым согласием; отправленная не всплывает — iPhone, вертикально

Роль: владелец · папка `iphone/n1-pravki-golos-rodnogo-zapis-cela-posle`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «selectOption» granddaughter | ✅ прошёл | 0.0 с | [01-ekran-pered-selectoption-granddaughter](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/01-ekran-pered-selectoption-granddaughter.jpg) [01-ekran-pered-selectoption-granddaughter-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/01-ekran-pered-selectoption-granddaughter-ves.jpg) |  |
| 2 | Экран перед «check» getByTestId('voice-agree') | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbytestid-voice-agre](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/02-ekran-pered-check-getbytestid-voice-agre.jpg) [02-ekran-pered-check-getbytestid-voice-agre-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/02-ekran-pered-check-getbytestid-voice-agre-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [05-ekran-pered-reload-object-object](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/05-ekran-pered-reload-object-object.jpg) [05-ekran-pered-reload-object-object-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/05-ekran-pered-reload-object-object-ves.jpg) |  |
| 6 | Экран перед «check» getByTestId('voice-agree') | ✅ прошёл | 0.0 с | [06-ekran-pered-check-getbytestid-voice-agre](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/06-ekran-pered-check-getbytestid-voice-agre.jpg) [06-ekran-pered-check-getbytestid-voice-agre-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/06-ekran-pered-check-getbytestid-voice-agre-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-record-sen](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/07-ekran-pered-click-getbytestid-record-sen.jpg) [07-ekran-pered-click-getbytestid-record-sen-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/07-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('voice-redo') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-voice-redo](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/08-ekran-pered-click-getbytestid-voice-redo.jpg) [08-ekran-pered-click-getbytestid-voice-redo-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/08-ekran-pered-click-getbytestid-voice-redo-ves.jpg) |  |
| 9 | Экран перед «check» getByTestId('voice-agree') | ✅ прошёл | 0.0 с | [09-ekran-pered-check-getbytestid-voice-agre](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/09-ekran-pered-check-getbytestid-voice-agre.jpg) [09-ekran-pered-check-getbytestid-voice-agre-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/09-ekran-pered-check-getbytestid-voice-agre-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [12-ekran-pered-reload-object-object](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/12-ekran-pered-reload-object-object.jpg) [12-ekran-pered-reload-object-object-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/12-ekran-pered-reload-object-object-ves.jpg) |  |
| 13 | Конец готового теста | ✅ прошёл | 0.0 с | [13-konec-gotovogo-testa](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/13-konec-gotovogo-testa.jpg) [13-konec-gotovogo-testa-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/13-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Двое правят одно и то же — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-55 Глава: двое правят абзац — второму говорят обновить | ✅ прошёл | 1.6 с | [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g.jpg) [02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-ves](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/02-11-55-glava-dvoe-pravyat-abzac-vtoromu-g-ves.jpg) | второму: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. Сейчас в книге так: Правка первого человека. Сохранить мой текст Оставить тот, что в кни |
| 3 | 11-55 Рассказ: двое правят — второму говорят обновить | ✅ прошёл | 4.8 с | [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor.jpg) [03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-ves](iphone/b32-zapis-dvoe-pravyat-odno-i-to-zhe/03-11-55-rasskaz-dvoe-pravyat-vtoromu-govor-ves.jpg) | в базе: Дом стоял у самой реки. Первый дописал.; второму: Пока вы правили, этот рассказ изменили на другом устройстве. Ваш текст не потерялся — выберите, какой оставить. |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ Двойная отправка, пустое и чужое — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.9 с |  |  |
| 2 | 11-26 Двойное «Отправить рассказ» | ✅ прошёл | 1.5 с | [02-11-26-dvoynoe-otpravit-rasskaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz.jpg) [02-11-26-dvoynoe-otpravit-rasskaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/02-11-26-dvoynoe-otpravit-rasskaz-ves.jpg) |  |
| 3 | 11-26 Рассказ один | ✅ прошёл | 2.0 с |  |  |
| 4 | 11-44 Не аудио: понятный отказ | ✅ прошёл | 4.3 с | [04-11-44-ne-audio-ponyatnyy-otkaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz.jpg) [04-11-44-ne-audio-ponyatnyy-otkaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/04-11-44-ne-audio-ponyatnyy-otkaz-ves.jpg) | на экране: Это не похоже на аудиозапись. Выберите файл из диктофона (m4a, mp3, ogg, wav). |
| 5 | 11-44 Больше 50 МБ: понятный отказ | ✅ прошёл | 1.9 с | [05-11-44-bol-she-50-mb-ponyatnyy-otkaz](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz.jpg) [05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/05-11-44-bol-she-50-mb-ponyatnyy-otkaz-ves.jpg) |  |
| 6 | 11-44 Запись на одну секунду | ✅ прошёл | 2.8 с | [06-11-44-zapis-na-odnu-sekundu](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu.jpg) [06-11-44-zapis-na-odnu-sekundu-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/06-11-44-zapis-na-odnu-sekundu-ves.jpg) | ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» КОРНИ Были ли у вас братья и сёстры? Сколько вас было, как их звали? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» |
| 7 | 11-44 Тишина две секунды: пустой главы нет | ✅ прошёл | 6.4 с | [07-11-44-tishina-dve-sekundy-pustoy-glavy-n](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n.jpg) [07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves](iphone/b32-zapis-dvoynaya-otpravka-pustoe-i-chu/07-11-44-tishina-dve-sekundy-pustoy-glavy-n-ves.jpg) | рассказов было 1, стало 2; ← К книге Вопросы: русский ▾ Вопрос 2 из 6 в разделе «Корни» · уточнение 1 из 3 КОРНИ А сколько вам тогда было лет и где это было? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА»  |

### ✅ Закрыли вкладку посреди записи — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-zakryli-vkladku-posredi-zapisi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 1.0 с |  |  |
| 2 | 11-17 Говорим и закрываем вкладку | ✅ прошёл | 6.5 с | [02-11-17-govorim-i-zakryvaem-vkladku](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku.jpg) [02-11-17-govorim-i-zakryvaem-vkladku-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/02-11-17-govorim-i-zakryvaem-vkladku-ves.jpg) |  |
| 3 | 11-17 Открыли книгу снова: запись предлагают восстановить | ✅ прошёл | 0.5 с |  |  |
| 4 | 11-17 Экран с восстановленной записью | ✅ прошёл | 0.0 с | [04-11-17-ekran-s-vosstanovlennoy-zapis-yu](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu.jpg) [04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/04-11-17-ekran-s-vosstanovlennoy-zapis-yu-ves.jpg) |  |
| 5 | 11-17 Восстановленная ушла к тому же вопросу | ✅ прошёл | 0.9 с | [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe.jpg) [05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/05-11-17-vosstanovlennaya-ushla-k-tomu-zhe-ves.jpg) |  |
| 6 | 11-38 «Назад» после отправки: рассказ не уходит снова | ✅ прошёл | 3.3 с | [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh.jpg) [06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves](iphone/b32-zapis-zakryli-vkladku-posredi-zapisi/06-11-38-nazad-posle-otpravki-rasskaz-ne-uh-ves.jpg) |  |

### ✅ Микрофон запрещён, свернули, медленная сеть — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-mikrofon-zapreschen-svernuli-m`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-59 Микрофон запрещён: понятная подсказка и загрузка файла | ✅ прошёл | 2.9 с | [02-11-59-mikrofon-zapreschen-ponyatnaya-pod](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod.jpg) [02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/02-11-59-mikrofon-zapreschen-ponyatnaya-pod-ves.jpg) | браузер без записи звука: окно разрешения проверяет только настоящий iPhone; Этот браузер не умеет записывать звук. Загрузите запись из диктофона кнопкой ниже. |
| 3 | 11-59 Микрофона нет вовсе | ✅ прошёл | 2.5 с | [03-11-59-mikrofona-net-vovse](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse.jpg) [03-11-59-mikrofona-net-vovse-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/03-11-59-mikrofona-net-vovse-ves.jpg) |  |
| 4 | 11-58 Свернули браузер посреди записи: сказанное цело, можно продолжить | ✅ прошёл | 9.1 с | [04-11-58-svernuli-brauzer-posredi-zapisi-sk](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk.jpg) [04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/04-11-58-svernuli-brauzer-posredi-zapisi-sk-ves.jpg) | таймер: 0:04; кнопки: А Книга: Анна ▾, Вопросы: русский ▾, 🔊 Прослушать вопрос, Понятно, Готово, Продолжить |
| 5 | 11-58 Договорили и отправили | ✅ прошёл | 5.0 с | [05-11-58-dogovorili-i-otpravili](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili.jpg) [05-11-58-dogovorili-i-otpravili-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/05-11-58-dogovorili-i-otpravili-ves.jpg) |  |
| 6 | 11-60 Медленная сеть: вопрос виден сразу, кнопки живые | ✅ прошёл | 2.4 с | [06-11-60-medlennaya-set-vopros-viden-srazu](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu.jpg) [06-11-60-medlennaya-set-vopros-viden-srazu-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/06-11-60-medlennaya-set-vopros-viden-srazu-ves.jpg) | вопрос через 2.4 с, кнопка записи через 2.4 с |
| 7 | 11-60 Два ответа подряд на медленной сети | ✅ прошёл | 16.6 с | [07-11-60-dva-otveta-podryad-na-medlennoy-se](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se.jpg) [07-11-60-dva-otveta-podryad-na-medlennoy-se-ves](iphone/b32-zapis-mikrofon-zapreschen-svernuli-m/07-11-60-dva-otveta-podryad-na-medlennoy-se-ves.jpg) |  |

### ✅ Нет сети при отправке рассказа — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-net-seti-pri-otpravke-rasskaza`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-01 Рассказ записан | ✅ прошёл | 7.7 с | [02-11-01-rasskaz-zapisan](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan.jpg) [02-11-01-rasskaz-zapisan-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/02-11-01-rasskaz-zapisan-ves.jpg) |  |
| 3 | 11-01 Без сети «Отправить рассказ»: видно, что связи нет | ✅ прошёл | 8.6 с | [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch.jpg) [03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/03-11-01-bez-seti-otpravit-rasskaz-vidno-ch-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 4 | 11-01 Запись осталась на экране | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-01 Сеть вернулась: рассказ ушёл | ✅ прошёл | 0.9 с | [05-11-01-set-vernulas-rasskaz-ushel](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel.jpg) [05-11-01-set-vernulas-rasskaz-ushel-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/05-11-01-set-vernulas-rasskaz-ushel-ves.jpg) |  |
| 6 | 11-01 Рассказ один | ✅ прошёл | 0.0 с |  |  |
| 7 | 11-03 Без сети «Пропустить»: вопрос не исчез, экран не пустой | ✅ прошёл | 6.4 с | [07-11-03-bez-seti-propustit-vopros-ne-ische](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische.jpg) [07-11-03-bez-seti-propustit-vopros-ne-ische-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/07-11-03-bez-seti-propustit-vopros-ne-ische-ves.jpg) | английское на экране: нет; о связи: ни слова; вопрос остался |
| 8 | 11-03 Сеть вернулась: «Пропустить» даёт следующий вопрос | ✅ прошёл | 0.1 с | [08-11-03-set-vernulas-propustit-daet-sleduy](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy.jpg) [08-11-03-set-vernulas-propustit-daet-sleduy-ves](iphone/b32-zapis-net-seti-pri-otpravke-rasskaza/08-11-03-set-vernulas-propustit-daet-sleduy-ves.jpg) |  |

Сайт сообщал:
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
| 5 | 11-61 Нажали: экран говорит, что работа пошла | ✅ прошёл | 2.1 с | [05-11-61-nazhali-ekran-govorit-chto-rabota](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota.jpg) [05-11-61-nazhali-ekran-govorit-chto-rabota-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/05-11-61-nazhali-ekran-govorit-chto-rabota-ves.jpg) |  |
| 6 | 11-14 Глава готова: открылась сама | ✅ прошёл | 0.2 с | [06-11-14-glava-gotova-otkrylas-sama](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama.jpg) [06-11-14-glava-gotova-otkrylas-sama-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/06-11-14-glava-gotova-otkrylas-sama-ves.jpg) |  |
| 7 | 11-61 Сборка упала: рассказ не потерян, есть что нажать | ✅ прошёл | 2.2 с | [07-11-61-sborka-upala-rasskaz-ne-poteryan-e](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e.jpg) [07-11-61-sborka-upala-rasskaz-ne-poteryan-e-ves](iphone/b32-zapis-ozhidanie-glavy-i-zastryavshay/07-11-61-sborka-upala-rasskaz-ne-poteryan-e-ves.jpg) | ← Глава «Корни» А Анна Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? e2e: сбой Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ П-01 Рецепт: записал ответ и закрыл вкладку до отправки — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Рецепт семьи», начал | ✅ прошёл | 0.8 с | [01-otkryl-recept-sem-i-nachal](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal.jpg) [01-otkryl-recept-sem-i-nachal-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/01-otkryl-recept-sem-i-nachal-ves.jpg) |  |
| 2 | Записал ответ, остановил, но не отправил | ✅ прошёл | 6.2 с | [02-zapisal-otvet-ostanovil-no-ne-otpravil](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil.jpg) [02-zapisal-otvet-ostanovil-no-ne-otpravil-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/02-zapisal-otvet-ostanovil-no-ne-otpravil-ves.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ✅ прошёл | 0.4 с | [03-zakryl-i-otkryl-snova-zapis-na-meste](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste.jpg) [03-zakryl-i-otkryl-snova-zapis-na-meste-ves](iphone/b3-1-s1-p-01-recept-zapisal-otvet-i-za/03-zakryl-i-otkryl-snova-zapis-na-meste-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: The operation is insecure.

### ✅ П-02 Нет сети: старт, оплата и вопрос говорят по-русски — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оплата без сети: понятная ошибка | ✅ прошёл | 0.6 с | [01-oplata-bez-seti-ponyatnaya-oshibka](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka.jpg) [01-oplata-bez-seti-ponyatnaya-oshibka-ves](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/01-oplata-bez-seti-ponyatnaya-oshibka-ves.jpg) | сообщение: «Нет связи. Проверьте интернет и попробуйте ещё раз.» |
| 2 | «Создать книгу» без сети: понятная ошибка | ✅ прошёл | 0.6 с | [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka.jpg) [02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-ves](iphone/b3-1-s1-p-02-net-seti-start-oplata-i-v/02-sozdat-knigu-bez-seti-ponyatnaya-oshibka-ves.jpg) | сообщение: «Нет связи. Проверьте интернет и попробуйте ещё раз.»; диктор его объявляет: да |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ П-03 Печать: спрашивают ли, куда и кому везти книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Печатная версия: экран оплаты | ✅ прошёл | 0.3 с | [01-pechatnaya-versiya-ekran-oplaty](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty.jpg) [01-pechatnaya-versiya-ekran-oplaty-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/01-pechatnaya-versiya-ekran-oplaty-ves.jpg) | оплата: полей 8; про адрес: «в зашифрованном виде и стираем после вручения. Кому Телефон получателя Адрес Страна, город, улица, дом, квартира, индекс Код общины или пром» |
| 2 | Без адреса не платит: просит указать, куда отправить | ✅ прошёл | 0.1 с | [02-bez-adresa-ne-platit-prosit-ukazat-kuda](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-bez-adresa-ne-platit-prosit-ukazat-kuda.jpg) [02-bez-adresa-ne-platit-prosit-ukazat-kuda-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/02-bez-adresa-ne-platit-prosit-ukazat-kuda-ves.jpg) |  |
| 3 | Оплатил (демо) | ✅ прошёл | 0.4 с | [03-oplatil-demo](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-oplatil-demo.jpg) [03-oplatil-demo-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/03-oplatil-demo-ves.jpg) | после оплаты: полей 0; про адрес: ни слова |
| 4 | Настройки книги в кабинете | ✅ прошёл | 0.2 с | [04-nastroyki-knigi-v-kabinete](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-nastroyki-knigi-v-kabinete.jpg) [04-nastroyki-knigi-v-kabinete-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/04-nastroyki-knigi-v-kabinete-ves.jpg) | кабинет: полей 5; про адрес: «ачен Печатная · Стандарт Печать: оплачена, готовим к печати Адрес доставки сохранён в зашифрованном виде. После вручения мы его сотрём. Изме» |
| 5 | Адрес доставки где-то спросили | ✅ прошёл | 0.0 с | [05-adres-dostavki-gde-to-sprosili](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/05-adres-dostavki-gde-to-sprosili.jpg) [05-adres-dostavki-gde-to-sprosili-ves](iphone/b3-1-s1-p-03-pechat-sprashivayut-li-ku/05-adres-dostavki-gde-to-sprosili-ves.jpg) |  |

### ✅ П-04 Читатель на странице рассказа: нет кнопок правки — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ у читателя: ничего лишнего | ✅ прошёл | 0.3 с | [01-rasskaz-u-chitatelya-nichego-lishnego](iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego.jpg) [01-rasskaz-u-chitatelya-nichego-lishnego-ves](iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass/01-rasskaz-u-chitatelya-nichego-lishnego-ves.jpg) | кнопки и ссылки: ← Глава «Корни» → /f/…/chapter/roots · Открыть страницу голоса → http://localhost:3000/listen/<ссылка>?s=<скрыто> · Скачать QR для слайда → data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%221024%22%20height%3D%221024%22%20viewBox%3D%220%200%2049%2049%22%20shape-rendering%3D%22crispEdges%22%3E%3Cpath%20fill%3D%22%23ffffff%22%20d%3D%22M0%200h49v49H0z%22%2F%3E%3Cpath%20stroke%3D%22%23000000%22%20d%3D%22M4%204.5h7m5%200h1m2%200h2m3%200h1m1%200h3m1%200h1m4%200h1m2%200h7M4%205.5h1m5%200h1m2%200h1m1%200h3m1%200h2m1%200h1m3%200h1m4%200h4m1%200h1m1%200h1m5%200h1M4%206.5h1m1%200h3m1%200h1m1%200h3m5%200h1m2%200h2m5%200h1m3%200h1m1%200h1m1%200h1m1%200h3m1%200h1M4%207.5h1m1%200h3m1%200h1m1%200h1m6%200h2m1%200h1m1%200h3m4%200h3m2%200h1m1%200h1m1%200h3m1%200h1M4%208.5h1m1%200h3m1%200h1m1%200h3m3%200h1m2%200h1m1%200h1m1%200h1m1%200h4m2%200h3m2%200h1m1%200h3m1%200h1M4%209.5h1m5%200h1m1%200h1m2%200h1m1%200h1m4%200h1m2%200h1m2%200h6m2%200h1m1%200h1m5%200h1M4%2010.5h7m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h1m1%200h7M12%2011.5h2m3%200h2m5%200h2m1%200h2m1%200h1m5%200h1M4%2012.5h1m1%200h5m3%200h2m2%200h1m1%200h2m7%200h3m1%200h1m4%200h5M6%2013.5h1m1%200h2m3%200h1m5%200h1m3%200h2m1%200h3m1%200h1m1%200h9m1%200h1m1%200h1M4%2014.5h1m1%200h1m1%200h3m2%200h1m3%200h1m2%200h1m4%200h1m3%200h3m2%200h1m2%200h2m4%200h1M4%2015.5h3m1%200h2m1%200h1m1%200h2m1%200h2m1%200h2m1%200h1m1%200h2m1%200h2m1%200h2m2%200h1m1%200h1m3%200h2M4%2016.5h7m2%200h1m2%200h1m1%200h1m2%200h3m2%200h1m2%200h2m2%200h4m2%200h1m1%200h4M4%2017.5h1m2%200h2m3%200h1m4%200h2m2%200h1m2%200h2m2%200h2m1%200h2m2%200h2m3%200h5M7%2018.5h1m2%200h1m2%200h1m2%200h2m2%200h4m2%200h1m3%200h1m2%200h1m3%200h2m3%200h1M4%2019.5h1m2%200h2m2%200h1m1%200h2m7%200h4m2%200h1m1%200h1m1%200h1m1%200h1m2%200h4m3%200h1M4%2020.5h3m1%200h3m1%200h2m2%200h1m2%200h2m2%200h1m1%200h2m1%200h1m1%200h1m1%200h4m1%200h1m1%200h1m2%200h1M4%2021.5h2m3%200h1m1%200h1m1%200h2m2%200h9m3%200h2m1%200h1m2%200h4m1%200h2m1%200h2M4%2022.5h1m3%200h3m9%200h2m2%200h2m3%200h5m2%200h1m3%200h2M6%2023.5h1m1%200h1m2%200h1m1%200h1m1%200h1m2%200h1m2%200h6m1%200h2m2%200h1m2%200h3m2%200h1M10%2024.5h2m5%200h1m5%200h1m1%200h1m1%200h1m2%200h1m3%200h1m2%200h1m1%200h1m1%200h2M6%2025.5h3m2%200h3m3%200h4m1%200h7m3%200h1m1%200h3m1%200h3m1%200h3M6%2026.5h2m2%200h1m2%200h3m1%200h1m1%200h1m1%200h2m1%200h2m2%200h2m1%200h1m1%200h2m1%200h2m2%200h2M5%2027.5h2m1%200h2m2%200h1m2%200h1m2%200h2m5%200h1m4%200h1m1%200h1m3%200h1m4%200h1m1%200h2M5%2028.5h1m2%200h3m3%200h1m1%200h1m1%200h2m1%200h1m7%200h3m1%200h1m3%200h1m1%200h1m3%200h2M4%2029.5h6m1%200h1m1%200h1m1%200h2m3%200h1m2%200h6m1%200h1m1%200h5m1%200h1m1%200h2m2%200h1M7%2030.5h2m1%200h11m3%200h1m1%200h1m1%200h4m2%200h1m1%200h2m1%200h1M6%2031.5h1m1%200h2m2%200h2m1%200h4m3%200h4m1%200h2m2%200h2m1%200h3m3%200h2m2%200h1M4%2032.5h1m1%200h9m1%200h3m1%200h5m2%200h3m2%200h6m1%200h1m1%200h2M4%2033.5h2m3%200h1m1%200h2m3%200h4m1%200h2m6%200h1m1%200h1m2%200h5m1%200h3m1%200h1M4%2034.5h1m3%200h1m1%200h4m1%200h4m1%200h2m2%200h1m2%200h3m1%200h2m1%200h1m1%200h1m1%200h1m2%200h3M4%2035.5h1m1%200h1m6%200h1m2%200h1m1%200h1m1%200h1m1%200h1m2%200h1m1%200h1m3%200h1m4%200h1m1%200h3M4%2036.5h1m5%200h1m7%200h3m4%200h5m1%200h3m1%200h8m1%200h1M12%2037.5h1m2%200h1m1%200h1m5%200h2m2%200h1m2%200h1m2%200h4m3%200h1m2%200h2M4%2038.5h7m2%200h1m1%200h1m1%200h1m4%200h1m1%200h1m1%200h1m4%200h1m1%200h1m1%200h2m1%200h1m1%200h1M4%2039.5h1m5%200h1m1%200h1m2%200h2m3%200h1m2%200h2m2%200h1m2%200h1m1%200h3m1%200h1m3%200h2m1%200h1M4%2040.5h1m1%200h3m1%200h1m1%200h1m1%200h3m5%200h1m2%200h2m4%200h1m4%200h5m1%200h1M4%2041.5h1m1%200h3m1%200h1m1%200h2m2%200h1m1%200h1m1%200h2m1%200h3m1%200h2m1%200h1m1%200h1m1%200h1m2%200h1m1%200h1m2%200h1M4%2042.5h1m1%200h3m1%200h1m1%200h2m1%200h1m4%200h2m2%200h2m4%200h3m1%200h1m1%200h5M4%2043.5h1m5%200h1m3%200h1m3%200h1m1%200h1m3%200h2m5%200h2m3%200h3m1%200h2m1%200h1M4%2044.5h7m1%200h5m1%200h1m1%200h1m2%200h1m3%200h1m1%200h1m3%200h1m1%200h1m1%200h1m1%200h2%22%2F%3E%3C%2Fsvg%3E%0A · Отправить семье · Другие способы · Словарь имён: одно имя — сразу во всех главах → → /f/…/names · Следующая глава → → /f/…/chapter/childhood |
| 2 | Читатель нажал правку (a[href*='/names']): куда попал | ✅ прошёл | 0.3 с | [02-chitatel-nazhal-pravku-a-href-names-kuda](iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass/02-chitatel-nazhal-pravku-a-href-names-kuda.jpg) | открылось: В Книга: Вымышленная Мария ▾ O ← Глава «Корни» В Вымышленная Мария КОРНИ Откуда мы «Отец говорил: корень у нас там, а жить нам здесь.» Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарн |
| 3 | Читатель нажал правку (a[href*='/draft/']): куда попал | ✅ прошёл | 0.1 с | [03-chitatel-nazhal-pravku-a-href-draft-kuda](iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass/03-chitatel-nazhal-pravku-a-href-draft-kuda.jpg) [03-chitatel-nazhal-pravku-a-href-draft-kuda-ves](iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass/03-chitatel-nazhal-pravku-a-href-draft-kuda-ves.jpg) | такой кнопки нет |
| 4 | Адрес правки у читателя открывает рассказ, а не форму | ✅ прошёл | 0.2 с | [04-adres-pravki-u-chitatelya-otkryvaet-rass](iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass/04-adres-pravki-u-chitatelya-otkryvaet-rass.jpg) [04-adres-pravki-u-chitatelya-otkryvaet-rass-ves](iphone/b3-1-s1b-p-04-chitatel-na-stranice-rass/04-adres-pravki-u-chitatelya-otkryvaet-rass-ves.jpg) |  |
| 5 | Прямая правка читателя — отказ, заголовок прежний | ✅ прошёл | 0.1 с |  | ответ 403 |

### ✅ П-05 Сказка 2.0 на турецком: предложена и пишется — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка написана | ✅ прошёл | 0.2 с | [01-skazka-napisana](iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr/01-skazka-napisana.jpg) [01-skazka-napisana-ves](iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr/01-skazka-napisana-ves.jpg) | покупка 200 {"kind":"tale2","threshold":{"sections":7,"needSections":4,"stories":12,"needStories":12,"open":true},"access":{"open":true,"source":"purchase","rewritesLeft":1; письмо 200 {"kind":"tale2","threshold":{"sections":7,"needSections":4,"stories":12,"needStories":12,"open":true},"access":{"open":true,"source":"purchase","rewritesLeft":1 |
| 2 | Türkçe: сказка открылась на турецком | ✅ прошёл | 1.7 с | [02-t-rk-e-skazka-otkrylas-na-tureckom](iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr/02-t-rk-e-skazka-otkrylas-na-tureckom.jpg) [02-t-rk-e-skazka-otkrylas-na-tureckom-ves](iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr/02-t-rk-e-skazka-otkrylas-na-tureckom-ves.jpg) | вкладка Türkçe есть: true; ответ 200: {"page":8,"image":"/api/media/<строка> |
| 3 | PDF сказки на турецком отдаётся | ✅ прошёл | 0.2 с | [03-pdf-skazki-na-tureckom-otdaetsya](iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya.jpg) [03-pdf-skazki-na-tureckom-otdaetsya-ves](iphone/b3-1-s1b-p-05-skazka-2-0-na-tureckom-pr/03-pdf-skazki-na-tureckom-otdaetsya-ves.jpg) | PDF tr: 200 |

### ❌ П-16 Турецкий — второй язык книги: глава собирается — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1b-p-16-tureckiy-vtoroy-yazyk-kni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Язык книги «Türkçe» предлагают добавить | ✅ прошёл | 0.7 с | [01-yazyk-knigi-t-rk-e-predlagayut-dobavit](iphone/b3-1-s1b-p-16-tureckiy-vtoroy-yazyk-kni/01-yazyk-knigi-t-rk-e-predlagayut-dobavit.jpg) [01-yazyk-knigi-t-rk-e-predlagayut-dobavit-ves](iphone/b3-1-s1b-p-16-tureckiy-vtoroy-yazyk-kni/01-yazyk-knigi-t-rk-e-predlagayut-dobavit-ves.jpg) |  |
| 2 | Глава «Корни» собрана по-русски и на uk | ❌ упал | 24.5 с | [02-glava-korni-sobrana-po-russki-i-na-uk-upal](iphone/b3-1-s1b-p-16-tureckiy-vtoroy-yazyk-kni/02-glava-korni-sobrana-po-russki-i-na-uk-upal.jpg) [02-glava-korni-sobrana-po-russki-i-na-uk-upal-ves](iphone/b3-1-s1b-p-16-tureckiy-vtoroy-yazyk-kni/02-glava-korni-sobrana-po-russki-i-na-uk-upal-ves.jpg) | строки глав: [{"lang":"ru","status":"rejected","error":null}]; последний заход: 200 {"ok":true,"chapter":"b08bcd27/roots","unit":"—","status":"rejected","more":false,"ms":11}; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни Коріння Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Кукси у печки читать → Тетрадь на двоих читать → Сорок лет на рисовых полях читать → Выбрать книгу ← Оглавление |
| 3 | Глава «Корни» собрана по-русски и на tr | ❌ упал | 24.5 с | [03-glava-korni-sobrana-po-russki-i-na-tr-upal](iphone/b3-1-s1b-p-16-tureckiy-vtoroy-yazyk-kni/03-glava-korni-sobrana-po-russki-i-na-tr-upal.jpg) [03-glava-korni-sobrana-po-russki-i-na-tr-upal-ves](iphone/b3-1-s1b-p-16-tureckiy-vtoroy-yazyk-kni/03-glava-korni-sobrana-po-russki-i-na-tr-upal-ves.jpg) | строки глав: [{"lang":"ru","status":"rejected","error":null}]; последний заход: 200 {"ok":true,"chapter":"78794b98/roots","unit":"—","status":"rejected","more":false,"ms":11}; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни Kökler Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Кукси у печки читать → Тетрадь на двоих читать → Сорок лет на рисовых полях читать → Выбрать книгу ← Оглавление |
| 4 | База принимает главу на турецком | ✅ прошёл | 0.0 с | [04-baza-prinimaet-glavu-na-tureckom](iphone/b3-1-s1b-p-16-tureckiy-vtoroy-yazyk-kni/04-baza-prinimaet-glavu-na-tureckom.jpg) [04-baza-prinimaet-glavu-na-tureckom-ves](iphone/b3-1-s1b-p-16-tureckiy-vtoroy-yazyk-kni/04-baza-prinimaet-glavu-na-tureckom-ves.jpg) | ответ базы: принято |

### ✅ П-18 Промокод: нажал «Оплатить», пока код проверяется — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка с промокодом, экран оплаты, код ещё проверяется | ✅ прошёл | 7.6 с | [01-ssylka-s-promokodom-ekran-oplaty-kod-esc](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc.jpg) [01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/01-ssylka-s-promokodom-ekran-oplaty-kod-esc-ves.jpg) | кнопка во время проверки: «Оплатить (демо)», активна: true |
| 2 | Нажал сразу: скидка в заказе есть или кнопка подождала | ✅ прошёл | 0.3 с | [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno.jpg) [02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-ves](iphone/b3-1-s1-p-18-promokod-nazhal-oplatit-p/02-nazhal-srazu-skidka-v-zakaze-est-ili-kno-ves.jpg) | заказов 1: amount_kzt=11920; проверок кода задержано 1 |

### ✅ П-19 Своя книга: виды языков в настройках — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница книги: блок языка | ✅ прошёл | 0.7 с | [01-stranica-knigi-blok-yazyka](iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka.jpg) [01-stranica-knigi-blok-yazyka-ves](iphone/b3-1-s1-p-19-svoya-kniga-vidy-yazykov/01-stranica-knigi-blok-yazyka-ves.jpg) | блок языка: не нашёлся; листы и кнопки языка: lang-add, lang-chips, lang-add-open, sheet-lang-add, lang-add-search, lang-add-recommended, lang-add-kk, lang-add-all, lang-add-en, lang-add-ko, lang-add-uk, lang-add-tr, sheet-lang-add-done |

### ✅ П-20 «Собрать без ответа»: сервер отказал — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Короткий ответ, пришло уточнение | ✅ прошёл | 1.6 с | [01-korotkiy-otvet-prishlo-utochnenie](iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server/01-korotkiy-otvet-prishlo-utochnenie.jpg) [01-korotkiy-otvet-prishlo-utochnenie-ves](iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server/01-korotkiy-otvet-prishlo-utochnenie-ves.jpg) |  |
| 2 | Экран главы ждёт ответа | ✅ прошёл | 0.5 с | [02-ekran-glavy-zhdet-otveta](iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta.jpg) [02-ekran-glavy-zhdet-otveta-ves](iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server/02-ekran-glavy-zhdet-otveta-ves.jpg) |  |
| 3 | Отказ сервера: на экране об этом сказано | ✅ прошёл | 1.6 с | [03-otkaz-servera-na-ekrane-ob-etom-skazano](iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server/03-otkaz-servera-na-ekrane-ob-etom-skazano.jpg) [03-otkaz-servera-na-ekrane-ob-etom-skazano-ves](iphone/b3-1-s1b-p-20-sobrat-bez-otveta-server/03-otkaz-servera-na-ekrane-ob-etom-skazano-ves.jpg) | на экране: Д Книга: Дедушка Борис ▾ Сохранить книгу ← Глава «Корни» Д Дедушка Борис Глава готовится Ждём ответ на уточнение — соберём главу через ~6 минут Уточнение, на которое ещё нет ответа: «А сколько вам тогда было лет и где это было?» Ничего не зависло: глава подождёт ответа, чтобы рассказ был полнее. Если отвечать не хочется — глава соберётся сама. Ответить Собрать без ответа Не получилось начать сборк |

Сайт сообщал:
- ответ 500: POST /api/stories/e1f4cf4b…/followup
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### ✅ П-26 Книга удаляется: QR рассказа и голоса родного — iPhone, вертикально

Роль: гость с QR · папка `iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До удаления QR голоса открывается | ✅ прошёл | 0.3 с | [01-do-udaleniya-qr-golosa-otkryvaetsya](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/01-do-udaleniya-qr-golosa-otkryvaetsya.jpg) |  |
| 2 | Владелец просит удалить книгу | ✅ прошёл | 0.5 с | [02-vladelec-prosit-udalit-knigu](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu.jpg) [02-vladelec-prosit-udalit-knigu-ves](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/02-vladelec-prosit-udalit-knigu-ves.jpg) |  |
| 3 | Ссылка семьи во время удаления | ✅ прошёл | 0.2 с | [03-ssylka-sem-i-vo-vremya-udaleniya](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/03-ssylka-sem-i-vo-vremya-udaleniya.jpg) |  |
| 4 | QR голоса родного во время удаления закрыт | ✅ прошёл | 0.1 с | [04-qr-golosa-rodnogo-vo-vremya-udaleniya-za](iphone/b3-1-s1-p-26-kniga-udalyaetsya-qr-rass/04-qr-golosa-rodnogo-vo-vremya-udaleniya-za.jpg) | ответ 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ П-27 Ссылка скидки с процентом в коде — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка /checkout/promo/50%25: не падает | ❌ упал | 0.0 с | [01-ssylka-checkout-promo-50-25-ne-padaet-upal](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/01-ssylka-checkout-promo-50-25-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/50%25 |
| 2 | Ссылка /checkout/promo/%2525: не падает | ✅ прошёл | 0.7 с | [02-ssylka-checkout-promo-2525-ne-padaet](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet.jpg) [02-ssylka-checkout-promo-2525-ne-padaet-ves](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/02-ssylka-checkout-promo-2525-ne-padaet-ves.jpg) | ответ 200, пришли на / |
| 3 | Ссылка /checkout/promo/SALE%2550: не падает | ✅ прошёл | 0.1 с | [03-ssylka-checkout-promo-sale-2550-ne-padae](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae.jpg) [03-ssylka-checkout-promo-sale-2550-ne-padae-ves](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/03-ssylka-checkout-promo-sale-2550-ne-padae-ves.jpg) | ответ 200, пришли на / |
| 4 | Ссылка /checkout/promo/%E0%A4%A: не падает | ❌ упал | 0.0 с | [04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal](iphone/b3-1-s1-p-27-ssylka-skidki-s-procentom/04-ssylka-checkout-promo-e0-a4-a-ne-padaet-upal.jpg) | ответ 500, пришли на /checkout/promo/%E0%A4%A |

Сайт сообщал:
- ответ 500: GET /checkout/promo/50%25
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- ответ 500: GET /checkout/promo/%E0%A4%A

### ✅ Правка главы: пустое, длинное, эмодзи — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-45 Пустой абзац возвращает текст книги | ✅ прошёл | 0.5 с | [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn.jpg) [02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/02-11-45-pustoy-abzac-vozvraschaet-tekst-kn-ves.jpg) | Ваша правка сохранена — проверьте |
| 3 | 11-45 Больше 4000 знаков: понятный отказ, а не тихая обрезка | ✅ прошёл | 0.5 с | [03-11-45-bol-she-4000-znakov-ponyatnyy-otka](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka.jpg) [03-11-45-bol-she-4000-znakov-ponyatnyy-otka-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/03-11-45-bol-she-4000-znakov-ponyatnyy-otka-ves.jpg) | вставили 4830, в поле 4830; сказано: Не помещается: до 4000 знаков, сейчас 4829. Сократите или разделите на два абзаца. |
| 4 | 11-45 Эмодзи и переносы сохраняются как введено | ✅ прошёл | 0.6 с | [04-11-45-emodzi-i-perenosy-sohranyayutsya-k](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k.jpg) [04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/04-11-45-emodzi-i-perenosy-sohranyayutsya-k-ves.jpg) |  |
| 5 | 11-45 Глава на странице после правок | ✅ прошёл | 0.1 с | [05-11-45-glava-na-stranice-posle-pravok](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok.jpg) [05-11-45-glava-na-stranice-posle-pravok-ves](iphone/b32-zapis-pravka-glavy-pustoe-dlinnoe-em/05-11-45-glava-na-stranice-posle-pravok-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to fetch RSC payload for http://localhost:3000/f/<скрыто>/chapter/roots. Falling back to browser navigation. TypeError: Load failed

### ✅ Правка рассказа и главы: нет сети, длинное, двое — iPhone, вертикально

Роль: владелец · папка `iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга владельца | ✅ прошёл | 0.8 с |  |  |
| 2 | 11-13 Рассказ: без сети «Сохранить» — «Нет связи», правка на экране | ✅ прошёл | 2.8 с | [02-11-13-rasskaz-bez-seti-sohranit-net-svya](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya.jpg) [02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/02-11-13-rasskaz-bez-seti-sohranit-net-svya-ves.jpg) | на экране: Нет связи. Правки не потерялись — нажмите «Сохранить» ещё раз. |
| 3 | 11-13 Сеть вернулась: рассказ сохранён | ✅ прошёл | 0.3 с | [03-11-13-set-vernulas-rasskaz-sohranen](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen.jpg) [03-11-13-set-vernulas-rasskaz-sohranen-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/03-11-13-set-vernulas-rasskaz-sohranen-ves.jpg) |  |
| 4 | 11-13 Глава: без сети «Сохранить» — правка не пропала, экран цел | ✅ прошёл | 3.5 с | [04-11-13-glava-bez-seti-sohranit-pravka-ne](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne.jpg) [04-11-13-glava-bez-seti-sohranit-pravka-ne-ves](iphone/b32-zapis-pravka-rasskaza-i-glavy-net-se/04-11-13-glava-bez-seti-sohranit-pravka-ne-ves.jpg) | А Книга: Анна ▾ O ← Оглавление ГЛАВА 1 Корни Обновляем главу после вашей правки… собираем → проверяем Пока можно читать рассказы ниже — глава появится здесь сама. Дом у реки Дом стоял у самой реки. Ве |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ рассказ: «Уйти без сохранения?» на ссылке и «Назад»; чужая правка — выбор, а не затирание — iPhone, вертикально

Роль: владелец · папка `iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('link', { name: /Исправить имена/ }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-link-name-is](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/01-ekran-pered-click-getbyrole-link-name-is.jpg) [01-ekran-pered-click-getbyrole-link-name-is-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/01-ekran-pered-click-getbyrole-link-name-is-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: 'Отменить' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-ot](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/02-ekran-pered-click-getbyrole-link-name-ot.jpg) [02-ekran-pered-click-getbyrole-link-name-ot-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/02-ekran-pered-click-getbyrole-link-name-ot-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Сохранить', exact: true }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Да, сохранить' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «close» [object Object] | ✅ прошёл | 0.0 с | [05-ekran-pered-close-object-object](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/05-ekran-pered-close-object-object.jpg) [05-ekran-pered-close-object-object-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/05-ekran-pered-close-object-object-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Сохранить', exact: true }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Да, сохранить' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('draft-conflict').getByRole('button', { name: 'С | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-draft-conf](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/08-ekran-pered-click-getbytestid-draft-conf.jpg) [08-ekran-pered-click-getbytestid-draft-conf-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/08-ekran-pered-click-getbytestid-draft-conf-ves.jpg) |  |
| 9 | Экран перед «goto» /draft/<ссылка>?token=… | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-draft-ssylka-token](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/09-ekran-pered-goto-draft-ssylka-token.jpg) [09-ekran-pered-goto-draft-ssylka-token-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/09-ekran-pered-goto-draft-ssylka-token-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Сохранить', exact: true }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: 'Да, сохранить' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/12-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ рецепт: закрыли вкладку до отправки → запись на месте; «Пропустить» переспрашивает — iPhone, вертикально

Роль: владелец · папка `iphone/n1-pravki-recept-zakryli-vkladku-do-otpr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('recipe-begin') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-recipe-beg](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/01-ekran-pered-click-getbytestid-recipe-beg.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/02-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/04-ekran-pered-reload-object-object.jpg) |  |
| 5 | Экран перед «click» getByTestId('recipe-skip') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-recipe-ski](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/05-ekran-pered-click-getbytestid-recipe-ski.jpg) [05-ekran-pered-click-getbytestid-recipe-ski-ves](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/05-ekran-pered-click-getbytestid-recipe-ski-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Сеть пропала посреди длинной записи — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-zapis-set-propala-posredi-dlinnoy-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.7 с |  |  |
| 2 | 11-02 Шестая минута: сеть пропала, запись идёт | ✅ прошёл | 9.8 с | [02-11-02-shestaya-minuta-set-propala-zapis](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis.jpg) [02-11-02-shestaya-minuta-set-propala-zapis-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/02-11-02-shestaya-minuta-set-propala-zapis-ves.jpg) |  |
| 3 | 11-02 «Готово» и отправка без сети | ✅ прошёл | 8.7 с | [03-11-02-gotovo-i-otpravka-bez-seti](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti.jpg) [03-11-02-gotovo-i-otpravka-bez-seti-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/03-11-02-gotovo-i-otpravka-bez-seti-ves.jpg) | на экране: Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 4 | 11-02 Сеть вернулась: ушёл весь рассказ | ✅ прошёл | 0.9 с | [04-11-02-set-vernulas-ushel-ves-rasskaz](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz.jpg) [04-11-02-set-vernulas-ushel-ves-rasskaz-ves](iphone/b32-zapis-set-propala-posredi-dlinnoy-za/04-11-02-set-vernulas-ushel-ves-rasskaz-ves.jpg) |  |
| 5 | 11-02 Один рассказ, длина больше пяти минут | ✅ прошёл | 0.0 с |  | рассказов 1, длина 487.3 с |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ Сеть пропала при прослушивании — iPhone, вертикально

Роль: ссылка · папка `iphone/b32-zapis-set-propala-pri-proslushivanii`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга | ✅ прошёл | 0.6 с |  |  |
| 2 | 11-15 Глава играет | ✅ прошёл | 3.4 с | [02-11-15-glava-igraet](iphone/b32-zapis-set-propala-pri-proslushivanii/02-11-15-glava-igraet.jpg) |  |
| 3 | 11-15 Минута без сети: экран не пустой | ✅ прошёл | 30.0 с | [03-11-15-minuta-bez-seti-ekran-ne-pustoy](iphone/b32-zapis-set-propala-pri-proslushivanii/03-11-15-minuta-bez-seti-ekran-ne-pustoy.jpg) | без сети: {"t":33.215426959,"p":false,"err":0} |
| 4 | 11-15 Сеть вернулась: играет дальше с того же места | ✅ прошёл | 5.0 с | [04-11-15-set-vernulas-igraet-dal-she-s-togo](iphone/b32-zapis-set-propala-pri-proslushivanii/04-11-15-set-vernulas-igraet-dal-she-s-togo.jpg) | после: {"t":38.519601082,"p":false,"err":0} |

### ✅ №1 Хранилище не отдало запись: рассказ расшифровывается сам потом — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Рассказ отправлен | ✅ прошёл | 2.5 с | [01-rasskaz-otpravlen](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen.jpg) [01-rasskaz-otpravlen-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/01-rasskaz-otpravlen-ves.jpg) |  |
| 2 | Хранилище не ответило: рассказ ждёт, а не «не получилось» | ✅ прошёл | 0.0 с |  | статус transcribing, отметка: storage-retry |
| 3 | Экран рассказа после сбоя | ✅ прошёл | 0.2 с | [03-ekran-rasskaza-posle-sboya](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-ekran-rasskaza-posle-sboya.jpg) [03-ekran-rasskaza-posle-sboya-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/03-ekran-rasskaza-posle-sboya-ves.jpg) | статус transcribing, ошибка: storage-retry |
| 4 | Сторож сам взял рассказ снова | ✅ прошёл | 30.5 с | [04-storozh-sam-vzyal-rasskaz-snova](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/04-storozh-sam-vzyal-rasskaz-snova.jpg) [04-storozh-sam-vzyal-rasskaz-snova-ves](iphone/b3-1-s1-1-hranilische-ne-otdalo-zapis/04-storozh-sam-vzyal-rasskaz-snova-ves.jpg) |  |

### ✅ №3 Голос родного: записал и закрыл вкладку до отправки — iPhone, вертикально

Роль: родной · папка `iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка родных: согласие | ✅ прошёл | 0.6 с | [01-ssylka-rodnyh-soglasie](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie.jpg) [01-ssylka-rodnyh-soglasie-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/01-ssylka-rodnyh-soglasie-ves.jpg) |  |
| 2 | Записал голос, остановил | ✅ прошёл | 6.1 с | [02-zapisal-golos-ostanovil](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/02-zapisal-golos-ostanovil.jpg) [02-zapisal-golos-ostanovil-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/02-zapisal-golos-ostanovil-ves.jpg) |  |
| 3 | Закрыл и открыл снова: запись на месте | ✅ прошёл | 0.4 с | [03-zakryl-i-otkryl-snova-zapis-na-meste](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste.jpg) [03-zakryl-i-otkryl-snova-zapis-na-meste-ves](iphone/b3-1-s1-3-golos-rodnogo-zapisal-i-zakr/03-zakryl-i-otkryl-snova-zapis-na-meste-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: The operation is insecure.
