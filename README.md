# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51781487374
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 29, прошло 26, не прошло 3

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 10-09, 10-10 Фикстура и голос | desktop | 7. 10-10 Голос загружен | page.goto: Timeout 20000ms exceeded. Call log: - navigating to "http://localhost:3000/admin?view=tools", waiting until "load"  | desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/07-10-10-golos-zagruzhen-upal.jpg |
| 10-18…10-21 Сотрудники | desktop | 10. 10-18 Добавить: center | не закончен | нет |
| 10-22…10-25, 10-27 ИИ и провайдеры, А-5 | desktop | 5. 10-24 Шаг: выключить и включить | locator.click: Error: strict mode violation: locator('[id="step-transcribe"]').locator('summary') resolved to 2 elements: 1) <summary class="flex min-h-12 cursor-pointer list-none flex-wrap items-center justify-between gap-2">…</summary> aka getByText('transcribegemini-2.5-flash-') 2) <summary class | desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/05-10-24-shag-vyklyuchit-i-vklyuchit-upal.jpg |
| 10-22…10-25, 10-27 ИИ и провайдеры, А-5 | desktop | 6. 10-24 Закрепить, порядок, квота | locator.click: Error: strict mode violation: locator('[id="step-transcribe"]').locator('summary') resolved to 2 elements: 1) <summary class="flex min-h-12 cursor-pointer list-none flex-wrap items-center justify-between gap-2">…</summary> aka getByText('transcribegemini-2.5-flash-') 2) <summary class | desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/06-10-24-zakrepit-poryadok-kvota-upal.jpg |
| 10-22…10-25, 10-27 ИИ и провайдеры, А-5 | desktop | 7. 10-24 Плохие числа | locator.click: Error: strict mode violation: locator('[id="step-transcribe"]').locator('summary') resolved to 2 elements: 1) <summary class="flex min-h-12 cursor-pointer list-none flex-wrap items-center justify-between gap-2">…</summary> aka getByText('transcribegemini-2.5-flash-') 2) <summary class | desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/07-10-24-plohie-chisla-upal.jpg |
| 10-22…10-25, 10-27 ИИ и провайдеры, А-5 | desktop | 10. 10-27 Шаг ИИ в «Провайдерах» | не закончен | нет |

## Все шаги

### ✅ 10-02…10-04 PIN, чужая почта, выход — Компьютер

Роль: PIN-админки, гость · папка `desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-02 Форма входа | ✅ прошёл | 0.1 с | [01-10-02-forma-vhoda](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/01-10-02-forma-vhoda.jpg) |  |
| 2 | 10-02 Неверный PIN | ✅ прошёл | 1.8 с | [02-10-02-nevernyy-pin](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/02-10-02-nevernyy-pin.jpg) | Неверный PIN. |
| 3 | 10-02 Верный PIN: пульт | ✅ прошёл | 0.3 с | [03-10-02-vernyy-pin-pul-t](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/03-10-02-vernyy-pin-pul-t.jpg) |  |
| 4 | 10-04 «Выйти» после PIN | ✅ прошёл | 0.2 с | [04-10-04-vyyti-posle-pin](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/04-10-04-vyyti-posle-pin.jpg) | /admin/families: 200 → /admin |
| 5 | 10-03 Почта не из команды | ✅ прошёл | 1.6 с | [05-10-03-pochta-ne-iz-komandy](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/05-10-03-pochta-ne-iz-komandy.jpg) |  |
| 6 | 10-04 «Выйти» после входа кодом | ✅ прошёл | 0.4 с | [06-10-04-vyyti-posle-vhoda-kodom](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/06-10-04-vyyti-posle-vhoda-kodom.jpg) | /admin/families: 200 → /admin; /account: 200 → /login |

### ✅ 10-08 Все ссылки пульта, А-2, А-4 — Компьютер

Роль: суперадмин, оператор, лаборатория · папка `desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню: superadmin | ✅ прошёл | 0.0 с | [01-menyu-superadmin](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/01-menyu-superadmin.jpg) | КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: суперадмин Просьбы родни «уберите меня» 1 Новые заявки центров 2 Сообщения о проблемах за 7 дней 1 Решения по языкам 5 Просят вернуть деньги 0 Печать: книги, которые ещё не отправлены 0 Обращения центров без ответа 0 Книги, которые скоро удалим по просьбе семьи 0 Правки текстов готовы к выпуску 0 Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. Выключить можно здесь или кнопкой на плашке. Смотреть сайт в v3; разделы: Сегодня · Семьи · Деньги · Печать · Центры · Книги · Языки · Настройки |
| 2 | Каждая ссылка открывается: superadmin | ✅ прошёл | 3.6 с |  | ссылок 27: все открылись, на каждой есть меню |
| 3 | Закрытое по адресу: superadmin | ✅ прошёл | 0.3 с |  | /admin/quality: 200 → /admin/languages/decisions; /admin/tales: 200 → /admin/chapters; /admin/languages/sandbox: 200 → /admin/languages/ko/story_book |
| 4 | Страница /admin/regions | ✅ прошёл | 0.1 с | [04-stranica-admin-regions](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/04-stranica-admin-regions.jpg) [04-stranica-admin-regions-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/04-stranica-admin-regions-ves.jpg) |  |
| 5 | Страница /admin/tales | ✅ прошёл | 0.0 с | [05-stranica-admin-tales](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/05-stranica-admin-tales.jpg) [05-stranica-admin-tales-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/05-stranica-admin-tales-ves.jpg) |  |
| 6 | Страница /admin/feedback | ✅ прошёл | 0.0 с | [06-stranica-admin-feedback](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/06-stranica-admin-feedback.jpg) |  |
| 7 | Страница /admin/rod-requests | ✅ прошёл | 0.0 с | [07-stranica-admin-rod-requests](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/07-stranica-admin-rod-requests.jpg) |  |
| 8 | Страница /admin/reviews | ✅ прошёл | 0.1 с | [08-stranica-admin-reviews](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/08-stranica-admin-reviews.jpg) [08-stranica-admin-reviews-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/08-stranica-admin-reviews-ves.jpg) |  |
| 9 | Страница /admin/quality | ✅ прошёл | 0.1 с | [09-stranica-admin-quality](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/09-stranica-admin-quality.jpg) |  |
| 10 | Страница /admin/chapters | ✅ прошёл | 0.0 с | [10-stranica-admin-chapters](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/10-stranica-admin-chapters.jpg) [10-stranica-admin-chapters-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/10-stranica-admin-chapters-ves.jpg) |  |
| 11 | Страница /admin/voice | ✅ прошёл | 0.9 с |  | снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 12 | Страница /admin/languages | ✅ прошёл | 1.6 с | [12-stranica-admin-languages](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/12-stranica-admin-languages.jpg) |  |
| 13 | Меню: support | ✅ прошёл | 0.0 с | [13-menyu-support](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/13-menyu-support.jpg) | КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: поддержка Просьбы родни «уберите меня» 1 Новые заявки центров 2 Сообщения о проблемах за 7 дней 1 Просят вернуть деньги 0 Печать: книги, которые ещё не отправлены 0 Обращения центров без ответа 0 Книги, которые скоро удалим по просьбе семьи 0 Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. Выключить можно здесь или кнопкой на плашке. Смотреть сайт в v3; разделы: Сегодня · Семьи · Деньги · Печать · Центры · Настройки |
| 14 | Каждая ссылка открывается: support | ✅ прошёл | 1.4 с |  | ссылок 15: все открылись, на каждой есть меню |
| 15 | Закрытое по адресу: support | ✅ прошёл | 0.5 с |  | /admin/quality: 200 → /admin; /admin/access: 200 → /admin; /admin/staff: 200 → /admin; /admin/providers: 200 → /admin; /admin/chapters: 200 → /admin; /admin/reviews: 200 → /admin; /admin/ai: 200 → /admin; /admin/voice: 200 → /admin; /admin/tales: 200 → /admin; /admin/languages/sandbox: 200 → /admin |
| 16 | Меню: lab | ✅ прошёл | 0.0 с | [16-menyu-lab](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/16-menyu-lab.jpg) | КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: лаборатория Откройте раздел в меню. Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. Выключить можно здесь или кнопкой на плашке. Смотреть сайт в v3; разделы: Сегодня · Книги · Языки · Настройки |
| 17 | Каждая ссылка открывается: lab | ✅ прошёл | 2.2 с |  | ссылок 12: все открылись, на каждой есть меню |
| 18 | Закрытое по адресу: lab | ✅ прошёл | 0.6 с |  | /admin/families: 200 → /admin; /admin/centers: 200 → /admin; /admin/quality: 200 → /admin/languages/decisions; /admin/access: 200 → /admin; /admin/staff: 200 → /admin; /admin/providers: 200 → /admin; /admin/promo: 200; /admin/feedback: 200 → /admin; /admin/rod-requests: 200; /admin/tales: 200 → /admin/chapters; /admin/languages/sandbox: 200 → /admin/languages/ko/story_book |

