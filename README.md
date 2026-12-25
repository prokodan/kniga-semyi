# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51773329296
- **Место:** mock
- **Версия продукта:** d03ca5d
- **Сценарии с ветки:** z6/pr0-progon
- **Сценарий × устройство:** 52, прошло 32, не прошло 20

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 10-09, 10-10 Фикстура и голос | desktop | 7. 10-10 Голос загружен | page.goto: Timeout 20000ms exceeded. Call log: - navigating to "http://localhost:3000/admin?view=tools", waiting until "load"  | desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/07-10-10-golos-zagruzhen-upal.jpg |
| 10-103 Слова семьи в «Голосе» | desktop | 2. 10-103: слова открытой (демо) семьи: заполнить, исправить, послушать, сохранить | locator.scrollIntoViewIfNeeded: Element is not attached to the DOM Call log: - attempting scroll into view action - waiting for element to be stable - element is not stable - retrying scroll into view action - waiting for element to be stable  | нет |
| 10-18…10-21 Сотрудники | desktop | 10. 10-18 Добавить: center | не закончен | нет |
| 10-28 Фильтры списка семей | desktop | 2. Фильтр «Сами (/start)» | locator.innerText: Timeout 20000ms exceeded. Call log: - waiting for locator('#orders').first()  | desktop/b33-a-semyi-10-28-fil-try-spiska-semey/02-fil-tr-sami-start-upal.jpg |
| 10-28 Фильтры списка семей | desktop | 3. Фильтр «Центры» | locator.click: Error: strict mode violation: getByRole('link', { name: 'Центры', exact: true }) resolved to 2 elements: 1) <a href="/admin/centers" class="press flex min-h-12 items-center rounded-button border px-4 text-base border-line bg-paper text-ink">Центры</a> aka getByTestId('admin-nav').getB | desktop/b33-a-semyi-10-28-fil-try-spiska-semey/03-fil-tr-centry-upal.jpg |
| 10-28 Фильтры списка семей | desktop | 4. Фильтр «Все» | locator.innerText: Timeout 20000ms exceeded. Call log: - waiting for locator('#orders').first()  | desktop/b33-a-semyi-10-28-fil-try-spiska-semey/04-fil-tr-vse-upal.jpg |
| 10-31, 10-32 Заявка из кабинета, вторая попытка, удалённая книга | desktop | 3. 10-31 «Вернуть и снять права» | locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('[data-refund-request="1"]').locator('details').filter({ has: locator('summary').filter({ hasText: /^Вернуть/ }) }).last().locator('summary')  | desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/03-10-31-vernut-i-snyat-prava-upal.jpg |
| 10-31, 10-32 Заявка из кабинета, вторая попытка, удалённая книга | desktop | 4. 10-31 Повторное нажатие в старой вкладке | locator.click: Test ended. Call log: - waiting for locator('[data-refund-request="1"]').locator('details').filter({ has: locator('summary').filter({ hasText: /^Вернуть/ }) }).last().locator('summary')  | нет |
| 10-31, 10-32 Заявка из кабинета, вторая попытка, удалённая книга | desktop | 5. 10-31 Кабинет семьи после возврата | page.goto: Target page, context or browser has been closed | нет |
| 10-33, 10-34 Возврат целиком и частью | desktop | 10. 10-34 Ровно весь остаток | page.waitForResponse: Timeout 20000ms exceeded while waiting for event "response" | desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/10-10-34-rovno-ves-ostatok-upal.jpg |
| 10-35 П-23 Вторая книга со скидкой: вычет | desktop | 2. П-23 Возврат из заявки | locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('[data-refund-request="4"]').getByRole('button', { name: 'Вернуть и снять права' })  | нет |
| 10-35 П-23 Вторая книга со скидкой: вычет | desktop | 3. П-23 Возврат из заявки ещё раз | page.goto: Target page, context or browser has been closed | нет |
| 10-35 П-23 Вторая книга со скидкой: вычет | desktop | 4. 10-35 Из карточки без галочки | page.goto: Target page, context or browser has been closed | нет |
| 10-35 П-23 Вторая книга со скидкой: вычет | desktop | 5. 10-35 Из карточки с галочкой | page.goto: Target page, context or browser has been closed | нет |
| 10-36, 10-37 Печать: отметки и возврат | desktop | 2. 10-37 «Передано в типографию» одним нажатием | expect(locator).toHaveAttribute(expected) failed Locator: locator('[data-print-order="7"]') Expected: "paid" Timeout: 20000ms Error: element(s) not found Call log: | desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/02-10-37-peredano-v-tipografiyu-odnim-nazha-upal.jpg |
| 10-36, 10-37 Печать: отметки и возврат | desktop | 3. 10-37 Семья видит «в типографии», возврата нет | expect(locator).toHaveAttribute(expected) failed Locator:  locator('[data-order="7"]').getByTestId('print-status') Expected: "sent_to_print" Received: "paid" Timeout:  20000ms Call log: | desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/03-10-37-sem-ya-vidit-v-tipografii-vozvrata-upal.jpg |
| 10-36, 10-37 Печать: отметки и возврат | desktop | 4. 10-36 Возврат печати из типографии: просьба семьи | expect(received).toBe(expected) // Object.is equality Expected: "paid" Received: "refunded" | desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/04-10-36-vozvrat-pechati-iz-tipografii-pros-upal.jpg |
| 10-36, 10-37 Печать: отметки и возврат | desktop | 5. 10-37 «Отправлено семье» | locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('[data-print-order="7"]').getByRole('button', { name: 'Отправлено семье' })  | нет |
| 10-36, 10-37 Печать: отметки и возврат | desktop | 6. 10-37 Кабинет семьи: отправлено | page.goto: Target page, context or browser has been closed | нет |
| 10-36, 10-37 Печать: отметки и возврат | desktop | 7. 10-36 Возврат печати: брак | page.goto: Target page, context or browser has been closed | нет |
| 10-36, 10-43, А-7 Аудиокнига: возврат и повтор сборки | desktop | 1. 10-43 А-7 Короткий номер, который видно на карточке | locator.fill: Timeout 20000ms exceeded. Call log: - waiting for locator('#audiobook input[name=family]')  | desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/01-10-43-a-7-korotkiy-nomer-kotoryy-vidno-n-upal.jpg |
| 10-36, 10-43, А-7 Аудиокнига: возврат и повтор сборки | desktop | 2. 10-43 Остановившихся сборок нет | locator.fill: Timeout 20000ms exceeded. Call log: - waiting for locator('#audiobook input[name=family]')  | desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/02-10-43-ostanovivshihsya-sborok-net-upal.jpg |
| 10-36, 10-43, А-7 Аудиокнига: возврат и повтор сборки | desktop | 3. 10-43 Сборка упала, повтор | locator.fill: Timeout 20000ms exceeded. Call log: - waiting for locator('#audiobook input[name=family]')  | desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/03-10-43-sborka-upala-povtor-upal.jpg |
| 10-44 Собрать главы семьи и пересобрать заново | desktop | 3. «Пересобрать заново…»: спрашивает ли подтверждение | пересборка просит подтверждения expect(received).toBe(expected) // Object.is equality Expected: true Received: false | desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/03-peresobrat-zanovo-sprashivaet-li-podtver-upal.jpg |
| 10-46 Текст главы закрыт без доступа к семье | desktop | — | упал до первого шага или между шагами | desktop/b33-a-glavy-10-46-tekst-glavy-zakryt-bez-d |
| 10-47 Кампания: скидка, ссылка, лимит, срок, бюджет, первая покупка | desktop | 8. Бюджет исчерпан | expect(received).toContain(expected) // indexOf Expected substring: "не подошёл" Received string:    "«Бюджет акции закончился»; итог 12 900 ₸; кнопка «Оплатить (демо)»" | desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/08-byudzhet-ischerpan-upal.jpg |
| 10-47 Кампания: скидка, ссылка, лимит, срок, бюджет, первая покупка | desktop | 10. Только первая покупка семьи | locator.innerText: Test ended. Call log: - waiting for getByTestId('checkout-total')  | нет |
| 10-47 Кампания: скидка, ссылка, лимит, срок, бюджет, первая покупка | desktop | 11. Неверные поля формы | page.goto: Test ended. Call log: - navigating to "http://localhost:3000/admin/promo", waiting until "load"  | нет |
| 10-48 Личные коды и подарок 100 % | desktop | 4. Подарок 100 %: цифровая книга | expect(locator).toBeVisible() failed Locator: getByTestId('promo-created') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1/04-podarok-100-cifrovaya-kniga-upal.jpg |
| 10-48 Личные коды и подарок 100 % | desktop | 5. Печать в подарок без галочки и с ней | expect(locator).toBeVisible() failed Locator: getByTestId('promo-created') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1/05-pechat-v-podarok-bez-galochki-i-s-ney-upal.jpg |
| 10-56 Письма: языки, темы, текст | desktop | 7. Кнопки «Тёмная», «Қазақша», «Текстовая версия» | не закончен | нет |
| 10-77 Банк: личность, текст, архив, непонятный оригинал | desktop | 6. «Непонятен оригинал»: «Текст в архив» и «Оставить» | expect(locator).toBeVisible() failed Locator: locator('[data-bank-card]').first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/06-neponyaten-original-tekst-v-arhiv-i-osta-upal.jpg |
| 10-89 / 10-91 Слой языка: ступени, откат, журнал, голос | desktop | 2. «Следующий этап» с воротами не зелёными: без причины не включается, с причиной — включается | без причины браузер не отправляет expect(received).toBe(expected) // Object.is equality Expected: true Received: false | desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/02-sleduyuschiy-etap-s-vorotami-ne-zelenymi-upal.jpg |
| 10-96…10-104 Голос вопросов | desktop | 3. 10-97: диктор аудиокниги | page.waitForResponse: Timeout 20000ms exceeded while waiting for event "response" | нет |
| 7-56 Ссылка АКНЦ: вопросы и сумма со скидкой | desktop | 4. Оплатить | e2e: семья: Cannot coerce the result to a single JSON object | desktop/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum/04-oplatit-upal.jpg |
| А-5 Печать семьи, нажатая в «Центры — Печать» | desktop | 2. «Передано в типографию»: где оказались | locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('[data-print-order="3"]').getByRole('button', { name: 'Передано в типографию' })  | нет |
| А-5 Печать семьи, нажатая в «Центры — Печать» | desktop | 3. «Отправлено семье»: где оказались | page.goto: Target page, context or browser has been closed | нет |
| Меню «Меню» на узком экране, прежние адреса, «Сегодня» | desktop | 2. Прежние адреса ведут на новые страницы | /admin/languages/sandbox?lang=kk expect(page).toHaveURL(expected) failed Expected pattern: /\/admin\/languages\/kk\/story_book\?view=compare/ Received string:  "http://localhost:3000/admin/languages/kk/story_book?lang=kk&view=compare" Timeout: 20000ms  | desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/02-prezhnie-adresa-vedut-na-novye-stranicy-upal.jpg |
| Меню «Меню» на узком экране, прежние адреса, «Сегодня» | desktop | 3. «Сегодня»: у каждого дела есть число, и каждое открывается | /admin/families#requests expect(received).toBe(expected) // Object.is equality Expected: "200" Received: "200 → /admin/families" | desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/03-segodnya-u-kazhdogo-dela-est-chislo-i-ka-upal.jpg |

## Все шаги

### ✅ 10-02…10-04 PIN, чужая почта, выход — Компьютер

Роль: PIN-админки, гость · папка `desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-02 Форма входа | ✅ прошёл | 0.1 с | [01-10-02-forma-vhoda](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/01-10-02-forma-vhoda.jpg) |  |
| 2 | 10-02 Неверный PIN | ✅ прошёл | 1.8 с | [02-10-02-nevernyy-pin](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/02-10-02-nevernyy-pin.jpg) | Неверный PIN. |
| 3 | 10-02 Верный PIN: пульт | ✅ прошёл | 0.4 с | [03-10-02-vernyy-pin-pul-t](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/03-10-02-vernyy-pin-pul-t.jpg) |  |
| 4 | 10-04 «Выйти» после PIN | ✅ прошёл | 0.1 с | [04-10-04-vyyti-posle-pin](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/04-10-04-vyyti-posle-pin.jpg) | /admin/families: 200 → /admin |
| 5 | 10-03 Почта не из команды | ✅ прошёл | 2.0 с | [05-10-03-pochta-ne-iz-komandy](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/05-10-03-pochta-ne-iz-komandy.jpg) |  |
| 6 | 10-04 «Выйти» после входа кодом | ✅ прошёл | 0.4 с | [06-10-04-vyyti-posle-vhoda-kodom](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/06-10-04-vyyti-posle-vhoda-kodom.jpg) | /admin/families: 200 → /admin; /account: 200 → /login |

### ✅ 10-07 Лаборатория: меню и нажатия в карточке семьи — Компьютер

Роль: лаборатория · папка `desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню лаборатории | ✅ прошёл | 0.1 с | [01-menyu-laboratorii](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/01-menyu-laboratorii.jpg) | КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: лаборатория Откройте раздел в меню. Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. Выключить можно здесь или кнопкой на плашке. Смотреть сайт в v3; разделы: Сегодня · Книги · Языки · Настройки |
| 2 | /admin/access | ✅ прошёл | 0.1 с | [02-admin-access](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/02-admin-access.jpg) | /admin: Сегодня Книги Языки Настройки КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: лаборатория Откройте раздел в меню. Смотреть сайт в v3: выключено Новый дизайн увидите только вы и тол |
| 3 | Карточка семьи | ✅ прошёл | 0.1 с | [03-kartochka-sem-i](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/03-kartochka-sem-i.jpg) | /admin: 0 карточка; разделы:  |
| 4 | Возврат | ✅ прошёл | 0.1 с | [04-vozvrat](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/04-vozvrat.jpg) | ответ: кнопки нет; адрес /admin |
| 5 | Перевыпуск ссылки | ✅ прошёл | 0.1 с | [05-perevypusk-ssylki](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/05-perevypusk-ssylki.jpg) | ответ: кнопки нет; адрес /admin |
| 6 | Удаление | ✅ прошёл | 0.1 с | [06-udalenie](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/06-udalenie.jpg) | ответ: кнопки нет; адрес /admin |
| 7 | Книга открывается как раньше | ✅ прошёл | 0.1 с | [07-kniga-otkryvaetsya-kak-ran-she](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/07-kniga-otkryvaetsya-kak-ran-she.jpg) [07-kniga-otkryvaetsya-kak-ran-she-ves](desktop/b33-a-dop-10-07-laboratoriya-menyu-i-naz/07-kniga-otkryvaetsya-kak-ran-she-ves.jpg) |  |

### ✅ 10-08 Все ссылки пульта, А-2, А-4 — Компьютер

