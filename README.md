# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51778144557
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 23, прошло 19, не прошло 4

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 10-09, 10-10 Фикстура и голос | desktop | 7. 10-10 Голос загружен | page.goto: Timeout 20000ms exceeded. Call log: - navigating to "http://localhost:3000/admin?view=tools", waiting until "load"  | desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/07-10-10-golos-zagruzhen-upal.jpg |
| 10-18…10-21 Сотрудники | desktop | 10. 10-18 Добавить: center | не закончен | нет |
| 10-22…10-25, 10-27 ИИ и провайдеры, А-5 | desktop | 5. 10-24 Шаг: выключить и включить | locator.click: Error: strict mode violation: locator('[id="step-transcribe"]').locator('summary') resolved to 2 elements: 1) <summary class="flex min-h-12 cursor-pointer list-none flex-wrap items-center justify-between gap-2">…</summary> aka getByText('transcribegemini-2.5-flash-') 2) <summary class | desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/05-10-24-shag-vyklyuchit-i-vklyuchit-upal.jpg |
| 10-22…10-25, 10-27 ИИ и провайдеры, А-5 | desktop | 6. 10-24 Закрепить, порядок, квота | locator.click: Error: strict mode violation: locator('[id="step-transcribe"]').locator('summary') resolved to 2 elements: 1) <summary class="flex min-h-12 cursor-pointer list-none flex-wrap items-center justify-between gap-2">…</summary> aka getByText('transcribegemini-2.5-flash-') 2) <summary class | desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/06-10-24-zakrepit-poryadok-kvota-upal.jpg |
| 10-22…10-25, 10-27 ИИ и провайдеры, А-5 | desktop | 7. 10-24 Плохие числа | locator.click: Error: strict mode violation: locator('[id="step-transcribe"]').locator('summary') resolved to 2 elements: 1) <summary class="flex min-h-12 cursor-pointer list-none flex-wrap items-center justify-between gap-2">…</summary> aka getByText('transcribegemini-2.5-flash-') 2) <summary class | desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/07-10-24-plohie-chisla-upal.jpg |
| 10-22…10-25, 10-27 ИИ и провайдеры, А-5 | desktop | 10. 10-27 Шаг ИИ в «Провайдерах» | не закончен | нет |
| 10-33, 10-34 Возврат целиком и частью | desktop | 2. 10-34 Обычный браузер, набрано «5 000» | locator.selectOption: Timeout 20000ms exceeded. Call log: - waiting for locator('[data-family="5dd682fd…"]').locator('[data-partial-refund="3"]').locator('select[name=reason]') - locator resolved to <select required="" name="reason" class="min-h-12 w-full rounded-card border border-line bg-paper px- | desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/02-10-34-obychnyy-brauzer-nabrano-5-000-upal.jpg |
| 10-33, 10-34 Возврат целиком и частью | desktop | 8. 10-34 Неверная сумма: больше остатка | page.waitForResponse: Timeout 20000ms exceeded while waiting for event "response" | desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/08-10-34-nevernaya-summa-bol-she-ostatka-upal.jpg |

## Все шаги

### ✅ 10-02…10-04 PIN, чужая почта, выход — Компьютер