### ❌ 10-09, 10-10 Фикстура и голос — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-09 «Настройки → Тестовые инструменты» → «Собрать заново» | ✅ прошёл | 2.3 с | [01-10-09-nastroyki-testovye-instrumenty-sob](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/01-10-09-nastroyki-testovye-instrumenty-sob.jpg) [01-10-09-nastroyki-testovye-instrumenty-sob-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/01-10-09-nastroyki-testovye-instrumenty-sob-ves.jpg) | Тестовая семья собрана заново за 1.4 с: 7 глав, сказка, история киоска, книга 22 стр.. Голосов 0 из 8. |
| 2 | 10-09 Ссылки тестовой семьи открываются | ✅ прошёл | 0.6 с |  | Семья Ким — кабинет семьи: 200 text/html; charset=utf-8; Запись следующего ответа (интервью): 200 text/html; charset=utf-8; Глава «Откуда мы» RU \| KR + QR: 200 text/html; charset=utf-8; Голос по QR (без токена): 200 text/html; charset=utf-8; Словарь имён семьи: 200 text/html; charset=utf-8; Книга — экран: 200 text/html; charset=utf-8; Книга — PDF: 200 application/pdf; Сказка для внуков: 200 text/html; charset=utf-8; Допы: 200 text/html; charset=utf-8; Оплата (демо): 200 text/html; charset=utf-8; История с киоска АКНЦ — глава: 200 text/html; charset=utf-8; Киоск «Ли Нина» — кабинет семьи: 200 text/html; charset=utf-8; Киоск «Ли Нина» — книга, экран: 200 text/html; charset=utf-8; Киоск «Ли Нина» — книга, PDF: 200 application/pdf; Киоск АКНЦ (KIOSK_PIN): 200 text/html; charset=utf-8; Кабинет центра — семьи (ADMIN_PIN): 200 text/html; charset=utf-8 |
| 3 | 10-10 Без галочки согласия | ✅ прошёл | 1.2 с | [03-10-10-bez-galochki-soglasiya](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/03-10-10-bez-galochki-soglasiya.jpg) [03-10-10-bez-galochki-soglasiya-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/03-10-10-bez-galochki-soglasiya-ves.jpg) | Без согласия человека, чей это голос, загружать нельзя. |
| 4 | 10-10 Без файла | ✅ прошёл | 1.3 с | [04-10-10-bez-fayla](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/04-10-10-bez-fayla.jpg) [04-10-10-bez-fayla-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/04-10-10-bez-fayla-ves.jpg) | Выберите файл с записью. |
| 5 | 10-10 Файл больше 1 МБ | ✅ прошёл | 1.2 с | [05-10-10-fayl-bol-she-1-mb](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/05-10-10-fayl-bol-she-1-mb.jpg) [05-10-10-fayl-bol-she-1-mb-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/05-10-10-fayl-bol-she-1-mb-ves.jpg) | Файл больше 1 МБ — запишите покороче (до минуты). |
| 6 | 10-10 Файл больше 2 МБ | ✅ прошёл | 1.4 с | [06-10-10-fayl-bol-she-2-mb](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/06-10-10-fayl-bol-she-2-mb.jpg) [06-10-10-fayl-bol-she-2-mb-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/06-10-10-fayl-bol-she-2-mb-ves.jpg) | Не получилось сохранить. Ничего не потеряно, попробуйте ещё раз. |
| 7 | 10-10 Голос загружен | ❌ упал | 20.0 с | [07-10-10-golos-zagruzhen-upal](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/07-10-10-golos-zagruzhen-upal.jpg) [07-10-10-golos-zagruzhen-upal-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/07-10-10-golos-zagruzhen-upal-ves.jpg) |  |

Сайт сообщал:
- ответ 500: POST /admin
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### ✅ 10-11 Предпросмотр v3 — Компьютер

Роль: оператор · папка `desktop/b33-a-vhod-10-11-predprosmotr-v3`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Смотреть сайт в v3» | ✅ прошёл | 0.3 с | [01-smotret-sayt-v-v3](desktop/b33-a-vhod-10-11-predprosmotr-v3/01-smotret-sayt-v-v3.jpg) |  |
| 2 | Главная с плашкой | ✅ прошёл | 0.1 с | [02-glavnaya-s-plashkoy](desktop/b33-a-vhod-10-11-predprosmotr-v3/02-glavnaya-s-plashkoy.jpg) [02-glavnaya-s-plashkoy-ves](desktop/b33-a-vhod-10-11-predprosmotr-v3/02-glavnaya-s-plashkoy-ves.jpg) | плашка: 1 |
| 3 | У других плашки нет | ✅ прошёл | 0.3 с | [03-u-drugih-plashki-net](desktop/b33-a-vhod-10-11-predprosmotr-v3/03-u-drugih-plashki-net.jpg) [03-u-drugih-plashki-net-ves](desktop/b33-a-vhod-10-11-predprosmotr-v3/03-u-drugih-plashki-net-ves.jpg) |  |
| 4 | «Выключить» на плашке | ✅ прошёл | 1.8 с | [04-vyklyuchit-na-plashke](desktop/b33-a-vhod-10-11-predprosmotr-v3/04-vyklyuchit-na-plashke.jpg) [04-vyklyuchit-na-plashke-ves](desktop/b33-a-vhod-10-11-predprosmotr-v3/04-vyklyuchit-na-plashke-ves.jpg) |  |

### ✅ 10-13…10-17 Доступ к семье — Компьютер

Роль: суперадмин ×2, PIN-админки · папка `desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-13 Запрос с причиной | ✅ прошёл | 1.3 с | [01-10-13-zapros-s-prichinoy](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/01-10-13-zapros-s-prichinoy.jpg) [01-10-13-zapros-s-prichinoy-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/01-10-13-zapros-s-prichinoy-ves.jpg) | Запрос записан в журнал семьи. Подтвердить сам можно с 17:06 (Алматы), если других суперадминов нет · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID). |
| 2 | 10-13 Свой запрос подтвердить нельзя | ✅ прошёл | 0.5 с | [02-10-13-svoy-zapros-podtverdit-nel-zya](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/02-10-13-svoy-zapros-podtverdit-nel-zya.jpg) [02-10-13-svoy-zapros-podtverdit-nel-zya-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/02-10-13-svoy-zapros-podtverdit-nel-zya-ves.jpg) | Свой запрос подтверждает другой суперадмин. |
| 3 | 10-14 «Отменить запрос» | ✅ прошёл | 0.5 с | [03-10-14-otmenit-zapros](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/03-10-14-otmenit-zapros.jpg) [03-10-14-otmenit-zapros-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/03-10-14-otmenit-zapros-ves.jpg) | Запрос отменён · запись в журнале семьи. |
| 4 | 10-14 Чужой запрос «Отклонить» | ✅ прошёл | 2.9 с | [04-10-14-chuzhoy-zapros-otklonit](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/04-10-14-chuzhoy-zapros-otklonit.jpg) [04-10-14-chuzhoy-zapros-otklonit-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/04-10-14-chuzhoy-zapros-otklonit-ves.jpg) | Запрос отклонён · запись в журнале семьи. |
| 5 | 10-13 Второй подтвердил | ✅ прошёл | 2.5 с | [05-10-13-vtoroy-podtverdil](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/05-10-13-vtoroy-podtverdil.jpg) [05-10-13-vtoroy-podtverdil-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/05-10-13-vtoroy-podtverdil-ves.jpg) | Доступ открыт автору запроса до 18:06 (Алматы): имя, ссылки и тексты семьи в админке · запись в журнале семьи · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID). |
| 6 | 10-17 «Открыть в «Семьи» →»: видна только эта семья | ✅ прошёл | 0.6 с | [06-10-17-otkryt-v-sem-i-vidna-tol-ko-eta-se](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/06-10-17-otkryt-v-sem-i-vidna-tol-ko-eta-se.jpg) [06-10-17-otkryt-v-sem-i-vidna-tol-ko-eta-se-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/06-10-17-otkryt-v-sem-i-vidna-tol-ko-eta-se-ves.jpg) | карточка: ПР0 Доступ desktop 51781487374 книга: нет книги сами (/start) 🔓 данные открыты (журнал доступа) fam-jeaqqj 5229ebe1 создана 25.12, 17:06 главы: 0 готово / 0 всего Цена книги: не выбран Семья и главы Книга Словарь имён Перевезти семью Перевыпустить ссылку Собрать аудиокнигу ещё раз Удалить по обраще |
| 7 | 10-17 «Скрыть сейчас» | ✅ прошёл | 0.6 с | [07-10-17-skryt-seychas](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/07-10-17-skryt-seychas.jpg) [07-10-17-skryt-seychas-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/07-10-17-skryt-seychas-ves.jpg) | Данные семей снова скрыты.; после «Скрыть сейчас» и обновления карточка открыта: 0; доступ закрыт в базе: true |
| 8 | 10-14 «Закрыть сейчас» и «Недавно закрытые» | ✅ прошёл | 4.2 с | [08-10-14-zakryt-seychas-i-nedavno-zakrytye](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/08-10-14-zakryt-seychas-i-nedavno-zakrytye.jpg) [08-10-14-zakryt-seychas-i-nedavno-zakrytye-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/08-10-14-zakryt-seychas-i-nedavno-zakrytye-ves.jpg) | Доступ закрыт · запись в журнале семьи.; недавно закрытых: 4 |
| 9 | 10-17 Срок 60 минут вышел | ✅ прошёл | 2.7 с | [09-10-17-srok-60-minut-vyshel](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/09-10-17-srok-60-minut-vyshel.jpg) [09-10-17-srok-60-minut-vyshel-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/09-10-17-srok-60-minut-vyshel-ves.jpg) |  |
| 10 | 10-15 Суперадмин один: раньше 10 минут нельзя | ✅ прошёл | 1.7 с | [10-10-15-superadmin-odin-ran-she-10-minut-n](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/10-10-15-superadmin-odin-ran-she-10-minut-n.jpg) [10-10-15-superadmin-odin-ran-she-10-minut-n-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/10-10-15-superadmin-odin-ran-she-10-minut-n-ves.jpg) | Запрос записан в журнал семьи. Подтвердить сам можно с 17:16 (Алматы), если других суперадминов нет · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID).; Суперадмин один: свой запрос можно подтвердить не раньше чем через 10 мин после него. Можно с 17:16 (Алматы). |
| 11 | 10-15 Через 10 минут сам | ✅ прошёл | 1.6 с | [11-10-15-cherez-10-minut-sam](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/11-10-15-cherez-10-minut-sam.jpg) [11-10-15-cherez-10-minut-sam-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/11-10-15-cherez-10-minut-sam-ves.jpg) | Доступ открыт автору запроса до 18:06 (Алматы): имя, ссылки и тексты семьи в админке · запись в журнале семьи · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID). |
| 12 | 10-19 Выключенный сотрудник: его доступ не действует | ✅ прошёл | 0.0 с | [12-10-19-vyklyuchennyy-sotrudnik-ego-dostup](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/12-10-19-vyklyuchennyy-sotrudnik-ego-dostup.jpg) | вошедший выключенный: /admin/families → 200 → /admin |
| 13 | 10-16 По запасному PIN кнопки неактивны | ✅ прошёл | 0.0 с | [13-10-16-po-zapasnomu-pin-knopki-neaktivny](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/13-10-16-po-zapasnomu-pin-knopki-neaktivny.jpg) [13-10-16-po-zapasnomu-pin-knopki-neaktivny-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/13-10-16-po-zapasnomu-pin-knopki-neaktivny-ves.jpg) |  |
| 14 | 10-16 PIN и данные семей | ✅ прошёл | 0.1 с | [14-10-16-pin-i-dannye-semey](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/14-10-16-pin-i-dannye-semey.jpg) [14-10-16-pin-i-dannye-semey-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/14-10-16-pin-i-dannye-semey-ves.jpg) | «Показать данные семьи»: 0, break-glass: 1 |

Сайт сообщал:
- консоль: Pattern attribute value [0-9a-fA-F-]{36} is not a valid regular expression: Uncaught SyntaxError: Invalid regular expression: /[0-9a-fA-F-]{36}/v: Invalid character class

### ⏱ 10-18…10-21 Сотрудники — Компьютер

Роль: суперадмин, PIN-админки · папка `desktop/b33-a-vhod-10-18-10-21-sotrudniki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-18 Добавить: support | ✅ прошёл | 1.6 с | [01-10-18-dobavit-support](desktop/b33-a-vhod-10-18-10-21-sotrudniki/01-10-18-dobavit-support.jpg) [01-10-18-dobavit-support-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/01-10-18-dobavit-support-ves.jpg) | Сотрудник с ролью «поддержка» сохранён. Он входит в /admin кодом на эту почту (/login?next=/admin). |
| 2 | 10-18 Вход: support | ✅ прошёл | 2.9 с | [02-10-18-vhod-support](desktop/b33-a-vhod-10-18-10-21-sotrudniki/02-10-18-vhod-support.jpg) | после входа: /admin; /admin: 200; КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: поддержка Просьбы родни «уберите меня» 1 Новые заявки центров 2 Сообщения о проблемах за 7 дней 1 Просят вернуть деньги 0 Печать: книги, которые ещё не отправлены 0 Обращения центров; /center: 200 |
| 3 | 10-19 «Сменить роль», пока он в админке | ✅ прошёл | 1.8 с | [03-10-19-smenit-rol-poka-on-v-adminke](desktop/b33-a-vhod-10-18-10-21-sotrudniki/03-10-19-smenit-rol-poka-on-v-adminke.jpg) [03-10-19-smenit-rol-poka-on-v-adminke-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/03-10-19-smenit-rol-poka-on-v-adminke-ves.jpg) | Роль изменена: «лаборатория».; у него: /admin/centers → 200 → /admin, /admin/quality → 200 → /admin/languages/decisions |
| 4 | 10-19 «Выключить»: больше ничего не открывает | ✅ прошёл | 0.6 с | [04-10-19-vyklyuchit-bol-she-nichego-ne-otkr](desktop/b33-a-vhod-10-18-10-21-sotrudniki/04-10-19-vyklyuchit-bol-she-nichego-ne-otkr.jpg) | Сотрудник выключен: вход в админку закрыт, открытые им доступы к семьям не действуют.; у него: 200 → /admin |
| 5 | 10-19 «Включить» возвращает вход | ✅ прошёл | 0.5 с | [05-10-19-vklyuchit-vozvraschaet-vhod](desktop/b33-a-vhod-10-18-10-21-sotrudniki/05-10-19-vklyuchit-vozvraschaet-vhod.jpg) | Сотрудник снова может входить.; у него: 200 → /admin/languages/decisions |
| 6 | 10-18 Добавить: lab | ✅ прошёл | 1.6 с | [06-10-18-dobavit-lab](desktop/b33-a-vhod-10-18-10-21-sotrudniki/06-10-18-dobavit-lab.jpg) [06-10-18-dobavit-lab-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/06-10-18-dobavit-lab-ves.jpg) | Сотрудник с ролью «лаборатория» сохранён. Он входит в /admin кодом на эту почту (/login?next=/admin). |
| 7 | 10-18 Вход: lab | ✅ прошёл | 3.2 с | [07-10-18-vhod-lab](desktop/b33-a-vhod-10-18-10-21-sotrudniki/07-10-18-vhod-lab.jpg) | после входа: /admin; /admin: 200; КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: лаборатория Откройте раздел в меню. Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. ; /center: 200 |
| 8 | 10-18 Добавить: superadmin | ✅ прошёл | 1.7 с | [08-10-18-dobavit-superadmin](desktop/b33-a-vhod-10-18-10-21-sotrudniki/08-10-18-dobavit-superadmin.jpg) [08-10-18-dobavit-superadmin-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/08-10-18-dobavit-superadmin-ves.jpg) | Сотрудник с ролью «суперадмин» сохранён. Он входит в /admin кодом на эту почту (/login?next=/admin). |
| 9 | 10-18 Вход: superadmin | ✅ прошёл | 3.2 с | [09-10-18-vhod-superadmin](desktop/b33-a-vhod-10-18-10-21-sotrudniki/09-10-18-vhod-superadmin.jpg) | после входа: /admin; /admin: 200; КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: суперадмин Просьбы родни «уберите меня» 1 Новые заявки центров 2 Сообщения о проблемах за 7 дней 1 Решения по языкам 5 Просят вернуть деньги 0 Печать: книги, которые ещё не отправлен; /center: 200 |
| 10 | 10-18 Добавить: center | ⏱ не закончен | 0.0 с |  |  |