Роль: суперадмин, оператор, лаборатория · папка `desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню: superadmin | ✅ прошёл | 0.1 с | [01-menyu-superadmin](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/01-menyu-superadmin.jpg) | КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: суперадмин Просят вернуть деньги 1 Просьбы родни «уберите меня» 1 Новые заявки центров 2 Сообщения о проблемах за 7 дней 1 Печать: книги, которые ещё не отправлены 0 Обращения центров без ответа 0 Книги, которые скоро удалим по просьбе семьи 0 Решения по языкам 0 Правки текстов готовы к выпуску 0 Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. Выключить можно здесь или кнопкой на плашке. Смотреть сайт в v3; разделы: Сегодня · Семьи · Деньги · Печать · Центры · Книги · Языки · Настройки |
| 2 | Каждая ссылка открывается: superadmin | ✅ прошёл | 5.7 с |  | ссылок 27: все открылись, на каждой есть меню |
| 3 | Закрытое по адресу: superadmin | ✅ прошёл | 0.4 с |  | /admin/quality: 200 → /admin/languages/decisions; /admin/tales: 200 → /admin/chapters; /admin/languages/sandbox: 200 → /admin/languages/ko/story_book |
| 4 | Страница /admin/regions | ✅ прошёл | 0.1 с | [04-stranica-admin-regions](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/04-stranica-admin-regions.jpg) [04-stranica-admin-regions-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/04-stranica-admin-regions-ves.jpg) |  |
| 5 | Страница /admin/tales | ✅ прошёл | 0.1 с | [05-stranica-admin-tales](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/05-stranica-admin-tales.jpg) [05-stranica-admin-tales-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/05-stranica-admin-tales-ves.jpg) |  |
| 6 | Страница /admin/feedback | ✅ прошёл | 0.1 с | [06-stranica-admin-feedback](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/06-stranica-admin-feedback.jpg) |  |
| 7 | Страница /admin/rod-requests | ✅ прошёл | 0.1 с | [07-stranica-admin-rod-requests](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/07-stranica-admin-rod-requests.jpg) |  |
| 8 | Страница /admin/reviews | ✅ прошёл | 0.1 с | [08-stranica-admin-reviews](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/08-stranica-admin-reviews.jpg) [08-stranica-admin-reviews-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/08-stranica-admin-reviews-ves.jpg) |  |
| 9 | Страница /admin/quality | ✅ прошёл | 0.1 с | [09-stranica-admin-quality](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/09-stranica-admin-quality.jpg) |  |
| 10 | Страница /admin/chapters | ✅ прошёл | 0.1 с | [10-stranica-admin-chapters](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/10-stranica-admin-chapters.jpg) [10-stranica-admin-chapters-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/10-stranica-admin-chapters-ves.jpg) |  |
| 11 | Страница /admin/voice | ✅ прошёл | 1.0 с |  | снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 12 | Страница /admin/languages | ✅ прошёл | 14.7 с | [12-stranica-admin-languages](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/12-stranica-admin-languages.jpg) |  |
| 13 | Меню: support | ✅ прошёл | 0.1 с | [13-menyu-support](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/13-menyu-support.jpg) | КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: поддержка Считаем, что ждёт ответа… Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. Выключить можно здесь или кнопкой на плашке. Смотреть сайт в v3; разделы: Сегодня · Семьи · Деньги · Печать · Центры · Настройки |
| 14 | Каждая ссылка открывается: support | ✅ прошёл | 3.7 с |  | ссылок 15: все открылись, на каждой есть меню |
| 15 | Закрытое по адресу: support | ✅ прошёл | 1.5 с |  | /admin/quality: 200 → /admin; /admin/access: 200 → /admin; /admin/staff: 200 → /admin; /admin/providers: 200 → /admin; /admin/chapters: 200 → /admin; /admin/reviews: 200 → /admin; /admin/ai: 200 → /admin; /admin/voice: 200 → /admin; /admin/tales: 200 → /admin; /admin/languages/sandbox: 200 → /admin |
| 16 | Меню: lab | ✅ прошёл | 0.1 с | [16-menyu-lab](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/16-menyu-lab.jpg) | КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: лаборатория Откройте раздел в меню. Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. Выключить можно здесь или кнопкой на плашке. Смотреть сайт в v3; разделы: Сегодня · Книги · Языки · Настройки |
| 17 | Каждая ссылка открывается: lab | ✅ прошёл | 3.5 с |  | ссылок 12: все открылись, на каждой есть меню |
| 18 | Закрытое по адресу: lab | ✅ прошёл | 1.1 с |  | /admin/families: 200 → /admin; /admin/centers: 200 → /admin; /admin/quality: 200 → /admin/languages/decisions; /admin/access: 200 → /admin; /admin/staff: 200 → /admin; /admin/providers: 200 → /admin; /admin/promo: 200; /admin/feedback: 200 → /admin; /admin/rod-requests: 200; /admin/tales: 200 → /admin/chapters; /admin/languages/sandbox: 200 → /admin/languages/ko/story_book |

### ❌ 10-09, 10-10 Фикстура и голос — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-09 «Настройки → Тестовые инструменты» → «Собрать заново» | ✅ прошёл | 2.8 с | [01-10-09-nastroyki-testovye-instrumenty-sob](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/01-10-09-nastroyki-testovye-instrumenty-sob.jpg) [01-10-09-nastroyki-testovye-instrumenty-sob-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/01-10-09-nastroyki-testovye-instrumenty-sob-ves.jpg) | Тестовая семья собрана заново за 2.0 с: 7 глав, сказка, история киоска, книга 22 стр.. Голосов 0 из 8. |
| 2 | 10-09 Ссылки тестовой семьи открываются | ✅ прошёл | 0.9 с |  | Семья Ким — кабинет семьи: 200 text/html; charset=utf-8; Запись следующего ответа (интервью): 200 text/html; charset=utf-8; Глава «Откуда мы» RU \| KR + QR: 200 text/html; charset=utf-8; Голос по QR (без токена): 200 text/html; charset=utf-8; Словарь имён семьи: 200 text/html; charset=utf-8; Книга — экран: 200 text/html; charset=utf-8; Книга — PDF: 200 application/pdf; Сказка для внуков: 200 text/html; charset=utf-8; Допы: 200 text/html; charset=utf-8; Оплата (демо): 200 text/html; charset=utf-8; История с киоска АКНЦ — глава: 200 text/html; charset=utf-8; Киоск «Ли Нина» — кабинет семьи: 200 text/html; charset=utf-8; Киоск «Ли Нина» — книга, экран: 200 text/html; charset=utf-8; Киоск «Ли Нина» — книга, PDF: 200 application/pdf; Киоск АКНЦ (KIOSK_PIN): 200 text/html; charset=utf-8; Кабинет центра — семьи (ADMIN_PIN): 200 text/html; charset=utf-8 |
| 3 | 10-10 Без галочки согласия | ✅ прошёл | 1.2 с | [03-10-10-bez-galochki-soglasiya](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/03-10-10-bez-galochki-soglasiya.jpg) [03-10-10-bez-galochki-soglasiya-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/03-10-10-bez-galochki-soglasiya-ves.jpg) | Без согласия человека, чей это голос, загружать нельзя. |
| 4 | 10-10 Без файла | ✅ прошёл | 1.3 с | [04-10-10-bez-fayla](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/04-10-10-bez-fayla.jpg) [04-10-10-bez-fayla-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/04-10-10-bez-fayla-ves.jpg) | Выберите файл с записью. |
| 5 | 10-10 Файл больше 1 МБ | ✅ прошёл | 1.3 с | [05-10-10-fayl-bol-she-1-mb](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/05-10-10-fayl-bol-she-1-mb.jpg) [05-10-10-fayl-bol-she-1-mb-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/05-10-10-fayl-bol-she-1-mb-ves.jpg) | Файл больше 1 МБ — запишите покороче (до минуты). |
| 6 | 10-10 Файл больше 2 МБ | ✅ прошёл | 1.5 с | [06-10-10-fayl-bol-she-2-mb](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/06-10-10-fayl-bol-she-2-mb.jpg) [06-10-10-fayl-bol-she-2-mb-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/06-10-10-fayl-bol-she-2-mb-ves.jpg) | Не получилось сохранить. Ничего не потеряно, попробуйте ещё раз. |
| 7 | 10-10 Голос загружен | ❌ упал | 20.0 с | [07-10-10-golos-zagruzhen-upal](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/07-10-10-golos-zagruzhen-upal.jpg) [07-10-10-golos-zagruzhen-upal-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/07-10-10-golos-zagruzhen-upal-ves.jpg) |  |

Сайт сообщал:
- ответ 500: POST /admin
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### ❌ 10-103 Слова семьи в «Голосе» — Компьютер

Роль: лаборатория · папка `desktop/b33-a-golos-10-103-slova-sem-i-v-golose`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-103: слова закрытой семьи скрыты | ✅ прошёл | 3.3 с |  | е — исходное написание. Ударение — плюсом после гласной: «Уштобе+» → «Уштобе́». Выберите семью Ли Нина · пример (киоск АКНЦ) · слов: 18 Семья Ким · пример · слов: 14 fam-bvvsd4 · слов: 1 fam-cj8kvk · слов: 1 Показать Заполнить произношение (правило + ударение ИИ) Слова словаря этой семьи (имена людей и места) — скрыто — «Показать данные семьи» в «Семьи». Заполнить произношение можно и не открывая.; снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 2 | 10-103: слова открытой (демо) семьи: заполнить, исправить, послушать, сохранить | ❌ упал | 172.8 с |  | заполнить: (плашки нет); форма: Ёжанна; кнопки: ▶ послушать \| Сохранить; после «послушать»: ▶ послушать Сохранить; бе+» → «Уштобе́». Выберите семью Ли Нина · пример (киоск АКНЦ) · слов: 18 Осмотр Б3-3 · произношение · слов: 1 Семья Ким · пример · слов: 14 fam-bvvsd4 · слов: 1 fam-cj8kvk · слов: 1 Показать Дольше обычного. Не закрывайте страницу. Выполняем… Ёжанна ещё не заполнено ▶ послушать Сохранить Сохранено.; в базе: ёжа́нна/manual; снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |

### ✅ 10-11 Предпросмотр v3 — Компьютер

Роль: оператор · папка `desktop/b33-a-vhod-10-11-predprosmotr-v3`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Смотреть сайт в v3» | ✅ прошёл | 0.2 с | [01-smotret-sayt-v-v3](desktop/b33-a-vhod-10-11-predprosmotr-v3/01-smotret-sayt-v-v3.jpg) |  |
| 2 | Главная с плашкой | ✅ прошёл | 0.3 с | [02-glavnaya-s-plashkoy](desktop/b33-a-vhod-10-11-predprosmotr-v3/02-glavnaya-s-plashkoy.jpg) [02-glavnaya-s-plashkoy-ves](desktop/b33-a-vhod-10-11-predprosmotr-v3/02-glavnaya-s-plashkoy-ves.jpg) | плашка: 1 |
| 3 | У других плашки нет | ✅ прошёл | 0.3 с | [03-u-drugih-plashki-net](desktop/b33-a-vhod-10-11-predprosmotr-v3/03-u-drugih-plashki-net.jpg) [03-u-drugih-plashki-net-ves](desktop/b33-a-vhod-10-11-predprosmotr-v3/03-u-drugih-plashki-net-ves.jpg) |  |
| 4 | «Выключить» на плашке | ✅ прошёл | 1.8 с | [04-vyklyuchit-na-plashke](desktop/b33-a-vhod-10-11-predprosmotr-v3/04-vyklyuchit-na-plashke.jpg) [04-vyklyuchit-na-plashke-ves](desktop/b33-a-vhod-10-11-predprosmotr-v3/04-vyklyuchit-na-plashke-ves.jpg) |  |

### ✅ 10-13…10-17 Доступ к семье — Компьютер

Роль: суперадмин ×2, PIN-админки · папка `desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-13 Запрос с причиной | ✅ прошёл | 1.3 с | [01-10-13-zapros-s-prichinoy](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/01-10-13-zapros-s-prichinoy.jpg) [01-10-13-zapros-s-prichinoy-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/01-10-13-zapros-s-prichinoy-ves.jpg) | Запрос записан в журнал семьи. Подтвердить сам можно с 16:13 (Алматы), если других суперадминов нет · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID). |
| 2 | 10-13 Свой запрос подтвердить нельзя | ✅ прошёл | 0.5 с | [02-10-13-svoy-zapros-podtverdit-nel-zya](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/02-10-13-svoy-zapros-podtverdit-nel-zya.jpg) [02-10-13-svoy-zapros-podtverdit-nel-zya-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/02-10-13-svoy-zapros-podtverdit-nel-zya-ves.jpg) | Свой запрос подтверждает другой суперадмин. |
| 3 | 10-14 «Отменить запрос» | ✅ прошёл | 0.5 с | [03-10-14-otmenit-zapros](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/03-10-14-otmenit-zapros.jpg) [03-10-14-otmenit-zapros-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/03-10-14-otmenit-zapros-ves.jpg) | Запрос отменён · запись в журнале семьи. |
| 4 | 10-14 Чужой запрос «Отклонить» | ✅ прошёл | 2.9 с | [04-10-14-chuzhoy-zapros-otklonit](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/04-10-14-chuzhoy-zapros-otklonit.jpg) [04-10-14-chuzhoy-zapros-otklonit-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/04-10-14-chuzhoy-zapros-otklonit-ves.jpg) | Запрос отклонён · запись в журнале семьи. |
| 5 | 10-13 Второй подтвердил | ✅ прошёл | 2.5 с | [05-10-13-vtoroy-podtverdil](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/05-10-13-vtoroy-podtverdil.jpg) [05-10-13-vtoroy-podtverdil-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/05-10-13-vtoroy-podtverdil-ves.jpg) | Доступ открыт автору запроса до 17:13 (Алматы): имя, ссылки и тексты семьи в админке · запись в журнале семьи · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID). |
| 6 | 10-17 «Открыть в «Семьи» →»: видна только эта семья | ✅ прошёл | 0.9 с | [06-10-17-otkryt-v-sem-i-vidna-tol-ko-eta-se](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/06-10-17-otkryt-v-sem-i-vidna-tol-ko-eta-se.jpg) [06-10-17-otkryt-v-sem-i-vidna-tol-ko-eta-se-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/06-10-17-otkryt-v-sem-i-vidna-tol-ko-eta-se-ves.jpg) | карточка: ПР0 Доступ desktop 51773329296 книга: нет книги сами (/start) 🔓 данные открыты (журнал доступа) fam-knjmmw 185571a4 создана 25.12, 16:13 главы: 0 готово / 0 всего Цена книги: не выбран Семья и главы Книга Словарь имён Перевезти семью Перевыпустить ссылку Собрать аудиокнигу ещё раз Удалить по обраще |
| 7 | 10-17 «Скрыть сейчас» | ✅ прошёл | 0.8 с | [07-10-17-skryt-seychas](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/07-10-17-skryt-seychas.jpg) [07-10-17-skryt-seychas-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/07-10-17-skryt-seychas-ves.jpg) | Данные семей снова скрыты.; после «Скрыть сейчас» и обновления карточка открыта: 0; доступ закрыт в базе: true |
| 8 | 10-14 «Закрыть сейчас» и «Недавно закрытые» | ✅ прошёл | 4.3 с | [08-10-14-zakryt-seychas-i-nedavno-zakrytye](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/08-10-14-zakryt-seychas-i-nedavno-zakrytye.jpg) [08-10-14-zakryt-seychas-i-nedavno-zakrytye-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/08-10-14-zakryt-seychas-i-nedavno-zakrytye-ves.jpg) | Доступ закрыт · запись в журнале семьи.; недавно закрытых: 4 |
| 9 | 10-17 Срок 60 минут вышел | ✅ прошёл | 2.9 с | [09-10-17-srok-60-minut-vyshel](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/09-10-17-srok-60-minut-vyshel.jpg) [09-10-17-srok-60-minut-vyshel-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/09-10-17-srok-60-minut-vyshel-ves.jpg) |  |
| 10 | 10-15 Суперадмин один: раньше 10 минут нельзя | ✅ прошёл | 1.7 с | [10-10-15-superadmin-odin-ran-she-10-minut-n](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/10-10-15-superadmin-odin-ran-she-10-minut-n.jpg) [10-10-15-superadmin-odin-ran-she-10-minut-n-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/10-10-15-superadmin-odin-ran-she-10-minut-n-ves.jpg) | Запрос записан в журнал семьи. Подтвердить сам можно с 16:24 (Алматы), если других суперадминов нет · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID).; Суперадмин один: свой запрос можно подтвердить не раньше чем через 10 мин после него. Можно с 16:24 (Алматы). |
| 11 | 10-15 Через 10 минут сам | ✅ прошёл | 1.6 с | [11-10-15-cherez-10-minut-sam](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/11-10-15-cherez-10-minut-sam.jpg) [11-10-15-cherez-10-minut-sam-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/11-10-15-cherez-10-minut-sam-ves.jpg) | Доступ открыт автору запроса до 17:14 (Алматы): имя, ссылки и тексты семьи в админке · запись в журнале семьи · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID). |
| 12 | 10-19 Выключенный сотрудник: его доступ не действует | ✅ прошёл | 0.0 с | [12-10-19-vyklyuchennyy-sotrudnik-ego-dostup](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/12-10-19-vyklyuchennyy-sotrudnik-ego-dostup.jpg) | вошедший выключенный: /admin/families → 200 → /admin |
| 13 | 10-16 По запасному PIN кнопки неактивны | ✅ прошёл | 0.1 с | [13-10-16-po-zapasnomu-pin-knopki-neaktivny](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/13-10-16-po-zapasnomu-pin-knopki-neaktivny.jpg) [13-10-16-po-zapasnomu-pin-knopki-neaktivny-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/13-10-16-po-zapasnomu-pin-knopki-neaktivny-ves.jpg) |  |
| 14 | 10-16 PIN и данные семей | ✅ прошёл | 0.3 с | [14-10-16-pin-i-dannye-semey](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/14-10-16-pin-i-dannye-semey.jpg) [14-10-16-pin-i-dannye-semey-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/14-10-16-pin-i-dannye-semey-ves.jpg) | «Показать данные семьи»: 0, break-glass: 1 |

Сайт сообщал:
- консоль: Pattern attribute value [0-9a-fA-F-]{36} is not a valid regular expression: Uncaught SyntaxError: Invalid regular expression: /[0-9a-fA-F-]{36}/v: Invalid character class

### ⏱ 10-18…10-21 Сотрудники — Компьютер