Роль: PIN-админки, гость · папка `desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-02 Форма входа | ✅ прошёл | 0.6 с | [01-10-02-forma-vhoda](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/01-10-02-forma-vhoda.jpg) |  |
| 2 | 10-02 Неверный PIN | ✅ прошёл | 1.9 с | [02-10-02-nevernyy-pin](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/02-10-02-nevernyy-pin.jpg) | Неверный PIN. |
| 3 | 10-02 Верный PIN: пульт | ✅ прошёл | 0.6 с | [03-10-02-vernyy-pin-pul-t](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/03-10-02-vernyy-pin-pul-t.jpg) [03-10-02-vernyy-pin-pul-t-ves](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/03-10-02-vernyy-pin-pul-t-ves.jpg) |  |
| 4 | 10-04 «Выйти» после PIN | ✅ прошёл | 0.1 с | [04-10-04-vyyti-posle-pin](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/04-10-04-vyyti-posle-pin.jpg) | /admin/families: 200 → /admin |
| 5 | 10-03 Почта не из команды | ✅ прошёл | 2.2 с | [05-10-03-pochta-ne-iz-komandy](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/05-10-03-pochta-ne-iz-komandy.jpg) |  |
| 6 | 10-04 «Выйти» после входа кодом | ✅ прошёл | 0.5 с | [06-10-04-vyyti-posle-vhoda-kodom](desktop/b33-a-vhod-10-02-10-04-pin-chuzhaya-pocht/06-10-04-vyyti-posle-vhoda-kodom.jpg) | /admin/families: 200 → /admin; /account: 200 → /login |

### ✅ 10-08 Все ссылки пульта, А-2, А-4 — Компьютер

Роль: суперадмин, оператор, лаборатория · папка `desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Меню: superadmin | ✅ прошёл | 0.1 с | [01-menyu-superadmin](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/01-menyu-superadmin.jpg) [01-menyu-superadmin-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/01-menyu-superadmin-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: суперадмин Сейчас ничего не ждёт ответа. Просят вернуть деньги 0 Печать: книги, которые ещё не отправлены 0 Просьбы родни «уберите меня» 0 Новые заявки центров 0 Обращения центров без ответа 0 Сообщения о проблемах за 7 дней 0 Книги, которые скоро удалим по просьбе семьи 0 Решения по языкам 0 Правки текстов готовы к выпуску 0 Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. Выключить можно здесь или кнопкой на плашке. Смотреть сайт в v3; разделы: Сегодня · Семьи · Деньги · Печать · Центры · Книги · Языки · Настройки |
| 2 | Каждая ссылка открывается: superadmin | ✅ прошёл | 5.0 с |  | ссылок 27: все открылись, на каждой есть меню |
| 3 | Закрытое по адресу: superadmin | ✅ прошёл | 0.5 с |  | /admin/quality: 200 → /admin/languages/decisions; /admin/tales: 200 → /admin/chapters; /admin/languages/sandbox: 200 → /admin/languages/ko/story_book |
| 4 | Страница /admin/regions | ✅ прошёл | 0.1 с | [04-stranica-admin-regions](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/04-stranica-admin-regions.jpg) [04-stranica-admin-regions-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/04-stranica-admin-regions-ves.jpg) |  |
| 5 | Страница /admin/tales | ✅ прошёл | 0.1 с | [05-stranica-admin-tales](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/05-stranica-admin-tales.jpg) [05-stranica-admin-tales-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/05-stranica-admin-tales-ves.jpg) |  |
| 6 | Страница /admin/feedback | ✅ прошёл | 0.1 с | [06-stranica-admin-feedback](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/06-stranica-admin-feedback.jpg) |  |
| 7 | Страница /admin/rod-requests | ✅ прошёл | 0.1 с | [07-stranica-admin-rod-requests](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/07-stranica-admin-rod-requests.jpg) |  |
| 8 | Страница /admin/reviews | ✅ прошёл | 0.1 с | [08-stranica-admin-reviews](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/08-stranica-admin-reviews.jpg) [08-stranica-admin-reviews-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/08-stranica-admin-reviews-ves.jpg) |  |
| 9 | Страница /admin/quality | ✅ прошёл | 0.1 с | [09-stranica-admin-quality](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/09-stranica-admin-quality.jpg) |  |
| 10 | Страница /admin/chapters | ✅ прошёл | 0.0 с | [10-stranica-admin-chapters](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/10-stranica-admin-chapters.jpg) [10-stranica-admin-chapters-ves](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/10-stranica-admin-chapters-ves.jpg) |  |
| 11 | Страница /admin/voice | ✅ прошёл | 1.1 с |  | снимок не вышел: page.screenshot: Timeout 30000ms exceeded. |
| 12 | Страница /admin/languages | ✅ прошёл | 6.1 с | [12-stranica-admin-languages](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/12-stranica-admin-languages.jpg) |  |
| 13 | Меню: support | ✅ прошёл | 0.0 с | [13-menyu-support](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/13-menyu-support.jpg) | КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: поддержка Считаем, что ждёт ответа… Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. Выключить можно здесь или кнопкой на плашке. Смотреть сайт в v3; разделы: Сегодня · Семьи · Деньги · Печать · Центры · Настройки |
| 14 | Каждая ссылка открывается: support | ✅ прошёл | 1.7 с |  | ссылок 15: все открылись, на каждой есть меню |
| 15 | Закрытое по адресу: support | ✅ прошёл | 0.7 с |  | /admin/quality: 200 → /admin; /admin/access: 200 → /admin; /admin/staff: 200 → /admin; /admin/providers: 200 → /admin; /admin/chapters: 200 → /admin; /admin/reviews: 200 → /admin; /admin/ai: 200 → /admin; /admin/voice: 200 → /admin; /admin/tales: 200 → /admin; /admin/languages/sandbox: 200 → /admin |
| 16 | Меню: lab | ✅ прошёл | 0.0 с | [16-menyu-lab](desktop/b33-a-vhod-10-08-vse-ssylki-pul-ta-a-2-a/16-menyu-lab.jpg) | КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: лаборатория Откройте раздел в меню. Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. Выключить можно здесь или кнопкой на плашке. Смотреть сайт в v3; разделы: Сегодня · Книги · Языки · Настройки |
| 17 | Каждая ссылка открывается: lab | ✅ прошёл | 2.7 с |  | ссылок 12: все открылись, на каждой есть меню |
| 18 | Закрытое по адресу: lab | ✅ прошёл | 0.8 с |  | /admin/families: 200 → /admin; /admin/centers: 200 → /admin; /admin/quality: 200 → /admin/languages/decisions; /admin/access: 200 → /admin; /admin/staff: 200 → /admin; /admin/providers: 200 → /admin; /admin/promo: 200; /admin/feedback: 200 → /admin; /admin/rod-requests: 200; /admin/tales: 200 → /admin/chapters; /admin/languages/sandbox: 200 → /admin/languages/ko/story_book |

### ❌ 10-09, 10-10 Фикстура и голос — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-09 «Настройки → Тестовые инструменты» → «Собрать заново» | ✅ прошёл | 2.3 с | [01-10-09-nastroyki-testovye-instrumenty-sob](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/01-10-09-nastroyki-testovye-instrumenty-sob.jpg) [01-10-09-nastroyki-testovye-instrumenty-sob-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/01-10-09-nastroyki-testovye-instrumenty-sob-ves.jpg) | Тестовая семья собрана заново за 1.5 с: 7 глав, сказка, история киоска, книга 22 стр.. Голосов 0 из 8. |
| 2 | 10-09 Ссылки тестовой семьи открываются | ✅ прошёл | 0.7 с |  | Семья Ким — кабинет семьи: 200 text/html; charset=utf-8; Запись следующего ответа (интервью): 200 text/html; charset=utf-8; Глава «Откуда мы» RU \| KR + QR: 200 text/html; charset=utf-8; Голос по QR (без токена): 200 text/html; charset=utf-8; Словарь имён семьи: 200 text/html; charset=utf-8; Книга — экран: 200 text/html; charset=utf-8; Книга — PDF: 200 application/pdf; Сказка для внуков: 200 text/html; charset=utf-8; Допы: 200 text/html; charset=utf-8; Оплата (демо): 200 text/html; charset=utf-8; История с киоска АКНЦ — глава: 200 text/html; charset=utf-8; Киоск «Ли Нина» — кабинет семьи: 200 text/html; charset=utf-8; Киоск «Ли Нина» — книга, экран: 200 text/html; charset=utf-8; Киоск «Ли Нина» — книга, PDF: 200 application/pdf; Киоск АКНЦ (KIOSK_PIN): 200 text/html; charset=utf-8; Кабинет центра — семьи (ADMIN_PIN): 200 text/html; charset=utf-8 |
| 3 | 10-10 Без галочки согласия | ✅ прошёл | 1.2 с | [03-10-10-bez-galochki-soglasiya](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/03-10-10-bez-galochki-soglasiya.jpg) [03-10-10-bez-galochki-soglasiya-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/03-10-10-bez-galochki-soglasiya-ves.jpg) | Без согласия человека, чей это голос, загружать нельзя. |
| 4 | 10-10 Без файла | ✅ прошёл | 1.3 с | [04-10-10-bez-fayla](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/04-10-10-bez-fayla.jpg) [04-10-10-bez-fayla-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/04-10-10-bez-fayla-ves.jpg) | Выберите файл с записью. |
| 5 | 10-10 Файл больше 1 МБ | ✅ прошёл | 1.3 с | [05-10-10-fayl-bol-she-1-mb](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/05-10-10-fayl-bol-she-1-mb.jpg) [05-10-10-fayl-bol-she-1-mb-ves](desktop/b33-a-vhod-10-09-10-10-fikstura-i-golos/05-10-10-fayl-bol-she-1-mb-ves.jpg) | Файл больше 1 МБ — запишите покороче (до минуты). |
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
| 2 | Главная с плашкой | ✅ прошёл | 0.2 с | [02-glavnaya-s-plashkoy](desktop/b33-a-vhod-10-11-predprosmotr-v3/02-glavnaya-s-plashkoy.jpg) [02-glavnaya-s-plashkoy-ves](desktop/b33-a-vhod-10-11-predprosmotr-v3/02-glavnaya-s-plashkoy-ves.jpg) | плашка: 1 |
| 3 | У других плашки нет | ✅ прошёл | 0.3 с | [03-u-drugih-plashki-net](desktop/b33-a-vhod-10-11-predprosmotr-v3/03-u-drugih-plashki-net.jpg) [03-u-drugih-plashki-net-ves](desktop/b33-a-vhod-10-11-predprosmotr-v3/03-u-drugih-plashki-net-ves.jpg) |  |
| 4 | «Выключить» на плашке | ✅ прошёл | 1.8 с | [04-vyklyuchit-na-plashke](desktop/b33-a-vhod-10-11-predprosmotr-v3/04-vyklyuchit-na-plashke.jpg) [04-vyklyuchit-na-plashke-ves](desktop/b33-a-vhod-10-11-predprosmotr-v3/04-vyklyuchit-na-plashke-ves.jpg) |  |

### ✅ 10-13…10-17 Доступ к семье — Компьютер

Роль: суперадмин ×2, PIN-админки · папка `desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-13 Запрос с причиной | ✅ прошёл | 1.2 с | [01-10-13-zapros-s-prichinoy](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/01-10-13-zapros-s-prichinoy.jpg) [01-10-13-zapros-s-prichinoy-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/01-10-13-zapros-s-prichinoy-ves.jpg) | Запрос записан в журнал семьи. Подтвердить сам можно с 16:40 (Алматы), если других суперадминов нет · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID). |
| 2 | 10-13 Свой запрос подтвердить нельзя | ✅ прошёл | 0.5 с | [02-10-13-svoy-zapros-podtverdit-nel-zya](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/02-10-13-svoy-zapros-podtverdit-nel-zya.jpg) [02-10-13-svoy-zapros-podtverdit-nel-zya-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/02-10-13-svoy-zapros-podtverdit-nel-zya-ves.jpg) | Свой запрос подтверждает другой суперадмин. |
| 3 | 10-14 «Отменить запрос» | ✅ прошёл | 0.5 с | [03-10-14-otmenit-zapros](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/03-10-14-otmenit-zapros.jpg) [03-10-14-otmenit-zapros-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/03-10-14-otmenit-zapros-ves.jpg) | Запрос отменён · запись в журнале семьи. |
| 4 | 10-14 Чужой запрос «Отклонить» | ✅ прошёл | 2.9 с | [04-10-14-chuzhoy-zapros-otklonit](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/04-10-14-chuzhoy-zapros-otklonit.jpg) [04-10-14-chuzhoy-zapros-otklonit-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/04-10-14-chuzhoy-zapros-otklonit-ves.jpg) | Запрос отклонён · запись в журнале семьи. |
| 5 | 10-13 Второй подтвердил | ✅ прошёл | 2.5 с | [05-10-13-vtoroy-podtverdil](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/05-10-13-vtoroy-podtverdil.jpg) [05-10-13-vtoroy-podtverdil-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/05-10-13-vtoroy-podtverdil-ves.jpg) | Доступ открыт автору запроса до 17:40 (Алматы): имя, ссылки и тексты семьи в админке · запись в журнале семьи · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID). |
| 6 | 10-17 «Открыть в «Семьи» →»: видна только эта семья | ✅ прошёл | 0.6 с | [06-10-17-otkryt-v-sem-i-vidna-tol-ko-eta-se](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/06-10-17-otkryt-v-sem-i-vidna-tol-ko-eta-se.jpg) [06-10-17-otkryt-v-sem-i-vidna-tol-ko-eta-se-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/06-10-17-otkryt-v-sem-i-vidna-tol-ko-eta-se-ves.jpg) | карточка: ПР0 Доступ desktop 51778144557 книга: нет книги сами (/start) 🔓 данные открыты (журнал доступа) fam-pcpb4i d35fcf3e создана 25.12, 16:40 главы: 0 готово / 0 всего Цена книги: не выбран Семья и главы Книга Словарь имён Перевезти семью Перевыпустить ссылку Собрать аудиокнигу ещё раз Удалить по обраще |
| 7 | 10-17 «Скрыть сейчас» | ✅ прошёл | 0.7 с | [07-10-17-skryt-seychas](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/07-10-17-skryt-seychas.jpg) [07-10-17-skryt-seychas-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/07-10-17-skryt-seychas-ves.jpg) | Данные семей снова скрыты.; после «Скрыть сейчас» и обновления карточка открыта: 0; доступ закрыт в базе: true |
| 8 | 10-14 «Закрыть сейчас» и «Недавно закрытые» | ✅ прошёл | 4.2 с | [08-10-14-zakryt-seychas-i-nedavno-zakrytye](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/08-10-14-zakryt-seychas-i-nedavno-zakrytye.jpg) [08-10-14-zakryt-seychas-i-nedavno-zakrytye-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/08-10-14-zakryt-seychas-i-nedavno-zakrytye-ves.jpg) | Доступ закрыт · запись в журнале семьи.; недавно закрытых: 4 |
| 9 | 10-17 Срок 60 минут вышел | ✅ прошёл | 2.7 с | [09-10-17-srok-60-minut-vyshel](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/09-10-17-srok-60-minut-vyshel.jpg) [09-10-17-srok-60-minut-vyshel-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/09-10-17-srok-60-minut-vyshel-ves.jpg) |  |
| 10 | 10-15 Суперадмин один: раньше 10 минут нельзя | ✅ прошёл | 1.8 с | [10-10-15-superadmin-odin-ran-she-10-minut-n](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/10-10-15-superadmin-odin-ran-she-10-minut-n.jpg) [10-10-15-superadmin-odin-ran-she-10-minut-n-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/10-10-15-superadmin-odin-ran-she-10-minut-n-ves.jpg) | Запрос записан в журнал семьи. Подтвердить сам можно с 16:50 (Алматы), если других суперадминов нет · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID).; Суперадмин один: свой запрос можно подтвердить не раньше чем через 10 мин после него. Можно с 16:50 (Алматы). |
| 11 | 10-15 Через 10 минут сам | ✅ прошёл | 1.6 с | [11-10-15-cherez-10-minut-sam](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/11-10-15-cherez-10-minut-sam.jpg) [11-10-15-cherez-10-minut-sam-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/11-10-15-cherez-10-minut-sam-ves.jpg) | Доступ открыт автору запроса до 17:40 (Алматы): имя, ссылки и тексты семьи в админке · запись в журнале семьи · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID). |
| 12 | 10-19 Выключенный сотрудник: его доступ не действует | ✅ прошёл | 0.0 с | [12-10-19-vyklyuchennyy-sotrudnik-ego-dostup](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/12-10-19-vyklyuchennyy-sotrudnik-ego-dostup.jpg) | вошедший выключенный: /admin/families → 200 → /admin |
| 13 | 10-16 По запасному PIN кнопки неактивны | ✅ прошёл | 0.0 с | [13-10-16-po-zapasnomu-pin-knopki-neaktivny](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/13-10-16-po-zapasnomu-pin-knopki-neaktivny.jpg) [13-10-16-po-zapasnomu-pin-knopki-neaktivny-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/13-10-16-po-zapasnomu-pin-knopki-neaktivny-ves.jpg) |  |
| 14 | 10-16 PIN и данные семей | ✅ прошёл | 0.2 с | [14-10-16-pin-i-dannye-semey](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/14-10-16-pin-i-dannye-semey.jpg) [14-10-16-pin-i-dannye-semey-ves](desktop/b33-a-vhod-10-13-10-17-dostup-k-sem-e/14-10-16-pin-i-dannye-semey-ves.jpg) | «Показать данные семьи»: 0, break-glass: 1 |

Сайт сообщал:
- консоль: Pattern attribute value [0-9a-fA-F-]{36} is not a valid regular expression: Uncaught SyntaxError: Invalid regular expression: /[0-9a-fA-F-]{36}/v: Invalid character class

### ⏱ 10-18…10-21 Сотрудники — Компьютер

Роль: суперадмин, PIN-админки · папка `desktop/b33-a-vhod-10-18-10-21-sotrudniki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-18 Добавить: support | ✅ прошёл | 1.6 с | [01-10-18-dobavit-support](desktop/b33-a-vhod-10-18-10-21-sotrudniki/01-10-18-dobavit-support.jpg) [01-10-18-dobavit-support-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/01-10-18-dobavit-support-ves.jpg) | Сотрудник с ролью «поддержка» сохранён. Он входит в /admin кодом на эту почту (/login?next=/admin). |
| 2 | 10-18 Вход: support | ✅ прошёл | 3.1 с | [02-10-18-vhod-support](desktop/b33-a-vhod-10-18-10-21-sotrudniki/02-10-18-vhod-support.jpg) | после входа: /admin; /admin: 200; КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: поддержка Сейчас ничего не ждёт ответа. Просят вернуть деньги 0 Печать: книги, которые ещё не отправлены 0 Просьбы родни «уберите меня» 0 Новые заявки центров 0 Обращения центров без; /center: 200 |
| 3 | 10-19 «Сменить роль», пока он в админке | ✅ прошёл | 1.9 с | [03-10-19-smenit-rol-poka-on-v-adminke](desktop/b33-a-vhod-10-18-10-21-sotrudniki/03-10-19-smenit-rol-poka-on-v-adminke.jpg) [03-10-19-smenit-rol-poka-on-v-adminke-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/03-10-19-smenit-rol-poka-on-v-adminke-ves.jpg) | Роль изменена: «лаборатория».; у него: /admin/centers → 200 → /admin, /admin/quality → 200 → /admin/languages/decisions |
| 4 | 10-19 «Выключить»: больше ничего не открывает | ✅ прошёл | 0.5 с | [04-10-19-vyklyuchit-bol-she-nichego-ne-otkr](desktop/b33-a-vhod-10-18-10-21-sotrudniki/04-10-19-vyklyuchit-bol-she-nichego-ne-otkr.jpg) | Сотрудник выключен: вход в админку закрыт, открытые им доступы к семьям не действуют.; у него: 200 → /admin |
| 5 | 10-19 «Включить» возвращает вход | ✅ прошёл | 0.5 с | [05-10-19-vklyuchit-vozvraschaet-vhod](desktop/b33-a-vhod-10-18-10-21-sotrudniki/05-10-19-vklyuchit-vozvraschaet-vhod.jpg) | Сотрудник снова может входить.; у него: 200 → /admin/languages/decisions |
| 6 | 10-18 Добавить: lab | ✅ прошёл | 1.7 с | [06-10-18-dobavit-lab](desktop/b33-a-vhod-10-18-10-21-sotrudniki/06-10-18-dobavit-lab.jpg) [06-10-18-dobavit-lab-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/06-10-18-dobavit-lab-ves.jpg) | Сотрудник с ролью «лаборатория» сохранён. Он входит в /admin кодом на эту почту (/login?next=/admin). |
| 7 | 10-18 Вход: lab | ✅ прошёл | 2.8 с | [07-10-18-vhod-lab](desktop/b33-a-vhod-10-18-10-21-sotrudniki/07-10-18-vhod-lab.jpg) | после входа: /admin; /admin: 200; КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: лаборатория Откройте раздел в меню. Смотреть сайт в v3: выключено Новый дизайн увидите только вы и только в этом браузере, 7 дней. Письма, PDF семей и другие устройства не меняются. ; /center: 200 |
| 8 | 10-18 Добавить: superadmin | ✅ прошёл | 1.5 с | [08-10-18-dobavit-superadmin](desktop/b33-a-vhod-10-18-10-21-sotrudniki/08-10-18-dobavit-superadmin.jpg) [08-10-18-dobavit-superadmin-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/08-10-18-dobavit-superadmin-ves.jpg) | Сотрудник с ролью «суперадмин» сохранён. Он входит в /admin кодом на эту почту (/login?next=/admin). |
| 9 | 10-18 Вход: superadmin | ✅ прошёл | 3.3 с | [09-10-18-vhod-superadmin](desktop/b33-a-vhod-10-18-10-21-sotrudniki/09-10-18-vhod-superadmin.jpg) [09-10-18-vhod-superadmin-ves](desktop/b33-a-vhod-10-18-10-21-sotrudniki/09-10-18-vhod-superadmin-ves.jpg) | после входа: /admin; /admin: 200; КНИГА СЕМЬИ · АДМИНКА Сегодня Выйти Вы вошли кодом на почту · роль: суперадмин Сейчас ничего не ждёт ответа. Просят вернуть деньги 0 Печать: книги, которые ещё не отправлены 0 Просьбы родни «уберите меня» 0 Новые заявки центров 0 Обращения центров бе; /center: 200 |
| 10 | 10-18 Добавить: center | ⏱ не закончен | 0.0 с |  |  |

### ⏱ 10-22…10-25, 10-27 ИИ и провайдеры, А-5 — Компьютер

Роль: лаборатория, PIN-админки, суперадмин · папка `desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-22 Расход | ✅ прошёл | 0.2 с | [01-10-22-rashod](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/01-10-22-rashod.jpg) [01-10-22-rashod-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/01-10-22-rashod-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА ИИ: расход и модели AI_MODE=mock — все шаги отвечает заглушка, маршруты ниже не используются. Обновлено 25.12, 16:54 (Алматы). Расход Книга Квоты Ошибки Провайдеры Маршруты Расход Оценка по ценам из lib/ai/config.ts. Сутки и месяц — по UTC, как бюджеты в роутере. Сегодня $0 Месяц $0 Прогноз месяца $0 По окружениям Прод: сегодня $0 · месяц $0 5 выз. Превью (staging): сегодня $0 · месяц $0 0 выз. Итог, бюджеты, квоты и паузы после сбоя — только прод. Превью — для информации: у него свои ключи ИИ и свой бюджет. gemini бесплатный Сегодня: $0 · без бюджета 0 выз. Месяц: $0 · без бюджета 0 выз. Прогноз на месяц при текущем темпе: $0 mock бесплатный Сегодня: $0 · без бюджета 5 выз. Месяц: $0 · без бюджета 5 выз. Прогноз на месяц при текущем темпе: $0 openai платный Сегодня: $0 из $2.00 0 выз. Месяц: $0 из $10.00 0 выз. Прогноз на месяц при текущем темпе: $0 vertex платный Сегодня: $0 из $2.00 0 выз. Месяц: $0 из $10.00 0 выз. Прогноз на месяц при текущем темпе: $0 Себестоимость книги На семью с ≥ 1 готовой главой (без демо), за всё время. Запрос — обращение к модели (ответ из кэша не считается). Семья строки — ai_usage.family_id, иначе через историю. Прод семей: 0 По; сводка: 200; гостю: 401 |
| 2 | 10-23 Поставщик: выключить и включить | ✅ прошёл | 1.0 с | [02-10-23-postavschik-vyklyuchit-i-vklyuchit](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/02-10-23-postavschik-vyklyuchit-i-vklyuchit.jpg) [02-10-23-postavschik-vyklyuchit-i-vklyuchit-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/02-10-23-postavschik-vyklyuchit-i-vklyuchit-ves.jpg) | openai выключен — роутер его пропускает.; openai включён. |
| 3 | 10-23 Платный и бесплатный | ✅ прошёл | 0.9 с | [03-10-23-platnyy-i-besplatnyy](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/03-10-23-platnyy-i-besplatnyy.jpg) [03-10-23-platnyy-i-besplatnyy-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/03-10-23-platnyy-i-besplatnyy-ves.jpg) | openai: бесплатный — расход $0, бюджеты не действуют.; openai: платный — расход считается в $, действуют бюджеты. |
| 4 | 10-23 Бюджеты сохранены | ✅ прошёл | 0.7 с | [04-10-23-byudzhety-sohraneny](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/04-10-23-byudzhety-sohraneny.jpg) [04-10-23-byudzhety-sohraneny-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/04-10-23-byudzhety-sohraneny-ves.jpg) | Лимиты openai сохранены. |
| 5 | 10-24 Шаг: выключить и включить | ❌ упал | 0.1 с | [05-10-24-shag-vyklyuchit-i-vklyuchit-upal](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/05-10-24-shag-vyklyuchit-i-vklyuchit-upal.jpg) [05-10-24-shag-vyklyuchit-i-vklyuchit-upal-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/05-10-24-shag-vyklyuchit-i-vklyuchit-upal-ves.jpg) |  |
| 6 | 10-24 Закрепить, порядок, квота | ❌ упал | 0.0 с | [06-10-24-zakrepit-poryadok-kvota-upal](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/06-10-24-zakrepit-poryadok-kvota-upal.jpg) [06-10-24-zakrepit-poryadok-kvota-upal-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/06-10-24-zakrepit-poryadok-kvota-upal-ves.jpg) |  |
| 7 | 10-24 Плохие числа | ❌ упал | 0.1 с | [07-10-24-plohie-chisla-upal](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/07-10-24-plohie-chisla-upal.jpg) [07-10-24-plohie-chisla-upal-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/07-10-24-plohie-chisla-upal-ves.jpg) |  |
| 8 | 10-25 На странице ИИ своего входа и выхода нет; «Выйти» на /admin после входа кодом | ✅ прошёл | 3.1 с | [08-10-25-na-stranice-ii-svoego-vhoda-i-vyho](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/08-10-25-na-stranice-ii-svoego-vhoda-i-vyho.jpg) | после «Выйти» человек всё ещё внутри: false |
| 9 | 10-25 Гость на странице ИИ попадает на /admin | ✅ прошёл | 0.7 с | [09-10-25-gost-na-stranice-ii-popadaet-na-ad](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/09-10-25-gost-na-stranice-ii-popadaet-na-ad.jpg) [09-10-25-gost-na-stranice-ii-popadaet-na-ad-ves](desktop/b33-a-vhod-10-22-10-25-10-27-ii-i-provayd/09-10-25-gost-na-stranice-ii-popadaet-na-ad-ves.jpg) |  |
| 10 | 10-27 Шаг ИИ в «Провайдерах» | ⏱ не закончен | 0.0 с |  |  |

### ✅ 10-28 Фильтры списка семей — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-28-fil-try-spiska-semey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Все семьи | ✅ прошёл | 0.3 с | [01-vse-sem-i](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/01-vse-sem-i.jpg) [01-vse-sem-i-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/01-vse-sem-i-ves.jpg) |  |
| 2 | Фильтр «Сами (/start)» | ✅ прошёл | 0.5 с | [02-fil-tr-sami-start](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/02-fil-tr-sami-start.jpg) [02-fil-tr-sami-start-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/02-fil-tr-sami-start-ves.jpg) | адрес ?source=family; карточек 31, после обновления 31; Семей: 48 (сами 48 · киоск 0) · готовых глав: 7 |
| 3 | Фильтр «Центры» | ✅ прошёл | 0.2 с | [03-fil-tr-centry](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/03-fil-tr-centry.jpg) [03-fil-tr-centry-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/03-fil-tr-centry-ves.jpg) | адрес ?source=kiosk; карточек 1, после обновления 1; Семей: 1 (сами 0 · киоск 1) · готовых глав: 14 |
| 4 | Фильтр «Все» | ✅ прошёл | 0.6 с | [04-fil-tr-vse](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/04-fil-tr-vse.jpg) [04-fil-tr-vse-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/04-fil-tr-vse-ves.jpg) | адрес без фильтра; карточек 32, после обновления 32; Семей: 49 (сами 48 · киоск 1) · готовых глав: 21 |
| 5 | «Скрыть демо» | ✅ прошёл | 0.4 с | [05-skryt-demo](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/05-skryt-demo.jpg) [05-skryt-demo-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/05-skryt-demo-ves.jpg) | имена демо на странице: 0 |
| 6 | «Показать ещё» и «Показать все» | ✅ прошёл | 0.2 с | [06-pokazat-esche-i-pokazat-vse](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/06-pokazat-esche-i-pokazat-vse.jpg) [06-pokazat-esche-i-pokazat-vse-ves](desktop/b33-a-semyi-10-28-fil-try-spiska-semey/06-pokazat-esche-i-pokazat-vse-ves.jpg) | Показано 30 из 47 Показать ещё 17 Показать все 47; 30 → 47 → 47 |
| 7 | Имён и ссылок в списке нет | ✅ прошёл | 0.1 с |  |  |

### ✅ 10-30 Данные семьи на 15 минут — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без причины не открывается | ✅ прошёл | 0.6 с | [01-bez-prichiny-ne-otkryvaetsya](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/01-bez-prichiny-ne-otkryvaetsya.jpg) [01-bez-prichiny-ne-otkryvaetsya-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/01-bez-prichiny-ne-otkryvaetsya-ves.jpg) |  |
| 2 | С причиной: имя и ссылки | ✅ прошёл | 0.6 с | [02-s-prichinoy-imya-i-ssylki](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/02-s-prichinoy-imya-i-ssylki.jpg) [02-s-prichinoy-imya-i-ssylki-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/02-s-prichinoy-imya-i-ssylki-ves.jpg) | Данные семьи fam-pbesz3 открыты на 15 мин · запись в журнале доступа · тревога в бот НЕ ушла: бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID); ссылки карточки: Семья и главы, Книга, Словарь имён |
| 3 | Ссылка Семья и главы | ✅ прошёл | 2.3 с | [03-ssylka-sem-ya-i-glavy](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/03-ssylka-sem-ya-i-glavy.jpg) [03-ssylka-sem-ya-i-glavy-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/03-ssylka-sem-ya-i-glavy-ves.jpg) | П Книга: ПР0 Вымышленная Мария ▾ Войти КНИГА СЕМЬИ ПР0 Раскрытие desktop 51778144557 П 📷 ПР0 Вымышленная Мария Глава «Корни» — бесплатно. Дальше — 5 или 8 глав |
| 4 | Ссылка ^Книга | ✅ прошёл | 2.2 с | [04-ssylka-kniga](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/04-ssylka-kniga.jpg) | П Книга: ПР0 Вымышленная Мария ▾ Войти ← ПР0 Раскрытие desktop 51778144557 КНИГА СЕМЬИ ПР0 Вымышленная Мария ПР0 Раскрытие desktop 51778144557 Готово для книги: |
| 5 | Ссылка Словарь имён | ✅ прошёл | 2.2 с | [05-ssylka-slovar-imen](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/05-ssylka-slovar-imen.jpg) | П Книга: ПР0 Вымышленная Мария ▾ ← ПР0 Раскрытие desktop 51778144557 КНИГА СЕМЬИ Словарь имён Все люди, места и особые слова из глав — в одном месте. Исправьте  |
| 6 | «Скрыть сейчас» | ✅ прошёл | 1.7 с | [06-skryt-seychas](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/06-skryt-seychas.jpg) [06-skryt-seychas-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/06-skryt-seychas-ves.jpg) |  |
| 7 | Семья видит просмотр в журнале | ✅ прошёл | 0.4 с | [07-sem-ya-vidit-prosmotr-v-zhurnale](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/07-sem-ya-vidit-prosmotr-v-zhurnale.jpg) [07-sem-ya-vidit-prosmotr-v-zhurnale-ves](desktop/b33-a-semyi-10-30-dannye-sem-i-na-15-minut/07-sem-ya-vidit-prosmotr-v-zhurnale-ves.jpg) | журнал: operator:read, operator:reveal, family:claim |

### ✅ 10-31, 10-32 Заявка из кабинета, вторая попытка, удалённая книга — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Владелец просит вернуть деньги | ✅ прошёл | 0.5 с | [01-vladelec-prosit-vernut-den-gi](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/01-vladelec-prosit-vernut-den-gi.jpg) [01-vladelec-prosit-vernut-den-gi-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/01-vladelec-prosit-vernut-den-gi-ves.jpg) |  |
| 2 | Заявка в очереди | ✅ прошёл | 0.2 с | [02-zayavka-v-ocheredi](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/02-zayavka-v-ocheredi.jpg) |  |
| 3 | 10-31 «Вернуть и снять права» | ✅ прошёл | 0.6 с | [03-10-31-vernut-i-snyat-prava](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/03-10-31-vernut-i-snyat-prava.jpg) | Заказ № 1: возврат проведён, права сняты; № 1 refunded 14900/14900; права: прав нет |
| 4 | 10-31 Повторное нажатие в старой вкладке | ✅ прошёл | 0.6 с | [04-10-31-povtornoe-nazhatie-v-staroy-vkladk](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/04-10-31-povtornoe-nazhatie-v-staroy-vkladk.jpg) | Остаток заказа № 1 изменился, возврат не сделан. Проверьте сумму и нажмите ещё раз.; № 1 refunded 14900/14900; права: прав нет |
| 5 | 10-31 Кабинет семьи после возврата | ✅ прошёл | 0.1 с | [05-10-31-kabinet-sem-i-posle-vozvrata](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/05-10-31-kabinet-sem-i-posle-vozvrata.jpg) [05-10-31-kabinet-sem-i-posle-vozvrata-ves](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/05-10-31-kabinet-sem-i-posle-vozvrata-ves.jpg) | Заказ № 1 деньги возвращены Цифровая · Стандарт 14 900 ₸ · 25 декабря 2026 г. Демо-чек |
| 6 | 10-32 Книгу удалили, прошло 7 дней | ✅ прошёл | 0.3 с | [06-10-32-knigu-udalili-proshlo-7-dney](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/06-10-32-knigu-udalili-proshlo-7-dney.jpg) | задание: {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0}; Заказ № 2 · книга удалена — вернуть по № заказа · 14 900 ₸ (демо) · заявка 25.12, 16:36 · передумали Правило (черновик, юрист): 14 дней полностью, если книга не собрана; печать — до передачи в типографию. Вернуть 14 900 ₸ |
| 7 | 10-32 Возврат по номеру заказа | ✅ прошёл | 1.4 с | [07-10-32-vozvrat-po-nomeru-zakaza](desktop/b33-a-semyi-10-31-10-32-zayavka-iz-kabinet/07-10-32-vozvrat-po-nomeru-zakaza.jpg) | Заказ № 2: возврат проведён, права сняты; refunded 14900/14900 |

### ❌ 10-33, 10-34 Возврат целиком и частью — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-34 Часть: 5 000 ₸ | ✅ прошёл | 1.5 с | [01-10-34-chast-5-000](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/01-10-34-chast-5-000.jpg) [01-10-34-chast-5-000-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/01-10-34-chast-5-000-ves.jpg) | Заказ № 3: возвращено 5000 ₸ из 14900 ₸, права остаются; № 3 partially_refunded 5000/14900; права: book.standard |
| 2 | 10-34 Обычный браузер, набрано «5 000» | ❌ упал | 20.4 с | [02-10-34-obychnyy-brauzer-nabrano-5-000-upal](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/02-10-34-obychnyy-brauzer-nabrano-5-000-upal.jpg) [02-10-34-obychnyy-brauzer-nabrano-5-000-upal-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/02-10-34-obychnyy-brauzer-nabrano-5-000-upal-ves.jpg) | в поле: «»; подсказка: Please fill out this field. |
| 3 | 10-34 Обычный браузер, набрано «сто» | ✅ прошёл | 3.0 с | [03-10-34-obychnyy-brauzer-nabrano-sto](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/03-10-34-obychnyy-brauzer-nabrano-sto.jpg) [03-10-34-obychnyy-brauzer-nabrano-sto-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/03-10-34-obychnyy-brauzer-nabrano-sto-ves.jpg) | в поле: «»; подсказка: Please fill out this field.; перед нажатием: Вернуть часть; № 3 partially_refunded 5000/14900; права: book.standard |
| 4 | 10-34 Обычный браузер, набрано «ничего» | ✅ прошёл | 2.9 с | [04-10-34-obychnyy-brauzer-nabrano-nichego](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/04-10-34-obychnyy-brauzer-nabrano-nichego.jpg) [04-10-34-obychnyy-brauzer-nabrano-nichego-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/04-10-34-obychnyy-brauzer-nabrano-nichego-ves.jpg) | в поле: «»; подсказка: Please fill out this field.; перед нажатием: Вернуть часть; № 3 partially_refunded 5000/14900; права: book.standard |
| 5 | 10-34 Неверная сумма: ноль | ✅ прошёл | 1.5 с | [05-10-34-nevernaya-summa-nol](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/05-10-34-nevernaya-summa-nol.jpg) [05-10-34-nevernaya-summa-nol-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/05-10-34-nevernaya-summa-nol-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 3 partially_refunded 5000/14900; права: book.standard |
| 6 | 10-34 Неверная сумма: минус | ✅ прошёл | 1.4 с | [06-10-34-nevernaya-summa-minus](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/06-10-34-nevernaya-summa-minus.jpg) [06-10-34-nevernaya-summa-minus-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/06-10-34-nevernaya-summa-minus-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 3 partially_refunded 5000/14900; права: book.standard |
| 7 | 10-34 Неверная сумма: дробь | ✅ прошёл | 1.5 с | [07-10-34-nevernaya-summa-drob](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/07-10-34-nevernaya-summa-drob.jpg) [07-10-34-nevernaya-summa-drob-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/07-10-34-nevernaya-summa-drob-ves.jpg) | Сумма возврата — целое число тенге больше нуля.; № 3 partially_refunded 5000/14900; права: book.standard |
| 8 | 10-34 Неверная сумма: больше остатка | ❌ упал | 20.4 с | [08-10-34-nevernaya-summa-bol-she-ostatka-upal](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/08-10-34-nevernaya-summa-bol-she-ostatka-upal.jpg) [08-10-34-nevernaya-summa-bol-she-ostatka-upal-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/08-10-34-nevernaya-summa-bol-she-ostatka-upal-ves.jpg) |  |
| 9 | 10-34 Подсказка браузера при сумме больше остатка | ✅ прошёл | 0.5 с | [09-10-34-podskazka-brauzera-pri-summe-bol-s](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/09-10-34-podskazka-brauzera-pri-summe-bol-s.jpg) [09-10-34-podskazka-brauzera-pri-summe-bol-s-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/09-10-34-podskazka-brauzera-pri-summe-bol-s-ves.jpg) | подсказка: Value must be less than or equal to 9899. |
| 10 | 10-34 Ровно весь остаток: частью нельзя, кнопкой «Вернуть остаток» можно | ✅ прошёл | 2.0 с | [10-10-34-rovno-ves-ostatok-chast-yu-nel-zya](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/10-10-34-rovno-ves-ostatok-chast-yu-nel-zya.jpg) [10-10-34-rovno-ves-ostatok-chast-yu-nel-zya-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/10-10-34-rovno-ves-ostatok-chast-yu-nel-zya-ves.jpg) | подсказка: Value must be less than or equal to 9899.; Заказ № 3: возврат проведён, права сняты; № 3 refunded 14900/14900; права: прав нет |
| 11 | 10-33 Без причины | ✅ прошёл | 0.4 с | [11-10-33-bez-prichiny](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/11-10-33-bez-prichiny.jpg) [11-10-33-bez-prichiny-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/11-10-33-bez-prichiny-ves.jpg) |  |
| 12 | 10-33 Весь заказ | ✅ прошёл | 1.5 с | [12-10-33-ves-zakaz](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/12-10-33-ves-zakaz.jpg) [12-10-33-ves-zakaz-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/12-10-33-ves-zakaz-ves.jpg) | Заказ № 4: возврат проведён, права сняты; № 4 refunded 14900/14900; права: прав нет; записей в журнале: 1 |
| 13 | 10-33 Уже возвращённый заказ: кнопки нет | ✅ прошёл | 0.3 с | [13-10-33-uzhe-vozvraschennyy-zakaz-knopki-n](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/13-10-33-uzhe-vozvraschennyy-zakaz-knopki-n.jpg) [13-10-33-uzhe-vozvraschennyy-zakaz-knopki-n-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/13-10-33-uzhe-vozvraschennyy-zakaz-knopki-n-ves.jpg) | fam-fzp49m книга: нет книги сами (/start) 702d0943 создана 25.12, 16:37 главы: 0 готово / 0 всего Цена книги: Цифровая · Стандарт = 14 900 ₸ · возврат · № 4 Показать данные семьи Перевыпустить ссылку Собрать аудиокнигу ещё раз Удалить по обращению Флаги семьи · включено 5 из 42 account_nav — включит |
| 14 | Книга семьи после возврата | ✅ прошёл | 0.1 с | [14-kniga-sem-i-posle-vozvrata](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/14-kniga-sem-i-posle-vozvrata.jpg) [14-kniga-sem-i-posle-vozvrata-ves](desktop/b33-a-semyi-10-33-10-34-vozvrat-celikom-i/14-kniga-sem-i-posle-vozvrata-ves.jpg) |  |

### ✅ 10-35 Вторая книга со скидкой: возврат из карточки — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вторая книга за 11 920 ₸ | ✅ прошёл | 0.7 с | [01-vtoraya-kniga-za-11-920](desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy/01-vtoraya-kniga-za-11-920.jpg) [01-vtoraya-kniga-za-11-920-ves](desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy/01-vtoraya-kniga-za-11-920-ves.jpg) | № 8 paid 0/11920; права: book.standard |
| 2 | 10-35 Из карточки без галочки | ✅ прошёл | 1.4 с | [02-10-35-iz-kartochki-bez-galochki](desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy/02-10-35-iz-kartochki-bez-galochki.jpg) [02-10-35-iz-kartochki-bez-galochki-ves](desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy/02-10-35-iz-kartochki-bez-galochki-ves.jpg) | Заказ № 7 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 8). Согласны — отметьте «Скидку проверил» и нажмите ещё раз. |
| 3 | 10-35 Из карточки с галочкой | ✅ прошёл | 1.8 с | [03-10-35-iz-kartochki-s-galochkoy](desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy/03-10-35-iz-kartochki-s-galochkoy.jpg) [03-10-35-iz-kartochki-s-galochkoy-ves](desktop/b33-a-semyi-10-35-vtoraya-kniga-so-skidkoy/03-10-35-iz-kartochki-s-galochkoy-ves.jpg) | Заказ № 7: возвращено 11920 ₸ из 14900 ₸, удержана скидка второй книги, права сняты; первая: № 7 refunded 11920/14900; права: прав нет; вторая: № 8 paid 0/11920; права: book.standard |

### ✅ 10-36, 10-37 Печать: отметки и возврат — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-36 Книга, зачтённая в печати | ✅ прошёл | 0.3 с | [01-10-36-kniga-zachtennaya-v-pechati](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/01-10-36-kniga-zachtennaya-v-pechati.jpg) [01-10-36-kniga-zachtennaya-v-pechati-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/01-10-36-kniga-zachtennaya-v-pechati-ves.jpg) | кнопки «Вернуть заказ № 9» в карточке нет; есть: Вернуть заказ № 10 \| Вернуть часть заказа № 10 \| Показать данные семьи \| Перевыпустить ссылку \| Удалить по обращению \| Флаги семьи · включено 5 из 42; № 9 paid 0/14900; № 10 paid 0/25000; права: book.print.standard, book.standard |
| 2 | 10-37 «Передано в типографию»: спрашивает, потом отмечает | ✅ прошёл | 1.6 с | [02-10-37-peredano-v-tipografiyu-sprashivaet](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/02-10-37-peredano-v-tipografiyu-sprashivaet.jpg) | Заказ № 10: печать — передана в типографию; обратной кнопки «вернуть отметку»: Показать адрес (запишем в журнал), Отправлено семье |
| 3 | 10-37 Семья видит «в типографии», возврата нет | ✅ прошёл | 0.1 с | [03-10-37-sem-ya-vidit-v-tipografii-vozvrata](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/03-10-37-sem-ya-vidit-v-tipografii-vozvrata.jpg) [03-10-37-sem-ya-vidit-v-tipografii-vozvrata-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/03-10-37-sem-ya-vidit-v-tipografii-vozvrata-ves.jpg) | Заказ № 10 оплачен Печатная · Стандарт — с зачётом цифровой «Стандарт» Печать: передана в типографию Адрес доставки сохранён в зашифрованном виде. После вручения мы его сотрём. 25 000 ₸ (скидка и зачёт 14 900 ₸) · 25 декабря 2026 г. Демо-чек Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги. |
| 4 | 10-36 Возврат печати из типографии: просьба семьи | ✅ прошёл | 1.6 с | [04-10-36-vozvrat-pechati-iz-tipografii-pros](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/04-10-36-vozvrat-pechati-iz-tipografii-pros.jpg) [04-10-36-vozvrat-pechati-iz-tipografii-pros-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/04-10-36-vozvrat-pechati-iz-tipografii-pros-ves.jpg) | Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги. |
| 5 | 10-37 «Отправлено семье» | ✅ прошёл | 1.6 с | [05-10-37-otpravleno-sem-e](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/05-10-37-otpravleno-sem-e.jpg) | Заказ № 10: печать — отправлена вам; строка в очереди: 1 |
| 6 | 10-37 Кабинет семьи: отправлено | ✅ прошёл | 0.0 с | [06-10-37-kabinet-sem-i-otpravleno](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/06-10-37-kabinet-sem-i-otpravleno.jpg) [06-10-37-kabinet-sem-i-otpravleno-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/06-10-37-kabinet-sem-i-otpravleno-ves.jpg) |  |
| 7 | 10-36 Возврат печати: брак | ✅ прошёл | 1.7 с | [07-10-36-vozvrat-pechati-brak](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/07-10-36-vozvrat-pechati-brak.jpg) [07-10-36-vozvrat-pechati-brak-ves](desktop/b33-a-semyi-10-36-10-37-pechat-otmetki-i-v/07-10-36-vozvrat-pechati-brak-ves.jpg) | =причина возврата; family_request=просьба семьи; defect=брак или ошибка; duplicate=двойная оплата; test=проверка (staging); Заказ № 10: возврат проведён, права сняты; № 9 paid 0/14900; № 10 refunded 25000/25000; права: book.standard |

### ✅ 10-36, 10-43, А-7 Аудиокнига: возврат и повтор сборки — Компьютер

Роль: PIN-админки · папка `desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 10-43 А-7 Номер семьи вводить не нужно; остановившихся сборок нет | ✅ прошёл | 1.4 с | [01-10-43-a-7-nomer-sem-i-vvodit-ne-nuzhno-o](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/01-10-43-a-7-nomer-sem-i-vvodit-ne-nuzhno-o.jpg) [01-10-43-a-7-nomer-sem-i-vvodit-ne-nuzhno-o-ves](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/01-10-43-a-7-nomer-sem-i-vvodit-ne-nuzhno-o-ves.jpg) | Аудиокнига 28645348: остановившихся сборок нет.; A:awaiting_confirm, B:queued |
| 2 | 10-43 Сборка упала, повтор | ✅ прошёл | 1.4 с | [02-10-43-sborka-upala-povtor](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/02-10-43-sborka-upala-povtor.jpg) [02-10-43-sborka-upala-povtor-ves](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/02-10-43-sborka-upala-povtor-ves.jpg) | семья видит: Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Не получилось собрать. Мы уже разбираемся и напишем вам. Повторить Страницу можно закрыть: главы появятся здесь по мере готовности. Скачать Скачать можно, когда все главы будут готовы.; Аудиокнига 28645348: сборка снова в очереди (1).; A:queued, B:queued |
| 3 | Аудиокнига у семьи после повтора | ✅ прошёл | 0.0 с | [03-audiokniga-u-sem-i-posle-povtora](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/03-audiokniga-u-sem-i-posle-povtora.jpg) |  |
| 4 | 10-36 Возврат, когда диктор уже пишет | ✅ прошёл | 1.4 с | [04-10-36-vozvrat-kogda-diktor-uzhe-pishet](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/04-10-36-vozvrat-kogda-diktor-uzhe-pishet.jpg) [04-10-36-vozvrat-kogda-diktor-uzhe-pishet-ves](desktop/b33-a-semyi-10-36-10-43-a-7-audiokniga-voz/04-10-36-vozvrat-kogda-diktor-uzhe-pishet-ves.jpg) | Диктор уже начал читать «Книгу вслух» — после подтверждения голоса деньги за аудиокнигу не возвращаются. Если ошибка наша — поддержка выдаст промокод.; № 11 paid 0/6900; права: extra.audiobook |

### ✅ 10-38 Удаление по обращению и отмена — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Неточная фраза: удалить код | ✅ прошёл | 1.5 с | [01-netochnaya-fraza-udalit-kod](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/01-netochnaya-fraza-udalit-kod.jpg) [01-netochnaya-fraza-udalit-kod-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/01-netochnaya-fraza-udalit-kod-ves.jpg) | Для подтверждения введите «УДАЛИТЬ 2df9e134». |
| 2 | Неточная фраза: УДАЛИТЬ | ✅ прошёл | 1.4 с | [02-netochnaya-fraza-udalit](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/02-netochnaya-fraza-udalit.jpg) [02-netochnaya-fraza-udalit-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/02-netochnaya-fraza-udalit-ves.jpg) | Для подтверждения введите «УДАЛИТЬ 2df9e134». |
| 3 | Неточная фраза: УДАЛИТЬ код (пробел в конце) | ✅ прошёл | 1.4 с | [03-netochnaya-fraza-udalit-kod-probel-v-kon](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/03-netochnaya-fraza-udalit-kod-probel-v-kon.jpg) [03-netochnaya-fraza-udalit-kod-probel-v-kon-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/03-netochnaya-fraza-udalit-kod-probel-v-kon-ves.jpg) | Для подтверждения введите «УДАЛИТЬ 2df9e134». |
| 4 | Точная фраза: удаление через 7 дней | ✅ прошёл | 1.6 с | [04-tochnaya-fraza-udalenie-cherez-7-dney](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/04-tochnaya-fraza-udalenie-cherez-7-dney.jpg) [04-tochnaya-fraza-udalenie-cherez-7-dney-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/04-tochnaya-fraza-udalenie-cherez-7-dney-ves.jpg) | Семья 2df9e134: удаление запланировано на 2027-01-01 (7 дней на отмену; запись в журнале доступа).; семья 2df9e134 · запрошено 25.12, 16:38 (оператор) · удалим 01.01, 16:38 Отменить удаление |
| 5 | Книга по ссылке не открывается | ✅ прошёл | 0.0 с | [05-kniga-po-ssylke-ne-otkryvaetsya](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/05-kniga-po-ssylke-ne-otkryvaetsya.jpg) |  |
| 6 | Кабинет владельца: удаление запланировано | ✅ прошёл | 0.1 с | [06-kabinet-vladel-ca-udalenie-zaplanirovano](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/06-kabinet-vladel-ca-udalenie-zaplanirovano.jpg) [06-kabinet-vladel-ca-udalenie-zaplanirovano-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/06-kabinet-vladel-ca-udalenie-zaplanirovano-ves.jpg) |  |
| 7 | «Отменить удаление» | ✅ прошёл | 0.5 с | [07-otmenit-udalenie](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/07-otmenit-udalenie.jpg) [07-otmenit-udalenie-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/07-otmenit-udalenie-ves.jpg) | Семья 2df9e134: удаление отменено. |
| 8 | Книга снова открывается | ✅ прошёл | 0.1 с | [08-kniga-snova-otkryvaetsya](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/08-kniga-snova-otkryvaetsya.jpg) [08-kniga-snova-otkryvaetsya-ves](desktop/b33-a-semyi-10-38-udalenie-po-obrascheniyu/08-kniga-snova-otkryvaetsya-ves.jpg) |  |

### ✅ 10-41, 10-42 Перевезти семью: суперадмин, оператор, лаборатория, PIN, книга центра — Компьютер

Роль: суперадмин · папка `desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма у суперадмина | ✅ прошёл | 0.6 с | [01-forma-u-superadmina](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/01-forma-u-superadmina.jpg) [01-forma-u-superadmina-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/01-forma-u-superadmina-ves.jpg) | куда: ; ход: Переездов не было. |
| 2 | Вход старше 10 минут | ✅ прошёл | 0.5 с | [02-vhod-starshe-10-minut](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/02-vhod-starshe-10-minut.jpg) [02-vhod-starshe-10-minut-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/02-vhod-starshe-10-minut-ves.jpg) | Подтвердите вход: войдите кодом ещё раз (/login?next=/admin/families) — код действует 10 минут.; адрес /admin/families |
| 3 | Со свежим кодом: единственный регион | ✅ прошёл | 1.7 с | [03-so-svezhim-kodom-edinstvennyy-region](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/03-so-svezhim-kodom-edinstvennyy-region.jpg) [03-so-svezhim-kodom-edinstvennyy-region-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/03-so-svezhim-kodom-edinstvennyy-region-ves.jpg) | Книга уже хранится в этом регионе. |
| 4 | Книгу центра перевезти нельзя | ✅ прошёл | 1.5 с | [04-knigu-centra-perevezti-nel-zya](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/04-knigu-centra-perevezti-nel-zya.jpg) [04-knigu-centra-perevezti-nel-zya-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/04-knigu-centra-perevezti-nel-zya-ves.jpg) | форма переезда у книги центра: 1; Книга уже хранится в этом регионе. |
| 5 | Роль support: переезда нет | ✅ прошёл | 0.4 с | [05-rol-support-pereezda-net](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/05-rol-support-pereezda-net.jpg) [05-rol-support-pereezda-net-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/05-rol-support-pereezda-net-ves.jpg) | адрес /admin/families; форм переезда 0 |
| 6 | Роль lab: переезда нет | ✅ прошёл | 0.2 с | [06-rol-lab-pereezda-net](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/06-rol-lab-pereezda-net.jpg) | адрес /admin; форм переезда 0 |
| 7 | PIN: переезда нет | ✅ прошёл | 0.3 с | [07-pin-pereezda-net](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/07-pin-pereezda-net.jpg) [07-pin-pereezda-net-ves](desktop/b33-a-super-10-41-10-42-perevezti-sem-yu-s/07-pin-pereezda-net-ves.jpg) |  |

### ✅ 10-52 Регионы данных — Компьютер

Роль: суперадмин · папка `desktop/b33-a-super-10-52-regiony-dannyh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран и числа «<3» | ✅ прошёл | 0.1 с | [01-ekran-i-chisla-3](desktop/b33-a-super-10-52-regiony-dannyh/01-ekran-i-chisla-3.jpg) [01-ekran-i-chisla-3-ves](desktop/b33-a-super-10-52-regiony-dannyh/01-ekran-i-chisla-3-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Где хранятся данные Регион по умолчанию меняется ниже (только работающие регионы); перевоз семьи — в карточке семьи. Этот сайт — регион «eu», площадка local; маршрутизация по региону данных включена (regions_v1). Регионы Семьи без демо. Меньше трёх — «<3», чтобы по маленькому региону нельзя было узнать семью. ЕС · Supabase + Vercel (текущий стек) id: eu работает окружение задано 3 сем. Казахстан · kz1 id: kz1 планируется окружения нет 0 сем. Россия · ru1 id: ru1 планируется окружения нет 0 сем. Регион по умолчанию по стране Куда попадёт новая семья по стране рассказчика. Страны нет в таблице — строка «Другая страна»; регион не работает — eu. Казахстан (KZ) eu eu Сохрани |
| 2 | Сохранить регион для Казахстана | ✅ прошёл | 1.0 с | [02-sohranit-region-dlya-kazahstana](desktop/b33-a-super-10-52-regiony-dannyh/02-sohranit-region-dlya-kazahstana.jpg) [02-sohranit-region-dlya-kazahstana-ves](desktop/b33-a-super-10-52-regiony-dannyh/02-sohranit-region-dlya-kazahstana-ves.jpg) | можно выбрать: eu; Новые семьи из KZ — в регион eu. Другие экземпляры сервера подхватят в течение минуты. |
| 3 | Оператор: без кнопок | ✅ прошёл | 0.1 с | [03-operator-bez-knopok](desktop/b33-a-super-10-52-regiony-dannyh/03-operator-bez-knopok.jpg) [03-operator-bez-knopok-ves](desktop/b33-a-super-10-52-regiony-dannyh/03-operator-bez-knopok-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА Где хранятся данные Только просмотр. Этот сайт — регион «eu», площадка local; маршрутизация по региону данных включена (regions_v1). Регионы Семьи без демо. Меньше трёх — «<3», чтобы по маленькому региону нельзя было узнать семью. ЕС · Supabase + Vercel (текущий стек) id: eu ра |

### ✅ 10-53 Просьбы из Рода — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-53-pros-by-iz-roda`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без просьб | ✅ прошёл | 0.1 с | [01-bez-pros-b](desktop/b33-a-raznoe-10-53-pros-by-iz-roda/01-bez-pros-b.jpg) |  |
| 2 | Три просьбы и счётчик в меню | ✅ прошёл | 0.2 с | [02-tri-pros-by-i-schetchik-v-menyu](desktop/b33-a-raznoe-10-53-pros-by-iz-roda/02-tri-pros-by-i-schetchik-v-menyu.jpg) | меню: ; № da288587 · книга 0b94cd2a · eu · 13.12, 16:36 Владелец не ответил за неделю Свяжитесь с владельцем. Почту и телефон открывает суперадмин: передайте ему номер просьбы da288587. Ответить просившему: осталось дней — 18 Ответили просившему Закрыть просьбу; № 3e00eb34 · книга 0b94cd2a · eu · 20.12, 16:36 Владелец удалил человека из древа Осталось ответить просившему, если он нам писал. Ответить просившему: осталось дней — 25 Ответили просившему Закрыть просьбу; № ac9d861c · книга 0b94cd2a · eu · 25.12, 16:36 Ждём владельца книги У владельца неделя. Письмо ему уходит само, вмешиваться не нужно. Ответить просившему: осталось дней — 30 Ответили просившему |
| 3 | «Ответили просившему» и «Закрыть просьбу» | ✅ прошёл | 2.2 с | [03-otvetili-prosivshemu-i-zakryt-pros-bu](desktop/b33-a-raznoe-10-53-pros-by-iz-roda/03-otvetili-prosivshemu-i-zakryt-pros-bu.jpg) | Записали: просившему ответили.; кнопок «Ответили»: 3 → 2; кнопок «Закрыть»: 2; Просьба закрыта.; в базе: open, removed, closed+ответ; меню:  |

### ✅ 10-55 Сообщения о проблемах — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/01-pustoy-spisok.jpg) |  |
| 2 | Семья пишет о проблеме | ✅ прошёл | 0.9 с | [02-sem-ya-pishet-o-probleme](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/02-sem-ya-pishet-o-probleme.jpg) [02-sem-ya-pishet-o-probleme-ves](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/02-sem-ya-pishet-o-probleme-ves.jpg) |  |
| 3 | Форма отзыва | ✅ прошёл | 0.0 с | [03-forma-otzyva](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/03-forma-otzyva.jpg) [03-forma-otzyva-ves](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/03-forma-otzyva-ves.jpg) |  |
| 4 | Команда видит сообщение | ✅ прошёл | 0.1 с | [04-komanda-vidit-soobschenie](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/04-komanda-vidit-soobschenie.jpg) | 25.12, 16:36 · книга 88eb14f6 · страница книги не записывается или не слышно Б3-3: выдуманное сообщение для осмотра Windows · Chrome 159 |
| 5 | А-9: лаборатория открывает тот же список | ✅ прошёл | 0.1 с | [05-a-9-laboratoriya-otkryvaet-tot-zhe-spiso](desktop/b33-a-raznoe-10-55-soobscheniya-o-problemah/05-a-9-laboratoriya-otkryvaet-tot-zhe-spiso.jpg) | лаборатория видит текст: нет |

### ✅ 10-56 Письма: языки, темы, текст — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Язык ru | ✅ прошёл | 0.3 с | [01-yazyk-ru](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/01-yazyk-ru.jpg) [01-yazyk-ru-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/01-yazyk-ru-ves.jpg) | писем 46 |
| 2 | Язык en | ✅ прошёл | 0.4 с | [02-yazyk-en](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/02-yazyk-en.jpg) [02-yazyk-en-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/02-yazyk-en-ves.jpg) | писем 46; receipt: кириллица: Пример позиции |
| 3 | Язык kk | ✅ прошёл | 0.3 с | [03-yazyk-kk](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/03-yazyk-kk.jpg) [03-yazyk-kk-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/03-yazyk-kk-ves.jpg) | писем 46 |
| 4 | Язык ko | ✅ прошёл | 0.3 с | [04-yazyk-ko](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/04-yazyk-ko.jpg) [04-yazyk-ko-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/04-yazyk-ko-ves.jpg) | писем 46; receipt: кириллица: Пример позиции |
| 5 | Язык uk | ✅ прошёл | 0.3 с | [05-yazyk-uk](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/05-yazyk-uk.jpg) [05-yazyk-uk-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/05-yazyk-uk-ves.jpg) | писем 46 |
| 6 | Язык tr | ✅ прошёл | 0.5 с | [06-yazyk-tr](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/06-yazyk-tr.jpg) [06-yazyk-tr-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/06-yazyk-tr-ves.jpg) | писем 46; receipt: кириллица: Пример позиции |
| 7 | Кнопки «Тёмная», «Қазақша», «Текстовая версия» | ✅ прошёл | 1.2 с | [07-knopki-temnaya-aza-sha-tekstovaya-versiy](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/07-knopki-temnaya-aza-sha-tekstovaya-versiy.jpg) [07-knopki-temnaya-aza-sha-tekstovaya-versiy-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/07-knopki-temnaya-aza-sha-tekstovaya-versiy-ves.jpg) |  |
| 8 | Письмо 1 | ✅ прошёл | 0.0 с | [08-pis-mo-1](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/08-pis-mo-1.jpg) [08-pis-mo-1-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/08-pis-mo-1-ves.jpg) |  |
| 9 | Письмо 4 | ✅ прошёл | 0.0 с | [09-pis-mo-4](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/09-pis-mo-4.jpg) [09-pis-mo-4-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/09-pis-mo-4-ves.jpg) |  |
| 10 | Письмо 7 | ✅ прошёл | 0.0 с | [10-pis-mo-7](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/10-pis-mo-7.jpg) [10-pis-mo-7-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/10-pis-mo-7-ves.jpg) |  |
| 11 | Письмо 10 | ✅ прошёл | 0.0 с | [11-pis-mo-10](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/11-pis-mo-10.jpg) [11-pis-mo-10-ves](desktop/b33-a-raznoe-10-56-pis-ma-yazyki-temy-tekst/11-pis-mo-10-ves.jpg) |  |

### ✅ 10-58 Центры: вкладки и счётчики — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Четыре вкладки | ✅ прошёл | 8.6 с | [01-chetyre-vkladki](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/01-chetyre-vkladki.jpg) | вкладки: Все центры \| Заявки \| Счета \| Обращения |
| 2 | Вкладка «Все центры» | ✅ прошёл | 0.0 с | [02-vkladka-vse-centry](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/02-vkladka-vse-centry.jpg) | КНИГА СЕМЬИ · АДМИНКА Все центры ПР0 Заявка desktop 51778144557 На проверке Руководителей: 0 · сотрудников: 0 · планшетов: 0 АКНЦ Работает Руководителей: 0 · сотрудников: 0 · планшетов: 0 ПР0 Вкладки desktop 51778144557 Работает Руководителей: 0 · сотрудников: |
| 3 | Вкладка «Заявки» | ✅ прошёл | 0.0 с | [03-vkladka-zayavki](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/03-vkladka-zayavki.jpg) | КНИГА СЕМЬИ · АДМИНКА Заявки центров ПР0 Заявка desktop 51778144557 Страна Казахстан Город Алматы Вид Культурный центр Почта не прочиталась Подана 25 декабря Показать имя и телефон (просмотр попадёт в журнал) Подтвердить Центр сможет записывать людей. Руководи |
| 4 | Вкладка «Счета» | ✅ прошёл | 0.0 с | [04-vkladka-scheta](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/04-vkladka-scheta.jpg) | КНИГА СЕМЬИ · АДМИНКА Счета центров Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счетов в ожидании нет. Счёт получает руководитель центра в кабинете: «Баланс» → «Купить книги». |
| 5 | Вкладка «Обращения» | ✅ прошёл | 0.0 с | [05-vkladka-obrascheniya](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/05-vkladka-obrascheniya.jpg) | КНИГА СЕМЬИ · АДМИНКА Обращения центров Ждут ответа Центру обещан ответ за один рабочий день, пн–пт. Все ответы даны. Новое обращение появится здесь, а в бот придёт одна строка без имён и текста.; счётчики на вкладках: нет |
| 6 | Счётчик дел на пульте | ✅ прошёл | 0.1 с | [06-schetchik-del-na-pul-te](desktop/b33-a-raznoe-10-58-centry-vkladki-i-schetch/06-schetchik-del-na-pul-te.jpg) | Просьбы родни «уберите меня»1 [1] \| Новые заявки центров1 [1] \| Сообщения о проблемах за 7 дней1 [1] \| Просят вернуть деньги0 [0] \| Печать: книги, которые ещё не отправлены0 [0] \| Обращения центров без ответа0 [0] \| Книги, которые скоро удалим по просьбе семьи0 [0] |

### ✅ 10-63 Открыть кабинет центра на час — Компьютер

Роль: оператор · папка `desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Без причины не открывается | ✅ прошёл | 0.3 с | [01-bez-prichiny-ne-otkryvaetsya](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/01-bez-prichiny-ne-otkryvaetsya.jpg) |  |
| 2 | Номер обращения с именем не пройдёт | ✅ прошёл | 0.1 с | [02-nomer-obrascheniya-s-imenem-ne-proydet](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/02-nomer-obrascheniya-s-imenem-ne-proydet.jpg) | поле верно: false |
| 3 | С причиной кабинет открыт, полоса сверху | ✅ прошёл | 0.1 с | [03-s-prichinoy-kabinet-otkryt-polosa-sverhu](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/03-s-prichinoy-kabinet-otkryt-polosa-sverhu.jpg) | Вы в кабинете центра «ПР0 Кабинет desktop 51778144557» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти; срок входа: ks_org_support ещё 60 мин |
| 4 | Раздел /center/books | ✅ прошёл | 0.1 с | [04-razdel-center-books](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/04-razdel-center-books.jpg) | 404 /center/books: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 5 | Раздел /center/settings/people | ✅ прошёл | 0.1 с | [05-razdel-center-settings-people](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/05-razdel-center-settings-people.jpg) | 404 /center/settings/people: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | Раздел /center/tablets | ✅ прошёл | 0.1 с | [06-razdel-center-tablets](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/06-razdel-center-tablets.jpg) | 200 /center/tablets: Вы в кабинете центра «ПР0 Кабинет desktop 51778144557» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51778144557 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Планшеты Планшет |
| 7 | Раздел /center/links | ✅ прошёл | 0.1 с | [07-razdel-center-links](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/07-razdel-center-links.jpg) | 404 /center/links: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 8 | Раздел /center/balance | ✅ прошёл | 0.1 с | [08-razdel-center-balance](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/08-razdel-center-balance.jpg) | 404 /center/balance: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 9 | Раздел /center/settings | ✅ прошёл | 0.1 с | [09-razdel-center-settings](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/09-razdel-center-settings.jpg) | 200 /center/settings: Вы в кабинете центра «ПР0 Кабинет desktop 51778144557» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51778144557 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Настройки Профил |
| 10 | Раздел /center/print | ✅ прошёл | 0.1 с | [10-razdel-center-print](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/10-razdel-center-print.jpg) | 404 /center/print: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 11 | Раздел /center/help | ✅ прошёл | 0.1 с | [11-razdel-center-help](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/11-razdel-center-help.jpg) | 404 /center/help: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 12 | Раздел /center/settings/log | ✅ прошёл | 0.1 с | [12-razdel-center-settings-log](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/12-razdel-center-settings-log.jpg) | 404 /center/settings/log: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 13 | Раздел /center/settings/brand | ✅ прошёл | 0.1 с | [13-razdel-center-settings-brand](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/13-razdel-center-settings-brand.jpg) [13-razdel-center-settings-brand-ves](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/13-razdel-center-settings-brand-ves.jpg) | 200 /center/settings/brand: Вы в кабинете центра «ПР0 Кабинет desktop 51778144557» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51778144557 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Профиль и оформл |
| 14 | Раздел /center/stats | ✅ прошёл | 0.1 с | [14-razdel-center-stats](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/14-razdel-center-stats.jpg) | 200 /center/stats: Вы в кабинете центра «ПР0 Кабинет desktop 51778144557» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51778144557 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Статистика Сколь |
| 15 | Раздел /center/elders | ✅ прошёл | 0.1 с | [15-razdel-center-elders](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/15-razdel-center-elders.jpg) | 404 /center/elders: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 16 | Раздел /center/volunteers | ✅ прошёл | 0.1 с | [16-razdel-center-volunteers](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/16-razdel-center-volunteers.jpg) | 200 /center/volunteers: Вы в кабинете центра «ПР0 Кабинет desktop 51778144557» как команда memoroots. Рассказы закрыты. Каждое действие видно центру. Выйти Центр: ПР0 Кабинет desktop 51778144557 · Команда memoroots Сводка Семьи Волонтёры Планшеты Статистика Настройки Волонтёры Волонт |
| 17 | Выйти из кабинета | ✅ прошёл | 1.9 с | [17-vyyti-iz-kabineta](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/17-vyyti-iz-kabineta.jpg) | после выхода: /admin/centers/edesktopmy2x155bq5vx; журнал центра: support_in, support_out |
| 18 | Руководитель видит вход команды | ✅ прошёл | 0.1 с | [18-rukovoditel-vidit-vhod-komandy](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/18-rukovoditel-vidit-vhod-komandy.jpg) | Журнал Кто и что делал в кабинете. Имён и рассказов здесь нет. Команда вышла из кабинета Команда memoroots · 25 декабря в 16:37 Команда открыла кабинет Команда memoroots · 25 декабря в 16:37 |
| 19 | «Открыть заявку» у центра на проверке | ✅ прошёл | 0.3 с | [19-otkryt-zayavku-u-centra-na-proverke](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/19-otkryt-zayavku-u-centra-na-proverke.jpg) [19-otkryt-zayavku-u-centra-na-proverke-ves](desktop/b33-a-raznoe-10-63-otkryt-kabinet-centra-na/19-otkryt-zayavku-u-centra-na-proverke-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ П-23 Вторая книга со скидкой: возврат из заявки — Компьютер

Роль: владелец, PIN-админки · папка `desktop/b33-a-semyi-p-23-vtoraya-kniga-so-skidkoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вторая книга за 11 920 ₸ | ✅ прошёл | 0.7 с | [01-vtoraya-kniga-za-11-920](desktop/b33-a-semyi-p-23-vtoraya-kniga-so-skidkoy/01-vtoraya-kniga-za-11-920.jpg) [01-vtoraya-kniga-za-11-920-ves](desktop/b33-a-semyi-p-23-vtoraya-kniga-so-skidkoy/01-vtoraya-kniga-za-11-920-ves.jpg) | № 6 paid 0/11920; права: book.standard |
| 2 | П-23 Без отметки «Скидку проверил» возврат не уходит | ✅ прошёл | 0.3 с | [02-p-23-bez-otmetki-skidku-proveril-vozvrat](desktop/b33-a-semyi-p-23-vtoraya-kniga-so-skidkoy/02-p-23-bez-otmetki-skidku-proveril-vozvrat.jpg) | Вернуть 11 920 ₸ |
| 3 | П-23 С отметкой: деньги за вычетом, заявка ушла | ✅ прошёл | 1.7 с | [03-p-23-s-otmetkoy-den-gi-za-vychetom-zayav](desktop/b33-a-semyi-p-23-vtoraya-kniga-so-skidkoy/03-p-23-s-otmetkoy-den-gi-za-vychetom-zayav.jpg) | Заказ № 5: возвращено 11920 ₸ из 14900 ₸, удержана скидка второй книги, права сняты; первая: № 5 refunded 11920/14900; права: прав нет; вторая: № 6 paid 0/11920; права: book.standard |