### ⏱ 10-22…10-25, 10-27 ИИ и провайдеры, А-5 — Компьютер

Роль: лаборатория, PIN-админки, суперадмин · папка `desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-22 Расход | ✅ прошёл | 0.1 с | [01-10-22-rashod](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/01-10-22-rashod.jpg) [01-10-22-rashod-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/01-10-22-rashod-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА ИИ: расход и модели AI_MODE=mock — все шаги отвечает заглушка, маршруты ниже не используются. Обновлено 25.12, 17:20 (Алматы). Расход Книга Квоты Ошибки Провайдеры Маршруты Расход Оценка по ценам из lib/ai/config.ts. Сутки и месяц — по UTC, как бюджеты в роутере. Сегодня $0 Месяц $0 Прогноз месяца $0 По окружениям Прод: сегодня $0 · месяц $0 5 выз. Превью (staging): сегодня $0 · месяц $0 0 выз. Итог, бюджеты, квоты и паузы после сбоя — только прод. Превью — для информации: у него свои ключи ИИ и свой бюджет. gemini бесплатный Сегодня: $0 · без бюджета 0 выз. Месяц: $0 · без бюджета 0 выз. Прогноз на месяц при текущем темпе: $0 mock бесплатный Сегодня: $0 · без бюджета 5 выз. Месяц: $0 · без бюджета 5 выз. Прогноз на месяц при текущем темпе: $0 openai платный Сегодня: $0 из $2.00 0 выз. Месяц: $0 из $10.00 0 выз. Прогноз на месяц при текущем темпе: $0 vertex платный Сегодня: $0 из $2.00 0 выз. Месяц: $0 из $10.00 0 выз. Прогноз на месяц при текущем темпе: $0 Себестоимость книги На семью с ≥ 1 готовой главой (без демо), за всё время. Запрос — обращение к модели (ответ из кэша не считается). Семья строки — ai_usage.family_id, иначе через историю. Прод семей: 0 По; сводка в JSON: 200; гостю: 401 |
| 2 | 10-23 Поставщик: выключить и включить | ✅ прошёл | 1.0 с | [02-10-23-postavschik-vyklyuchit-i-vklyuchit](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/02-10-23-postavschik-vyklyuchit-i-vklyuchit.jpg) [02-10-23-postavschik-vyklyuchit-i-vklyuchit-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/02-10-23-postavschik-vyklyuchit-i-vklyuchit-ves.jpg) | openai выключен — роутер его пропускает.; openai включён. |
| 3 | 10-23 Платный и бесплатный | ✅ прошёл | 0.9 с | [03-10-23-platnyy-i-besplatnyy](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/03-10-23-platnyy-i-besplatnyy.jpg) [03-10-23-platnyy-i-besplatnyy-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/03-10-23-platnyy-i-besplatnyy-ves.jpg) | openai: бесплатный — расход $0, бюджеты не действуют.; openai: платный — расход считается в $, действуют бюджеты. |
| 4 | 10-23 Бюджеты сохранены | ✅ прошёл | 0.6 с | [04-10-23-byudzhety-sohraneny](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/04-10-23-byudzhety-sohraneny.jpg) [04-10-23-byudzhety-sohraneny-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/04-10-23-byudzhety-sohraneny-ves.jpg) | Лимиты openai сохранены. |
| 5 | 10-24 Шаг: выключить и включить | ❌ упал | 0.0 с | [05-10-24-shag-vyklyuchit-i-vklyuchit-upal](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/05-10-24-shag-vyklyuchit-i-vklyuchit-upal.jpg) [05-10-24-shag-vyklyuchit-i-vklyuchit-upal-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/05-10-24-shag-vyklyuchit-i-vklyuchit-upal-ves.jpg) |  |
| 6 | 10-24 Закрепить, порядок, квота | ❌ упал | 0.0 с | [06-10-24-zakrepit-poryadok-kvota-upal](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/06-10-24-zakrepit-poryadok-kvota-upal.jpg) [06-10-24-zakrepit-poryadok-kvota-upal-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/06-10-24-zakrepit-poryadok-kvota-upal-ves.jpg) |  |
| 7 | 10-24 Плохие числа | ❌ упал | 0.0 с | [07-10-24-plohie-chisla-upal](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/07-10-24-plohie-chisla-upal.jpg) [07-10-24-plohie-chisla-upal-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/07-10-24-plohie-chisla-upal-ves.jpg) |  |
| 8 | 10-25 На странице ИИ своего входа и выхода нет; «Выйти» на /admin после входа кодом | ✅ прошёл | 3.1 с | [08-10-25-na-stranice-ii-svoego-vhoda-i-vyho](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/08-10-25-na-stranice-ii-svoego-vhoda-i-vyho.jpg) | после «Выйти» человек всё ещё внутри: false |
| 9 | 10-25 Гость на странице ИИ попадает на /admin | ✅ прошёл | 0.6 с | [09-10-25-gost-na-stranice-ii-popadaet-na-ad](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/09-10-25-gost-na-stranice-ii-popadaet-na-ad.jpg) [09-10-25-gost-na-stranice-ii-popadaet-na-ad-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/09-10-25-gost-na-stranice-ii-popadaet-na-ad-ves.jpg) |  |
| 10 | 10-27 Шаг ИИ в «Провайдерах» | ⏱ не закончен | 0.0 с |  |  |

### ✅ 10-53 Просьбы из Рода — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-53-pros-by-iz-roda`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без просьб | ✅ прошёл | 0.3 с | [01-bez-pros-b](desktop/b33-a-raznoe-10-53-pros-by-iz-roda/01-bez-pros-b.jpg) |  |
| 2 | Три просьбы и счётчик в меню | ✅ прошёл | 0.2 с | [02-tri-pros-by-i-schetchik-v-menyu](desktop/b33-a-raznoe-10-53-pros-by-iz-roda/02-tri-pros-by-i-schetchik-v-menyu.jpg) | меню: ; № 547c82ec · книга de8247c9 · eu · 13.12, 17:02 Владелец не ответил за неделю Свяжитесь с владельцем. Почту и телефон открывает суперадмин: передайте ему номер просьбы 547c82ec. Ответить просившему: осталось дней — 18 Ответили просившему Закрыть просьбу; № 4cdd3724 · книга de8247c9 · eu · 20.12, 17:02 Владелец удалил человека из древа Осталось ответить просившему, если он нам писал. Ответить просившему: осталось дней — 25 Ответили просившему Закрыть просьбу; № a0cc0c07 · книга de8247c9 · eu · 25.12, 17:02 Ждём владельца книги У владельца неделя. Письмо ему уходит само, вмешиваться не нужно. Ответить просившему: осталось дней — 30 Ответили просившему |
| 3 | «Ответили просившему» и «Закрыть просьбу» | ✅ прошёл | 2.0 с | [03-otvetili-prosivshemu-i-zakryt-pros-bu](desktop/b33-a-raznoe-10-53-pros-by-iz-roda/03-otvetili-prosivshemu-i-zakryt-pros-bu.jpg) | Записали: просившему ответили.; кнопок «Ответили»: 3 → 2; кнопок «Закрыть»: 2; Просьба закрыта.; в базе: open, removed, closed+ответ; меню:  |