Роль: суперадмин, PIN-админки · папка `desktop/b33-a-vhod-10-18-10-21-sotrudniki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-18 Добавить: support | ✅ прошёл | 1.7 с | [01-10-18-dobavit-support](desktop/b33-a-vhod-10-18-10-21-sotrudniki/01-10-18-dobavit-support.jpg) [01-10-18-dobavit-support-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/01-10-18-dobavit-support-ves.jpg) | Сотрудник с ролью «поддержка» сохранён. Он входит в /admin кодом на эту почту (/login?next=/admin). |
| 2 | 10-18 Вход: support | ✅ прошёл | 3.5 с | [02-10-18-vhod-support](desktop/b33-a-vhod-10-18-10-21-sotrudniki/02-10-18-vhod-support.jpg) | после входа: /admin; /admin: 200; КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: поддержка Считаем, что ждёт ответа… Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. ; /center: 200 |
| 3 | 10-19 «Сменить роль», пока он в админке | ✅ прошёл | 2.0 с | [03-10-19-smenit-rol-poka-on-v-adminke](desktop/b33-a-vhod-10-18-10-21-sotrudniki/03-10-19-smenit-rol-poka-on-v-adminke.jpg) [03-10-19-smenit-rol-poka-on-v-adminke-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/03-10-19-smenit-rol-poka-on-v-adminke-ves.jpg) | Роль изменена: «лаборатория».; у него: /admin/centers → 200 → /admin, /admin/quality → 200 → /admin/languages/decisions |
| 4 | 10-19 «Выключить»: больше ничего не открывает | ✅ прошёл | 0.6 с | [04-10-19-vyklyuchit-bol-she-nichego-ne-otkr](desktop/b33-a-vhod-10-18-10-21-sotrudniki/04-10-19-vyklyuchit-bol-she-nichego-ne-otkr.jpg) | Сотрудник выключен: вход в админку закрыт, открытые им доступы к семьям не действуют.; у него: 200 → /admin |
| 5 | 10-19 «Включить» возвращает вход | ✅ прошёл | 0.5 с | [05-10-19-vklyuchit-vozvraschaet-vhod](desktop/b33-a-vhod-10-18-10-21-sotrudniki/05-10-19-vklyuchit-vozvraschaet-vhod.jpg) | Сотрудник снова может входить.; у него: 200 → /admin/languages/decisions |
| 6 | 10-18 Добавить: lab | ✅ прошёл | 1.6 с | [06-10-18-dobavit-lab](desktop/b33-a-vhod-10-18-10-21-sotrudniki/06-10-18-dobavit-lab.jpg) [06-10-18-dobavit-lab-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/06-10-18-dobavit-lab-ves.jpg) | Сотрудник с ролью «лаборатория» сохранён. Он входит в /admin кодом на эту почту (/login?next=/admin). |
| 7 | 10-18 Вход: lab | ✅ прошёл | 3.0 с | [07-10-18-vhod-lab](desktop/b33-a-vhod-10-18-10-21-sotrudniki/07-10-18-vhod-lab.jpg) | после входа: /admin; /admin: 200; КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: лаборатория Откройте раздел в меню. Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. ; /center: 200 |
| 8 | 10-18 Добавить: superadmin | ✅ прошёл | 1.6 с | [08-10-18-dobavit-superadmin](desktop/b33-a-vhod-10-18-10-21-sotrudniki/08-10-18-dobavit-superadmin.jpg) [08-10-18-dobavit-superadmin-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/08-10-18-dobavit-superadmin-ves.jpg) | Сотрудник с ролью «суперадмин» сохранён. Он входит в /admin кодом на эту почту (/login?next=/admin). |
| 9 | 10-18 Вход: superadmin | ✅ прошёл | 3.4 с | [09-10-18-vhod-superadmin](desktop/b33-a-vhod-10-18-10-21-sotrudniki/09-10-18-vhod-superadmin.jpg) | после входа: /admin; /admin: 200; КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: суперадмин Считаем, что ждёт ответа… Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются.; /center: 200 |
| 10 | 10-18 Добавить: center | ⏱ не закончен | 0.0 с |  |  |

### ❌ 10-28 Фильтры списка семей — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-28-fil-try-spiska-semey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Все семьи | ✅ прошёл | 0.4 с | [01-vse-sem-i](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/01-vse-sem-i.jpg) [01-vse-sem-i-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/01-vse-sem-i-ves.jpg) |  |
| 2 | Фильтр «Сами (/start)» | ❌ упал | 20.8 с | [02-fil-tr-sami-start-upal](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/02-fil-tr-sami-start-upal.jpg) [02-fil-tr-sami-start-upal-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/02-fil-tr-sami-start-upal-ves.jpg) |  |
| 3 | Фильтр «Центры» | ❌ упал | 0.1 с | [03-fil-tr-centry-upal](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/03-fil-tr-centry-upal.jpg) [03-fil-tr-centry-upal-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/03-fil-tr-centry-upal-ves.jpg) |  |
| 4 | Фильтр «Все» | ❌ упал | 20.5 с | [04-fil-tr-vse-upal](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/04-fil-tr-vse-upal.jpg) [04-fil-tr-vse-upal-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/04-fil-tr-vse-upal-ves.jpg) |  |
| 5 | «Скрыть демо» | ✅ прошёл | 0.2 с | [05-skryt-demo](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/05-skryt-demo.jpg) [05-skryt-demo-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/05-skryt-demo-ves.jpg) | имена демо на странице: 0 |
| 6 | «Показать ещё» и «Показать все» | ✅ прошёл | 0.4 с | [06-pokazat-esche-i-pokazat-vse](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/06-pokazat-esche-i-pokazat-vse.jpg) [06-pokazat-esche-i-pokazat-vse-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/06-pokazat-esche-i-pokazat-vse-ves.jpg) | Показано 30 из 49 Показать ещё 19 Показать все 49; 30 → 49 → 49 |
| 7 | Имён и ссылок в списке нет | ✅ прошёл | 0.1 с |  |  |

### ✅ 10-30 Данные семьи на 15 минут — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без причины не открывается | ✅ прошёл | 0.5 с | [01-bez-prichiny-ne-otkryvaetsya](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/01-bez-prichiny-ne-otkryvaetsya.jpg) [01-bez-prichiny-ne-otkryvaetsya-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/01-bez-prichiny-ne-otkryvaetsya-ves.jpg) |  |
| 2 | С причиной: имя и ссылки | ✅ прошёл | 0.5 с | [02-s-prichinoy-imya-i-ssylki](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/02-s-prichinoy-imya-i-ssylki.jpg) [02-s-prichinoy-imya-i-ssylki-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/02-s-prichinoy-imya-i-ssylki-ves.jpg) | Данные семьи fam-g4tqyc открыты на 15 мин · запись в журнале доступа · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID); ссылки карточки: Семья и главы, Книга, Словарь имён |
| 3 | Ссылка Семья и главы | ✅ прошёл | 2.2 с | [03-ssylka-sem-ya-i-glavy](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/03-ssylka-sem-ya-i-glavy.jpg) [03-ssylka-sem-ya-i-glavy-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/03-ssylka-sem-ya-i-glavy-ves.jpg) | П Книга: ПР0 Вымышленная Мария ▾ Войти КНИГА СЕМЬИ ПР0 Раскрытие desktop 51773329296 П 📷 ПР0 Вымышленная Мария Глава «Корни» — бесплатно. Дальше — 5 или 8 глав |
| 4 | Ссылка ^Книга | ✅ прошёл | 2.2 с | [04-ssylka-kniga](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/04-ssylka-kniga.jpg) | П Книга: ПР0 Вымышленная Мария ▾ Войти ← ПР0 Раскрытие desktop 51773329296 КНИГА СЕМЬИ ПР0 Вымышленная Мария ПР0 Раскрытие desktop 51773329296 Готово для книги: |
| 5 | Ссылка Словарь имён | ✅ прошёл | 2.2 с | [05-ssylka-slovar-imen](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/05-ssylka-slovar-imen.jpg) | П Книга: ПР0 Вымышленная Мария ▾ ← ПР0 Раскрытие desktop 51773329296 КНИГА СЕМЬИ Словарь имён Все люди, места и особые слова из глав — в одном месте. Исправьте  |
| 6 | «Скрыть сейчас» | ✅ прошёл | 1.8 с | [06-skryt-seychas](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/06-skryt-seychas.jpg) [06-skryt-seychas-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/06-skryt-seychas-ves.jpg) |  |
| 7 | Семья видит просмотр в журнале | ✅ прошёл | 0.3 с | [07-sem-ya-vidit-prosmotr-v-zhurnale](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/07-sem-ya-vidit-prosmotr-v-zhurnale.jpg) [07-sem-ya-vidit-prosmotr-v-zhurnale-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/07-sem-ya-vidit-prosmotr-v-zhurnale-ves.jpg) | журнал: operator:read, operator:reveal, family:claim |

### ❌ 10-31, 10-32 Заявка из кабинета, вторая попытка, удалённая книга — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Владелец просит вернуть деньги | ✅ прошёл | 0.5 с | [01-vladelec-prosit-vernut-den-gi](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/01-vladelec-prosit-vernut-den-gi.jpg) [01-vladelec-prosit-vernut-den-gi-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/01-vladelec-prosit-vernut-den-gi-ves.jpg) |  |
| 2 | Заявка в очереди | ✅ прошёл | 0.3 с | [02-zayavka-v-ocheredi](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/02-zayavka-v-ocheredi.jpg) [02-zayavka-v-ocheredi-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/02-zayavka-v-ocheredi-ves.jpg) |  |
| 3 | 10-31 «Вернуть и снять права» | ❌ упал | 20.0 с | [03-10-31-vernut-i-snyat-prava-upal](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/03-10-31-vernut-i-snyat-prava-upal.jpg) [03-10-31-vernut-i-snyat-prava-upal-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/03-10-31-vernut-i-snyat-prava-upal-ves.jpg) |  |
| 4 | 10-31 Повторное нажатие в старой вкладке | ❌ упал | 694.6 с |  |  |
| 5 | 10-31 Кабинет семьи после возврата | ❌ упал | 0.0 с |  |  |

### ❌ 10-33, 10-34 Возврат целиком и частью — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-34 Часть: 5 000 ₸ | ✅ прошёл | 1.9 с | [01-10-34-chast-5-000](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/01-10-34-chast-5-000.jpg) [01-10-34-chast-5-000-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/01-10-34-chast-5-000-ves.jpg) | Заказ № 2: возвращено 5000 ₸ из 14900 ₸, права остаются; № 2 partially_refunded 5000/14900; права: book.standard |
| 2 | 10-34 Обычный браузер, набрано «5 000» | ✅ прошёл | 3.2 с | [02-10-34-obychnyy-brauzer-nabrano-5-000](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/02-10-34-obychnyy-brauzer-nabrano-5-000.jpg) [02-10-34-obychnyy-brauzer-nabrano-5-000-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/02-10-34-obychnyy-brauzer-nabrano-5-000-ves.jpg) | в поле: «5000»; подсказка: ; перед нажатием: Вернуть часть; № 2 partially_refunded 10000/14900; права: book.standard |
| 3 | 10-34 Обычный браузер, набрано «сто» | ✅ прошёл | 3.2 с | [03-10-34-obychnyy-brauzer-nabrano-sto](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/03-10-34-obychnyy-brauzer-nabrano-sto.jpg) [03-10-34-obychnyy-brauzer-nabrano-sto-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/03-10-34-obychnyy-brauzer-nabrano-sto-ves.jpg) | в поле: «»; подсказка: Please fill out this field.; перед нажатием: Вернуть часть; № 2 partially_refunded 10000/14900; права: book.standard |
| 4 | 10-34 Обычный браузер, набрано «ничего» | ✅ прошёл | 3.3 с | [04-10-34-obychnyy-brauzer-nabrano-nichego](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/04-10-34-obychnyy-brauzer-nabrano-nichego.jpg) [04-10-34-obychnyy-brauzer-nabrano-nichego-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/04-10-34-obychnyy-brauzer-nabrano-nichego-ves.jpg) | в поле: «»; подсказка: Please fill out this field.; перед нажатием: Вернуть часть; № 2 partially_refunded 10000/14900; права: book.standard |
| 5 | 10-34 Неверная сумма: ноль | ✅ прошёл | 1.9 с | [05-10-34-nevernaya-summa-nol](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/05-10-34-nevernaya-summa-nol.jpg) [05-10-34-nevernaya-summa-nol-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/05-10-34-nevernaya-summa-nol-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 2 partially_refunded 10000/14900; права: book.standard |
| 6 | 10-34 Неверная сумма: минус | ✅ прошёл | 2.0 с | [06-10-34-nevernaya-summa-minus](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/06-10-34-nevernaya-summa-minus.jpg) [06-10-34-nevernaya-summa-minus-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/06-10-34-nevernaya-summa-minus-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 2 partially_refunded 10000/14900; права: book.standard |
| 7 | 10-34 Неверная сумма: дробь | ✅ прошёл | 1.9 с | [07-10-34-nevernaya-summa-drob](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/07-10-34-nevernaya-summa-drob.jpg) [07-10-34-nevernaya-summa-drob-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/07-10-34-nevernaya-summa-drob-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 2 partially_refunded 10000/14900; права: book.standard |
| 8 | 10-34 Неверная сумма: больше остатка | ✅ прошёл | 1.9 с | [08-10-34-nevernaya-summa-bol-she-ostatka](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/08-10-34-nevernaya-summa-bol-she-ostatka.jpg) [08-10-34-nevernaya-summa-bol-she-ostatka-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/08-10-34-nevernaya-summa-bol-she-ostatka-ves.jpg) | Сумма больше остатка по заказу: можно вернуть не больше 4900 ₸; № 2 partially_refunded 10000/14900; права: book.standard |
| 9 | 10-34 Подсказка браузера при сумме больше остатка | ✅ прошёл | 0.6 с | [09-10-34-podskazka-brauzera-pri-summe-bol-s](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/09-10-34-podskazka-brauzera-pri-summe-bol-s.jpg) [09-10-34-podskazka-brauzera-pri-summe-bol-s-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/09-10-34-podskazka-brauzera-pri-summe-bol-s-ves.jpg) | подсказка: Value must be less than or equal to 4899. |
| 10 | 10-34 Ровно весь остаток | ❌ упал | 20.5 с | [10-10-34-rovno-ves-ostatok-upal](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/10-10-34-rovno-ves-ostatok-upal.jpg) [10-10-34-rovno-ves-ostatok-upal-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/10-10-34-rovno-ves-ostatok-upal-ves.jpg) |  |
| 11 | 10-33 Без причины | ✅ прошёл | 0.5 с | [11-10-33-bez-prichiny](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/11-10-33-bez-prichiny.jpg) [11-10-33-bez-prichiny-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/11-10-33-bez-prichiny-ves.jpg) |  |
| 12 | 10-33 Весь заказ | ✅ прошёл | 1.7 с | [12-10-33-ves-zakaz](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/12-10-33-ves-zakaz.jpg) [12-10-33-ves-zakaz-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/12-10-33-ves-zakaz-ves.jpg) | Заказ № 3: возврат проведён, права сняты; № 3 refunded 14900/14900; права: прав нет; записей в журнале: 1 |
| 13 | 10-33 Уже возвращённый заказ: кнопки нет | ✅ прошёл | 0.3 с | [13-10-33-uzhe-vozvraschennyy-zakaz-knopki-n](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/13-10-33-uzhe-vozvraschennyy-zakaz-knopki-n.jpg) [13-10-33-uzhe-vozvraschennyy-zakaz-knopki-n-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/13-10-33-uzhe-vozvraschennyy-zakaz-knopki-n-ves.jpg) | fam-84ew8n книга: нет книги сами (/start) 16d4429d создана 25.12, 16:11 главы: 0 готово / 0 всего Цена книги: Цифровая · Стандарт = 14 900 ₸ · возврат · № 3 Запросить доступ к данным семьи на час → Перевыпустить ссылку Собрать аудиокнигу ещё раз Удалить по обращению Флаги семьи · включено 5 из 42 ac |
| 14 | Книга семьи после возврата | ✅ прошёл | 0.1 с | [14-kniga-sem-i-posle-vozvrata](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/14-kniga-sem-i-posle-vozvrata.jpg) [14-kniga-sem-i-posle-vozvrata-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/14-kniga-sem-i-posle-vozvrata-ves.jpg) |  |

### ❌ 10-35 П-23 Вторая книга со скидкой: вычет — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вторая книга за 11 920 ₸ | ✅ прошёл | 0.8 с | [01-vtoraya-kniga-za-11-920](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/01-vtoraya-kniga-za-11-920.jpg) [01-vtoraya-kniga-za-11-920-ves](desktop/b33-a-semyi-10-35-p-23-vtoraya-kniga-so-sk/01-vtoraya-kniga-za-11-920-ves.jpg) | № 5 paid 0/11920; права: book.standard |
| 2 | П-23 Возврат из заявки | ❌ упал | 20.4 с |  | галочек вычета в форме заявки: 0; снимок не вышел: page.waitForLoadState: Test ended. |
| 3 | П-23 Возврат из заявки ещё раз | ❌ упал | 0.0 с |  |  |
| 4 | 10-35 Из карточки без галочки | ❌ упал | 0.0 с |  |  |
| 5 | 10-35 Из карточки с галочкой | ❌ упал | 0.0 с |  |  |

### ❌ 10-36, 10-37 Печать: отметки и возврат — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-36 Книга, зачтённая в печати | ✅ прошёл | 0.8 с | [01-10-36-kniga-zachtennaya-v-pechati](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/01-10-36-kniga-zachtennaya-v-pechati.jpg) [01-10-36-kniga-zachtennaya-v-pechati-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/01-10-36-kniga-zachtennaya-v-pechati-ves.jpg) | кнопки «Вернуть заказ № 6» в карточке нет; есть: Вернуть заказ № 7 \| Вернуть часть заказа № 7 \| Перевыпустить ссылку \| Удалить по обращению \| Флаги семьи · включено 5 из 42; № 6 paid 0/14900; № 7 paid 0/25000; права: book.print.standard, book.standard |
| 2 | 10-37 «Передано в типографию» одним нажатием | ❌ упал | 20.2 с | [02-10-37-peredano-v-tipografiyu-odnim-nazha-upal](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/02-10-37-peredano-v-tipografiyu-odnim-nazha-upal.jpg) [02-10-37-peredano-v-tipografiyu-odnim-nazha-upal-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/02-10-37-peredano-v-tipografiyu-odnim-nazha-upal-ves.jpg) |  |
| 3 | 10-37 Семья видит «в типографии», возврата нет | ❌ упал | 20.2 с | [03-10-37-sem-ya-vidit-v-tipografii-vozvrata-upal](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/03-10-37-sem-ya-vidit-v-tipografii-vozvrata-upal.jpg) [03-10-37-sem-ya-vidit-v-tipografii-vozvrata-upal-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/03-10-37-sem-ya-vidit-v-tipografii-vozvrata-upal-ves.jpg) | Заказ № 7 оплачен Печатная · Стандарт — с зачётом цифровой «Стандарт» Печать: оплачена, готовим к печати Адрес доставки сохранён в зашифрованном виде. После вручения мы его сотрём. Изменить адрес 25 000 ₸ (скидка и зачёт 14 900 ₸) · 25 декабря 2026 г. Демо-чек Запросить возврат |
| 4 | 10-36 Возврат печати из типографии: просьба семьи | ❌ упал | 1.9 с | [04-10-36-vozvrat-pechati-iz-tipografii-pros-upal](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/04-10-36-vozvrat-pechati-iz-tipografii-pros-upal.jpg) [04-10-36-vozvrat-pechati-iz-tipografii-pros-upal-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/04-10-36-vozvrat-pechati-iz-tipografii-pros-upal-ves.jpg) | Заказ № 7: возврат проведён, права сняты |
| 5 | 10-37 «Отправлено семье» | ❌ упал | 20.4 с |  | снимок не вышел: page.waitForLoadState: Test ended. |
| 6 | 10-37 Кабинет семьи: отправлено | ❌ упал | 0.0 с |  |  |
| 7 | 10-36 Возврат печати: брак | ❌ упал | 0.0 с |  |  |

### ❌ 10-36, 10-43, А-7 Аудиокнига: возврат и повтор сборки — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-43 А-7 Короткий номер, который видно на карточке | ❌ упал | 20.8 с | [01-10-43-a-7-korotkiy-nomer-kotoryy-vidno-n-upal](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/01-10-43-a-7-korotkiy-nomer-kotoryy-vidno-n-upal.jpg) [01-10-43-a-7-korotkiy-nomer-kotoryy-vidno-n-upal-ves](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/01-10-43-a-7-korotkiy-nomer-kotoryy-vidno-n-upal-ves.jpg) | полный номер на карточке: нет |
| 2 | 10-43 Остановившихся сборок нет | ❌ упал | 20.0 с | [02-10-43-ostanovivshihsya-sborok-net-upal](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/02-10-43-ostanovivshihsya-sborok-net-upal.jpg) [02-10-43-ostanovivshihsya-sborok-net-upal-ves](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/02-10-43-ostanovivshihsya-sborok-net-upal-ves.jpg) |  |
| 3 | 10-43 Сборка упала, повтор | ❌ упал | 20.2 с | [03-10-43-sborka-upala-povtor-upal](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/03-10-43-sborka-upala-povtor-upal.jpg) [03-10-43-sborka-upala-povtor-upal-ves](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/03-10-43-sborka-upala-povtor-upal-ves.jpg) | семья видит: Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Не получилось собрать. Мы уже разбираемся и напишем вам. Повторить Страницу можно закрыть: главы появятся здесь по мере готовности. Скачать Скачать можно, когда все главы будут готовы. |
| 4 | Аудиокнига у семьи после повтора | ✅ прошёл | 0.1 с | [04-audiokniga-u-sem-i-posle-povtora](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/04-audiokniga-u-sem-i-posle-povtora.jpg) |  |
| 5 | 10-36 Возврат, когда диктор уже пишет | ✅ прошёл | 2.1 с | [05-10-36-vozvrat-kogda-diktor-uzhe-pishet](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/05-10-36-vozvrat-kogda-diktor-uzhe-pishet.jpg) [05-10-36-vozvrat-kogda-diktor-uzhe-pishet-ves](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/05-10-36-vozvrat-kogda-diktor-uzhe-pishet-ves.jpg) | Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод.; № 8 paid 0/6900; права: extra.audiobook |

### ✅ 10-38 Удаление по обращению и отмена — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Неточная фраза: удалить код | ✅ прошёл | 1.9 с | [01-netochnaya-fraza-udalit-kod](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/01-netochnaya-fraza-udalit-kod.jpg) [01-netochnaya-fraza-udalit-kod-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/01-netochnaya-fraza-udalit-kod-ves.jpg) | Для подтверждения введите «УДАЛИТЬ 6b57d5b9». |
| 2 | Неточная фраза: УДАЛИТЬ | ✅ прошёл | 1.8 с | [02-netochnaya-fraza-udalit](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/02-netochnaya-fraza-udalit.jpg) [02-netochnaya-fraza-udalit-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/02-netochnaya-fraza-udalit-ves.jpg) | Для подтверждения введите «УДАЛИТЬ 6b57d5b9». |
| 3 | Неточная фраза: УДАЛИТЬ код (пробел в конце) | ✅ прошёл | 1.7 с | [03-netochnaya-fraza-udalit-kod-probel-v-kon](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/03-netochnaya-fraza-udalit-kod-probel-v-kon.jpg) [03-netochnaya-fraza-udalit-kod-probel-v-kon-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/03-netochnaya-fraza-udalit-kod-probel-v-kon-ves.jpg) | Для подтверждения введите «УДАЛИТЬ 6b57d5b9». |
| 4 | Точная фраза: удаление через 7 дней | ✅ прошёл | 1.8 с | [04-tochnaya-fraza-udalenie-cherez-7-dney](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/04-tochnaya-fraza-udalenie-cherez-7-dney.jpg) [04-tochnaya-fraza-udalenie-cherez-7-dney-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/04-tochnaya-fraza-udalenie-cherez-7-dney-ves.jpg) | Семья 6b57d5b9: удаление запланировано на 2027-01-01 (7 дней на отмену; запись в журнале доступа).; семья 6b57d5b9 · запрошено 25.12, 16:14 (оператор) · удалим 01.01, 16:14 Отменить удаление |
| 5 | Книга по ссылке не открывается | ✅ прошёл | 0.1 с | [05-kniga-po-ssylke-ne-otkryvaetsya](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/05-kniga-po-ssylke-ne-otkryvaetsya.jpg) |  |
| 6 | Кабинет владельца: удаление запланировано | ✅ прошёл | 0.1 с | [06-kabinet-vladel-ca-udalenie-zaplanirovano](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/06-kabinet-vladel-ca-udalenie-zaplanirovano.jpg) [06-kabinet-vladel-ca-udalenie-zaplanirovano-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/06-kabinet-vladel-ca-udalenie-zaplanirovano-ves.jpg) |  |
| 7 | «Отменить удаление» | ✅ прошёл | 0.5 с | [07-otmenit-udalenie](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/07-otmenit-udalenie.jpg) [07-otmenit-udalenie-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/07-otmenit-udalenie-ves.jpg) | Семья 6b57d5b9: удаление отменено. |
| 8 | Книга снова открывается | ✅ прошёл | 0.2 с | [08-kniga-snova-otkryvaetsya](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/08-kniga-snova-otkryvaetsya.jpg) [08-kniga-snova-otkryvaetsya-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/08-kniga-snova-otkryvaetsya-ves.jpg) |  |

### ✅ 10-41, 10-42 Перевезти семью: суперадмин, оператор, лаборатория, PIN, книга центра — Компьютер

Роль: суперадмин · папка `desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма у суперадмина | ✅ прошёл | 0.5 с | [01-forma-u-superadmina](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/01-forma-u-superadmina.jpg) [01-forma-u-superadmina-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/01-forma-u-superadmina-ves.jpg) | куда: eu; ход: Переездов не было. |
| 2 | Вход старше 10 минут | ✅ прошёл | 0.5 с | [02-vhod-starshe-10-minut](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/02-vhod-starshe-10-minut.jpg) [02-vhod-starshe-10-minut-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/02-vhod-starshe-10-minut-ves.jpg) | Подтвердите вход: войдите кодом ещё раз (/login?next=/admin/families) — код действует 10 минут.; адрес /admin/families |
| 3 | Со свежим кодом: единственный регион | ✅ прошёл | 1.7 с | [03-so-svezhim-kodom-edinstvennyy-region](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/03-so-svezhim-kodom-edinstvennyy-region.jpg) [03-so-svezhim-kodom-edinstvennyy-region-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/03-so-svezhim-kodom-edinstvennyy-region-ves.jpg) | Книга уже хранится в этом регионе. |
| 4 | Книгу центра перевезти нельзя | ✅ прошёл | 1.7 с | [04-knigu-centra-perevezti-nel-zya](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/04-knigu-centra-perevezti-nel-zya.jpg) [04-knigu-centra-perevezti-nel-zya-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/04-knigu-centra-perevezti-nel-zya-ves.jpg) | форма переезда у книги центра: 1; Книга уже хранится в этом регионе. |
| 5 | Роль support: переезда нет | ✅ прошёл | 0.3 с | [05-rol-support-pereezda-net](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/05-rol-support-pereezda-net.jpg) [05-rol-support-pereezda-net-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/05-rol-support-pereezda-net-ves.jpg) | адрес /admin/families; форм переезда 0 |
| 6 | Роль lab: переезда нет | ✅ прошёл | 0.1 с | [06-rol-lab-pereezda-net](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/06-rol-lab-pereezda-net.jpg) | адрес /admin; форм переезда 0 |
| 7 | PIN: переезда нет | ✅ прошёл | 0.3 с | [07-pin-pereezda-net](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/07-pin-pereezda-net.jpg) [07-pin-pereezda-net-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/07-pin-pereezda-net-ves.jpg) |  |