### ✅ 10-55 Сообщения о проблемах — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.0 с | [01-pustoy-spisok](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/01-pustoy-spisok.jpg) |  |
| 2 | Семья пишет о проблеме | ✅ прошёл | 0.7 с | [02-sem-ya-pishet-o-probleme](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/02-sem-ya-pishet-o-probleme.jpg) [02-sem-ya-pishet-o-probleme-ves](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/02-sem-ya-pishet-o-probleme-ves.jpg) |  |
| 3 | Форма отзыва | ✅ прошёл | 0.0 с | [03-forma-otzyva](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/03-forma-otzyva.jpg) [03-forma-otzyva-ves](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/03-forma-otzyva-ves.jpg) |  |
| 4 | Команда видит сообщение | ✅ прошёл | 0.1 с | [04-komanda-vidit-soobschenie](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/04-komanda-vidit-soobschenie.jpg) | 25.12, 17:02 · книга a665fcca · страница книги не записывается или не слышно Б3-3: выдуманное сообщение для осмотра Windows · Chrome 159 |
| 5 | А-9: лаборатория открывает тот же список | ✅ прошёл | 0.1 с | [05-a-9-laboratoriya-otkryvaet-tot-zhe-spiso](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/05-a-9-laboratoriya-otkryvaet-tot-zhe-spiso.jpg) | лаборатория видит текст: нет |

### ✅ 10-56 Письма: языки, темы, текст — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Язык ru | ✅ прошёл | 0.3 с | [01-yazyk-ru](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/01-yazyk-ru.jpg) [01-yazyk-ru-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/01-yazyk-ru-ves.jpg) | писем 46 |
| 2 | Язык en | ✅ прошёл | 0.3 с | [02-yazyk-en](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/02-yazyk-en.jpg) [02-yazyk-en-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/02-yazyk-en-ves.jpg) | писем 46; receipt: кириллица: Пример позиции |
| 3 | Язык kk | ✅ прошёл | 0.5 с | [03-yazyk-kk](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/03-yazyk-kk.jpg) [03-yazyk-kk-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/03-yazyk-kk-ves.jpg) | писем 46 |
| 4 | Язык ko | ✅ прошёл | 0.7 с | [04-yazyk-ko](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/04-yazyk-ko.jpg) [04-yazyk-ko-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/04-yazyk-ko-ves.jpg) | писем 46; receipt: кириллица: Пример позиции |
| 5 | Язык uk | ✅ прошёл | 0.3 с | [05-yazyk-uk](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/05-yazyk-uk.jpg) [05-yazyk-uk-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/05-yazyk-uk-ves.jpg) | писем 46 |
| 6 | Язык tr | ✅ прошёл | 0.3 с | [06-yazyk-tr](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/06-yazyk-tr.jpg) [06-yazyk-tr-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/06-yazyk-tr-ves.jpg) | писем 46; receipt: кириллица: Пример позиции |
| 7 | Кнопки «Тёмная», «Қазақша», «Текстовая версия» | ✅ прошёл | 1.1 с | [07-knopki-temnaya-aza-sha-tekstovaya-versiy](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/07-knopki-temnaya-aza-sha-tekstovaya-versiy.jpg) [07-knopki-temnaya-aza-sha-tekstovaya-versiy-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/07-knopki-temnaya-aza-sha-tekstovaya-versiy-ves.jpg) |  |
| 8 | Письмо 1 | ✅ прошёл | 0.0 с | [08-pis-mo-1](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/08-pis-mo-1.jpg) [08-pis-mo-1-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/08-pis-mo-1-ves.jpg) |  |
| 9 | Письмо 4 | ✅ прошёл | 0.0 с | [09-pis-mo-4](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/09-pis-mo-4.jpg) [09-pis-mo-4-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/09-pis-mo-4-ves.jpg) |  |
| 10 | Письмо 7 | ✅ прошёл | 0.0 с | [10-pis-mo-7](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/10-pis-mo-7.jpg) [10-pis-mo-7-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/10-pis-mo-7-ves.jpg) |  |
| 11 | Письмо 10 | ✅ прошёл | 0.0 с | [11-pis-mo-10](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/11-pis-mo-10.jpg) [11-pis-mo-10-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/11-pis-mo-10-ves.jpg) |  |

### ✅ 10-58 Центры: вкладки и счётчики — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Четыре вкладки | ✅ прошёл | 8.5 с | [01-chetyre-vkladki](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/01-chetyre-vkladki.jpg) | вкладки: Все центры \| Заявки \| Счета \| Обращения |
| 2 | Вкладка «Все центры» | ✅ прошёл | 0.0 с | [02-vkladka-vse-centry](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/02-vkladka-vse-centry.jpg) | КНИГА СЕМЬИ · АДМИНКА Все центры ПР0 Заявка desktop 51781487374 На проверке Руководителей: 0 · сотрудников: 0 · планшетов: 0 АКНЦ Работает Руководителей: 0 · сотрудников: 0 · планшетов: 0 ПР0 Вкладки desktop 51781487374 Работает Руководителей: 0 · сотрудников: |
| 3 | Вкладка «Заявки» | ✅ прошёл | 0.0 с | [03-vkladka-zayavki](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/03-vkladka-zayavki.jpg) | КНИГА СЕМЬИ · АДМИНКА Заявки центров ПР0 Заявка desktop 51781487374 Страна Казахстан Город Алматы Вид Культурный центр Почта не прочиталась Подана 25 декабря Показать имя и телефон (просмотр попадёт в журнал) Подтвердить Центр сможет записывать людей. Руководи |
| 4 | Вкладка «Счета» | ✅ прошёл | 0.0 с | [04-vkladka-scheta](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/04-vkladka-scheta.jpg) | КНИГА СЕМЬИ · АДМИНКА Счета центров Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счетов в ожидании нет. Счёт получает руководитель центра в кабинете: «Баланс» → «Купить книги». |
| 5 | Вкладка «Обращения» | ✅ прошёл | 0.0 с | [05-vkladka-obrascheniya](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/05-vkladka-obrascheniya.jpg) | КНИГА СЕМЬИ · АДМИНКА Обращения центров Ждут ответа Центру обещан ответ за один рабочий день, пн–пт. Все ответы даны. Новое обращение появится здесь, а в бот придёт одна строка без имён и текста.; счётчики на вкладках: нет |
| 6 | Счётчик дел на пульте | ✅ прошёл | 0.2 с | [06-schetchik-del-na-pul-te](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/06-schetchik-del-na-pul-te.jpg) | Просьбы родни «уберите меня»1 [1] \| Новые заявки центров1 [1] \| Сообщения о проблемах за 7 дней1 [1] \| Просят вернуть деньги0 [0] \| Печать: книги, которые ещё не отправлены0 [0] \| Обращения центров без ответа0 [0] \| Книги, которые скоро удалим по просьбе семьи0 [0] |