### ❌ 10-44 Собрать главы семьи и пересобрать заново — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Собрать без галочки | ✅ прошёл | 10.0 с | [01-sobrat-bez-galochki](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/01-sobrat-bez-galochki.jpg) [01-sobrat-bez-galochki-ves](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/01-sobrat-bez-galochki-ves.jpg) | «fam-fp6spb»: запущено разделов — 2, языки главы — ru. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются.; главы: childhood:rejected, roots:rejected |
| 2 | Второй раз без галочки | ✅ прошёл | 1.3 с | [02-vtoroy-raz-bez-galochki](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/02-vtoroy-raz-bez-galochki.jpg) [02-vtoroy-raz-bez-galochki-ves](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/02-vtoroy-raz-bez-galochki-ves.jpg) | «fam-fp6spb»: запущено разделов — 2, языки главы — ru. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются. |
| 3 | «Пересобрать заново…»: спрашивает ли подтверждение | ❌ упал | 9.7 с | [03-peresobrat-zanovo-sprashivaet-li-podtver-upal](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/03-peresobrat-zanovo-sprashivaet-li-podtver-upal.jpg) [03-peresobrat-zanovo-sprashivaet-li-podtver-upal-ves](desktop/b33-a-glavy-10-44-sobrat-glavy-sem-i-i-per/03-peresobrat-zanovo-sprashivaet-li-podtver-upal-ves.jpg) | ответ сразу после нажатия: «fam-fp6spb»: запущено разделов — 2, языки главы — ru, собранных заново — 2. Глава идёт шагами (сборка → проверки → оценщик → перевод) — обновите страницу через 2–3 минуты. Если строка застряла или «ИИ недоступен» — нажмите ещё раз: готовые шаги повторно не оплачиваются.; вопрос был: нет; пока идёт: childhood:rejected, roots:rejected; раздел roots: статус stories; ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Дом у реки читать → Выбрать книгу ← Оглавление Следующая глава →; после: childhood:rejected, roots:rejected |

### ✅ 10-45 Решение по главе: рассказами, главой, вернуть, перевод — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Список глав | ✅ прошёл | 0.1 с | [01-spisok-glav](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/01-spisok-glav.jpg) [01-spisok-glav-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/01-spisok-glav-ves.jpg) | готовая: кнопки Показывать рассказами; отклонена по связности: кнопки Всё равно показать главой; отклонена по именам: кнопки нет; перевод: кнопки Показать главой |
| 2 | Без имени решение не сохраняется | ✅ прошёл | 0.0 с | [02-bez-imeni-reshenie-ne-sohranyaetsya](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/02-bez-imeni-reshenie-ne-sohranyaetsya.jpg) [02-bez-imeni-reshenie-ne-sohranyaetsya-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/02-bez-imeni-reshenie-ne-sohranyaetsya-ves.jpg) |  |
| 3 | Семья видит готовую главу | ✅ прошёл | 0.1 с | [03-sem-ya-vidit-gotovuyu-glavu](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/03-sem-ya-vidit-gotovuyu-glavu.jpg) [03-sem-ya-vidit-gotovuyu-glavu-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/03-sem-ya-vidit-gotovuyu-glavu-ves.jpg) | раздел roots: статус chapter; ← Оглавление ГЛАВА 1 Корни 뿌리 Последние слова готовой главы. Мы жили у реки, и весной вода подходила к самому крыльцу. Мама пекла хлеб, а отец чинил лодку. По вечерам собирались соседи и пели. Мы жили у реки, и весной во |
| 4 | «Показывать рассказами» | ✅ прошёл | 0.6 с | [04-pokazyvat-rasskazami](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/04-pokazyvat-rasskazami.jpg) | Глава будет показана рассказами — на странице семьи и в новом PDF.; раздел roots: статус stories; ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни 뿌리 Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Дом у реки читать → Выбрать книгу ← Оглавление Следующая глава → |
| 5 | «Вернуть как было» | ✅ прошёл | 0.5 с | [05-vernut-kak-bylo](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/05-vernut-kak-bylo.jpg) [05-vernut-kak-bylo-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/05-vernut-kak-bylo-ves.jpg) | Решение снято — глава показывается по проверкам, как раньше. |
| 6 | «Всё равно показать главой» | ✅ прошёл | 0.7 с | [06-vse-ravno-pokazat-glavoy](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/06-vse-ravno-pokazat-glavoy.jpg) [06-vse-ravno-pokazat-glavoy-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/06-vse-ravno-pokazat-glavoy-ves.jpg) | до: раздел childhood: статус stories; ← Оглавление ГЛАВА 2 · РАССКАЗАМИ Детство 어린 시절 Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Дом у реки читать → Выбрать книгу ← Оглавление Следующая глава →; Глава будет показана главой — на странице семьи и в новом PDF.; после: раздел childhood: статус chapter; ← Оглавление Русский 한국어 ГЛАВА 2 Детство 어린 시절 Последние слова отклонённой главы. А дальше в моей жизни было так. Мы жили у реки, и весной вода подходила к самому крыльцу. Мама пекла хлеб, а отец чинил лодку. По вечерам  |
| 7 | Перевод: «Показать главой» | ✅ прошёл | 0.5 с | [07-perevod-pokazat-glavoy](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/07-perevod-pokazat-glavoy.jpg) [07-perevod-pokazat-glavoy-ves](desktop/b33-a-glavy-10-45-reshenie-po-glave-rasska/07-perevod-pokazat-glavoy-ves.jpg) | кнопка у перевода: 1; Перевод будет показан главой — на странице семьи и в новом PDF.; Главы (7) Последние 200 строк book_chapters: сборка главы и её переводы. Проверить перевод — 1: глава показывается семье, но обратный перевод другой моделью нашёл расхождения (#494) или имя не по словарю семьи (#529). fam-epqdpd · «Корни» · ru готова рассказчик · историй 1 · 25.12, 15:56 · голос 100 |

### ❌ 10-46 Текст главы закрыт без доступа к семье — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-glavy-10-46-tekst-glavy-zakryt-bez-d`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ 10-47 Кампания: скидка, ссылка, лимит, срок, бюджет, первая покупка — Компьютер

Роль: оператор · папка `desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой раздел или список | ✅ прошёл | 0.1 с | [01-pustoy-razdel-ili-spisok](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/01-pustoy-razdel-ili-spisok.jpg) [01-pustoy-razdel-ili-spisok-ves](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/01-pustoy-razdel-ili-spisok-ves.jpg) |  |
| 2 | Создать кампанию −20 %, лимит 1 | ✅ прошёл | 2.0 с | [02-sozdat-kampaniyu-20-limit-1](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/02-sozdat-kampaniyu-20-limit-1.jpg) [02-sozdat-kampaniyu-20-limit-1-ves](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/02-sozdat-kampaniyu-20-limit-1-ves.jpg) | после «Скопировать ссылку»: Кампания «Б3-3 лимит» создана. Код: B33AA5VIX Скопировать ссылку |
| 3 | Ссылка кампании ставит код на оплате | ✅ прошёл | 0.9 с | [03-ssylka-kampanii-stavit-kod-na-oplate](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/03-ssylka-kampanii-stavit-kod-na-oplate.jpg) [03-ssylka-kampanii-stavit-kod-na-oplate-ves](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/03-ssylka-kampanii-stavit-kod-na-oplate-ves.jpg) | адрес после ссылки: /; Как это работает Языки и культуры Для центров Цены Язык сайта: Русский ▾ Войти Начать СЕМЕЙНЫЕ ИСТОРИИ ГОЛОСОМ Голос старших — в книге, которую передают дальше Бабушка или дедушка рассказывают на своё |
| 4 | Экран по ссылке кампании | ✅ прошёл | 0.0 с | [04-ekran-po-ssylke-kampanii](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/04-ekran-po-ssylke-kampanii.jpg) [04-ekran-po-ssylke-kampanii-ves](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/04-ekran-po-ssylke-kampanii-ves.jpg) | Промокод −20 % −2 580 ₸ → 10 320 ₸ |
| 5 | Оплата с кодом, счётчик вырос | ✅ прошёл | 0.3 с | [05-oplata-s-kodom-schetchik-vyros](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/05-oplata-s-kodom-schetchik-vyros.jpg) [05-oplata-s-kodom-schetchik-vyros-ves](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/05-oplata-s-kodom-schetchik-vyros-ves.jpg) | Б3-3 лимит действует кампания · −20 % · все покупки Использовано: 1 из 1 · кодов: 1 · до 04.01.27, 15:57 B33AA5VIX Скопировать ссылку Выключить |
| 6 | Лимит 1: вторая семья | ✅ прошёл | 1.4 с | [06-limit-1-vtoraya-sem-ya](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/06-limit-1-vtoraya-sem-ya.jpg) [06-limit-1-vtoraya-sem-ya-ves](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/06-limit-1-vtoraya-sem-ya-ves.jpg) | «Код не подошёл»; итог 12 900 ₸; кнопка «Оплатить (демо)» |
| 7 | Срок вышел | ✅ прошёл | 4.8 с | [07-srok-vyshel](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/07-srok-vyshel.jpg) [07-srok-vyshel-ves](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/07-srok-vyshel-ves.jpg) | пока действует: «Промокод −20 % → −2 580 ₸»; итог 10 320 ₸; кнопка «Оплатить (демо)»; срок вышел: «Код не подошёл»; итог 12 900 ₸; кнопка «Оплатить (демо)»; Б3-3 срок срок вышел кампания · −20 % · все покупки Использовано: 0 из 50 · кодов: 1 · до 24.12.26, 15:57 B33D2ZECX Скопировать ссылку Выключить |
| 8 | Бюджет исчерпан | ❌ упал | 7.9 с | [08-byudzhet-ischerpan-upal](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/08-byudzhet-ischerpan-upal.jpg) [08-byudzhet-ischerpan-upal-ves](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/08-byudzhet-ischerpan-upal-ves.jpg) | бюджет 100 ₸, скидка больше: «Бюджет акции закончился»; итог 12 900 ₸; кнопка «Оплатить (демо)» |
| 9 | Бюджета не хватает: после «Оплатить» | ✅ прошёл | 0.0 с | [09-byudzheta-ne-hvataet-posle-oplatit](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/09-byudzheta-ne-hvataet-posle-oplatit.jpg) [09-byudzheta-ne-hvataet-posle-oplatit-ves](desktop/b33-a-promo-10-47-kampaniya-skidka-ssylka/09-byudzheta-ne-hvataet-posle-oplatit-ves.jpg) | после «Оплатить»: КНИГА СЕМЬИ ПР0 Вторая desktop 51773329296 Спасибо! Оплата прошла Цифровая · Короткая · 12 900 ₸ Это демонстрация: деньги не списывались, данные карты не запрашивались. Книга открыта, можно записывать дальше. Дополнения к ней можно выбрать в любой момент. Посмотреть дополнения П 📷 ПР0 Вымышленная Мария Глава 1 из 5 · Версия книги — «Короткая» Хотите полнее? +2 000 ₸ — ещё 3 главы Записано рассказов: 0 Записать первый рассказ Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. ОГЛАВЛЕНИЕ · Корни ещё не начато · Детство ещё не начато · Юность и учёба ещё не начато · Работа и дело ещё не начато · Любовь и семья ещё не начато · Трудные времена ещё не начато · Традиции и кухня ещё не начато · Слова внукам ещё не начато Словарь люди, места, слова Древо кто кому кем приходится Книга PDF собрать и скачать Сказки и истории малыша |
| 10 | Только первая покупка семьи | ❌ упал | 817.6 с |  |  |
| 11 | Неверные поля формы | ❌ упал | 0.0 с |  |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ❌ 10-48 Личные коды и подарок 100 % — Компьютер

Роль: суперадмин · папка `desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Личные одноразовые: 2 кода | ✅ прошёл | 2.0 с | [01-lichnye-odnorazovye-2-koda](desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1/01-lichnye-odnorazovye-2-koda.jpg) [01-lichnye-odnorazovye-2-koda-ves](desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1/01-lichnye-odnorazovye-2-koda-ves.jpg) | Кампания «Б3-3 личные» создана, кодов: 2. Скопируйте их сейчас — больше они не покажутся. Wкод Jкод Скопировать коды |
| 2 | Личный код действует один раз | ✅ прошёл | 4.2 с | [02-lichnyy-kod-deystvuet-odin-raz](desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1/02-lichnyy-kod-deystvuet-odin-raz.jpg) [02-lichnyy-kod-deystvuet-odin-raz-ves](desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1/02-lichnyy-kod-deystvuet-odin-raz-ves.jpg) | первая семья: «Промокод −3 000 ₸ → −3 000 ₸»; итог 9 900 ₸; кнопка «Оплатить (демо)»; вторая семья, тот же код: «Код не подошёл»; итог 12 900 ₸; кнопка «Оплатить (демо)»; вторая семья, второй код: «Промокод −3 000 ₸ → −3 000 ₸»; итог 9 900 ₸; кнопка «Оплатить (демо)» |
| 3 | Код письмом на почту | ✅ прошёл | 3.4 с | [03-kod-pis-mom-na-pochtu](desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1/03-kod-pis-mom-na-pochtu.jpg) [03-kod-pis-mom-na-pochtu-ves](desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1/03-kod-pis-mom-na-pochtu-ves.jpg) | ответ: Кампания «Б3-3 письмо» создана, кодов: 1. Скопируйте их сейчас — больше они не покажутся. 7код Скопировать коды Первый код отправлен письмом.; письма: [mail] console promo_code; чужая семья с кодом «на почту»: «Код не подошёл»; итог 12 900 ₸; кнопка «Оплатить (демо)» |
| 4 | Подарок 100 %: цифровая книга | ❌ упал | 22.0 с | [04-podarok-100-cifrovaya-kniga-upal](desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1/04-podarok-100-cifrovaya-kniga-upal.jpg) [04-podarok-100-cifrovaya-kniga-upal-ves](desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1/04-podarok-100-cifrovaya-kniga-upal-ves.jpg) |  |
| 5 | Печать в подарок без галочки и с ней | ❌ упал | 22.3 с | [05-pechat-v-podarok-bez-galochki-i-s-ney-upal](desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1/05-pechat-v-podarok-bez-galochki-i-s-ney-upal.jpg) [05-pechat-v-podarok-bez-galochki-i-s-ney-upal-ves](desktop/b33-a-promo-10-48-lichnye-kody-i-podarok-1/05-pechat-v-podarok-bez-galochki-i-s-ney-upal-ves.jpg) | что можно подарить: Цифровая · Короткая; Цифровая · Стандарт; Цифровая · Полная; Цифровая · Короткая; Цифровая · Стандарт; Цифровая · Полная; Печать · Стандарт; Печать · Подарочная; Доп · Сказка |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 10-49 Выключить и включить кампанию и код (А-6) — Компьютер

Роль: оператор · папка `desktop/b33-a-promo-10-49-vyklyuchit-i-vklyuchit-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Выключить» кампанию из списка | ✅ прошёл | 5.0 с | [01-vyklyuchit-kampaniyu-iz-spiska](desktop/b33-a-promo-10-49-vyklyuchit-i-vklyuchit-k/01-vyklyuchit-kampaniyu-iz-spiska.jpg) [01-vyklyuchit-kampaniyu-iz-spiska-ves](desktop/b33-a-promo-10-49-vyklyuchit-i-vklyuchit-k/01-vyklyuchit-kampaniyu-iz-spiska-ves.jpg) | Кампания выключена — её коды больше не подходят.; на оплате: «Код не подошёл»; итог 12 900 ₸; кнопка «Оплатить (демо)»; Кампания включена.; снова на оплате: «Промокод −20 % → −2 580 ₸»; итог 10 320 ₸; кнопка «Оплатить (демо)» |
| 2 | А-6: «Выключить» с открытой кампанией, раз 1 | ✅ прошёл | 2.3 с | [02-a-6-vyklyuchit-s-otkrytoy-kampaniey-raz](desktop/b33-a-promo-10-49-vyklyuchit-i-vklyuchit-k/02-a-6-vyklyuchit-s-otkrytoy-kampaniey-raz.jpg) [02-a-6-vyklyuchit-s-otkrytoy-kampaniey-raz-ves](desktop/b33-a-promo-10-49-vyklyuchit-i-vklyuchit-k/02-a-6-vyklyuchit-s-otkrytoy-kampaniey-raz-ves.jpg) | подробности после нажатия: открыты; адрес с кампанией |
| 3 | А-6: «Выключить» с открытой кампанией, раз 2 | ✅ прошёл | 2.3 с | [03-a-6-vyklyuchit-s-otkrytoy-kampaniey-raz](desktop/b33-a-promo-10-49-vyklyuchit-i-vklyuchit-k/03-a-6-vyklyuchit-s-otkrytoy-kampaniey-raz.jpg) [03-a-6-vyklyuchit-s-otkrytoy-kampaniey-raz-ves](desktop/b33-a-promo-10-49-vyklyuchit-i-vklyuchit-k/03-a-6-vyklyuchit-s-otkrytoy-kampaniey-raz-ves.jpg) | подробности после нажатия: открыты; адрес с кампанией |
| 4 | «Выключить код» и «Включить код» | ✅ прошёл | 5.1 с | [04-vyklyuchit-kod-i-vklyuchit-kod](desktop/b33-a-promo-10-49-vyklyuchit-i-vklyuchit-k/04-vyklyuchit-kod-i-vklyuchit-kod.jpg) [04-vyklyuchit-kod-i-vklyuchit-kod-ves](desktop/b33-a-promo-10-49-vyklyuchit-i-vklyuchit-k/04-vyklyuchit-kod-i-vklyuchit-kod-ves.jpg) | Код выключен.; код выключен: «Код не подошёл»; итог 12 900 ₸; кнопка «Оплатить (демо)»; подробности: Кампания «Б3-3 тумблер» Коды (личные — только хэш, сам код показывался один раз), активации и пометки устройств. Коды B33V6CX9F · 0 из 50 · выключен Включить код Активации Активаций пока нет.; Код включён.; код включён: «Промокод −20 % → −2 580 ₸»; итог 10 320 ₸; кнопка «Оплатить (демо)» |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 10-50 Промокоды глазами лаборатории — Компьютер

Роль: лаборатория · папка `desktop/b33-a-promo-10-50-promokody-glazami-labora`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Список виден, создать нельзя | ✅ прошёл | 2.2 с | [01-spisok-viden-sozdat-nel-zya](desktop/b33-a-promo-10-50-promokody-glazami-labora/01-spisok-viden-sozdat-nel-zya.jpg) [01-spisok-viden-sozdat-nel-zya-ves](desktop/b33-a-promo-10-50-promokody-glazami-labora/01-spisok-viden-sozdat-nel-zya-ves.jpg) | Нет прав или сессия истекла — войдите в /admin ещё раз. |

### ✅ 10-52 Регионы данных — Компьютер

Роль: суперадмин · папка `desktop/b33-a-super-10-52-regiony-dannyh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран и числа «<3» | ✅ прошёл | 0.1 с | [01-ekran-i-chisla-3](desktop/b33-a-super-10-52-regiony-dannyh/01-ekran-i-chisla-3.jpg) [01-ekran-i-chisla-3-ves](desktop/b33-a-super-10-52-regiony-dannyh/01-ekran-i-chisla-3-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Где хранятся данные Регион по умолчанию меняется ниже (только работающие регионы); перевоз семьи — в карточке семьи. Этот сайт — регион «eu», площадка local; маршрутизация по региону данных включена (regions_v1). Регионы Семьи без демо. Меньше трёх — «<3», чтобы по маленькому региону нельзя было узнать семью. ЕС · Supabase + Vercel (текущий стек) id: eu работает окружение задано 54 сем. Казахстан · kz1 id: kz1 планируется окружения нет 0 сем. Россия · ru1 id: ru1 планируется окружения нет 0 сем. Регион по умолчанию по стране Куда попадёт новая семья по стране рассказчика. Страны нет в таблице — строка «Другая страна»; регион не работает — eu. Казахстан (KZ) eu eu Сохран |
| 2 | Сохранить регион для Казахстана | ✅ прошёл | 1.0 с | [02-sohranit-region-dlya-kazahstana](desktop/b33-a-super-10-52-regiony-dannyh/02-sohranit-region-dlya-kazahstana.jpg) [02-sohranit-region-dlya-kazahstana-ves](desktop/b33-a-super-10-52-regiony-dannyh/02-sohranit-region-dlya-kazahstana-ves.jpg) | можно выбрать: eu; Новые семьи из KZ — в регион eu. Другие экземпляры сервера подхватят в течение минуты. |
| 3 | Оператор: без кнопок | ✅ прошёл | 0.1 с | [03-operator-bez-knopok](desktop/b33-a-super-10-52-regiony-dannyh/03-operator-bez-knopok.jpg) [03-operator-bez-knopok-ves](desktop/b33-a-super-10-52-regiony-dannyh/03-operator-bez-knopok-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Где хранятся данные Только просмотр. Этот сайт — регион «eu», площадка local; маршрутизация по региону данных включена (regions_v1). Регионы Семьи без демо. Меньше трёх — «<3», чтобы по маленькому региону нельзя было узнать семью. ЕС · Supabase + Vercel (текущий стек) id: eu ра |

### ✅ 10-53 Просьбы из Рода — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-53-pros-by-iz-roda`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без просьб | ✅ прошёл | 0.2 с | [01-bez-pros-b](desktop/b33-a-raznoe-10-53-pros-by-iz-roda/01-bez-pros-b.jpg) |  |
| 2 | Три просьбы и счётчик в меню | ✅ прошёл | 0.3 с | [02-tri-pros-by-i-schetchik-v-menyu](desktop/b33-a-raznoe-10-53-pros-by-iz-roda/02-tri-pros-by-i-schetchik-v-menyu.jpg) | меню: ; № ab62faae · книга b2ebd83f · eu · 13.12, 15:57 Владелец не ответил за неделю Свяжитесь с владельцем. Почту и телефон открывает суперадмин: передайте ему номер просьбы ab62faae. Ответить просившему: осталось дней — 18 Ответили просившему Закрыть просьбу; № eae79fbf · книга b2ebd83f · eu · 20.12, 15:57 Владелец удалил человека из древа Осталось ответить просившему, если он нам писал. Ответить просившему: осталось дней — 25 Ответили просившему Закрыть просьбу; № b1be186f · книга b2ebd83f · eu · 25.12, 15:57 Ждём владельца книги У владельца неделя. Письмо ему уходит само, вмешиваться не нужно. Ответить просившему: осталось дней — 30 Ответили просившему |
| 3 | «Ответили просившему» и «Закрыть просьбу» | ✅ прошёл | 2.1 с | [03-otvetili-prosivshemu-i-zakryt-pros-bu](desktop/b33-a-raznoe-10-53-pros-by-iz-roda/03-otvetili-prosivshemu-i-zakryt-pros-bu.jpg) | Записали: просившему ответили.; кнопок «Ответили»: 3 → 2; кнопок «Закрыть»: 2; Просьба закрыта.; в базе: open, removed, closed+ответ; меню:  |

### ✅ 10-55 Сообщения о проблемах — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/01-pustoy-spisok.jpg) |  |
| 2 | Семья пишет о проблеме | ✅ прошёл | 0.8 с | [02-sem-ya-pishet-o-probleme](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/02-sem-ya-pishet-o-probleme.jpg) [02-sem-ya-pishet-o-probleme-ves](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/02-sem-ya-pishet-o-probleme-ves.jpg) |  |
| 3 | Форма отзыва | ✅ прошёл | 0.0 с | [03-forma-otzyva](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/03-forma-otzyva.jpg) [03-forma-otzyva-ves](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/03-forma-otzyva-ves.jpg) |  |
| 4 | Команда видит сообщение | ✅ прошёл | 0.1 с | [04-komanda-vidit-soobschenie](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/04-komanda-vidit-soobschenie.jpg) | 25.12, 15:57 · книга 72b29833 · страница книги не записывается или не слышно Б3-3: выдуманное сообщение для осмотра Windows · Chrome 159 |
| 5 | А-9: лаборатория открывает тот же список | ✅ прошёл | 0.1 с | [05-a-9-laboratoriya-otkryvaet-tot-zhe-spiso](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/05-a-9-laboratoriya-otkryvaet-tot-zhe-spiso.jpg) | лаборатория видит текст: нет |

### ⏱ 10-56 Письма: языки, темы, текст — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Язык ru | ✅ прошёл | 0.6 с | [01-yazyk-ru](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/01-yazyk-ru.jpg) [01-yazyk-ru-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/01-yazyk-ru-ves.jpg) | писем 46 |
| 2 | Язык en | ✅ прошёл | 0.5 с | [02-yazyk-en](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/02-yazyk-en.jpg) [02-yazyk-en-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/02-yazyk-en-ves.jpg) | писем 46; receipt: кириллица: Пример позиции |
| 3 | Язык kk | ✅ прошёл | 0.7 с | [03-yazyk-kk](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/03-yazyk-kk.jpg) [03-yazyk-kk-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/03-yazyk-kk-ves.jpg) | писем 46 |
| 4 | Язык ko | ✅ прошёл | 0.6 с | [04-yazyk-ko](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/04-yazyk-ko.jpg) [04-yazyk-ko-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/04-yazyk-ko-ves.jpg) | писем 46; receipt: кириллица: Пример позиции |
| 5 | Язык uk | ✅ прошёл | 0.5 с | [05-yazyk-uk](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/05-yazyk-uk.jpg) [05-yazyk-uk-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/05-yazyk-uk-ves.jpg) | писем 46 |
| 6 | Язык tr | ✅ прошёл | 0.6 с | [06-yazyk-tr](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/06-yazyk-tr.jpg) [06-yazyk-tr-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/06-yazyk-tr-ves.jpg) | писем 46; receipt: кириллица: Пример позиции |
| 7 | Кнопки «Тёмная», «Қазақша», «Текстовая версия» | ⏱ не закончен | 0.0 с |  |  |

### ✅ 10-57 Сказки 2.0: пусто и закрытая семья — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-glavy-10-57-skazki-2-0-pusto-i-zakry`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без сказок | ✅ прошёл | 0.1 с | [01-bez-skazok](desktop/b33-a-glavy-10-57-skazki-2-0-pusto-i-zakry/01-bez-skazok.jpg) [01-bez-skazok-ves](desktop/b33-a-glavy-10-57-skazki-2-0-pusto-i-zakry/01-bez-skazok-ves.jpg) | Проверка глав и сказок Глава = раздел карты жизни одним связным текстом. Собирается через ~10 минут после готовой истории. Порог «Голоса» — 55 %, «Связности» — 2.8. Готовую главу семья видит на своей странице и в PDF (#464); отклонённую — историями. Показ решает сравнение «глава против рассказов», а «Связность» — только подсказка, где чинить. Пересборка готовых книг по списку: было и стало → Собра |
| 2 | После сказки семьи | ✅ прошёл | 0.4 с | [02-posle-skazki-sem-i](desktop/b33-a-glavy-10-57-skazki-2-0-pusto-i-zakry/02-posle-skazki-sem-i.jpg) [02-posle-skazki-sem-i-ves](desktop/b33-a-glavy-10-57-skazki-2-0-pusto-i-zakry/02-posle-skazki-sem-i-ves.jpg) | экран сказок у семьи: ДЛЯ ВНУКОВ Сказки и истории 동화와 이야기 Две книжки по вашей книге: история для самых маленьких — и сказка для тех, кто постарше. Малышам от 2–3 лет · подарок закрыта История для самых маленьких Настоящая история из книги простыми словами — 4 страницы с картинками, чтобы читать вслух. Откроется, когда книга будет записана целиком 1 из 8 разделов Продолжить запись Что внутри Одна настоящая история расск; сказок в базе: 0; Проверка глав и сказок Глава = раздел карты жизни одним связным текстом. Собирается через ~10 минут после готовой истории. Порог «Голоса» — 55 %, «Связности» — 2.8. Готовую главу семья видит на своей странице и в PDF (#464); отклонённую — историями. Показ решает сравнение «глава против рассказов», а «Связность» — только подсказка, где чинить. Пересборка готовых книг по списку: было и стало → Собра |

### ✅ 10-58 Центры: вкладки и счётчики — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Четыре вкладки | ✅ прошёл | 8.6 с | [01-chetyre-vkladki](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/01-chetyre-vkladki.jpg) | вкладки: Все центры \| Заявки \| Счета \| Обращения |
| 2 | Вкладка «Все центры» | ✅ прошёл | 0.0 с | [02-vkladka-vse-centry](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/02-vkladka-vse-centry.jpg) | КНИГА СЕМЬИ · АДМИНКА Все центры ПР0 Заявка desktop 51773329296 На проверке Руководителей: 0 · сотрудников: 0 · планшетов: 0 АКНЦ Работает Руководителей: 0 · сотрудников: 0 · планшетов: 0 ПР0 Вкладки desktop 51773329296 Работает Руководителей: 0 · сотрудников: |
| 3 | Вкладка «Заявки» | ✅ прошёл | 0.0 с | [03-vkladka-zayavki](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/03-vkladka-zayavki.jpg) | КНИГА СЕМЬИ · АДМИНКА Заявки центров ПР0 Заявка desktop 51773329296 Страна Казахстан Город Алматы Вид Культурный центр Почта не прочиталась Подана 25 декабря Показать имя и телефон (просмотр попадёт в журнал) Подтвердить Центр сможет записывать людей. Руководи |
| 4 | Вкладка «Счета» | ✅ прошёл | 0.0 с | [04-vkladka-scheta](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/04-vkladka-scheta.jpg) | КНИГА СЕМЬИ · АДМИНКА Счета центров Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счетов в ожидании нет. Счёт получает руководитель центра в кабинете: «Баланс» → «Купить книги». |
| 5 | Вкладка «Обращения» | ✅ прошёл | 0.0 с | [05-vkladka-obrascheniya](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/05-vkladka-obrascheniya.jpg) | КНИГА СЕМЬИ · АДМИНКА Обращения центров Ждут ответа Центру обещан ответ за один рабочий день, пн–пт. Все ответы даны. Новое обращение появится здесь, а в бот придёт одна строка без имён и текста.; счётчики на вкладках: нет |
| 6 | Счётчик дел на пульте | ✅ прошёл | 0.3 с | [06-schetchik-del-na-pul-te](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/06-schetchik-del-na-pul-te.jpg) | Просят вернуть деньги1 [1] \| Просьбы родни «уберите меня»1 [1] \| Новые заявки центров1 [1] \| Сообщения о проблемах за 7 дней1 [1] \| Печать: книги, которые ещё не отправлены0 [0] \| Обращения центров без ответа0 [0] \| Книги, которые скоро удалим по просьбе семьи0 [0] |

### ✅ 10-63 Открыть кабинет центра на час — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без причины не открывается | ✅ прошёл | 0.4 с | [01-bez-prichiny-ne-otkryvaetsya](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/01-bez-prichiny-ne-otkryvaetsya.jpg) |  |
| 2 | Номер обращения с именем не пройдёт | ✅ прошёл | 0.1 с | [02-nomer-obrascheniya-s-imenem-ne-proydet](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/02-nomer-obrascheniya-s-imenem-ne-proydet.jpg) | поле верно: false |
| 3 | С причиной кабинет открыт, полоса сверху | ✅ прошёл | 0.1 с | [03-s-prichinoy-kabinet-otkryt-polosa-sverhu](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/03-s-prichinoy-kabinet-otkryt-polosa-sverhu.jpg) | Вы в кабинете центра «ПР0 Кабинет desktop 51773329296» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти; срок входа: ks_org_support ещё 60 мин |
| 4 | Раздел /center/books | ✅ прошёл | 0.1 с | [04-razdel-center-books](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/04-razdel-center-books.jpg) | 404 /center/books: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 5 | Раздел /center/settings/people | ✅ прошёл | 0.1 с | [05-razdel-center-settings-people](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/05-razdel-center-settings-people.jpg) | 404 /center/settings/people: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | Раздел /center/tablets | ✅ прошёл | 0.1 с | [06-razdel-center-tablets](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/06-razdel-center-tablets.jpg) | 200 /center/tablets: Вы в кабинете центра «ПР0 Кабинет desktop 51773329296» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51773329296 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Планшеты Планшет |
| 7 | Раздел /center/links | ✅ прошёл | 0.2 с | [07-razdel-center-links](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/07-razdel-center-links.jpg) | 404 /center/links: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 8 | Раздел /center/balance | ✅ прошёл | 0.1 с | [08-razdel-center-balance](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/08-razdel-center-balance.jpg) | 404 /center/balance: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 9 | Раздел /center/settings | ✅ прошёл | 0.1 с | [09-razdel-center-settings](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/09-razdel-center-settings.jpg) | 200 /center/settings: Вы в кабинете центра «ПР0 Кабинет desktop 51773329296» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51773329296 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Настройки Профил |
| 10 | Раздел /center/print | ✅ прошёл | 0.1 с | [10-razdel-center-print](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/10-razdel-center-print.jpg) | 404 /center/print: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 11 | Раздел /center/help | ✅ прошёл | 0.1 с | [11-razdel-center-help](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/11-razdel-center-help.jpg) | 404 /center/help: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 12 | Раздел /center/settings/log | ✅ прошёл | 0.1 с | [12-razdel-center-settings-log](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/12-razdel-center-settings-log.jpg) | 404 /center/settings/log: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 13 | Раздел /center/settings/brand | ✅ прошёл | 0.1 с | [13-razdel-center-settings-brand](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/13-razdel-center-settings-brand.jpg) [13-razdel-center-settings-brand-ves](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/13-razdel-center-settings-brand-ves.jpg) | 200 /center/settings/brand: Вы в кабинете центра «ПР0 Кабинет desktop 51773329296» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51773329296 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Профиль и оформл |
| 14 | Раздел /center/stats | ✅ прошёл | 0.1 с | [14-razdel-center-stats](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/14-razdel-center-stats.jpg) | 200 /center/stats: Вы в кабинете центра «ПР0 Кабинет desktop 51773329296» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51773329296 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Статистика Сколь |
| 15 | Раздел /center/elders | ✅ прошёл | 0.1 с | [15-razdel-center-elders](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/15-razdel-center-elders.jpg) | 404 /center/elders: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 16 | Раздел /center/volunteers | ✅ прошёл | 0.1 с | [16-razdel-center-volunteers](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/16-razdel-center-volunteers.jpg) | 200 /center/volunteers: Вы в кабинете центра «ПР0 Кабинет desktop 51773329296» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51773329296 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Волонтёры Волонт |
| 17 | Выйти из кабинета | ✅ прошёл | 2.0 с | [17-vyyti-iz-kabineta](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/17-vyyti-iz-kabineta.jpg) | после выхода: /admin/centers/edesktopmy2w1sdrs9lk; журнал центра: support_in, support_out |
| 18 | Руководитель видит вход команды | ✅ прошёл | 0.1 с | [18-rukovoditel-vidit-vhod-komandy](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/18-rukovoditel-vidit-vhod-komandy.jpg) | Журнал Кто и что делал в кабинете. Имён и рассказов здесь нет. Команда вышла из кабинета Команда memoroots · 25 декабря в 16:09 Команда открыла кабинет Команда memoroots · 25 декабря в 16:09 |
| 19 | «Открыть заявку» у центра на проверке | ✅ прошёл | 0.4 с | [19-otkryt-zayavku-u-centra-na-proverke](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/19-otkryt-zayavku-u-centra-na-proverke.jpg) [19-otkryt-zayavku-u-centra-na-proverke-ves](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/19-otkryt-zayavku-u-centra-na-proverke-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 10-75 «Задания носителям»: готовые наборы и напоминание — Компьютер

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-75-zadaniya-nositelyam-goto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Проверка перевода: ссылка на 10 минут» | ✅ прошёл | 0.2 с | [01-proverka-perevoda-ssylka-na-10-minut](desktop/b33-a-kachestvo-10-75-zadaniya-nositelyam-goto/01-proverka-perevoda-ssylka-na-10-minut.jpg) [01-proverka-perevoda-ssylka-na-10-minut-ves](desktop/b33-a-kachestvo-10-75-zadaniya-nositelyam-goto/01-proverka-perevoda-ssylka-na-10-minut-ves.jpg) | кнопки: Выдать: носитель kk · 10 мин \| Выдать: носитель ko · 10 мин |
| 2 | «Выдать: …» — ссылка и текст для WhatsApp | ✅ прошёл | 2.6 с |  | кнопки: Скопировать для WhatsApp \| Только ссылку \| Открыть \| Ещё ссылку; после копирования: Скопировать для WhatsApp \| Только ссылку \| Ещё ссылку; ссылка носителя: 200; КНИГА СЕМЬИ Аударманы тексеру Проверка перевода Сәлеметсіз бе! Көмектескеніңізге рақмет. Здравствуйте! Спасибо, что помогаете. Қалай тексеру керек — 30 секунд Как проверять — 30 секунд 1 Абзац дұрыс б |
| 3 | «Ещё ссылку» и «Напоминание для WhatsApp» | ✅ прошёл | 2.0 с | [03-esche-ssylku-i-napominanie-dlya-whatsapp](desktop/b33-a-kachestvo-10-75-zadaniya-nositelyam-goto/03-esche-ssylku-i-napominanie-dlya-whatsapp.jpg) [03-esche-ssylku-i-napominanie-dlya-whatsapp-ves](desktop/b33-a-kachestvo-10-75-zadaniya-nositelyam-goto/03-esche-ssylku-i-napominanie-dlya-whatsapp-ves.jpg) | сделано 0 из 3 · выдана 25.12, 15:56 · до 08.01, 15:56 · id 7b7f3377; напоминание: Здравствуйте! Это Данил, «Книга семьи». Напоминаю про проверку перевода 🙂 Там 3 короткие истории, около 6 минут. Продолжить можно по той же ссылке — всё сохранено. Если неудобно, просто напишите, ничего страшного. Спасибо! |

### ✅ 10-76 Находки: принять, отклонить, второй, вернуть, собрать · А-2 — Компьютер

Роль: суперадмин, лаборатория · папка `desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Три находки на экране | ✅ прошёл | 0.1 с | [01-tri-nahodki-na-ekrane](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/01-tri-nahodki-na-ekrane.jpg) [01-tri-nahodki-na-ekrane-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/01-tri-nahodki-na-ekrane-ves.jpg) | мелочь RU → KZ · Промпт перевода · текстов 1 · Б. З. было Было так: обращение к внукам → стало Стало так: обращение к внукам обращение к внукам где: Промпт перевода → prompts/translate.<язык>.md · текст «Выдуманная глава» id b4b2559e… Принять Отклонить Спросить второго носителя |
| 2 | А-2: лаборатория видит, но не решает | ✅ прошёл | 0.1 с | [02-a-2-laboratoriya-vidit-no-ne-reshaet](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/02-a-2-laboratoriya-vidit-no-ne-reshaet.jpg) [02-a-2-laboratoriya-vidit-no-ne-reshaet-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/02-a-2-laboratoriya-vidit-no-ne-reshaet-ves.jpg) |  |
| 3 | Суперадмин принимает, отклоняет, спрашивает второго | ✅ прошёл | 1.4 с | [03-superadmin-prinimaet-otklonyaet-sprashiv](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/03-superadmin-prinimaet-otklonyaet-sprashiv.jpg) [03-superadmin-prinimaet-otklonyaet-sprashiv-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/03-superadmin-prinimaet-otklonyaet-sprashiv-ves.jpg) | принять: Принято — войдёт в следующую правку и в образцы для проверок. → accepted/accepted; отклонить: Отклонено — в правки не попадёт. → dismissed/rejected; второй: Спросим второго носителя — слово войдёт в следующую ссылку «слова». → new/second |
| 4 | «Вернуть к решению» | ✅ прошёл | 1.8 с | [04-vernut-k-resheniyu](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/04-vernut-k-resheniyu.jpg) [04-vernut-k-resheniyu-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/04-vernut-k-resheniyu-ves.jpg) | кнопок «Вернуть»: 2; вернуть: Замечание снова ждёт решения. → new, new/second |
| 5 | «Собрать предложение … из N принятых» | ✅ прошёл | 3.0 с | [05-sobrat-predlozhenie-iz-n-prinyatyh](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/05-sobrat-predlozhenie-iz-n-prinyatyh.jpg) [05-sobrat-predlozhenie-iz-n-prinyatyh-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/05-sobrat-predlozhenie-iz-n-prinyatyh-ves.jpg) | Принято — войдёт в следующую правку и в образцы для проверок.; ответ: Правка не собралась: этот сайт не может запустить сборку. Попробуйте ещё раз или запустите её вручную по ссылке внизу страницы. |
| 6 | «Правки перед выпуском» → «Прошлые» | ✅ прошёл | 0.1 с | [06-pravki-pered-vypuskom-proshlye](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/06-pravki-pered-vypuskom-proshlye.jpg) | Правки перед выпуском Ждут выпуска Прошлые Все пары RU → KR RU → KZ KZ → RU Прошлые правки Что меняли, по каким отзывам и как изменились проверки пары. Пока ничего не решали. Первые записи появятся, когда правку сольют или отклонят. |

### ❌ 10-77 Банк: личность, текст, архив, непонятный оригинал — Компьютер

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Банк открыт | ✅ прошёл | 0.1 с | [01-bank-otkryt](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/01-bank-otkryt.jpg) [01-bank-otkryt-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/01-bank-otkryt-ves.jpg) | счётчики: 0; Примеры для проверки Вымышленные люди и рассказы, на которых проверяем перевод. Непонятен сам рассказ (0) Носитель отметил, что не понял оригинал. Плохой текст уберите в архив: носителям его больше не выдадим. Таких отметок нет. RU → KR RU → KZ KZ → RU Примеры RU → KZ Только вымышленные люди и тексты. Главы живых семей сюда не попадают никогда. Личностей 0 · текстов 0 · прогонов 0 · потрачено на п |
| 2 | «Добавить личность» | ✅ прошёл | 2.5 с | [02-dobavit-lichnost](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/02-dobavit-lichnost.jpg) [02-dobavit-lichnost-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/02-dobavit-lichnost-ves.jpg) | Личность «Выдуманная Б3-3» добавлена в «Новые». |
| 3 | «Добавить текст» | ✅ прошёл | 0.8 с | [03-dobavit-tekst](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/03-dobavit-tekst.jpg) [03-dobavit-tekst-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/03-dobavit-tekst-ves.jpg) | Текст слишком короткий (24 слов) — нужно 100–250.; текст виден: 0; прогонов 0 · ссылок 0 · проверено 0 · средняя — |
| 4 | «В архив» и «Вернуть из архива» | ✅ прошёл | 1.7 с | [04-v-arhiv-i-vernut-iz-arhiva](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/04-v-arhiv-i-vernut-iz-arhiva.jpg) [04-v-arhiv-i-vernut-iz-arhiva-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/04-v-arhiv-i-vernut-iz-arhiva-ves.jpg) | кнопок «В архив»: 1; Убрано в архив — в прогоны больше не попадёт. |
| 5 | После «В архив» | ✅ прошёл | 0.0 с | [05-posle-v-arhiv](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/05-posle-v-arhiv.jpg) [05-posle-v-arhiv-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/05-posle-v-arhiv-ves.jpg) | кнопок «Вернуть из архива»: 1; Возвращено из архива. |
| 6 | «Непонятен оригинал»: «Текст в архив» и «Оставить» | ❌ упал | 20.1 с | [06-neponyaten-original-tekst-v-arhiv-i-osta-upal](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/06-neponyaten-original-tekst-v-arhiv-i-osta-upal.jpg) [06-neponyaten-original-tekst-v-arhiv-i-osta-upal-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/06-neponyaten-original-tekst-v-arhiv-i-osta-upal-ves.jpg) |  |
| 7 | 10-78: цена до нажатия, не нажимаем | ✅ прошёл | 0.1 с | [07-10-78-cena-do-nazhatiya-ne-nazhimaem](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/07-10-78-cena-do-nazhatiya-ne-nazhimaem.jpg) [07-10-78-cena-do-nazhatiya-ne-nazhimaem-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/07-10-78-cena-do-nazhatiya-ne-nazhimaem-ves.jpg) | Прогнать: Прогнать; вокруг: Что прогнать Всё активное в паре Только тексты Только личности Прогнать Запустить вручную; Сгенерировать: Тексты Личности Сколько Теги нюансов родство обращение к внукам даты и числа советские реалии диалектные слова идиомы эмоции имена и топонимы Теги не выбраны — возьмём те, на которые текстов меньше всего. Чей рассказ (для текстов) По очереди все личности пары Выдуманная Б3-3 Сгенерировать |

### ✅ 10-79 Проверки: выбор материала, срок, отзыв ссылки — Компьютер

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма: ноль текстов — кнопка неактивна | ✅ прошёл | 2.0 с | [01-forma-nol-tekstov-knopka-neaktivna](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/01-forma-nol-tekstov-knopka-neaktivna.jpg) [01-forma-nol-tekstov-knopka-neaktivna-ves](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/01-forma-nol-tekstov-knopka-neaktivna-ves.jpg) | кнопка при нуле: Создать ссылку · текстов: 0, активна: false |
| 2 | «Отметить видимые», «Снять все», «Только выделенные слова» | ✅ прошёл | 0.6 с | [02-otmetit-vidimye-snyat-vse-tol-ko-vydelen](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/02-otmetit-vidimye-snyat-vse-tol-ko-vydelen.jpg) [02-otmetit-vidimye-snyat-vse-tol-ko-vydelen-ves](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/02-otmetit-vidimye-snyat-vse-tol-ko-vydelen-ves.jpg) | отмечено: Отмечено 3 · ≈ 5–10 мин; снято: Отмечено 0 · ≈ 5–10 мин; слова: доступно 3 из 3 |
| 3 | Режим «Только выделенные слова» | ✅ прошёл | 0.0 с | [03-rezhim-tol-ko-vydelennye-slova](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/03-rezhim-tol-ko-vydelennye-slova.jpg) [03-rezhim-tol-ko-vydelennye-slova-ves](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/03-rezhim-tol-ko-vydelennye-slova-ves.jpg) |  |
| 4 | Срок и «Создать ссылку» | ✅ прошёл | 3.7 с |  | кнопки: Скопировать \| Ещё ссылку; QR: 1; у носителя: 200 |
| 5 | Страница носителя | ✅ прошёл | 0.0 с | [05-stranica-nositelya](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/05-stranica-nositelya.jpg) [05-stranica-nositelya-ves](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/05-stranica-nositelya-ves.jpg) | Б. Т. RU → KZ · текст ещё не открывали сделано 0 из 2 · выдана 25.12, 15:57 · до 28.12, 15:57 · id b3ba4e0d Напоминание для WhatsApp Отозвать; отозвать: (плашки нет); отозвана; после отзыва: 200 КНИГА СЕМЬИ Аударманы тексеру Проверка перевода Сілтеменің мерзімі өтті немесе ол жабылды. Жіберген адамнан жаңа сілтеме сұраңыз. Ссылка истекла или отозвана. Попросите новую у того, кто её прислал. |
| 6 | Отозванная ссылка | ✅ прошёл | 0.0 с | [06-otozvannaya-ssylka](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/06-otozvannaya-ssylka.jpg) |  |

### ✅ 10-80 Находки: скрыть, вернуть, показать все · 10-81 — Компьютер

Роль: суперадмин, лаборатория · папка `desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Находки по компонентам | ✅ прошёл | 0.3 с | [01-nahodki-po-komponentam](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/01-nahodki-po-komponentam.jpg) [01-nahodki-po-komponentam-ves](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/01-nahodki-po-komponentam-ves.jpg) | Новых 6 · в правках 0 · скрытых 1 · на разбор за сутки $0 из $3.00; кнопки: Принять \| Отклонить \| Спросить второго носителя \| Вернуть к решению \| Собрать правку RU → KZ: принятых 1 \| Разобрать сейчас \| Собрать правку \| Скрыть \| Завести задачу |
| 2 | «Скрыть» → «Показать все, со скрытыми» → «Вернуть» | ✅ прошёл | 4.0 с | [02-skryt-pokazat-vse-so-skrytymi-vernut](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/02-skryt-pokazat-vse-so-skrytymi-vernut.jpg) [02-skryt-pokazat-vse-so-skrytymi-vernut-ves](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/02-skryt-pokazat-vse-so-skrytymi-vernut-ves.jpg) | скрыть: Замечание скрыто — в правки не попадёт. → dismissed; видна после скрытия: 0; со скрытыми: 1; вернуть: Замечание снова среди новых. → new |
| 3 | «Разобрать сейчас» и «Завести задачу» без ключа GitHub | ✅ прошёл | 0.9 с | [03-razobrat-seychas-i-zavesti-zadachu-bez-k](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/03-razobrat-seychas-i-zavesti-zadachu-bez-k.jpg) [03-razobrat-seychas-i-zavesti-zadachu-bez-k-ves](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/03-razobrat-seychas-i-zavesti-zadachu-bez-k-ves.jpg) | разбор: Разобрано текстов: 2 из 2. Новых замечаний: 0, слито с прежними: 0.; кнопок «Завести задачу»: 1; Правка не собралась: этот сайт не может запустить сборку. Попробуйте ещё раз или запустите её вручную по ссылке внизу страницы. |
| 4 | 10-81: где видна «Принять озвучку» (не нажимаем) | ✅ прошёл | 0.3 с | [04-10-81-gde-vidna-prinyat-ozvuchku-ne-nazh](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/04-10-81-gde-vidna-prinyat-ozvuchku-ne-nazh.jpg) | суперадмин, «По одной»: «Принять озвучку» 0 |

### ✅ 10-82 / 10-83 / 10-84 Изменения и История — Компьютер

Роль: суперадмин, лаборатория · папка `desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-84: пустая «История» | ✅ прошёл | 0.1 с | [01-10-84-pustaya-istoriya](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/01-10-84-pustaya-istoriya.jpg) | Правки перед выпуском Ждут выпуска Прошлые Все пары RU → KR RU → KZ KZ → RU Прошлые правки Что меняли, по каким отзывам и как изменились проверки пары. Пока ничего не решали. Первые записи появятся, когда правку сольют или отклонят. |
| 2 | 10-82: «Одобрить» неактивна, причина рядом | ✅ прошёл | 0.3 с | [02-10-82-odobrit-neaktivna-prichina-ryadom](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/02-10-82-odobrit-neaktivna-prichina-ryadom.jpg) [02-10-82-odobrit-neaktivna-prichina-ryadom-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/02-10-82-odobrit-neaktivna-prichina-ryadom-ves.jpg) | Слить правку в прод: активна false; причина: Кнопка неактивна: PR ещё не открыт.; Слить правку №1 в прод: активна false; причина: Кнопка неактивна: Нет токена для слияния: QUALITY_MERGE_TOKEN в Vercel Env (инструкция — в issue про токен). |
| 3 | 10-82: лаборатории правка видна, выпускает и отклоняет только суперадмин | ✅ прошёл | 0.1 с | [03-10-82-laboratorii-pravka-vidna-vypuskaet](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/03-10-82-laboratorii-pravka-vidna-vypuskaet.jpg) [03-10-82-laboratorii-pravka-vidna-vypuskaet-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/03-10-82-laboratorii-pravka-vidna-vypuskaet-ves.jpg) |  |
| 4 | 10-83: без причины кнопки не работают, «Отмена» ничего не меняет | ✅ прошёл | 2.4 с | [04-10-83-bez-prichiny-knopki-ne-rabotayut-o](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/04-10-83-bez-prichiny-knopki-ne-rabotayut-o.jpg) [04-10-83-bez-prichiny-knopki-ne-rabotayut-o-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/04-10-83-bez-prichiny-knopki-ne-rabotayut-o-ves.jpg) | без причины: false / false; тексты: Отклонить правку 1e7f3291: правка неудачная → замечания в новые \| Отклонить правку 1e7f3291: замечания неверные → скрыть |
| 5 | Вопрос «Отклонить?» | ✅ прошёл | 0.0 с | [05-vopros-otklonit](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/05-vopros-otklonit.jpg) [05-vopros-otklonit-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/05-vopros-otklonit-ves.jpg) | после «Отмена»: proposed |
| 6 | 10-83: «находки неверные → скрыть» | ✅ прошёл | 0.5 с | [06-10-83-nahodki-nevernye-skryt](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/06-10-83-nahodki-nevernye-skryt.jpg) [06-10-83-nahodki-nevernye-skryt-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/06-10-83-nahodki-nevernye-skryt-ves.jpg) | Отклонено. Замечания (1) скрыты. Проверок не было, закрывать нечего. → находка dismissed |
| 7 | 10-83: «правка неудачная → находки в новые» при открытом PR | ✅ прошёл | 2.4 с | [07-10-83-pravka-neudachnaya-nahodki-v-novye](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/07-10-83-pravka-neudachnaya-nahodki-v-novye.jpg) | Отклонено. Замечания (1) вернулись в новые — их можно предложить снова. На GitHub правка №1 осталась открытой: доступ не настроен (QUALITY_MERGE_TOKEN), закройте её там. → находка new |
| 8 | 10-84: «История», пара, «Было / стало подробно» | ✅ прошёл | 0.3 с | [08-10-84-istoriya-para-bylo-stalo-podrobno](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/08-10-84-istoriya-para-bylo-stalo-podrobno.jpg) [08-10-84-istoriya-para-bylo-stalo-podrobno-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/08-10-84-istoriya-para-bylo-stalo-podrobno-ves.jpg) | строк: 2; RU → KZ: выпущено 0, отклонено 2; отклонено RU → KZ Правка №1 решено 25.12, 15:57 Что меняли: prompts/translate.kk.md (Промпт перевода) По отзывам: 1 · замечания: PR есть, проверки не прошли (×1) Проверки: смысл 4.1 → 4.4 · регистр 3 → 1 · имена 0 → 0 · флажков 4 → 2 · эталонные примеры лучше 5 / хуже 0 Причина: Б3-3: правка неудачная Было / стало подробно |
| 9 | 10-84: чужая вкладка | ✅ прошёл | 0.1 с | [09-10-84-chuzhaya-vkladka](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/09-10-84-chuzhaya-vkladka.jpg) | вкладки: Ждут выпуска \| Прошлые \| Все пары \| RU → KR \| RU → KZ \| KZ → RU; 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 10-86 Отзывы носителей: задания S, M, L, срок, ответы — Компьютер

Роль: лаборатория · папка `desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма задания | ✅ прошёл | 0.3 с | [01-forma-zadaniya](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/01-forma-zadaniya.jpg) [01-forma-zadaniya-ves](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/01-forma-zadaniya-ves.jpg) | Задания носителям Личная ссылка: носитель с телефона правит перевод, ставит оценки и пишет комментарии. Тексты только вымышленные, глав живых семей здесь нет. Создать задание Что проверяет носитель: фразы с голосом, слова на экранах или перевод книги. Карточки подбираются сами. Язык Русский (ru) Қазақша (kk) 한국어 (ko) English (en) Українська (uk) Türkçe (tr) Что проверить Фразы — текст и голос (вопросы и реплики интервью) — в каталоге 231 Интерфейс — строки сайта по экранам — в каталоге 572 Книга — главы целиком — в каталоге 3 Размер S — 10 карточек (≈ 5 мин) M — 20 карточек (≈ 10 мин) L — 40 карточек (≈ 20 мин) Кому — имя носителя (в базе останутся только инициалы) Срок, дней Создать задание |
| 2 | Задание ko · ui · M | ✅ прошёл | 2.8 с |  | Задание ko · ui: карточек 20. Ссылка покажется один раз — отправьте носителю лично (не в общие чаты, не в PR). <ссылка> Скопировать ссылку; у носителя: 200 「가족의 책」이 여러분의 언어로 자연스럽게 들리도록 도와주세요. 카드를 보고 어색한 부분을 표시해 주세요. 여기에는 서비스의 일반 문구와 지어낸 글만 있어요. 실제 가족의 이야기는 없어요. 카드 20장 · 약 10분 시작하기 |
| 3 | Носитель: ko · ui | ✅ прошёл | 0.0 с | [03-nositel-ko-ui](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/03-nositel-ko-ui.jpg) |  |
| 4 | Задание kk · book · L | ✅ прошёл | 2.5 с |  | Задание kk · book: карточек 3. Ссылка покажется один раз — отправьте носителю лично (не в общие чаты, не в PR). <ссылка> Скопировать ссылку; у носителя: 200 «Отбасы кітабы» сіздің тіліңізде табиғи естілуіне көмектесіңіз: карточкаларды қарап, дұрыс естілмейтінін белгілеңіз. Мұнда тек сервистің жалпы сөз тіркестері мен ойдан шығарылған мәтіндер бар — нақты отбасылардың өмірінен ештеңе жоқ. Карточка: 3 · ша |
| 5 | Носитель: kk · book | ✅ прошёл | 0.0 с | [05-nositel-kk-book](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/05-nositel-kk-book.jpg) |  |
| 6 | Задание en · phrases · L | ✅ прошёл | 2.5 с |  | Задание en · phrases: карточек 40. Ссылка покажется один раз — отправьте носителю лично (не в общие чаты, не в PR). <ссылка> Скопировать ссылку; у носителя: 200 Help “Family Book” sound natural in your language: go through the cards and mark anything that sounds off. Only general product phrases and made-up texts here — nothing from the lives of real families. Cards: 40 · about 20 min Start |
| 7 | Носитель: en · phrases | ✅ прошёл | 0.0 с | [07-nositel-en-phrases](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/07-nositel-en-phrases.jpg) |  |
| 8 | Носитель проходит S целиком, оставляет почту | ✅ прошёл | 6.9 с | [08-nositel-prohodit-s-celikom-ostavlyaet-po](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/08-nositel-prohodit-s-celikom-ostavlyaet-po.jpg) [08-nositel-prohodit-s-celikom-ostavlyaet-po-ves](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/08-nositel-prohodit-s-celikom-ostavlyaet-po-ves.jpg) |  |
| 9 | Карточка 1 | ✅ прошёл | 0.0 с | [09-kartochka-1](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/09-kartochka-1.jpg) |  |
| 10 | Правка | ✅ прошёл | 0.0 с | [10-pravka](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/10-pravka.jpg) [10-pravka-ves](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/10-pravka-ves.jpg) |  |
| 11 | Карточка 2 | ✅ прошёл | 0.0 с | [11-kartochka-2](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/11-kartochka-2.jpg) |  |
| 12 | Итог у носителя | ✅ прошёл | 0.0 с | [12-itog-u-nositelya](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/12-itog-u-nositelya.jpg) | задания: Українська интерфейс v2:S:10 активна готово Ответов 10 из 10 · 👍 7 · ✏️ 1 · ❓ 1 · пропущено 1 Надёжность 0.50 · контрольных верно 0 из 0 создано 25.12, 15:56 · до 08.01, 15:56 · id 5b37e0e0 Отозвать \|\| English фразы v2:L:40 активна Ответов 0 из 40 · 👍 0 · ✏️ 0 · ❓ 0 Надёжность 0.50 · контрольных верно 0 из 0 создано 25.12, 15:56 · до 25.03, 15:56 · id 2a4932f5 Отозвать \|\| Қазақша книга v2:L:3 активна Ответов 0 из 3 · 👍 0 · ✏️ 0 · ❓ 0 Надёжность 0.50 · контрольных верно 0 из 0 создано 25.12, 15:56 · до 08.01, 15:56 · id 348dc0f6 Отозвать \|\| 한국어 интерфейс v2:M:20 активна Ответов 0 из 20 · 👍 0 · ✏️ 0 · ❓ 0 Надёжность 0.50 · контрольных верно 0 из 0 создано 25.12, 15:56 · до 28.12, 15:56 · i |

### ✅ 10-88 Языки: матрица, ждут решения, сигналы — Компьютер

Роль: суперадмин · папка `desktop/b33-a-yazyki-10-88-yazyki-matrica-zhdut-res`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Матрица и «Ждут вашего решения» | ✅ прошёл | 0.1 с | [01-matrica-i-zhdut-vashego-resheniya](desktop/b33-a-yazyki-10-88-yazyki-matrica-zhdut-res/01-matrica-i-zhdut-vashego-resheniya.jpg) | Ждут вашего решения: 4 →; Язык Интерфейс Вопросы и фразы Голос Распознавание Книга Книга на языке рассказа Русский ru не начато не начато не начато не начато — — Казахский kk находок 1 не начато не начато не начато на проверке 3 готово ✓ Корейский ko на проверке 20 не начато не начато не начато не начато этап: выключен Английский en не начато на проверке 40 на проверке 40 не начато не начато этап: выключен Украинский uk находок 2 не начато не начато не начато не начато этап: выключен Турецкий tr не начато не начато не начато не начато не начато этап: выключен |
| 2 | «Сигналы прода» | ✅ прошёл | 0.0 с | [02-signaly-proda](desktop/b33-a-yazyki-10-88-yazyki-matrica-zhdut-res/02-signaly-proda.jpg) | Сигналы прода Только обезличенно: доли по id вопроса или фразы, без семей. Выше порога — кандидат в задание носителю. Сигналов выше порога нет (за 30 дней: пропуски по вопросам, переспросы услышанного, озвучка браузером, правки имён — по языку семьи; доля считается от 20 событий). |
| 3 | Каждая ссылка матрицы ведёт в слой | ✅ прошёл | 2.2 с | [03-kazhdaya-ssylka-matricy-vedet-v-sloy](desktop/b33-a-yazyki-10-88-yazyki-matrica-zhdut-res/03-kazhdaya-ssylka-matricy-vedet-v-sloy.jpg) [03-kazhdaya-ssylka-matricy-vedet-v-sloy-ves](desktop/b33-a-yazyki-10-88-yazyki-matrica-zhdut-res/03-kazhdaya-ssylka-matricy-vedet-v-sloy-ves.jpg) | ссылок 34, не открылись: нет |

### ❌ 10-89 / 10-91 Слой языка: ступени, откат, журнал, голос — Компьютер

Роль: суперадмин · папка `desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Лестница и ворота | ✅ прошёл | 0.1 с | [01-lestnica-i-vorota](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/01-lestnica-i-vorota.jpg) [01-lestnica-i-vorota-ves](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/01-lestnica-i-vorota-ves.jpg) | выключен проверки носители проба на части семей для всех / ✓ проверки победы 8 · ничьи 0 · поражения 0 · по набору 85 % [76–93 %] … носители сравнений носителями ещё нет … проба на части семей пробы на части семей ещё не было; кнопки: \| Задание: книга — сравнение |
| 2 | «Следующий этап» с воротами не зелёными: без причины не включается, с причиной — включается | ❌ упал | 0.2 с | [02-sleduyuschiy-etap-s-vorotami-ne-zelenymi-upal](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/02-sleduyuschiy-etap-s-vorotami-ne-zelenymi-upal.jpg) [02-sleduyuschiy-etap-s-vorotami-ne-zelenymi-upal-ves](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/02-sleduyuschiy-etap-s-vorotami-ne-zelenymi-upal-ves.jpg) |  |
| 3 | «Откатить» и журнал | ✅ прошёл | 1.4 с | [03-otkatit-i-zhurnal](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/03-otkatit-i-zhurnal.jpg) [03-otkatit-i-zhurnal-ves](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/03-otkatit-i-zhurnal-ves.jpg) | кнопок «Откатить»: 1; Этап языка: проверки → выключен. Записано в журнал.; журнал: 25.12, 15:56 · проверки → выключен · 832c823d 25.12, 15:56 · выключен → проверки · 832c823d |
| 4 | 10-91: слой «Голос» — только смотрим | ✅ прошёл | 0.1 с | [04-10-91-sloy-golos-tol-ko-smotrim](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/04-10-91-sloy-golos-tol-ko-smotrim.jpg) | форма переноса: 1; Голос · Корейский Сейчас: не начато Голос · Корейский: перенести на сайт у семей Переносятся ровно те записи, что выбраны на странице «Голос вопросов», и только этого языка. Каждый перенос записываем в журнал. Готовых записей: 222. Если хоть одной не хватает, перенос не начнётся. Отчёт придёт комментарием в задачу №1341. Перенести озвучку языка на сайт Прогресс Проверено карточек носителями, открытых замечаний, заданий. Проверено карточек: 0 · замечаний ждут решения: 0 · заданий: 0 Задание: фраз |
| 5 | 10-91: несуществующий язык и слой | ✅ прошёл | 0.2 с | [05-10-91-nesuschestvuyuschiy-yazyk-i-sloy](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/05-10-91-nesuschestvuyuschiy-yazyk-i-sloy.jpg) | язык: 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы ваш; слой: 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 10-90 Слой языка: каждое «Задание» даёт рабочую ссылку — Компьютер

Роль: лаборатория · папка `desktop/b33-a-yazyki-10-90-sloy-yazyka-kazhdoe-zada`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | en · phrases | ✅ прошёл | 4.9 с |  | задания: new-task-phrases-en, new-task-dialog-en; new-task-phrases-en: 200 Help “Family Book” sound natural in your language: go through the cards and mark anything that sounds off. Only general product phrases and made-up texts here — |
| 2 | Носитель: phrases-en | ✅ прошёл | 0.0 с | [02-nositel-phrases-en](desktop/b33-a-yazyki-10-90-sloy-yazyka-kazhdoe-zada/02-nositel-phrases-en.jpg) | new-task-dialog-en: 200 This is a simulated conversation between the host and a fictional storyteller. Rate each of the host's lines: does it sound natural, clear and respectful? Only  |
| 3 | Носитель: dialog-en | ✅ прошёл | 0.0 с | [03-nositel-dialog-en](desktop/b33-a-yazyki-10-90-sloy-yazyka-kazhdoe-zada/03-nositel-dialog-en.jpg) |  |
| 4 | en · asr | ✅ прошёл | 2.4 с |  | задания: new-task-asr-en; new-task-asr-en: 200 We're checking how well Family Book understands speech in your language. Answer 5 short questions out loud, then look at what we heard and correct it. Only gene |
| 5 | Носитель: asr-en | ✅ прошёл | 0.0 с | [05-nositel-asr-en](desktop/b33-a-yazyki-10-90-sloy-yazyka-kazhdoe-zada/05-nositel-asr-en.jpg) |  |
| 6 | en · voice | ✅ прошёл | 2.4 с |  | задания: new-task-phrases-en; new-task-phrases-en: 200 Help “Family Book” sound natural in your language: go through the cards and mark anything that sounds off. Only general product phrases and made-up texts here — |
| 7 | Носитель: phrases-en | ✅ прошёл | 0.0 с | [07-nositel-phrases-en](desktop/b33-a-yazyki-10-90-sloy-yazyka-kazhdoe-zada/07-nositel-phrases-en.jpg) |  |
| 8 | kk · ui | ✅ прошёл | 2.4 с |  | задания: new-task-ui-kk; new-task-ui-kk: 200 «Отбасы кітабы» сіздің тіліңізде табиғи естілуіне көмектесіңіз: карточкаларды қарап, дұрыс естілмейтінін белгілеңіз. Мұнда тек сервистің жалпы сөз тіркестері ме |
| 9 | Носитель: ui-kk | ✅ прошёл | 0.0 с | [09-nositel-ui-kk](desktop/b33-a-yazyki-10-90-sloy-yazyka-kazhdoe-zada/09-nositel-ui-kk.jpg) |  |
| 10 | ko · story_book | ✅ прошёл | 2.5 с |  | задания: new-task-book_compare-ko; new-task-book_compare-ko: 200 한 장(章)의 두 가지 버전이에요. 이야기하는 분은 가상의 인물이에요. 둘 다 읽어 보시고, 어느 쪽이 실제 사람의 말처럼 들리는지 골라 주세요. 틀린 곳이 보이면 표시해 주세요. 여기에는 서비스의 일반 문구와 지어낸 글만 있어요. 실제 가족의 이야기는 없어요. 시작하기 |
| 11 | Носитель: book_compare-ko | ✅ прошёл | 0.0 с | [11-nositel-book-compare-ko](desktop/b33-a-yazyki-10-90-sloy-yazyka-kazhdoe-zada/11-nositel-book-compare-ko.jpg) |  |
| 12 | kk · story_book | ✅ прошёл | 2.5 с |  | задания: new-task-book_compare-kk; new-task-book_compare-kk: 200 Алдыңызда бір тараудың екі нұсқасы. Әңгімелеуші — ойдан шығарылған кейіпкер. Екеуін де оқып, қайсысы тірі адамның сөзіндей естілетінін айтыңыз. Қате көрсеңіз —  |
| 13 | Носитель: book_compare-kk | ✅ прошёл | 0.0 с | [13-nositel-book-compare-kk](desktop/b33-a-yazyki-10-90-sloy-yazyka-kazhdoe-zada/13-nositel-book-compare-kk.jpg) |  |
| 14 | «Решить по одной →» | ✅ прошёл | 0.3 с | [14-reshit-po-odnoy](desktop/b33-a-yazyki-10-90-sloy-yazyka-kazhdoe-zada/14-reshit-po-odnoy.jpg) |  |

### ✅ 10-92 «Принять все безопасные»: двое согласны — Компьютер

Роль: суперадмин · папка `desktop/b33-a-yazyki-10-92-prinyat-vse-bezopasnye-d`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Безопасная карточка первой | ✅ прошёл | 0.2 с | [01-bezopasnaya-kartochka-pervoy](desktop/b33-a-yazyki-10-92-prinyat-vse-bezopasnye-d/01-bezopasnaya-kartochka-pervoy.jpg) | Принять все безопасные (1); Казахский · Интерфейс Строка интерфейса безопасная 1 из 2 двое согласны БЫЛО Бұрынғы мәтін СТАЛО Жаңа мәтін двое согласны Б. З. Б. З. Подтверждений: 2 · проверки языка: победы 8 · ничьи 0 · поражения 0 · по набору 85 % [ |
| 2 | Принять все безопасные | ✅ прошёл | 1.4 с | [02-prinyat-vse-bezopasnye](desktop/b33-a-yazyki-10-92-prinyat-vse-bezopasnye-d/02-prinyat-vse-bezopasnye.jpg) | Принято безопасных правок: 1. \| СТАЛО Жаңа мәтін согласен один; двое: accepted/accepted, один: new |

### ✅ 10-92 Решения: все кнопки, безопасные, сессия, пусто — Компьютер

Роль: суперадмин · папка `desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Карточка решения | ✅ прошёл | 0.1 с | [01-kartochka-resheniya](desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez/01-kartochka-resheniya.jpg) | Казахский · Интерфейс Строка интерфейса 1 из 6 позже БЫЛО Бұрынғы мәтін СТАЛО Жаңа мәтін позже Б. З. Подтверждений: 1 · проверки языка: победы 8 · ничьи 0 · поражения 0 · по набору 85 % [76–93 %] Принять Отклонить Спросить второго Позже; безопасные: Принять все безопасные: сейчас таких нет. Безопасная — та, с которой согласны не меньше двух носителей при зелёных проверках языка. |
| 2 | «Позже» — в конец, без записи | ✅ прошёл | 1.3 с | [02-pozzhe-v-konec-bez-zapisi](desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez/02-pozzhe-v-konec-bez-zapisi.jpg) | Отложено — вернётся в конце. \| СТАЛО Жаңа мәтін второй; отложенная: new |
| 3 | «Принять», «Отклонить», «Спросить второго» | ✅ прошёл | 1.4 с | [03-prinyat-otklonit-sprosit-vtorogo](desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez/03-prinyat-otklonit-sprosit-vtorogo.jpg) | accept: Принято. \| СТАЛО Жаңа мәтін отклонить → accepted/accepted; осталось: 1; reject: Отклонено. \| СТАЛО Жаңа мәтін принять → dismissed/rejected; осталось: 1; second: Спросим второго носителя. \| СТАЛО Жаңа мәтін к решению по одной → new/second; осталось: 1 |
| 4 | Последняя карточка → «Карточек нет: всё решено.» | ✅ прошёл | 1.4 с | [04-poslednyaya-kartochka-kartochek-net-vse](desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez/04-poslednyaya-kartochka-kartochek-net-vse.jpg) | Отклонено. \| СТАЛО Жаңа мәтін матрица; Отклонено. \| СТАЛО Жаңа мәтін позже; Отклонено. \| Карточек нет: всё решено. |
| 5 | «Принять работу» и письмо с наградой | ✅ прошёл | 7.9 с | [05-prinyat-rabotu-i-pis-mo-s-nagradoy](desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez/05-prinyat-rabotu-i-pis-mo-s-nagradoy.jpg) | сессий: 2 |
| 6 | До «Принять работу» | ✅ прошёл | 0.0 с | [06-do-prinyat-rabotu](desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez/06-do-prinyat-rabotu.jpg) | принять: Работа принята, код отправлен носителю письмом. \| СТАЛО Б3-3 вигадане виправлення; письма: нет; сессий после: 1; ещё раз: Работа принята, код отправлен носителю письмом. \| СТАЛО Б3-3 вигадане виправлення |

### ✅ 10-93 / А-8 Лаборатория: решения и ступени только видны — Компьютер

Роль: лаборатория · папка `desktop/b33-a-yazyki-10-93-a-8-laboratoriya-resheni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Карточка видна, кнопок решений нет, причина словами (#1955) | ✅ прошёл | 0.1 с | [01-kartochka-vidna-knopok-resheniy-net-pric](desktop/b33-a-yazyki-10-93-a-8-laboratoriya-resheni/01-kartochka-vidna-knopok-resheniy-net-pric.jpg) |  |
| 2 | Ступень языка: видна, но не меняется | ✅ прошёл | 0.1 с | [02-stupen-yazyka-vidna-no-ne-menyaetsya](desktop/b33-a-yazyki-10-93-a-8-laboratoriya-resheni/02-stupen-yazyka-vidna-no-ne-menyaetsya.jpg) [02-stupen-yazyka-vidna-no-ne-menyaetsya-ves](desktop/b33-a-yazyki-10-93-a-8-laboratoriya-resheni/02-stupen-yazyka-vidna-no-ne-menyaetsya-ves.jpg) |  |

### ✅ 10-94 Песочница: показать и отправить на сравнение — Компьютер

Роль: лаборатория · папка `desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Прежний адрес песочницы ведёт на «Сравнить сборки» | ✅ прошёл | 0.1 с | [01-prezhniy-adres-pesochnicy-vedet-na-sravn](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/01-prezhniy-adres-pesochnicy-vedet-na-sravn.jpg) [01-prezhniy-adres-pesochnicy-vedet-na-sravn-ves](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/01-prezhniy-adres-pesochnicy-vedet-na-sravn-ves.jpg) |  |
| 2 | Песочница · ko | ✅ прошёл | 0.7 с | [02-pesochnica-ko](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/02-pesochnica-ko.jpg) [02-pesochnica-ko-ves](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/02-pesochnica-ko-ves.jpg) | персонажей 4; Заглушка ИИ на лету (не сохранена) — тексты из fixtures, только чтобы увидеть путь. · этап языка для семей: off; глав: 2 |
| 3 | Песочница · kk | ✅ прошёл | 0.8 с | [03-pesochnica-kk](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/03-pesochnica-kk.jpg) [03-pesochnica-kk-ves](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/03-pesochnica-kk-ves.jpg) | персонажей 4; Заглушка ИИ на лету (не сохранена) — тексты из fixtures, только чтобы увидеть путь. · этап языка для семей: on; глав: 2 |
| 4 | Песочница · uk | ✅ прошёл | 0.7 с | [04-pesochnica-uk](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/04-pesochnica-uk.jpg) [04-pesochnica-uk-ves](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/04-pesochnica-uk-ves.jpg) | персонажей 4; Заглушка ИИ на лету (не сохранена) — тексты из fixtures, только чтобы увидеть путь. · этап языка для семей: off; глав: 2 |
| 5 | Песочница · tr | ✅ прошёл | 0.7 с | [05-pesochnica-tr](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/05-pesochnica-tr.jpg) [05-pesochnica-tr-ves](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/05-pesochnica-tr-ves.jpg) | персонажей 4; Заглушка ИИ на лету (не сохранена) — тексты из fixtures, только чтобы увидеть путь. · этап языка для семей: off; глав: 2 |
| 6 | «Отправить носителям на сравнение» | ✅ прошёл | 4.6 с |  |  |
| 7 | Сравнение у носителя | ✅ прошёл | 0.0 с | [07-sravnenie-u-nositelya](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/07-sravnenie-u-nositelya.jpg) [07-sravnenie-u-nositelya-ves](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/07-sravnenie-u-nositelya-ves.jpg) |  |
| 8 | Итог у носителя | ✅ прошёл | 0.0 с | [08-itog-u-nositelya](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/08-itog-u-nositelya.jpg) |  |

### ❌ 10-96…10-104 Голос вопросов — Компьютер

Роль: лаборатория · папка `desktop/b33-a-golos-10-96-10-104-golos-voprosov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-96: экран «Голос вопросов» | ✅ прошёл | 2.9 с |  | выбор моделей: 0; доли: За 7 дней: вопросов ещё не было \| За 30 дней: вопросов ещё не было; цена: 5. Цена За 60 дней, только удачные вызовы. Библиотека и пробы — вызовы без семьи, живой синтез — с семьёй. Библиотека и пробы: $0 за 0 вызовов Живой синтез и ударения: $0 за 8 вызовов у 8 семей Живая фраза в среднем: $0 · интервью из 40 вопросов, если все живые: $0 Бесплатная часть Gemini считается по цене 0.; единый голос: Единый голос: ✓ все фразы библиотеки (0) звучат так же, как выбрано ниже: Sulafat · gemini-3.8-flash-tts · путь синтеза: заглушка · без готового варианта: 1350 (звучат живым синтезом — тем же голосом); снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 2 | 10-96: «Как прозвучали вопросы» и «Цена» на экране | ✅ прошёл | 3.2 с |  | снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 3 | 10-97: диктор аудиокниги | ❌ упал | 22.0 с |  | сейчас: auto; стиль: Инструкция стиля. Смена стиля — новая библиотека: все фразы синтезируются заново.; снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 4 | Весь список без отбора: как быстро отвечает | ✅ прошёл | 13.4 с | [04-ves-spisok-bez-otbora-kak-bystro-otvecha](desktop/b33-a-golos-10-96-10-104-golos-voprosov/04-ves-spisok-bez-otbora-kak-bystro-otvecha.jpg) [04-ves-spisok-bez-otbora-kak-bystro-otvecha-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/04-ves-spisok-bez-otbora-kak-bystro-otvecha-ves.jpg) | весь: узлов 25944, открылась за 2640 мс, ответ на нажатие мышью: 35, 26, 28 мс; ?lang=ko: узлов 4689, открылась за 543 мс, ответ на нажатие мышью: 9, 6, 10 мс |
| 5 | 10-98: «Запустить на сервере» → «Остановить» → «Продолжить» | ✅ прошёл | 81.1 с | [05-10-98-zapustit-na-servere-ostanovit-prod](desktop/b33-a-golos-10-96-10-104-golos-voprosov/05-10-98-zapustit-na-servere-ostanovit-prod.jpg) [05-10-98-zapustit-na-servere-ostanovit-prod-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/05-10-98-zapustit-na-servere-ostanovit-prod-ves.jpg) | до: На сервере: ещё не запускали · готово 0 из 1350 фраз · упало 0 · осталось 1350 · ≈ $0; идёт: На сервере: идёт · готово 0 из 1350 фраз · упало 0 · осталось 1350 · ≈ $0 |
| 6 | Сервер озвучивает | ✅ прошёл | 0.0 с | [06-server-ozvuchivaet](desktop/b33-a-golos-10-96-10-104-golos-voprosov/06-server-ozvuchivaet.jpg) [06-server-ozvuchivaet-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/06-server-ozvuchivaet-ves.jpg) | узлов на странице 7572, проигрывателей 0, 10 кадров за 151 мс; «Остановить»: нажалась сразу |
| 7 | После «Остановить» | ✅ прошёл | 0.0 с | [07-posle-ostanovit](desktop/b33-a-golos-10-96-10-104-golos-voprosov/07-posle-ostanovit.jpg) [07-posle-ostanovit-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/07-posle-ostanovit-ves.jpg) | остановлено: На сервере: остановлено · готово 0 из 1350 фраз · упало 0 · осталось 1350 · ≈ $0; через 8 с: На сервере: остановлено · готово 0 из 1350 фраз · упало 0 · осталось 1350 · ≈ $0; кнопка: Запустить на сервере (prod); после ухода со страницы на 45 с: На сервере: идёт · готово 0 из 1350 фраз · упало 0 · осталось 1350 · ≈ $0.09 |
| 8 | Библиотека готова или почти | ✅ прошёл | 20.1 с | [08-biblioteka-gotova-ili-pochti](desktop/b33-a-golos-10-96-10-104-golos-voprosov/08-biblioteka-gotova-ili-pochti.jpg) [08-biblioteka-gotova-ili-pochti-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/08-biblioteka-gotova-ili-pochti-ves.jpg) | На сервере: готово · готово 1350 из 1350 фраз · упало 0 · осталось 0 · ≈ $0.20; готовых дублей взято: 30 |
| 9 | 10-100: фильтры «Слушать» | ✅ прошёл | 3.7 с | [09-10-100-fil-try-slushat](desktop/b33-a-golos-10-96-10-104-golos-voprosov/09-10-100-fil-try-slushat.jpg) [09-10-100-fil-try-slushat-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/09-10-100-fil-try-slushat-ves.jpg) | check=fail: Показано фраз: 1 из 1350 · все языки · все слои · не прошли проверку. «👎 Плохо» у фразы заводит карточку в «Решениях».; ear=1: Показано фраз: 2 из 1350 · все языки · все слои · проверить на слух. «👎 Плохо» у фразы заводит карточку в «Решениях».; judge=low: Показано фраз: 1 из 1350 · все языки · все слои · оценка ≤ 3. «👎 Плохо» у фразы заводит карточку в «Решениях».; sort=worst: Показано фраз: 1350 из 1350 · все языки · все слои · худшие сверху. «👎 Плохо» у фразы заводит карточку в «Решениях».; lang=ko: Показано фраз: 222 из 1350 · корейский · все слои. «👎 Плохо» у фразы заводит карточку в «Решениях».; lang=kk&layer=question: Показано фраз: 69 из 1350 · казахский · вопрос. «👎 Плохо» у фразы заводит карточку в «Решениях».; подписи: не прошли проверку · 1 \| проверить на слух · 2 \| оценка ≤ 3 · 1 \| худшие сверху |
| 10 | 10-100: проигрыватель | ✅ прошёл | 7.2 с | [10-10-100-proigryvatel](desktop/b33-a-golos-10-96-10-104-golos-voprosov/10-10-100-proigryvatel.jpg) [10-10-100-proigryvatel-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/10-10-100-proigryvatel-ves.jpg) | играет: 2 оценка ≤ 3 · 1 худшие сверху Показать Сбросить Показано фраз: 222 из 1350 · корейский · все слои. «👎 Плохо» у фразы заводит карточку в «Решениях». ❚❚ Пауза ← Предыдущая Следующая → С начала Фраза 2 из 222: 형제자매가 있으셨어요? 모두 몇 남매였고, 이름은 무엇이었는지 말씀해 주세요. к фразе; элементов звучит: 1 |
| 11 | Слушать подряд | ✅ прошёл | 0.0 с | [11-slushat-podryad](desktop/b33-a-golos-10-96-10-104-golos-voprosov/11-slushat-podryad.jpg) [11-slushat-podryad-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/11-slushat-podryad-ves.jpg) | Следующая: нажата; Предыдущая: нажата; Пауза: нажата; С начала: нажата |
| 12 | 10-101: другой дубль и снятие выбора | ✅ прошёл | 6.1 с | [12-10-101-drugoy-dubl-i-snyatie-vybora](desktop/b33-a-golos-10-96-10-104-golos-voprosov/12-10-101-drugoy-dubl-i-snyatie-vybora.jpg) [12-10-101-drugoy-dubl-i-snyatie-vybora-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/12-10-101-drugoy-dubl-i-snyatie-vybora-ves.jpg) | до: оверка ✓ оценка 5/5 Вариант 2 заглушка проверка ✓ Вариант 3 заглушка проверка ✓ Вариант не выбран — играет лучший: вариант 1. Нажмите на нужный: сохранится сам.; после: Вариант 1 заглушка проверка ✓ оценка 5/5 Вариант 2 заглушка проверка ✓ Вариант 3 заглушка проверка ✓ Сохранено: играет вариант 2 ✓ |
| 13 | Дубль выбран | ✅ прошёл | 0.0 с | [13-dubl-vybran](desktop/b33-a-golos-10-96-10-104-golos-voprosov/13-dubl-vybran.jpg) [13-dubl-vybran-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/13-dubl-vybran-ves.jpg) | кнопок снять выбор: 0 |
| 14 | П-17 / 10-102: «👎 Плохо» и фильтр «проверить на слух», раз 1 | ✅ прошёл | 2.7 с | [14-p-17-10-102-ploho-i-fil-tr-proverit-na-s](desktop/b33-a-golos-10-96-10-104-golos-voprosov/14-p-17-10-102-ploho-i-fil-tr-proverit-na-s.jpg) [14-p-17-10-102-ploho-i-fil-tr-proverit-na-s-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/14-p-17-10-102-ploho-i-fil-tr-proverit-na-s-ves.jpg) | причины: плохо звучит, ударение, произношение, интонация, темп; Отмечено: ударение — «“Aşk ve aile” bölümüne kısaca dönelim — orada henüz sormadığım bir şey kaldı.». Карточка появилась в «Решениях» (/admin/languages/decisions).; было «Показано фраз: 2 из 1350 · все языки · все слои · проверить на слух · худшие сверху. «👎 Плохо» у фразы заводит карточку», стало «Показано фраз: 1350 из 1350 · все языки · все слои · худшие сверху. «👎 Плохо» у фразы заводит карточку в «Решениях».»; в адресе: ok,sort; галочка «проверить на слух»: true, «худшие сверху»: true; находок «голос»: 2 |
| 15 | П-17 / 10-102: «👎 Плохо» и фильтр «проверить на слух», раз 2 | ✅ прошёл | 2.6 с | [15-p-17-10-102-ploho-i-fil-tr-proverit-na-s](desktop/b33-a-golos-10-96-10-104-golos-voprosov/15-p-17-10-102-ploho-i-fil-tr-proverit-na-s.jpg) [15-p-17-10-102-ploho-i-fil-tr-proverit-na-s-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/15-p-17-10-102-ploho-i-fil-tr-proverit-na-s-ves.jpg) | причины: плохо звучит, ударение, произношение, интонация, темп; Эта отметка уже ждёт в «Решениях»: ударение — «“Aşk ve aile” bölümüne kısaca dönelim — orada henüz sormadığım bir şey kaldı.».; было «Показано фраз: 2 из 1350 · все языки · все слои · проверить на слух · худшие сверху. «👎 Плохо» у фразы заводит карточку», стало «Показано фраз: 1350 из 1350 · все языки · все слои · худшие сверху. «👎 Плохо» у фразы заводит карточку в «Решениях».»; в адресе: ok,sort; галочка «проверить на слух»: true, «худшие сверху»: true; находок «голос»: 2 |
| 16 | 10-102 / 10-99: «Синтезировать заново» | ✅ прошёл | 3.2 с | [16-10-102-10-99-sintezirovat-zanovo](desktop/b33-a-golos-10-96-10-104-golos-voprosov/16-10-102-10-99-sintezirovat-zanovo.jpg) [16-10-102-10-99-sintezirovat-zanovo-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/16-10-102-10-99-sintezirovat-zanovo-ves.jpg) | Три новых варианта готовы.; На сервере: готово · готово 1350 из 1350 фраз · упало 0 · осталось 0 · ≈ $0.20 |
| 17 | 10-99: старые файлы, повтор ошибок | ✅ прошёл | 0.6 с | [17-10-99-starye-fayly-povtor-oshibok](desktop/b33-a-golos-10-96-10-104-golos-voprosov/17-10-99-starye-fayly-povtor-oshibok.jpg) [17-10-99-starye-fayly-povtor-oshibok-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/17-10-99-starye-fayly-povtor-oshibok-ves.jpg) | старые: Готово: обработано 0, старых файлов не осталось.; кнопки: Запустить на сервере (prod) \| Показать \| ▶ Слушать подряд \| ← Предыдущая \| Следующая → \| С начала |
| 18 | 10-104: «Какие фразы надо пересинтезировать» | ✅ прошёл | 0.5 с | [18-10-104-kakie-frazy-nado-peresintezirovat](desktop/b33-a-golos-10-96-10-104-golos-voprosov/18-10-104-kakie-frazy-nado-peresintezirovat.jpg) [18-10-104-kakie-frazy-nado-peresintezirovat-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/18-10-104-kakie-frazy-nado-peresintezirovat-ves.jpg) | Единый голос: ✗ фраз библиотеки, которые звучат не так, как выбрано ниже (Sulafat · gemini-3.8-flash-tts · путь синтеза: заглушка): 1 из 1350 Какие фразы надо озвучить заново (1) Озвучить заново только их |
| 19 | 10-99: «Пересинтезировать только их» | ✅ прошёл | 46.2 с | [19-10-99-peresintezirovat-tol-ko-ih](desktop/b33-a-golos-10-96-10-104-golos-voprosov/19-10-99-peresintezirovat-tol-ko-ih.jpg) [19-10-99-peresintezirovat-tol-ko-ih-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/19-10-99-peresintezirovat-tol-ko-ih-ves.jpg) | с чужой моделью до: 3; сразу: Единый голос: ✗ фраз библиотеки, которые звучат не так, как выбрано ниже (Sulafat · gemini-3.8-flash-tts · путь синтеза: заглушка): 1 из 1350 Какие фразы надо озвучить заново (1) Озвучить заново только их Озвучим заново: 1 фраза, по три варианта, примерно $0.0001. Выбранные у них варианты сбросятся, |
| 20 | Пересинтез идёт | ✅ прошёл | 0.0 с | [20-peresintez-idet](desktop/b33-a-golos-10-96-10-104-golos-voprosov/20-peresintez-idet.jpg) [20-peresintez-idet-ves](desktop/b33-a-golos-10-96-10-104-golos-voprosov/20-peresintez-idet-ves.jpg) | потом: Единый голос: ✓ все фразы библиотеки (1350) звучат так же, как выбрано ниже: Sulafat · gemini-3.8-flash-tts · путь синтеза: заглушка; с чужой моделью после: 3; из первой тысячи дублей пропало 1, другими стали 0 |

### ❌ 7-56 Ссылка АКНЦ: вопросы и сумма со скидкой — Компьютер

Роль: ссылка · папка `desktop/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Анкета по ссылке центра | ✅ прошёл | 2.1 с | [01-anketa-po-ssylke-centra](desktop/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum/01-anketa-po-ssylke-centra.jpg) [01-anketa-po-ssylke-centra-ves](desktop/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum/01-anketa-po-ssylke-centra-ves.jpg) | Приглашение АКНЦ: книга будет в кабинете центра, вопросы и языки для корё-сарам (русский и корейский) уже выбраны, скидка АКНЦ −15 % подставится при оплате. 1 1. Кто будет рассказывать Имя, как зовут в семье Имя по-корейски (если есть, можно пропустить) Укажите пол рассказчика Женщина Мужчина Чтобы в книге было «её голосом» или «его голосом». Где живёт рассказчик? Казахстан Изменить 2 2. Книга Ваша почта Пришлём код — книга сохранится в ваш аккаунт и не потеряется. Без рассылок. Позже Подобрали так — верно? Рассказ: по-русски, иногда на корё мар · Книга: русский и корейский · Традиции: Корё-сарам Изменить Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Как назовём книгу? Год и место рождения, фото, дата подарка (можно пропустить) Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая книгу, вы соглашаетесь с Политикой конфиденциальности и обработкой данных. Создать книгу Поставьте галочку согласия — тогда можно будет создать книгу. Политика конфиденциальности |
| 2 | Книга: главы и вопросы | ✅ прошёл | 1.9 с | [02-kniga-glavy-i-voprosy](desktop/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum/02-kniga-glavy-i-voprosy.jpg) [02-kniga-glavy-i-voprosy-ves](desktop/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum/02-kniga-glavy-i-voprosy-ves.jpg) | Б Книга: Б3-3 Вымышленная Анна ▾ Сохранить книгу КНИГА СЕМЬИ · 우리 이야기 ПР0 По ссылке desktop 51773329296 Б 📷 Б3-3 Вымышленная Анна Глава «Корни» — бесплатно. Дальше — 5 или 8 глав, по версии книги. Сравнить версии книги Записано рассказов: 0 Записать первый рассказ Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она не потеряется, даже если сообщение со ссылкой удалится. Сделать меня владельцем ОГЛАВЛЕНИЕ · Корни 뿌리 ещё не начато · Детство 어린 시절 ещё не начато · Юность и учёба 청춘과 배움 ещё не начато · Работа и дело 일과 보람 ещё не начато · Любовь и семья 사랑과 가족 ещё не начато · Трудные времена 힘든 시절 ещё не начато · Традиции и кухня 전통과 음식 ещё не начато · Слова внукам 손주에게 남기는 말 ещё не начато Словарь люди, места, слова Древо кто кому кем приходится Книга PDF собрать и скачать Сказки и истории |
| 3 | Оплата: сумма с кодом АКНЦ | ✅ прошёл | 2.1 с | [03-oplata-summa-s-kodom-aknc](desktop/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum/03-oplata-summa-s-kodom-aknc.jpg) [03-oplata-summa-s-kodom-aknc-ves](desktop/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum/03-oplata-summa-s-kodom-aknc-ves.jpg) | Б Книга: Б3-3 Вымышленная Анна ▾ Сохранить книгу ← К книге КНИГА СЕМЬИ · 우리 이야기 Какой будет ваша книга? ПР0 По ссылке desktop 51773329296 Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга 디지털 책 Короткая 10 965 ₸ Код общины −15 % 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 12 665 ₸ Код общины −15 % 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная 14 365 ₸ Код общины −15 % 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, и о традициях семьи Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Глава «Внуки спрашивают» Глава «Голоса семьи» Печатная книга — от 33 915 ₸ Код общины или промокод Код общины (если есть) Применить Код АКНЦ подставлен: −15 % Промокод Применить Промокод не складывается с другими скидками — остаётся бо́льшая. Коды на 100 % работают после входа по почте. Подарок и что появится позже Языки книги, аудиокнига и сказка → Код общины −2 235 ₸ Итого 12 665 ₸ Оплатить (демо) Демо: деньги не списываются |
| 4 | Оплатить | ❌ упал | 0.1 с | [04-oplatit-upal](desktop/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum/04-oplatit-upal.jpg) [04-oplatit-upal-ves](desktop/b33-a-dop-7-56-ssylka-aknc-voprosy-i-sum/04-oplatit-upal-ves.jpg) |  |

### ✅ А-4 Оператор и просьба из Рода: куда идти дальше — Компьютер

Роль: оператор · папка `desktop/b33-a-dop-a-4-operator-i-pros-ba-iz-roda`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Просьба ждёт оператора | ✅ прошёл | 0.1 с | [01-pros-ba-zhdet-operatora](desktop/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/01-pros-ba-zhdet-operatora.jpg) | КНИГА СЕМЬИ · АДМИНКА Просьбы «уберите меня» Человек скрыт от родни сразу, в момент просьбы. Кто просил, мы не храним: если он написал нам сам, его контакт — в том письме. Пока просьба не закрыта, владелец не может снова показать человека родне. № 19912aa4 · книга dc59cfa2 · eu · 13.12, 15:56 Владелец не ответил за неделю Свяжитесь с владельцем. Почту и телефон открывает суперадмин: передайте ему номер просьбы 19912aa4. Ответить просившему: осталось дней — 18 Ответили просившему Закрыть просьбу |
| 2 | По ссылке в карточку семьи | ✅ прошёл | 1.8 с | [02-po-ssylke-v-kartochku-sem-i](desktop/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/02-po-ssylke-v-kartochku-sem-i.jpg) [02-po-ssylke-v-kartochku-sem-i-ves](desktop/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/02-po-ssylke-v-kartochku-sem-i-ves.jpg) | разделы карточки: Показать данные семьи \| Перевыпустить ссылку \| Удалить по обращению |
| 3 | «Доступ к семье» | ✅ прошёл | 0.1 с | [03-dostup-k-sem-e](desktop/b33-a-dop-a-4-operator-i-pros-ba-iz-roda/03-dostup-k-sem-e.jpg) | адрес /admin: КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: поддержка Печать: книги, которые ещё не отправлены 1 Просьбы родни «уберите меня» 1 Просят вернуть деньги 0 Новые заявки центров 0 Обращения центров без ответа 0 Сообщения о проблемах за 7 дней 0 Книги, которые скоро удалим по прось |

### ❌ А-5 Печать семьи, нажатая в «Центры — Печать» — Компьютер

Роль: оператор · папка `desktop/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Раздел «Печать» центров | ✅ прошёл | 0.0 с | [01-razdel-pechat-centrov](desktop/b33-a-dop-a-5-pechat-sem-i-nazhataya-v-c/01-razdel-pechat-centrov.jpg) |  |
| 2 | «Передано в типографию»: где оказались | ❌ упал | 20.1 с |  | снимок не вышел: page.waitForLoadState: Test ended. |
| 3 | «Отправлено семье»: где оказались | ❌ упал | 0.0 с |  |  |

### ❌ Меню «Меню» на узком экране, прежние адреса, «Сегодня» — Компьютер

Роль: суперадмин · папка `desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню на ширине телефона: открывается, ссылка видна и ведёт | ✅ прошёл | 0.3 с | [01-menyu-na-shirine-telefona-otkryvaetsya-s](desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/01-menyu-na-shirine-telefona-otkryvaetsya-s.jpg) [01-menyu-na-shirine-telefona-otkryvaetsya-s-ves](desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/01-menyu-na-shirine-telefona-otkryvaetsya-s-ves.jpg) | широкий экран: свёрнутого меню нет, разделы видны строкой |
| 2 | Прежние адреса ведут на новые страницы | ❌ упал | 20.4 с | [02-prezhnie-adresa-vedut-na-novye-stranicy-upal](desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/02-prezhnie-adresa-vedut-na-novye-stranicy-upal.jpg) [02-prezhnie-adresa-vedut-na-novye-stranicy-upal-ves](desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/02-prezhnie-adresa-vedut-na-novye-stranicy-upal-ves.jpg) |  |
| 3 | «Сегодня»: у каждого дела есть число, и каждое открывается | ❌ упал | 0.8 с | [03-segodnya-u-kazhdogo-dela-est-chislo-i-ka-upal](desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/03-segodnya-u-kazhdogo-dela-est-chislo-i-ka-upal.jpg) [03-segodnya-u-kazhdogo-dela-est-chislo-i-ka-upal-ves](desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/03-segodnya-u-kazhdogo-dela-est-chislo-i-ka-upal-ves.jpg) | строк: 9; Решения по языкам 3 Просят вернуть деньги 0 Печать: книги, которые ещё не отправлены 0 Просьбы родни «уберите меня» 0 Новые заявки центров 0 Обращения центров без ответа 0 Сообщения о проблемах за 7 дней 0 Книги, которые скоро удалим по просьбе семьи 0 Правки текстов готовы к выпуску 0 |

### ✅ Пересборка по списку: «было и стало» ничего не меняет — Компьютер

Роль: суперадмин · папка `desktop/n3-adminka-peresborka-po-spisku-bylo-i-st`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница открыта, книга в списке, просмотр показывает итог по ней | ✅ прошёл | 0.5 с | [01-stranica-otkryta-kniga-v-spiske-prosmotr](desktop/n3-adminka-peresborka-po-spisku-bylo-i-st/01-stranica-otkryta-kniga-v-spiske-prosmotr.jpg) | fam-yk777k рассказчик ничего не изменится |
| 2 | Без галочки «посмотрел» пересборка не уходит, глава прежняя | ✅ прошёл | 0.0 с | [02-bez-galochki-posmotrel-peresborka-ne-uho](desktop/n3-adminka-peresborka-po-spisku-bylo-i-st/02-bez-galochki-posmotrel-peresborka-ne-uho.jpg) | менять в этой книге нечего: кнопки нет |

### ✅ Печать: адрес по кнопке и с записью в журнал — Компьютер

Роль: оператор · папка `desktop/n3-adminka-pechat-adres-po-knopke-i-s-zap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес спрятан, по кнопке виден, в журнале одна запись | ✅ прошёл | 0.5 с | [01-adres-spryatan-po-knopke-viden-v-zhurnal](desktop/n3-adminka-pechat-adres-po-knopke-i-s-zap/01-adres-spryatan-po-knopke-viden-v-zhurnal.jpg) |  |