### ✅ 10-63 Открыть кабинет центра на час — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без причины не открывается | ✅ прошёл | 0.3 с | [01-bez-prichiny-ne-otkryvaetsya](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/01-bez-prichiny-ne-otkryvaetsya.jpg) |  |
| 2 | Номер обращения с именем не пройдёт | ✅ прошёл | 0.1 с | [02-nomer-obrascheniya-s-imenem-ne-proydet](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/02-nomer-obrascheniya-s-imenem-ne-proydet.jpg) | поле верно: false |
| 3 | С причиной кабинет открыт, полоса сверху | ✅ прошёл | 0.1 с | [03-s-prichinoy-kabinet-otkryt-polosa-sverhu](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/03-s-prichinoy-kabinet-otkryt-polosa-sverhu.jpg) | Вы в кабинете центра «ПР0 Кабинет desktop 51781487374» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти; срок входа: ks_org_support ещё 60 мин |
| 4 | Раздел /center/books | ✅ прошёл | 0.1 с | [04-razdel-center-books](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/04-razdel-center-books.jpg) | 404 /center/books: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 5 | Раздел /center/settings/people | ✅ прошёл | 0.1 с | [05-razdel-center-settings-people](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/05-razdel-center-settings-people.jpg) | 404 /center/settings/people: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | Раздел /center/tablets | ✅ прошёл | 0.1 с | [06-razdel-center-tablets](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/06-razdel-center-tablets.jpg) | 200 /center/tablets: Вы в кабинете центра «ПР0 Кабинет desktop 51781487374» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51781487374 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Планшеты Планшет |
| 7 | Раздел /center/links | ✅ прошёл | 0.1 с | [07-razdel-center-links](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/07-razdel-center-links.jpg) | 404 /center/links: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 8 | Раздел /center/balance | ✅ прошёл | 0.1 с | [08-razdel-center-balance](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/08-razdel-center-balance.jpg) | 404 /center/balance: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 9 | Раздел /center/settings | ✅ прошёл | 0.1 с | [09-razdel-center-settings](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/09-razdel-center-settings.jpg) | 200 /center/settings: Вы в кабинете центра «ПР0 Кабинет desktop 51781487374» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51781487374 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Настройки Профил |
| 10 | Раздел /center/print | ✅ прошёл | 0.1 с | [10-razdel-center-print](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/10-razdel-center-print.jpg) | 404 /center/print: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 11 | Раздел /center/help | ✅ прошёл | 0.1 с | [11-razdel-center-help](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/11-razdel-center-help.jpg) | 404 /center/help: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 12 | Раздел /center/settings/log | ✅ прошёл | 0.1 с | [12-razdel-center-settings-log](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/12-razdel-center-settings-log.jpg) | 404 /center/settings/log: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 13 | Раздел /center/settings/brand | ✅ прошёл | 0.1 с | [13-razdel-center-settings-brand](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/13-razdel-center-settings-brand.jpg) [13-razdel-center-settings-brand-ves](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/13-razdel-center-settings-brand-ves.jpg) | 200 /center/settings/brand: Вы в кабинете центра «ПР0 Кабинет desktop 51781487374» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51781487374 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Профиль и оформл |
| 14 | Раздел /center/stats | ✅ прошёл | 0.1 с | [14-razdel-center-stats](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/14-razdel-center-stats.jpg) | 200 /center/stats: Вы в кабинете центра «ПР0 Кабинет desktop 51781487374» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51781487374 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Статистика Сколь |
| 15 | Раздел /center/elders | ✅ прошёл | 0.1 с | [15-razdel-center-elders](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/15-razdel-center-elders.jpg) | 404 /center/elders: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 16 | Раздел /center/volunteers | ✅ прошёл | 0.1 с | [16-razdel-center-volunteers](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/16-razdel-center-volunteers.jpg) | 200 /center/volunteers: Вы в кабинете центра «ПР0 Кабинет desktop 51781487374» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51781487374 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Волонтёры Волонт |
| 17 | Выйти из кабинета | ✅ прошёл | 1.9 с | [17-vyyti-iz-kabineta](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/17-vyyti-iz-kabineta.jpg) | после выхода: /admin/centers/edesktopmy2xyvymus34; журнал центра: support_in, support_out |
| 18 | Руководитель видит вход команды | ✅ прошёл | 0.1 с | [18-rukovoditel-vidit-vhod-komandy](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/18-rukovoditel-vidit-vhod-komandy.jpg) | Журнал Кто и что делал в кабинете. Имён и рассказов здесь нет. Команда вышла из кабинета Команда memoroots · 25 декабря в 17:03 Команда открыла кабинет Команда memoroots · 25 декабря в 17:03 |
| 19 | «Открыть заявку» у центра на проверке | ✅ прошёл | 0.4 с | [19-otkryt-zayavku-u-centra-na-proverke](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/19-otkryt-zayavku-u-centra-na-proverke.jpg) [19-otkryt-zayavku-u-centra-na-proverke-ves](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/19-otkryt-zayavku-u-centra-na-proverke-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 10-75 «Задания носителям»: готовые наборы и напоминание — Компьютер

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-75-zadaniya-nositelyam-goto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Проверка перевода: ссылка на 10 минут» | ✅ прошёл | 0.3 с | [01-proverka-perevoda-ssylka-na-10-minut](desktop/b33-a-kachestvo-10-75-zadaniya-nositelyam-goto/01-proverka-perevoda-ssylka-na-10-minut.jpg) [01-proverka-perevoda-ssylka-na-10-minut-ves](desktop/b33-a-kachestvo-10-75-zadaniya-nositelyam-goto/01-proverka-perevoda-ssylka-na-10-minut-ves.jpg) | кнопки: Выдать: носитель kk · 10 мин \| Выдать: носитель ko · 10 мин |
| 2 | «Выдать: …» — ссылка и текст для WhatsApp | ✅ прошёл | 2.6 с |  | кнопки: Скопировать для WhatsApp \| Только ссылку \| Открыть \| Ещё ссылку; после копирования: Скопировать для WhatsApp \| Только ссылку \| Ещё ссылку; ссылка носителя: 200; КНИГА СЕМЬИ Аударманы тексеру Проверка перевода Сәлеметсіз бе! Көмектескеніңізге рақмет. Здравствуйте! Спасибо, что помогаете. Қалай тексеру керек — 30 секунд Как проверять — 30 секунд 1 Абзац дұрыс б |
| 3 | «Ещё ссылку» и «Напоминание для WhatsApp» | ✅ прошёл | 1.9 с | [03-esche-ssylku-i-napominanie-dlya-whatsapp](desktop/b33-a-kachestvo-10-75-zadaniya-nositelyam-goto/03-esche-ssylku-i-napominanie-dlya-whatsapp.jpg) [03-esche-ssylku-i-napominanie-dlya-whatsapp-ves](desktop/b33-a-kachestvo-10-75-zadaniya-nositelyam-goto/03-esche-ssylku-i-napominanie-dlya-whatsapp-ves.jpg) | сделано 0 из 3 · выдана 25.12, 17:02 · до 08.01, 17:02 · id 444e465f; напоминание: Здравствуйте! Это Данил, «Книга семьи». Напоминаю про проверку перевода 🙂 Там 3 короткие истории, около 6 минут. Продолжить можно по той же ссылке — всё сохранено. Если неудобно, просто напишите, ничего страшного. Спасибо! |

### ✅ 10-76 Находки: принять, отклонить, второй, вернуть, собрать · А-2 — Компьютер

Роль: суперадмин, лаборатория · папка `desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Три находки на экране | ✅ прошёл | 0.1 с | [01-tri-nahodki-na-ekrane](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/01-tri-nahodki-na-ekrane.jpg) [01-tri-nahodki-na-ekrane-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/01-tri-nahodki-na-ekrane-ves.jpg) | мелочь RU → KZ · Промпт перевода · текстов 1 · Б. З. было Было так: обращение к внукам → стало Стало так: обращение к внукам обращение к внукам где: Промпт перевода → prompts/translate.<язык>.md · текст «Выдуманная глава» id cee34199… Принять Отклонить Спросить второго носителя |
| 2 | А-2: лаборатория видит, но не решает | ✅ прошёл | 0.1 с | [02-a-2-laboratoriya-vidit-no-ne-reshaet](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/02-a-2-laboratoriya-vidit-no-ne-reshaet.jpg) [02-a-2-laboratoriya-vidit-no-ne-reshaet-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/02-a-2-laboratoriya-vidit-no-ne-reshaet-ves.jpg) |  |
| 3 | Суперадмин принимает, отклоняет, спрашивает второго | ✅ прошёл | 1.4 с | [03-superadmin-prinimaet-otklonyaet-sprashiv](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/03-superadmin-prinimaet-otklonyaet-sprashiv.jpg) [03-superadmin-prinimaet-otklonyaet-sprashiv-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/03-superadmin-prinimaet-otklonyaet-sprashiv-ves.jpg) | принять: Принято — войдёт в следующую правку и в образцы для проверок. → accepted/accepted; отклонить: Отклонено — в правки не попадёт. → dismissed/rejected; второй: Спросим второго носителя — слово войдёт в следующую ссылку «слова». → new/second |
| 4 | «Вернуть к решению» | ✅ прошёл | 1.8 с | [04-vernut-k-resheniyu](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/04-vernut-k-resheniyu.jpg) [04-vernut-k-resheniyu-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/04-vernut-k-resheniyu-ves.jpg) | кнопок «Вернуть»: 2; вернуть: Замечание снова ждёт решения. → new, new/second |
| 5 | «Собрать предложение … из N принятых» | ✅ прошёл | 3.0 с | [05-sobrat-predlozhenie-iz-n-prinyatyh](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/05-sobrat-predlozhenie-iz-n-prinyatyh.jpg) [05-sobrat-predlozhenie-iz-n-prinyatyh-ves](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/05-sobrat-predlozhenie-iz-n-prinyatyh-ves.jpg) | Принято — войдёт в следующую правку и в образцы для проверок.; ответ: Правка не собралась: этот сайт не может запустить сборку. Попробуйте ещё раз или запустите её вручную по ссылке внизу страницы. |
| 6 | «Правки перед выпуском» → «Прошлые» | ✅ прошёл | 0.1 с | [06-pravki-pered-vypuskom-proshlye](desktop/b33-a-kachestvo-10-76-nahodki-prinyat-otklonit/06-pravki-pered-vypuskom-proshlye.jpg) | Правки перед выпуском Ждут выпуска Прошлые Все пары RU → KR RU → KZ KZ → RU Прошлые правки Что меняли, по каким отзывам и как изменились проверки пары. Пока ничего не решали. Первые записи появятся, когда правку сольют или отклонят. |

### ✅ 10-77 Банк: личность, текст, архив, непонятный оригинал — Компьютер

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Банк открыт | ✅ прошёл | 0.2 с | [01-bank-otkryt](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/01-bank-otkryt.jpg) [01-bank-otkryt-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/01-bank-otkryt-ves.jpg) | счётчики: 0; Примеры для проверки Вымышленные люди и рассказы, на которых проверяем перевод. Непонятен сам рассказ (0) Носитель отметил, что не понял оригинал. Плохой текст уберите в архив: носителям его больше не выдадим. Таких отметок нет. RU → KR RU → KZ KZ → RU Примеры RU → KZ Только вымышленные люди и тексты. Главы живых семей сюда не попадают никогда. Личностей 0 · текстов 0 · прогонов 0 · потрачено на п |
| 2 | «Добавить личность» | ✅ прошёл | 2.5 с | [02-dobavit-lichnost](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/02-dobavit-lichnost.jpg) [02-dobavit-lichnost-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/02-dobavit-lichnost-ves.jpg) | Личность «Выдуманная Б3-3» добавлена в «Новые». |
| 3 | «Добавить текст» | ✅ прошёл | 0.8 с | [03-dobavit-tekst](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/03-dobavit-tekst.jpg) [03-dobavit-tekst-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/03-dobavit-tekst-ves.jpg) | Текст слишком короткий (24 слов) — нужно 100–250.; текст виден: 0; прогонов 0 · ссылок 0 · проверено 0 · средняя — |
| 4 | «В архив» и «Вернуть из архива» | ✅ прошёл | 1.8 с | [04-v-arhiv-i-vernut-iz-arhiva](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/04-v-arhiv-i-vernut-iz-arhiva.jpg) [04-v-arhiv-i-vernut-iz-arhiva-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/04-v-arhiv-i-vernut-iz-arhiva-ves.jpg) | кнопок «В архив»: 1; Убрано в архив — в прогоны больше не попадёт. |
| 5 | После «В архив» | ✅ прошёл | 0.0 с | [05-posle-v-arhiv](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/05-posle-v-arhiv.jpg) [05-posle-v-arhiv-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/05-posle-v-arhiv-ves.jpg) | кнопок «Вернуть из архива»: 1; Возвращено из архива. |
| 6 | «Непонятен оригинал»: «Текст в архив» и «Оставить» | ✅ прошёл | 2.1 с | [06-neponyaten-original-tekst-v-arhiv-i-osta](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/06-neponyaten-original-tekst-v-arhiv-i-osta.jpg) [06-neponyaten-original-tekst-v-arhiv-i-osta-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/06-neponyaten-original-tekst-v-arhiv-i-osta-ves.jpg) | карточек банка: 2; отзывы: Непонятен сам рассказ (2) Носитель отметил, что не понял оригинал. Плохой текст уберите в архив: носителям его больше не выдадим. RU → KZ · bank:b33 · Б. З. · весь текст (пропуск) Непонятный 1 Первый ; архив: Это постоянный текст, в архив он не уходит. Отметили как решённое.; оставить: Оставили текст — отметка снята. |
| 7 | 10-78: цена до нажатия, не нажимаем | ✅ прошёл | 0.1 с | [07-10-78-cena-do-nazhatiya-ne-nazhimaem](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/07-10-78-cena-do-nazhatiya-ne-nazhimaem.jpg) [07-10-78-cena-do-nazhatiya-ne-nazhimaem-ves](desktop/b33-a-kachestvo-10-77-bank-lichnost-tekst-arhi/07-10-78-cena-do-nazhatiya-ne-nazhimaem-ves.jpg) | Прогнать: Прогнать; вокруг: Что прогнать Всё активное в паре Только тексты Только личности Прогнать Запустить вручную; Сгенерировать: Тексты Личности Сколько Теги нюансов родство обращение к внукам даты и числа советские реалии диалектные слова идиомы эмоции имена и топонимы Теги не выбраны — возьмём те, на которые текстов меньше всего. Чей рассказ (для текстов) По очереди все личности пары Выдуманная Б3-3 Сгенерировать |

### ✅ 10-79 Проверки: выбор материала, срок, отзыв ссылки — Компьютер

Роль: лаборатория · папка `desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма: ноль текстов — кнопка неактивна | ✅ прошёл | 2.0 с | [01-forma-nol-tekstov-knopka-neaktivna](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/01-forma-nol-tekstov-knopka-neaktivna.jpg) [01-forma-nol-tekstov-knopka-neaktivna-ves](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/01-forma-nol-tekstov-knopka-neaktivna-ves.jpg) | кнопка при нуле: Создать ссылку · текстов: 0, активна: false |
| 2 | «Отметить видимые», «Снять все», «Только выделенные слова» | ✅ прошёл | 0.6 с | [02-otmetit-vidimye-snyat-vse-tol-ko-vydelen](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/02-otmetit-vidimye-snyat-vse-tol-ko-vydelen.jpg) [02-otmetit-vidimye-snyat-vse-tol-ko-vydelen-ves](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/02-otmetit-vidimye-snyat-vse-tol-ko-vydelen-ves.jpg) | отмечено: Отмечено 3 · ≈ 5–10 мин; снято: Отмечено 0 · ≈ 5–10 мин; слова: доступно 3 из 3 |
| 3 | Режим «Только выделенные слова» | ✅ прошёл | 0.0 с | [03-rezhim-tol-ko-vydelennye-slova](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/03-rezhim-tol-ko-vydelennye-slova.jpg) [03-rezhim-tol-ko-vydelennye-slova-ves](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/03-rezhim-tol-ko-vydelennye-slova-ves.jpg) |  |
| 4 | Срок и «Создать ссылку» | ✅ прошёл | 3.6 с |  | кнопки: Скопировать \| Ещё ссылку; QR: 1; у носителя: 200 |
| 5 | Страница носителя | ✅ прошёл | 0.0 с | [05-stranica-nositelya](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/05-stranica-nositelya.jpg) [05-stranica-nositelya-ves](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/05-stranica-nositelya-ves.jpg) | Б. Т. RU → KZ · текст ещё не открывали сделано 0 из 2 · выдана 25.12, 17:03 · до 28.12, 17:03 · id 3d41541b Напоминание для WhatsApp Отозвать; отозвать: (плашки нет); отозвана; после отзыва: 200 КНИГА СЕМЬИ Аударманы тексеру Проверка перевода Сілтеменің мерзімі өтті немесе ол жабылды. Жіберген адамнан жаңа сілтеме сұраңыз. Ссылка истекла или отозвана. Попросите новую у того, кто её прислал. |
| 6 | Отозванная ссылка | ✅ прошёл | 0.0 с | [06-otozvannaya-ssylka](desktop/b33-a-kachestvo-10-79-proverki-vybor-materiala/06-otozvannaya-ssylka.jpg) |  |

### ✅ 10-80 Находки: скрыть, вернуть, показать все · 10-81 — Компьютер

Роль: суперадмин, лаборатория · папка `desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Находки по компонентам | ✅ прошёл | 0.1 с | [01-nahodki-po-komponentam](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/01-nahodki-po-komponentam.jpg) [01-nahodki-po-komponentam-ves](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/01-nahodki-po-komponentam-ves.jpg) | Новых 6 · в правках 0 · скрытых 1 · на разбор за сутки $0 из $3.00; кнопки: Принять \| Отклонить \| Спросить второго носителя \| Вернуть к решению \| Собрать правку RU → KZ: принятых 1 \| Разобрать сейчас \| Собрать правку \| Скрыть \| Завести задачу |
| 2 | «Скрыть» → «Показать все, со скрытыми» → «Вернуть» | ✅ прошёл | 3.9 с | [02-skryt-pokazat-vse-so-skrytymi-vernut](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/02-skryt-pokazat-vse-so-skrytymi-vernut.jpg) [02-skryt-pokazat-vse-so-skrytymi-vernut-ves](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/02-skryt-pokazat-vse-so-skrytymi-vernut-ves.jpg) | скрыть: Замечание скрыто — в правки не попадёт. → dismissed; видна после скрытия: 0; со скрытыми: 1; вернуть: Замечание снова среди новых. → new |
| 3 | «Разобрать сейчас» и «Завести задачу» без ключа GitHub | ✅ прошёл | 0.9 с | [03-razobrat-seychas-i-zavesti-zadachu-bez-k](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/03-razobrat-seychas-i-zavesti-zadachu-bez-k.jpg) [03-razobrat-seychas-i-zavesti-zadachu-bez-k-ves](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/03-razobrat-seychas-i-zavesti-zadachu-bez-k-ves.jpg) | разбор: Разобрано текстов: 2 из 2. Новых замечаний: 0, слито с прежними: 0.; кнопок «Завести задачу»: 1; Правка не собралась: этот сайт не может запустить сборку. Попробуйте ещё раз или запустите её вручную по ссылке внизу страницы. |
| 4 | 10-81: где видна «Принять озвучку» (не нажимаем) | ✅ прошёл | 0.3 с | [04-10-81-gde-vidna-prinyat-ozvuchku-ne-nazh](desktop/b33-a-kachestvo-10-80-nahodki-skryt-vernut-pok/04-10-81-gde-vidna-prinyat-ozvuchku-ne-nazh.jpg) | суперадмин, «По одной»: «Принять озвучку» 0 |

### ✅ 10-82 / 10-83 / 10-84 Изменения и История — Компьютер

Роль: суперадмин, лаборатория · папка `desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-84: пустая «История» | ✅ прошёл | 0.1 с | [01-10-84-pustaya-istoriya](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/01-10-84-pustaya-istoriya.jpg) | Правки перед выпуском Ждут выпуска Прошлые Все пары RU → KR RU → KZ KZ → RU Прошлые правки Что меняли, по каким отзывам и как изменились проверки пары. Пока ничего не решали. Первые записи появятся, когда правку сольют или отклонят. |
| 2 | 10-82: «Одобрить» неактивна, причина рядом | ✅ прошёл | 0.2 с | [02-10-82-odobrit-neaktivna-prichina-ryadom](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/02-10-82-odobrit-neaktivna-prichina-ryadom.jpg) [02-10-82-odobrit-neaktivna-prichina-ryadom-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/02-10-82-odobrit-neaktivna-prichina-ryadom-ves.jpg) | Слить правку в прод: активна false; причина: Кнопка неактивна: PR ещё не открыт.; Слить правку №1 в прод: активна false; причина: Кнопка неактивна: Нет токена для слияния: QUALITY_MERGE_TOKEN в Vercel Env (инструкция — в issue про токен). |
| 3 | 10-82: лаборатории правка видна, выпускает и отклоняет только суперадмин | ✅ прошёл | 0.1 с | [03-10-82-laboratorii-pravka-vidna-vypuskaet](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/03-10-82-laboratorii-pravka-vidna-vypuskaet.jpg) [03-10-82-laboratorii-pravka-vidna-vypuskaet-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/03-10-82-laboratorii-pravka-vidna-vypuskaet-ves.jpg) |  |
| 4 | 10-83: без причины кнопки не работают, «Отмена» ничего не меняет | ✅ прошёл | 2.4 с | [04-10-83-bez-prichiny-knopki-ne-rabotayut-o](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/04-10-83-bez-prichiny-knopki-ne-rabotayut-o.jpg) [04-10-83-bez-prichiny-knopki-ne-rabotayut-o-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/04-10-83-bez-prichiny-knopki-ne-rabotayut-o-ves.jpg) | без причины: false / false; тексты: Отклонить правку 7eb1693c: правка неудачная → замечания в новые \| Отклонить правку 7eb1693c: замечания неверные → скрыть |
| 5 | Вопрос «Отклонить?» | ✅ прошёл | 0.0 с | [05-vopros-otklonit](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/05-vopros-otklonit.jpg) [05-vopros-otklonit-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/05-vopros-otklonit-ves.jpg) | после «Отмена»: proposed |
| 6 | 10-83: «находки неверные → скрыть» | ✅ прошёл | 0.5 с | [06-10-83-nahodki-nevernye-skryt](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/06-10-83-nahodki-nevernye-skryt.jpg) [06-10-83-nahodki-nevernye-skryt-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/06-10-83-nahodki-nevernye-skryt-ves.jpg) | Отклонено. Замечания (1) скрыты. Проверок не было, закрывать нечего. → находка dismissed |
| 7 | 10-83: «правка неудачная → находки в новые» при открытом PR | ✅ прошёл | 2.4 с | [07-10-83-pravka-neudachnaya-nahodki-v-novye](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/07-10-83-pravka-neudachnaya-nahodki-v-novye.jpg) | Отклонено. Замечания (1) вернулись в новые — их можно предложить снова. На GitHub правка №1 осталась открытой: доступ не настроен (QUALITY_MERGE_TOKEN), закройте её там. → находка new |
| 8 | 10-84: «История», пара, «Было / стало подробно» | ✅ прошёл | 0.3 с | [08-10-84-istoriya-para-bylo-stalo-podrobno](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/08-10-84-istoriya-para-bylo-stalo-podrobno.jpg) [08-10-84-istoriya-para-bylo-stalo-podrobno-ves](desktop/b33-a-kachestvo-10-82-10-83-10-84-izmeneniya-i/08-10-84-istoriya-para-bylo-stalo-podrobno-ves.jpg) | строк: 2; RU → KZ: выпущено 0, отклонено 2; отклонено RU → KZ Правка №1 решено 25.12, 17:03 Что меняли: prompts/translate.kk.md (Промпт перевода) По отзывам: 1 · замечания: PR есть, проверки не прошли (×1) Проверки: смысл 4.1 → 4.4 · регистр 3 → 1 · имена 0 → 0 · флажков 4 → 2 · эталонные примеры лучше 5 / хуже 0 Причина: Б3-3: правка неудачная Было / стало подробно |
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
| 4 | Задание kk · book · L | ✅ прошёл | 2.6 с |  | Задание kk · book: карточек 3. Ссылка покажется один раз — отправьте носителю лично (не в общие чаты, не в PR). <ссылка> Скопировать ссылку; у носителя: 200 «Отбасы кітабы» сіздің тіліңізде табиғи естілуіне көмектесіңіз: карточкаларды қарап, дұрыс естілмейтінін белгілеңіз. Мұнда тек сервистің жалпы сөз тіркестері мен ойдан шығарылған мәтіндер бар — нақты отбасылардың өмірінен ештеңе жоқ. Карточка: 3 · ша |
| 5 | Носитель: kk · book | ✅ прошёл | 0.0 с | [05-nositel-kk-book](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/05-nositel-kk-book.jpg) |  |
| 6 | Задание en · phrases · L | ✅ прошёл | 2.5 с |  | Задание en · phrases: карточек 40. Ссылка покажется один раз — отправьте носителю лично (не в общие чаты, не в PR). <ссылка> Скопировать ссылку; у носителя: 200 Help “Family Book” sound natural in your language: go through the cards and mark anything that sounds off. Only general product phrases and made-up texts here — nothing from the lives of real families. Cards: 40 · about 20 min Start |
| 7 | Носитель: en · phrases | ✅ прошёл | 0.0 с | [07-nositel-en-phrases](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/07-nositel-en-phrases.jpg) |  |
| 8 | Носитель проходит S целиком, оставляет почту | ✅ прошёл | 6.9 с | [08-nositel-prohodit-s-celikom-ostavlyaet-po](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/08-nositel-prohodit-s-celikom-ostavlyaet-po.jpg) [08-nositel-prohodit-s-celikom-ostavlyaet-po-ves](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/08-nositel-prohodit-s-celikom-ostavlyaet-po-ves.jpg) |  |
| 9 | Карточка 1 | ✅ прошёл | 0.0 с | [09-kartochka-1](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/09-kartochka-1.jpg) |  |
| 10 | Правка | ✅ прошёл | 0.0 с | [10-pravka](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/10-pravka.jpg) [10-pravka-ves](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/10-pravka-ves.jpg) |  |
| 11 | Карточка 2 | ✅ прошёл | 0.0 с | [11-kartochka-2](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/11-kartochka-2.jpg) |  |
| 12 | Итог у носителя | ✅ прошёл | 0.0 с | [12-itog-u-nositelya](desktop/b33-a-yazyki-10-86-otzyvy-nositeley-zadaniy/12-itog-u-nositelya.jpg) | задания: Українська интерфейс v2:S:10 активна готово Ответов 10 из 10 · 👍 7 · ✏️ 1 · ❓ 1 · пропущено 1 Надёжность 0.50 · контрольных верно 0 из 0 создано 25.12, 17:02 · до 08.01, 17:02 · id 89ae3275 Отозвать \|\| English фразы v2:L:40 активна Ответов 0 из 40 · 👍 0 · ✏️ 0 · ❓ 0 Надёжность 0.50 · контрольных верно 0 из 0 создано 25.12, 17:02 · до 25.03, 17:02 · id 1f8d7bdd Отозвать \|\| Қазақша книга v2:L:3 активна Ответов 0 из 3 · 👍 0 · ✏️ 0 · ❓ 0 Надёжность 0.50 · контрольных верно 0 из 0 создано 25.12, 17:02 · до 08.01, 17:02 · id f06f91d9 Отозвать \|\| 한국어 интерфейс v2:M:20 активна Ответов 0 из 20 · 👍 0 · ✏️ 0 · ❓ 0 Надёжность 0.50 · контрольных верно 0 из 0 создано 25.12, 17:02 · до 28.12, 17:02 · i |

### ✅ 10-88 Языки: матрица, ждут решения, сигналы — Компьютер

Роль: суперадмин · папка `desktop/b33-a-yazyki-10-88-yazyki-matrica-zhdut-res`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Матрица и «Ждут вашего решения» | ✅ прошёл | 0.1 с | [01-matrica-i-zhdut-vashego-resheniya](desktop/b33-a-yazyki-10-88-yazyki-matrica-zhdut-res/01-matrica-i-zhdut-vashego-resheniya.jpg) | Ждут вашего решения: 4 →; Язык Интерфейс Вопросы и фразы Голос Распознавание Книга Книга на языке рассказа Русский ru не начато не начато не начато не начато — — Казахский kk находок 1 не начато не начато не начато на проверке 3 готово ✓ Корейский ko на проверке 20 не начато не начато не начато не начато этап: выключен Английский en не начато на проверке 40 на проверке 40 не начато не начато этап: выключен Украинский uk находок 2 не начато не начато не начато не начато этап: выключен Турецкий tr не начато не начато не начато не начато не начато этап: выключен |
| 2 | «Сигналы прода» | ✅ прошёл | 0.0 с | [02-signaly-proda](desktop/b33-a-yazyki-10-88-yazyki-matrica-zhdut-res/02-signaly-proda.jpg) | Сигналы прода Только обезличенно: доли по id вопроса или фразы, без семей. Выше порога — кандидат в задание носителю. Сигналов выше порога нет (за 30 дней: пропуски по вопросам, переспросы услышанного, озвучка браузером, правки имён — по языку семьи; доля считается от 20 событий). |
| 3 | Каждая ссылка матрицы ведёт в слой | ✅ прошёл | 2.2 с | [03-kazhdaya-ssylka-matricy-vedet-v-sloy](desktop/b33-a-yazyki-10-88-yazyki-matrica-zhdut-res/03-kazhdaya-ssylka-matricy-vedet-v-sloy.jpg) [03-kazhdaya-ssylka-matricy-vedet-v-sloy-ves](desktop/b33-a-yazyki-10-88-yazyki-matrica-zhdut-res/03-kazhdaya-ssylka-matricy-vedet-v-sloy-ves.jpg) | ссылок 34, не открылись: нет |

### ✅ 10-89 / 10-91 Слой языка: ступени, откат, журнал, голос — Компьютер

Роль: суперадмин · папка `desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Лестница и ворота | ✅ прошёл | 0.1 с | [01-lestnica-i-vorota](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/01-lestnica-i-vorota.jpg) [01-lestnica-i-vorota-ves](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/01-lestnica-i-vorota-ves.jpg) | выключен проверки носители проба на части семей для всех / ✓ проверки победы 8 · ничьи 0 · поражения 0 · по набору 85 % [76–93 %] … носители сравнений носителями ещё нет … проба на части семей пробы на части семей ещё не было; кнопки: \| Задание: книга — сравнение |
| 2 | «Следующий этап» с воротами не зелёными: без причины не включается, с причиной — включается | ✅ прошёл | 4.5 с | [02-sleduyuschiy-etap-s-vorotami-ne-zelenymi](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/02-sleduyuschiy-etap-s-vorotami-ne-zelenymi.jpg) [02-sleduyuschiy-etap-s-vorotami-ne-zelenymi-ves](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/02-sleduyuschiy-etap-s-vorotami-ne-zelenymi-ves.jpg) | без причины, ворота зелёные: Этап языка: выключен → проверки. Записано в журнал.; без причины, ворота зелёные: Этап языка: проверки → носители. Записано в журнал.; с причиной: Этап языка: носители → проба на части семей. Записано в журнал.; выключен проверки носители проба на части семей для всех; ✓ проверки победы 8 · ничьи 0 · поражения 0 · по набору 85 % [76–93 %] … носители сравнений носителями ещё нет … проба на части семей пробы на части семей ещё не было |
| 3 | «Откатить» и журнал | ✅ прошёл | 0.6 с | [03-otkatit-i-zhurnal](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/03-otkatit-i-zhurnal.jpg) [03-otkatit-i-zhurnal-ves](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/03-otkatit-i-zhurnal-ves.jpg) | кнопок «Откатить»: 1; Этап языка: проба на части семей → носители. Записано в журнал.; журнал: 25.12, 17:02 · проба на части семей → носители · 884b922c 25.12, 17:02 · носители → проба на части семей · 884b922c · Б3-3: осмотр 25.12, 17:02 · проверки → носители · 884b922c 25.12, 17:02 · выключен → проверки · 884b922c |
| 4 | 10-91: слой «Голос» — только смотрим | ✅ прошёл | 0.1 с | [04-10-91-sloy-golos-tol-ko-smotrim](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/04-10-91-sloy-golos-tol-ko-smotrim.jpg) | форма переноса: 1; Голос · Корейский Сейчас: не начато Голос · Корейский: перенести на сайт у семей Переносятся ровно те записи, что выбраны на странице «Голос вопросов», и только этого языка. Каждый перенос записываем в журнал. Готовых записей: 222. Если хоть одной не хватает, перенос не начнётся. Отчёт придёт комментарием в задачу №1341. Перенести озвучку языка на сайт Прогресс Проверено карточек носителями, открытых замечаний, заданий. Проверено карточек: 0 · замечаний ждут решения: 0 · заданий: 0 Задание: фраз |
| 5 | 10-91: несуществующий язык и слой | ✅ прошёл | 0.1 с | [05-10-91-nesuschestvuyuschiy-yazyk-i-sloy](desktop/b33-a-yazyki-10-89-10-91-sloy-yazyka-stupen/05-10-91-nesuschestvuyuschiy-yazyk-i-sloy.jpg) | язык: 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы ваш; слой: 404 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 10-90 Слой языка: каждое «Задание» даёт рабочую ссылку — Компьютер

Роль: лаборатория · папка `desktop/b33-a-yazyki-10-90-sloy-yazyka-kazhdoe-zada`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | en · phrases | ✅ прошёл | 4.8 с |  | задания: new-task-phrases-en, new-task-dialog-en; new-task-phrases-en: 200 Help “Family Book” sound natural in your language: go through the cards and mark anything that sounds off. Only general product phrases and made-up texts here — |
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
| 14 | «Решить по одной →» | ✅ прошёл | 0.4 с | [14-reshit-po-odnoy](desktop/b33-a-yazyki-10-90-sloy-yazyka-kazhdoe-zada/14-reshit-po-odnoy.jpg) |  |

### ✅ 10-92 «Принять все безопасные»: двое согласны — Компьютер

Роль: суперадмин · папка `desktop/b33-a-yazyki-10-92-prinyat-vse-bezopasnye-d`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Безопасная карточка первой | ✅ прошёл | 0.1 с | [01-bezopasnaya-kartochka-pervoy](desktop/b33-a-yazyki-10-92-prinyat-vse-bezopasnye-d/01-bezopasnaya-kartochka-pervoy.jpg) | Принять все безопасные (1); Казахский · Интерфейс Строка интерфейса безопасная 1 из 2 двое согласны БЫЛО Бұрынғы мәтін СТАЛО Жаңа мәтін двое согласны Б. З. Б. З. Подтверждений: 2 · проверки языка: победы 8 · ничьи 0 · поражения 0 · по набору 85 % [ |
| 2 | Принять все безопасные | ✅ прошёл | 1.4 с | [02-prinyat-vse-bezopasnye](desktop/b33-a-yazyki-10-92-prinyat-vse-bezopasnye-d/02-prinyat-vse-bezopasnye.jpg) | Принято безопасных правок: 1. \| СТАЛО Жаңа мәтін согласен один; двое: accepted/accepted, один: new |

### ✅ 10-92 Решения: все кнопки, безопасные, сессия, пусто — Компьютер

Роль: суперадмин · папка `desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Карточка решения | ✅ прошёл | 0.1 с | [01-kartochka-resheniya](desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez/01-kartochka-resheniya.jpg) | Казахский · Интерфейс Строка интерфейса 1 из 6 позже БЫЛО Бұрынғы мәтін СТАЛО Жаңа мәтін позже Б. З. Подтверждений: 1 · проверки языка: победы 8 · ничьи 0 · поражения 0 · по набору 85 % [76–93 %] Принять Отклонить Спросить второго Позже; безопасные: Принять все безопасные: сейчас таких нет. Безопасная — та, с которой согласны не меньше двух носителей при зелёных проверках языка. |
| 2 | «Позже» — в конец, без записи | ✅ прошёл | 1.3 с | [02-pozzhe-v-konec-bez-zapisi](desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez/02-pozzhe-v-konec-bez-zapisi.jpg) | Отложено — вернётся в конце. \| СТАЛО Жаңа мәтін второй; отложенная: new |
| 3 | «Принять», «Отклонить», «Спросить второго» | ✅ прошёл | 1.4 с | [03-prinyat-otklonit-sprosit-vtorogo](desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez/03-prinyat-otklonit-sprosit-vtorogo.jpg) | accept: Принято. \| СТАЛО Жаңа мәтін отклонить → accepted/accepted; осталось: 1; reject: Отклонено. \| СТАЛО Жаңа мәтін принять → dismissed/rejected; осталось: 1; second: Спросим второго носителя. \| СТАЛО Жаңа мәтін к решению по одной → new/second; осталось: 1 |
| 4 | Последняя карточка → «Карточек нет: всё решено.» | ✅ прошёл | 1.3 с | [04-poslednyaya-kartochka-kartochek-net-vse](desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez/04-poslednyaya-kartochka-kartochek-net-vse.jpg) | Отклонено. \| СТАЛО Жаңа мәтін матрица; Отклонено. \| СТАЛО Жаңа мәтін позже; Отклонено. \| Карточек нет: всё решено. |
| 5 | «Принять работу» и письмо с наградой | ✅ прошёл | 8.0 с | [05-prinyat-rabotu-i-pis-mo-s-nagradoy](desktop/b33-a-yazyki-10-92-resheniya-vse-knopki-bez/05-prinyat-rabotu-i-pis-mo-s-nagradoy.jpg) | сессий: 2 |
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
| 2 | Песочница · ko | ✅ прошёл | 0.7 с | [02-pesochnica-ko](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/02-pesochnica-ko.jpg) [02-pesochnica-ko-ves](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/02-pesochnica-ko-ves.jpg) | персонажей 4; Заглушка ИИ на лету (не сохранена) — тексты из fixtures, только чтобы увидеть путь. · этап языка для семей: review; глав: 2 |
| 3 | Песочница · kk | ✅ прошёл | 0.8 с | [03-pesochnica-kk](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/03-pesochnica-kk.jpg) [03-pesochnica-kk-ves](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/03-pesochnica-kk-ves.jpg) | персонажей 4; Заглушка ИИ на лету (не сохранена) — тексты из fixtures, только чтобы увидеть путь. · этап языка для семей: on; глав: 2 |
| 4 | Песочница · uk | ✅ прошёл | 0.7 с | [04-pesochnica-uk](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/04-pesochnica-uk.jpg) [04-pesochnica-uk-ves](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/04-pesochnica-uk-ves.jpg) | персонажей 4; Заглушка ИИ на лету (не сохранена) — тексты из fixtures, только чтобы увидеть путь. · этап языка для семей: off; глав: 2 |
| 5 | Песочница · tr | ✅ прошёл | 0.7 с | [05-pesochnica-tr](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/05-pesochnica-tr.jpg) [05-pesochnica-tr-ves](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/05-pesochnica-tr-ves.jpg) | персонажей 4; Заглушка ИИ на лету (не сохранена) — тексты из fixtures, только чтобы увидеть путь. · этап языка для семей: off; глав: 2 |
| 6 | «Отправить носителям на сравнение» | ✅ прошёл | 4.7 с |  |  |
| 7 | Сравнение у носителя | ✅ прошёл | 0.0 с | [07-sravnenie-u-nositelya](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/07-sravnenie-u-nositelya.jpg) [07-sravnenie-u-nositelya-ves](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/07-sravnenie-u-nositelya-ves.jpg) |  |
| 8 | Итог у носителя | ✅ прошёл | 0.0 с | [08-itog-u-nositelya](desktop/b33-a-yazyki-10-94-pesochnica-pokazat-i-otp/08-itog-u-nositelya.jpg) |  |

### ✅ Меню «Меню» на узком экране, прежние адреса, «Сегодня» — Компьютер

Роль: суперадмин · папка `desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню на ширине телефона: открывается, ссылка видна и ведёт | ✅ прошёл | 0.3 с | [01-menyu-na-shirine-telefona-otkryvaetsya-s](desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/01-menyu-na-shirine-telefona-otkryvaetsya-s.jpg) [01-menyu-na-shirine-telefona-otkryvaetsya-s-ves](desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/01-menyu-na-shirine-telefona-otkryvaetsya-s-ves.jpg) | широкий экран: свёрнутого меню нет, разделы видны строкой |
| 2 | Прежние адреса ведут на новые страницы | ✅ прошёл | 1.0 с | [02-prezhnie-adresa-vedut-na-novye-stranicy](desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/02-prezhnie-adresa-vedut-na-novye-stranicy.jpg) |  |
| 3 | «Сегодня»: у каждого дела есть число, и каждое открывается | ✅ прошёл | 0.7 с | [03-segodnya-u-kazhdogo-dela-est-chislo-i-ka](desktop/n3-adminka-menyu-menyu-na-uzkom-ekrane-pr/03-segodnya-u-kazhdogo-dela-est-chislo-i-ka.jpg) | строк: 9; Сейчас ничего не ждёт ответа. Просят вернуть деньги 0 Печать: книги, которые ещё не отправлены 0 Просьбы родни «уберите меня» 0 Новые заявки центров 0 Обращения центров без ответа 0 Сообщения о проблемах за 7 дней 0 Книги, которые скоро удалим по просьбе семьи 0 Решения по языкам 0 Правки текстов готовы к выпуску 0 |

### ✅ Пересборка по списку: «было и стало» ничего не меняет — Компьютер

Роль: суперадмин · папка `desktop/n3-adminka-peresborka-po-spisku-bylo-i-st`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница открыта, книга в списке, просмотр показывает итог по ней | ✅ прошёл | 0.5 с | [01-stranica-otkryta-kniga-v-spiske-prosmotr](desktop/n3-adminka-peresborka-po-spisku-bylo-i-st/01-stranica-otkryta-kniga-v-spiske-prosmotr.jpg) | fam-wk8kbw рассказчик ничего не изменится |
| 2 | Без галочки «посмотрел» пересборка не уходит, глава прежняя | ✅ прошёл | 0.0 с | [02-bez-galochki-posmotrel-peresborka-ne-uho](desktop/n3-adminka-peresborka-po-spisku-bylo-i-st/02-bez-galochki-posmotrel-peresborka-ne-uho.jpg) | менять в этой книге нечего: кнопки нет |

### ✅ Печать: адрес по кнопке и с записью в журнал — Компьютер

Роль: оператор · папка `desktop/n3-adminka-pechat-adres-po-knopke-i-s-zap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес спрятан, по кнопке виден, в журнале одна запись | ✅ прошёл | 0.4 с | [01-adres-spryatan-po-knopke-viden-v-zhurnal](desktop/n3-adminka-pechat-adres-po-knopke-i-s-zap/01-adres-spryatan-po-knopke-viden-v-zhurnal.jpg) |  |
