# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51774202693
- **Место:** mock
- **Версия продукта:** d03ca5d
- **Сценарии с ветки:** z6/pr0-progon
- **Сценарий × устройство:** 40, прошло 32, не прошло 8

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 12-01 Старая ссылка носителя: правка, оценка, пропуск, вернулся на то же место | iphone | 1. Команда создала ссылку прежнего вида | locator.click: Error: strict mode violation: getByRole('button', { name: 'Создать ссылку' }) resolved to 2 elements: 1) <button disabled type="submit" data-submit="_R_guclubt5vbb_" class="press inline-flex items-center justify-center gap-2 rounded-button text-center disabled:opacity-50 min-h-12 py-2 | iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/01-komanda-sozdala-ssylku-prezhnego-vida-upal.jpg |
| 12-07 12-09 Ссылка на проверку качества: пропуск, отзыв, 410 | iphone | 1. Команда создала ссылку «текст», русский экран | locator.fill: Error: strict mode violation: getByLabel(/Имя/) resolved to 2 elements: 1) <input required="" maxlength="60" name="reviewer" data-testid="preset-reviewer" placeholder="Например: Дана Ж." class="min-h-12 w-full rounded-card border border-line bg-paper px-3 text-base text-ink focus:borde | iphone/b3-1-s12-12-07-12-09-ssylka-na-proverku/01-komanda-sozdala-ssylku-tekst-russkiy-ekr-upal.jpg |
| 12-07 12-09 Ссылка с ошибкой, отозванная, с истёкшим сроком: ответы не принимаются | iphone | 2. Ссылка прежнего вида | locator.click: Error: strict mode violation: getByRole('button', { name: 'Создать ссылку' }) resolved to 2 elements: 1) <button disabled type="submit" data-submit="_R_guclubt5vbb_" class="press inline-flex items-center justify-center gap-2 rounded-button text-center disabled:opacity-50 min-h-12 py-2 | iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/02-ssylka-prezhnego-vida-upal.jpg |
| 12-29 Рассказ застрял: очередь доделала сама, безнадёжный — с понятным статусом · ещё раз | iphone | 4. Глава раздела обновилась сама | глава «Корни» готова expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/04-glava-razdela-obnovilas-sama-upal.jpg |
| 5-23 5-24 П-27 Кривая ссылка промокода и шесть неверных кодов | iphone | 2. Ссылка с кодом %25 | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/02-ssylka-s-kodom-25-upal.jpg |
| 5-23 5-24 П-27 Кривая ссылка промокода и шесть неверных кодов | iphone | 3. Ссылка с кодом %E0%A4%A | expect(received).toBeLessThan(expected) Expected: < 500 Received:   500 | iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/03-ssylka-s-kodom-e0-a4-a-upal.jpg |
| 5-35 5-37 5-38 Страница банка, уведомления и сверка | iphone | 3. Оплатил на странице банка | expect(page).toHaveURL(expected) failed Expected pattern: /\/extras\// Received string:  "http://localhost:3000/f/<скрыто>?paid=1" Timeout: 30000ms Call log: - Expect "toHaveURL" with timeout 30000ms | iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka/03-oplatil-na-stranice-banka-upal.jpg |
| 6-06 6-07 6-08 6-11 Купил Сказку, снял внука, написал, переписал один раз | iphone | 9. 6-11 Картинка из набора: «Нарисовать свою» | expect(locator).toBeVisible() failed Locator: getByRole('button', { name: 'Нарисовать свою' }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg |
| 6-33 6-34 Голоса семьи: ссылка с экрана, родной записал голос | iphone | 9. 6-33 Сделал новую ссылку | locator.click: Error: strict mode violation: getByRole('button', { name: 'Сделать новую ссылку' }) resolved to 2 elements: 1) <button type="button" class="press inline-flex items-center justify-center gap-2 rounded-button text-center disabled:opacity-50 min-h-12 py-2 text-base px-2 bg-transparent te | iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/09-6-33-sdelal-novuyu-ssylku-upal.jpg |

## Все шаги

### ❌ 12-01 Старая ссылка носителя: правка, оценка, пропуск, вернулся на то же место — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-01-staraya-ssylka-nositelya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Команда создала ссылку прежнего вида | ❌ упал | 0.5 с | [01-komanda-sozdala-ssylku-prezhnego-vida-upal](iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/01-komanda-sozdala-ssylku-prezhnego-vida-upal.jpg) [01-komanda-sozdala-ssylku-prezhnego-vida-upal-ves](iphone/b3-1-s12-12-01-staraya-ssylka-nositelya/01-komanda-sozdala-ssylku-prezhnego-vida-upal-ves.jpg) |  |

### ✅ 12-03 12-04 12-09 Задание носителю: ответы, звук, диктовка, закрыл и продолжил, итог · повтор 2 — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Команда создала задание «Фразы», русский, S | ✅ прошёл | 1.6 с | [01-komanda-sozdala-zadanie-frazy-russkiy-s](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/01-komanda-sozdala-zadanie-frazy-russkiy-s.jpg) [01-komanda-sozdala-zadanie-frazy-russkiy-s-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/01-komanda-sozdala-zadanie-frazy-russkiy-s-ves.jpg) |  |
| 2 | Открыл задание, «Начать» | ✅ прошёл | 1.1 с | [02-otkryl-zadanie-nachat](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/02-otkryl-zadanie-nachat.jpg) |  |
| 3 | 12-04 «Послушать»: звук или честное «Голоса пока нет» | ✅ прошёл | 3.3 с | [03-12-04-poslushat-zvuk-ili-chestnoe-golosa](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/03-12-04-poslushat-zvuk-ili-chestnoe-golosa.jpg) | после касания: «Голоса пока нет» |
| 4 | «Звучит нормально» | ✅ прошёл | 0.2 с | [04-zvuchit-normal-no](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/04-zvuchit-normal-no.jpg) |  |
| 5 | 12-04 Пустая правка не сохраняется | ✅ прошёл | 0.2 с | [05-12-04-pustaya-pravka-ne-sohranyaetsya](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/05-12-04-pustaya-pravka-ne-sohranyaetsya.jpg) [05-12-04-pustaya-pravka-ne-sohranyaetsya-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/05-12-04-pustaya-pravka-ne-sohranyaetsya-ves.jpg) |  |
| 6 | 12-04 Надиктовал: текст в поле, его можно поправить | ✅ прошёл | 3.2 с | [06-12-04-nadiktoval-tekst-v-pole-ego-mozhno](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/06-12-04-nadiktoval-tekst-v-pole-ego-mozhno.jpg) [06-12-04-nadiktoval-tekst-v-pole-ego-mozhno-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/06-12-04-nadiktoval-tekst-v-pole-ego-mozhno-ves.jpg) | услышано: Здравствуйте! Рады снова вас слышать. Продолжим с того места, где остановились.  |
| 7 | 12-04 Отметил ударение, произношение, интонацию, темп; сохранил правку | ✅ прошёл | 0.4 с | [07-12-04-otmetil-udarenie-proiznoshenie-int](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/07-12-04-otmetil-udarenie-proiznoshenie-int.jpg) | отметок голоса: 4 |
| 8 | «Не понял» и «Не уверен — пропустить» | ✅ прошёл | 0.3 с | [08-ne-ponyal-i-ne-uveren-propustit](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/08-ne-ponyal-i-ne-uveren-propustit.jpg) |  |
| 9 | 12-03 Закрыл вкладку, открыл в другом окне: продолжает с той же карточки | ✅ прошёл | 0.8 с | [09-12-03-zakryl-vkladku-otkryl-v-drugom-okn](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/09-12-03-zakryl-vkladku-otkryl-v-drugom-okn.jpg) | 5 из 10 40% |
| 10 | 12-04 Без микрофона: понятная подсказка | ✅ прошёл | 0.1 с | [10-12-04-bez-mikrofona-ponyatnaya-podskazka](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/10-12-04-bez-mikrofona-ponyatnaya-podskazka.jpg) [10-12-04-bez-mikrofona-ponyatnaya-podskazka-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/10-12-04-bez-mikrofona-ponyatnaya-podskazka-ves.jpg) | кнопки «Надиктовать» нет: браузер не умеет записывать |
| 11 | 12-03 Остальные ответил, итог «Что изменится благодаря вам» | ✅ прошёл | 1.4 с | [11-12-03-ostal-nye-otvetil-itog-chto-izmeni](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/11-12-03-ostal-nye-otvetil-itog-chto-izmeni.jpg) [11-12-03-ostal-nye-otvetil-itog-chto-izmeni-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/11-12-03-ostal-nye-otvetil-itog-chto-izmeni-ves.jpg) | ● 7 — звучит нормально: оставляем как есть ● 1 — ваши правки: команда посмотрит, и принятые изменят текст в продукте ● 1 — непонятные места: перепишем проще ● 1 — замечания к голосу: переозвучим ● 1 — пропустили |
| 12 | 12-03 Почту можно оставить, но не обязательно | ✅ прошёл | 0.1 с | [12-12-03-pochtu-mozhno-ostavit-no-ne-obyaza](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/12-12-03-pochtu-mozhno-ostavit-no-ne-obyaza.jpg) |  |
| 13 | 12-09 Ссылка не попала в адреса запросов, страница закрыта от поиска | ✅ прошёл | 0.0 с |  | адресов со ссылкой, кроме самой страницы: нет; X-Robots-Tag: noindex, nofollow; Referrer-Policy: same-origin |

### ✅ 12-05 12-06 12-09 Сравнение версий, «Живой диалог», «Нас понимают?» · ещё раз — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Команда отправила сравнение | ✅ прошёл | 1.5 с | [01-komanda-otpravila-sravnenie](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/01-komanda-otpravila-sravnenie.jpg) [01-komanda-otpravila-sravnenie-ves](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/01-komanda-otpravila-sravnenie-ves.jpg) |  |
| 2 | 12-05 Две версии вслепую, выбрал «Б» | ✅ прошёл | 1.2 с | [02-12-05-dve-versii-vslepuyu-vybral-b](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/02-12-05-dve-versii-vslepuyu-vybral-b.jpg) |  |
| 3 | 12-05 Повторить завершённое нельзя | ✅ прошёл | 0.6 с | [03-12-05-povtorit-zavershennoe-nel-zya](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/03-12-05-povtorit-zavershennoe-nel-zya.jpg) | снова по ссылке: MEMOROOTS · КНИГА СЕМЬИ Which version sounds more alive? Thank you! Your answers help the book sound natural in your language. Email — so we can say thank you (optional) Stored encrypted only; we'll write nothing but a thank-you. Send |
| 4 | 12-05 Ответ виден команде в «Языках» | ✅ прошёл | 0.3 с | [04-12-05-otvet-viden-komande-v-yazykah](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/04-12-05-otvet-viden-komande-v-yazykah.jpg) [04-12-05-otvet-viden-komande-v-yazykah-ves](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/04-12-05-otvet-viden-komande-v-yazykah-ves.jpg) | книга: сравнение Н. готово ответов 1 из 1 · 25.12, 16:03 · id 6b7625be Принять работу — на странице «Решить» |
| 5 | Команда отправила «Живой диалог» | ✅ прошёл | 0.9 с | [05-komanda-otpravila-zhivoy-dialog](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/05-komanda-otpravila-zhivoy-dialog.jpg) [05-komanda-otpravila-zhivoy-dialog-ves](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/05-komanda-otpravila-zhivoy-dialog-ves.jpg) |  |
| 6 | 12-05 Оценил все реплики ведущего | ✅ прошёл | 3.3 с | [06-12-05-ocenil-vse-repliki-veduschego](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/06-12-05-ocenil-vse-repliki-veduschego.jpg) |  |
| 7 | Команда отправила «Нас понимают?» | ✅ прошёл | 0.8 с | [07-komanda-otpravila-nas-ponimayut](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/07-komanda-otpravila-nas-ponimayut.jpg) [07-komanda-otpravila-nas-ponimayut-ves](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/07-komanda-otpravila-nas-ponimayut-ves.jpg) |  |
| 8 | 12-06 Без согласия записи нет | ✅ прошёл | 0.6 с | [08-12-06-bez-soglasiya-zapisi-net](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/08-12-06-bez-soglasiya-zapisi-net.jpg) |  |
| 9 | 12-06 Согласился, записал: видно, что услышала модель | ✅ прошёл | 3.2 с | [09-12-06-soglasilsya-zapisal-vidno-chto-usl](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/09-12-06-soglasilsya-zapisal-vidno-chto-usl.jpg) | 1 of 5 You may use my voice to check speech recognition. The recording isn't kept — only the text. What year were you born? Make up a short answer — the way an older person might reply. Please don't give your real personal details. 🎙 Answer by voice Here's what we heard. Correct it if it's wrong: N |
| 10 | 12-06 Поправил услышанное и сохранил | ✅ прошёл | 0.2 с | [10-12-06-popravil-uslyshannoe-i-sohranil](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/10-12-06-popravil-uslyshannoe-i-sohranil.jpg) |  |
| 11 | 12-06 Снял согласие: запись снова закрыта | ✅ прошёл | 0.1 с | [11-12-06-snyal-soglasie-zapis-snova-zakryta](iphone/b3-1-s12-12-05-12-06-12-09-sravnenie-ve/11-12-06-snyal-soglasie-zapis-snova-zakryta.jpg) |  |

### ❌ 12-07 12-09 Ссылка на проверку качества: пропуск, отзыв, 410 — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-07-12-09-ssylka-na-proverku`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Команда создала ссылку «текст», русский экран | ❌ упал | 0.9 с | [01-komanda-sozdala-ssylku-tekst-russkiy-ekr-upal](iphone/b3-1-s12-12-07-12-09-ssylka-na-proverku/01-komanda-sozdala-ssylku-tekst-russkiy-ekr-upal.jpg) [01-komanda-sozdala-ssylku-tekst-russkiy-ekr-upal-ves](iphone/b3-1-s12-12-07-12-09-ssylka-na-proverku/01-komanda-sozdala-ssylku-tekst-russkiy-ekr-upal-ves.jpg) |  |

### ❌ 12-07 12-09 Ссылка с ошибкой, отозванная, с истёкшим сроком: ответы не принимаются — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Задание нового вида | ✅ прошёл | 1.1 с | [01-zadanie-novogo-vida](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/01-zadanie-novogo-vida.jpg) [01-zadanie-novogo-vida-ves](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/01-zadanie-novogo-vida-ves.jpg) |  |
| 2 | Ссылка прежнего вида | ❌ упал | 0.5 с | [02-ssylka-prezhnego-vida-upal](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/02-ssylka-prezhnego-vida-upal.jpg) [02-ssylka-prezhnego-vida-upal-ves](iphone/b3-1-s12-12-07-12-09-ssylka-s-oshibkoy/02-ssylka-prezhnego-vida-upal-ves.jpg) |  |

### ✅ 12-08 Без флага проверки носителями: ссылка нового вида не найдена — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-08-bez-flaga-proverki-nosit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 12-08 «Ссылка не найдена», ни текстов, ни формы | ✅ прошёл | 0.4 с | [01-12-08-ssylka-ne-naydena-ni-tekstov-ni-fo](iphone/b3-1-s12-12-08-bez-flaga-proverki-nosit/01-12-08-ssylka-ne-naydena-ni-tekstov-ni-fo.jpg) | 링크가 잘못되었어요. 보내 준 분께 다시 확인해 주세요. Сілтеме қате. Жіберген адамнан қайта сұраңыз. Ссылка неверная. Уточните её у того, кто прислал. |

### ✅ 12-14 12-19 robots.txt, sitemap.xml и health без лишнего — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s12-12-14-12-19-robots-txt-sitemap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 12-14 robots: закрыты книги, админка, центр, носители | ✅ прошёл | 0.1 с |  | User-Agent: * · Allow: / · Disallow: /f/ · Disallow: /record/ · Disallow: /book/ · Disallow: /checkout/ · Disallow: /extras/ · Disallow: /consent/ · Disallow: /chapter/ · Disallow: /draft/ · Disallow: /api/ · Disallow: /kiosk/ · Disallow: /center/ · Disallow: /admin/ · Disallow: /rod/ · Disallow: /review/ · Disallow: /listen/ · Disallow: /take/ · Disallow: /gift/ · Disallow: /community/ · Disallow: /account · Disallow: /login · Sitemap: http://localhost:3000/sitemap.xml ·  |
| 2 | 12-14 sitemap: только страницы сайта, все открываются | ✅ прошёл | 0.1 с |  | 4: / /pricing /centers /contacts |
| 3 | 12-14 Страницы со ссылками отдают noindex | ✅ прошёл | 0.6 с |  | /f/x 200 закрыта · /record/x 200 закрыта · /review/x 200 закрыта · /center 200 закрыта · /admin 200 закрыта · /kiosk 200 закрыта · /listen/x 404 закрыта · /voices/x 200 закрыта · /gift/x 200 закрыта · /community/x 200 закрыта · /take/x 200 закрыта · /moving 200 закрыта · /login 200 закрыта · /account 307 закрыта |
| 4 | 12-19 health: ok, версия, флаги; значений секретов нет | ✅ прошёл | 0.1 с |  | /api/health: 200 ok, база ok, версия local, флагов 62; поля status, db, env, supabase_ref, ai_usage_sink, ai_mode, ai_routes_hash, stage_mode, flags_on, config, cron_kick, tokens, mail, sql, commit, region, regions, files_enc, launch, latency_ms; /api/health?deep=1: 200 ok, база ok, версия local, флагов 62; поля status, db, env, supabase_ref, ai_usage_sink, ai_mode, ai_routes_hash, stage_mode, flags_on, config, cron_kick, tokens, mail, sql, commit, region, regions, files_enc, launch, latency_ms |
| 5 | 12-13 Неизвестный адрес: спокойная страница без технических слов | ✅ прошёл | 0.3 с | [05-12-13-neizvestnyy-adres-spokoynaya-stran](iphone/b3-1-s12-12-14-12-19-robots-txt-sitemap/05-12-13-neizvestnyy-adres-spokoynaya-stran.jpg) | 404 КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 12-15 12-16 12-17 Книга переезжает: читать можно, запись ждёт, чужой адрес не уводит — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 12-15 Читать книгу можно | ✅ прошёл | 0.7 с | [01-12-15-chitat-knigu-mozhno](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/01-12-15-chitat-knigu-mozhno.jpg) [01-12-15-chitat-knigu-mozhno-ves](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/01-12-15-chitat-knigu-mozhno-ves.jpg) |  |
| 2 | 12-15 record: «Книга переезжает» | ✅ прошёл | 0.1 с | [02-12-15-record-kniga-pereezzhaet](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/02-12-15-record-kniga-pereezzhaet.jpg) | КНИГА СЕМЬИ Книга переезжает Мы переносим книгу вашей семьи в новое хранилище. Это займёт 5–15 минут. Читать книгу можно и сейчас, а запись откроется сама — ничего не потеряется. Проверить ещё раз |
| 3 | 12-15 checkout: «Книга переезжает» | ✅ прошёл | 0.2 с | [03-12-15-checkout-kniga-pereezzhaet](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/03-12-15-checkout-kniga-pereezzhaet.jpg) | КНИГА СЕМЬИ Книга переезжает Мы переносим книгу вашей семьи в новое хранилище. Это займёт 5–15 минут. Читать книгу можно и сейчас, а запись откроется сама — ничего не потеряется. Проверить ещё раз |
| 4 | 12-15 extras: «Книга переезжает» | ✅ прошёл | 0.2 с | [04-12-15-extras-kniga-pereezzhaet](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/04-12-15-extras-kniga-pereezzhaet.jpg) | КНИГА СЕМЬИ Книга переезжает Мы переносим книгу вашей семьи в новое хранилище. Это займёт 5–15 минут. Читать книгу можно и сейчас, а запись откроется сама — ничего не потеряется. Проверить ещё раз |
| 5 | 12-15 Сервер не принимает запись: 423 | ✅ прошёл | 0.0 с |  | 423 {"error":"moving","message":"Книга переезжает — это займёт 5–15 минут. Запись откроется сама, ничего не потеряется."} |
| 6 | 12-15 «Проверить ещё раз» во время переезда: снова этот экран | ✅ прошёл | 3.8 с | [06-12-15-proverit-esche-raz-vo-vremya-peree](iphone/b3-1-s12-12-15-12-16-12-17-kniga-pereez/06-12-15-proverit-esche-raz-vo-vremya-peree.jpg) |  |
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
| 1 | 12-21 Задания по расписанию: 401 (POST) | ✅ прошёл | 0.6 с |  | все 9 ручек (post): 401, данных в ответе нет |
| 2 | 12-21 Задания по расписанию: 401 (GET) | ✅ прошёл | 0.3 с |  | все 9 ручек (get): 401, данных в ответе нет |
| 3 | 12-21 Секрет в адресе не принимается | ✅ прошёл | 0.0 с |  | 401 {"error":"forbidden"} |
| 4 | 12-23 Обслуживание файлов и ключей: 401 | ✅ прошёл | 0.1 с |  | все 4 ручек (post): 401, данных в ответе нет |
| 5 | 12-18 Переезд семьи: 401 | ✅ прошёл | 0.0 с |  | все 1 ручек (post): 401, данных в ответе нет |
| 6 | 12-18 Регионы без подписи: отказ | ✅ прошёл | 0.0 с |  | /api/regions/index: 503 {"error":"not_configured","message":"REGIONS_SECRET не задан"}; /api/regions/peer: 503 {"error":"not_configured","message":"REGIONS_SECRET не задан"} |
| 7 | 12-20 Расход ИИ: чисел без входа нет | ✅ прошёл | 0.1 с |  | summary 401 {"error":"forbidden","message":"Нужен вход по PIN на /admin/ai"} \| usage POST 503 {"error":"not_configured"} \| usage GET 405  |
| 8 | 12-26 Бот: без секрета и с выдуманным 401 | ✅ прошёл | 0.0 с |  | /api/telegram: 401 {"ok":false}; /api/telegram: 401 {"ok":false}; /api/telegram/notify: 401 {"ok":false}; /api/telegram/notify: 401 {"ok":false} |
| 9 | 12-27 Озвучка: без секрета 401, синтез не начат | ✅ прошёл | 0.0 с |  | все 2 ручек (post): 401, данных в ответе нет |
| 10 | 12-28 Дубль голоса: чужой сайт 403, без входа 401 | ✅ прошёл | 0.0 с |  | чужой 403 {"ok":false,"error":"forbidden","message":"Запрос не со страницы админки."} \| свой 401 {"ok":false,"error":"forbidden","message":"Нужен вход в админку."} |
| 11 | 12-28 Пустая отметка голоса 200, ошибка браузера 204 | ✅ прошёл | 0.0 с |  | отметка 200 {"ok":false} \| с чужого сайта 200 {"ok":false} \| ошибка браузера 204  |

### ✅ 12-18 12-21 12-22 12-23 Служебные ручки с верным секретом: счёт без записи — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s12-12-18-12-21-12-22-12-23-sluzhe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 12-21 Очередь: счёт, тик, пульс | ✅ прошёл | 0.4 с |  | dry 200 {"ok":true,"dry_run":true,"queue":{"ready":0,"delayed":0,"running":0,"oldestReadyMin":null,"deadDay":0,"doneDay":0,"lastFinishedAt":null,"deadKinds":{}}}; tick 200 {"ok":true,"done":17,"scheduled":["stories.stuck","chapters.due","chapters.queue","centers.elders","centers.leave","centers.charge","centers.balance_check","tales.due","ai_cache.purge","payments.reconcile","families.deletion_due","audiobook.sweep","keys.dek_rotate_sweep","auth.cleanup","mail.lifecycle","rod.notify","bot.alerts","quality.digest"],"ran":17,"retried":0,"deferred":0,"dead":0,"lost":0,; pulse 200 {"ok":false,"issues":[{"key":"digest_late","text":"Сводка 09:00 не ушла к 09:15 (pg_cron bot-digest)"}],"kick_age_min":null,"kick_scheduled":true,"digest_scheduled":true,"digest_late":true,"env":"development","tick_age_min":0,"jobs_ready":0,"jobs_dead_day":0,"ms":15} |
| 2 | 12-22 Прежние ручки молчат, ничего дважды | ✅ прошёл | 0.1 с |  | kick: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; alerts: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; assemble: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; tale: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; digest: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; weekly: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; quality-digest: 200 {"ok":true,"skipped":"jobs_v2: фон ведёт очередь (/api/cron/tick)"}; заданий бота в очереди до вызова: 1 |
| 3 | 12-23 Обслуживание без разрешения на запись: только числа | ✅ прошёл | 0.0 с |  | audio-compat: 200 {"files":0,"notNeeded":0,"exists":0,"plain":0,"need":0,"made":0,"tooBig":0,"failed":0,"disabled":0,"bytes":0,"apply":false,"families":0,"codes":{},"next":null,"ms":1}; files-reencrypt: 200 {"families":0,"files":0,"already":0,"plain":0,"encrypted":0,"skipped":0,"failed":0,"bytes":0,"apply":false,"stopped":false,"next":null,"ms":2}; dek-rotate: 200 {"families":0,"noKeys":0,"noKey":0,"toRotate":0,"rotated":0,"fresh":0,"rotating":0,"oldVersions":0,"queued":0,"failed":0,"apply":false,"next":null,"before":"2026-12-25T11:04:18.263Z","ms":1}; kek-rotate: 200 {"total":3,"current":3,"pending":0,"rewrapped":0,"failed":0,"unknownKek":0,"kekId":"env-1","next":null,"ms":3} |
| 4 | 12-18 Переезд: без семьи и без региона 400, по умолчанию только план | ✅ прошёл | 0.0 с |  | пусто 400 {"error":"bad_request","message":"нужен полный id семьи (uuid)"} \| без региона 400 {"error":"bad_request","message":"нужен регион-приёмник (to)"} \| план 200 {"dryRun":true,"plan":{"family":"257a24e0","from":"eu","to":"kz","verdict":"preflight:target_unknown","rows":{},"files":0,"tables":44}} |

### ✅ 12-24 Файлы до шифрования и после: голос открывается, прямой ссылки нет — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-s12-12-24-fayly-do-shifrovaniya-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Старая запись лежит открыто, как до включения | ✅ прошёл | 0.0 с |  |  |
| 2 | Новая запись загружена через сайт | ✅ прошёл | 0.1 с |  | загрузка идёт /api/media/upload/… |
| 3 | В хранилище новая запись зашифрована, старая открыта | ✅ прошёл | 0.0 с |  | старая начинается с RIFF, новая — шифр |
| 4 | старая запись звучит со страницы голоса | ✅ прошёл | 0.5 с | [04-staraya-zapis-zvuchit-so-stranicy-golosa](iphone/b3-1-s12-12-24-fayly-do-shifrovaniya-i/04-staraya-zapis-zvuchit-so-stranicy-golosa.jpg) | звук 200, 48044 из 48044 байт, audio/wav |
| 5 | новая запись звучит со страницы голоса | ✅ прошёл | 0.3 с | [05-novaya-zapis-zvuchit-so-stranicy-golosa](iphone/b3-1-s12-12-24-fayly-do-shifrovaniya-i/05-novaya-zapis-zvuchit-so-stranicy-golosa.jpg) | звук 200, 48044 из 48044 байт, audio/wav |
| 6 | Без подписи файл не отдаётся | ✅ прошёл | 0.0 с |  | выдуманный 403, испорченный 403, хранилище напрямую 400, страница голоса 404 |

### ❌ 12-29 Рассказ застрял: очередь доделала сама, безнадёжный — с понятным статусом · ещё раз — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Семья видит, что глава ещё собирается | ✅ прошёл | 0.4 с | [01-sem-ya-vidit-chto-glava-esche-sobiraetsy](iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/01-sem-ya-vidit-chto-glava-esche-sobiraetsy.jpg) [01-sem-ya-vidit-chto-glava-esche-sobiraetsy-ves](iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/01-sem-ya-vidit-chto-glava-esche-sobiraetsy-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 застрял iphone 51774202693 В 📷 Вымышленная Мария Глава «Корни» — бесплатно. Дальше — 5 или 8 глав, по версии книги. Сравнить версии книги Записано рассказов: 1 Продолжить запись Тестовый запуск: оплата демо, деньги не списываются. Если чт |
| 2 | Без открытой вкладки рассказ доделан | ✅ прошёл | 0.0 с |  | статус ready, перезапусков 0, ошибка нет |
| 3 | После трёх неудач — понятный статус, рассказ цел | ✅ прошёл | 0.2 с | [03-posle-treh-neudach-ponyatnyy-status-rass](iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/03-posle-treh-neudach-ponyatnyy-status-rass.jpg) [03-posle-treh-neudach-ponyatnyy-status-rass-ves](iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/03-posle-treh-neudach-ponyatnyy-status-rass-ves.jpg) | stories.stuck: done, попыток 1, итог {"found":1,"failed":1,"kicked":0}; статус failed: Глава не собралась за 3 попытки (шаг «редактура»): шаг не успел запуститься. Запись сохранена — нажмите «Перезапустить сборку».; В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 безнадёжный iphone 51774202693 В 📷 Вымышленная Мария Глава «Корни» — бесплатно. Дальше — 5 или 8 глав, по версии книги. Сравнить версии книги Записано рассказов: 1 Продолжить запись Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она |
| 4 | Глава раздела обновилась сама | ❌ упал | 48.8 с | [04-glava-razdela-obnovilas-sama-upal](iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/04-glava-razdela-obnovilas-sama-upal.jpg) [04-glava-razdela-obnovilas-sama-upal-ves](iphone/b3-1-s12-12-29-rasskaz-zastryal-ochered/04-glava-razdela-obnovilas-sama-upal-ves.jpg) | chapters.queue: done, попыток 1, итог {"empty":true} \| chapters.due: done, попыток 1, итог {"due":1,"queued":1}; главы: roots rejected ; В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Откуда мы читать → Откуда мы читать → Выбрать книгу ← Оглавление |

### ✅ 12-30 Архив и PDF собираются без открытой вкладки, второй раз не пересобираются — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Попросил архив и закрыл вкладку | ✅ прошёл | 0.6 с | [01-poprosil-arhiv-i-zakryl-vkladku](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/01-poprosil-arhiv-i-zakryl-vkladku.jpg) |  |
| 2 | Архив готов: ссылка в кабинете, внутри ZIP | ✅ прошёл | 0.2 с | [02-arhiv-gotov-ssylka-v-kabinete-vnutri-zip](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/02-arhiv-gotov-ssylka-v-kabinete-vnutri-zip.jpg) [02-arhiv-gotov-ssylka-v-kabinete-vnutri-zip-ves](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/02-arhiv-gotov-ssylka-v-kabinete-vnutri-zip-ves.jpg) | архив 200, 1499 байт |
| 3 | PDF: нажал дважды — в очереди одно задание, собран без вкладки | ✅ прошёл | 0.6 с |  | первое 202 {"state":"queued","progress":{"active":true,"stage":"queued","step":0,"of":3,"pct":0}} \| второе 202 {"state":"queued","progress":{"active":true,"stage":"queued","step":0,"of":3,"pct":0}} |
| 4 | PDF открывается на странице книги | ✅ прошёл | 0.2 с | [04-pdf-otkryvaetsya-na-stranice-knigi](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-otkryvaetsya-na-stranice-knigi.jpg) [04-pdf-otkryvaetsya-na-stranice-knigi-ves](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-otkryvaetsya-na-stranice-knigi-ves.jpg) [04-pdf-str-01](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-06.jpg) [04-pdf-str-07](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-07.jpg) [04-pdf-str-08](iphone/b3-1-s12-12-30-arhiv-i-pdf-sobirayutsya/04-pdf-str-08.jpg) | В Книга: Вымышленная Мария ▾ O ← ПР0 архив iphone 51774202693 КНИГА СЕМЬИ Вымышленная Мария Книга семьи: ПР0 архив iphone 51774202693 Книга готова: 8 стр. формата A5, собрана 25 декабря в 16:05. Готово для книги: 3 главы (4 рассказа). Книга будет полнее с 5 ра; PDF 86097 байт; PDF: страниц 8 |
| 5 | Тот же состав ещё раз: книга осталась прежней, не пересобрана | ✅ прошёл | 0.1 с |  | 202 {"state":"queued","progress":{"active":true,"stage":"queued","step":0,"of":3,"pct":0}}; book.pdf: done, попыток 1, итог {"step":1} \| book.pdf: done, попыток 1, итог {"step":2,"bytes":86097,"pages":8} \| book.pdf: done, попыток 1, итог {"step":3,"pages":8} \| book.pdf: done, попыток 1, итог {"step":3,"reused":1} \| book.pdf: done, попыток 1, итог {"step":3,"reused":1} |

### ✅ 12-31 Срок удаления вышел: рассказы, файлы, ссылка стёрты, заказ остался без имени — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Запланировал удаление в кабинете | ✅ прошёл | 0.5 с | [01-zaplaniroval-udalenie-v-kabinete](iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra/01-zaplaniroval-udalenie-v-kabinete.jpg) [01-zaplaniroval-udalenie-v-kabinete-ves](iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra/01-zaplaniroval-udalenie-v-kabinete-ves.jpg) |  |
| 2 | Ночное задание удалило книгу | ✅ прошёл | 0.2 с |  | families.deletion_due: done, попыток 1, итог {"due":1,"held":0,"deleted":1,"partial":0,"exportsCleared":0} |
| 3 | Книга, у которой прошло 6 дней, ещё цела | ✅ прошёл | 0.0 с |  |  |
| 4 | Рассказов, глав, ссылок и голоса больше нет | ✅ прошёл | 0.0 с |  | stories 0, storytellers 0, book_chapters 0, books 0, family_tokens 0, family_members 0, family_keys нет таблицы, family_index 1; файлов голоса 0 |
| 5 | Старая ссылка не открывает книгу | ✅ прошёл | 0.4 с | [05-staraya-ssylka-ne-otkryvaet-knigu](iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra/05-staraya-ssylka-ne-otkryvaet-knigu.jpg) [05-staraya-ssylka-ne-otkryvaet-knigu-ves](iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra/05-staraya-ssylka-ne-otkryvaet-knigu-ves.jpg) | 200 Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут. Создать книгу семь |
| 6 | Заказ остался, имени семьи в нём нет | ✅ прошёл | 0.0 с |  | заказ paid 12900 ₸, семья указана |
| 7 | В кабинете книги больше нет, кабинет цел | ✅ прошёл | 0.2 с | [07-v-kabinete-knigi-bol-she-net-kabinet-cel](iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra/07-v-kabinete-knigi-bol-she-net-kabinet-cel.jpg) [07-v-kabinete-knigi-bol-she-net-kabinet-cel-ves](iphone/b3-1-s12-12-31-srok-udaleniya-vyshel-ra/07-v-kabinete-knigi-bol-she-net-kabinet-cel-ves.jpg) |  |

### ✅ 12-33 Письма заботы, сказка, аудиокнига, новости Рода — по одному разу; отписка · ещё раз — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s12-12-33-pis-ma-zaboty-skazka-aud`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Письмо «книга создана» отмечено один раз, повтор молчит | ✅ прошёл | 0.1 с |  | первый раз mail.lifecycle: done, попыток 1, итог {"sent":1,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; второй раз mail.lifecycle: done, попыток 1, итог {"sent":0,"books":1,"cutOff":false,"failed":0,"skipped":0,"retryLater":0}; отметки: book_created ×1 |
| 2 | Сказки, аудиокнига, Род: по два запуска без ошибок | ✅ прошёл | 0.1 с |  | 1: tales.due: done, попыток 1, итог {"writing":0} \| audiobook.sweep: done, попыток 1, итог {"requeued":0,"refreshed":0} \| rod.notify: done, попыток 1, итог {"sent":0,"closed":0,"cutOff":false,"failed":0,"overdue":0,"regions":1,"resumed":0,"skipped":0,"requests":0,"reminders":0,"retryLater":0}; 2: tales.due: done, попыток 1, итог {"writing":0} \| audiobook.sweep: done, попыток 1, итог {"requeued":0,"refreshed":0} \| rod.notify: done, попыток 1, итог {"sent":0,"closed":0,"cutOff":false,"failed":0,"overdue":0,"regions":1,"resumed":0,"skipped":0,"requests":0,"reminders":0,"retryLater":0} |
| 3 | Подделанная и старая ссылка отписки не отписывают | ✅ прошёл | 0.3 с | [03-poddelannaya-i-staraya-ssylka-otpiski-ne](iphone/b3-1-s12-12-33-pis-ma-zaboty-skazka-aud/03-poddelannaya-i-staraya-ssylka-otpiski-ne.jpg) | старая: КНИГА СЕМЬИ Ссылка устарела Она действует три месяца с письма. Отключить напоминания можно и вручную: войдите в кабинет и выберите «Напоминания о книге». Открыть кабинет; подделанная: КНИГА СЕМЬИ Ссылка не сработала Возможно, она повреждена. Отключить напоминания можно и вручную: войдите в кабинет и выберите «Напоминания о книге». Открыть кабинет |
| 4 | Проверка ссылки почтовым сканером (HEAD) не отписывает | ✅ прошёл | 0.0 с |  |  |
| 5 | Отписался одним касанием, без входа; второй раз — тоже спокойно | ✅ прошёл | 0.2 с | [05-otpisalsya-odnim-kasaniem-bez-vhoda-vtor](iphone/b3-1-s12-12-33-pis-ma-zaboty-skazka-aud/05-otpisalsya-odnim-kasaniem-bez-vhoda-vtor.jpg) | КНИГА СЕМЬИ Напоминания отключены Мы больше не будем напоминать о книге. Письма с кодом входа, чеками и об удалении книги по-прежнему приходят — они нужны для безопасности. Передумаете — включите напоминания в кабинете. Открыть кабинет |
| 6 | В кабинете напоминания выключены, их можно вернуть | ✅ прошёл | 0.4 с | [06-v-kabinete-napominaniya-vyklyucheny-ih-m](iphone/b3-1-s12-12-33-pis-ma-zaboty-skazka-aud/06-v-kabinete-napominaniya-vyklyucheny-ih-m.jpg) [06-v-kabinete-napominaniya-vyklyucheny-ih-m-ves](iphone/b3-1-s12-12-33-pis-ma-zaboty-skazka-aud/06-v-kabinete-napominaniya-vyklyucheny-ih-m-ves.jpg) | Напоминания о книге Иногда мы напоминаем вернуться к книге: когда давно не было новых рассказов и когда готова глава «Корни». Сейчас напоминания отключены. Коды входа, чеки и письма об удалении книги приходят всегда. Включить напоминания |

### ✅ 12-34 Ночные дела центра: списание один раз, просроченная передача, забытый день — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s12-12-34-nochnye-dela-centra-spis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вымышленный центр: 5 книг, одна отложена, ссылка передачи просрочена, день не закрыт | ✅ прошёл | 0.0 с |  |  |
| 2 | Первая глава готова: книга списана один раз и при повторе | ✅ прошёл | 0.1 с |  | centers.charge: done, попыток 1, итог {"low":0,"again":0,"mails":0,"spent":1,"failed":0,"returned":0}; centers.charge: done, попыток 1, итог {"low":0,"again":0,"mails":0,"spent":0,"failed":0,"returned":0}; доступно 4, отложено 0, списаний 1 |
| 3 | Просроченная ссылка передачи погасла, живая цела | ✅ прошёл | 0.0 с |  | centers.handover: done, попыток 1, итог {"ended":0,"mailed":0,"remind":0,"expired":1} |
| 4 | Забытый день закрыт ночью | ✅ прошёл | 0.0 с |  | centers.night: done, попыток 1, итог {"closed":1,"recording":0} |
| 5 | Сверка баланса, списки пожилых и уход центра проходят без ошибок | ✅ прошёл | 0.1 с |  | centers.balance_check: done, попыток 1, итог {"mismatches":0} \| centers.leave: done, попыток 1, итог {"books":0,"closed":0,"failed":0,"mailed":0} \| centers.elders: done, попыток 1, итог {"elders":0,"phones":0,"recipients":0} |

### ✅ 12-35 Служебные задания очереди проходят без ошибок, очередь не растёт — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s12-12-35-sluzhebnye-zadaniya-oche`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Каждое задание выполнено с первого раза | ✅ прошёл | 0.1 с |  | audio.compat: done, попыток 1, итог {"skipped":"payload"}; region_index.write: done, попыток 1, итог {"skipped":"payload"}; ai_cache.purge: done, попыток 1, итог {"rows":0,"files":0}; auth.cleanup: done, попыток 1, итог {"mail":0,"rate":0,"codes":0,"batches":1,"changes":0,"partial":false,"sessions":0,"transfers":0}; chapter.refresh: done, попыток 1, итог {"skipped":"payload"}; jobs.cleanup: done, попыток 1, итог {"removed":0} |
| 2 | Тик по расписанию: упавших нет, очередь не копится | ✅ прошёл | 0.2 с |  | тик 200 {"ok":true,"done":7,"scheduled":["stories.stuck","chapters.due","chapters.queue","centers.charge","tales.due","payments.reconcile","bot.alerts"],"ran":7,"retried":0,"deferred":0,"dead":0,"lost":0,"forwarded":0,"waiting":0,"kinds":{"bot.alerts":1,"chapters.queue":1,"stories.stuck":1,"payments.reconcile":1,"chapters.due":1,"tales.due":1,"centers.charge":1},"more":false,"ms":168}; пульс 200 {"ok":false,"issues":[{"key":"digest_late","text":"Сводка 09:00 не ушла к 09:15 (pg_cron bot-digest)"}],"kick_age_min":0,"kick_scheduled":true,"digest_scheduled":true,"digest_late":true,"env":"development","tick_age_min":0,"jobs_ready":0,"jobs_dead_day":0,"ms":10}; в очереди было 0, стало 0; упавших было 0, стало 0 |
| 3 | Упавшее задание видно в пульсе | ✅ прошёл | 0.0 с |  | упавших за сутки 1, замечания [{"key":"digest_late","text":"Сводка 09:00 не ушла к 09:15 (pg_cron bot-digest)"}] |

### ✅ 5-04 5-05 Полная со страницы книги, второй раз не продаётся — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф и покупки до оплаты | ✅ прошёл | 0.4 с | [01-tarif-i-pokupki-do-oplaty](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/01-tarif-i-pokupki-do-oplaty.jpg) [01-tarif-i-pokupki-do-oplaty-ves](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/01-tarif-i-pokupki-do-oplaty-ves.jpg) |  |
| 2 | Оплатил Полную 16 900 ₸ | ✅ прошёл | 2.0 с | [02-oplatil-polnuyu-16-900](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/02-oplatil-polnuyu-16-900.jpg) [02-oplatil-polnuyu-16-900-ves](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/02-oplatil-polnuyu-16-900-ves.jpg) |  |
| 3 | Страница книги после оплаты | ✅ прошёл | 0.2 с | [03-stranica-knigi-posle-oplaty](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/03-stranica-knigi-posle-oplaty.jpg) [03-stranica-knigi-posle-oplaty-ves](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/03-stranica-knigi-posle-oplaty-ves.jpg) |  |
| 4 | Экран оплаты ещё раз: уже оплачено | ✅ прошёл | 0.2 с | [04-ekran-oplaty-esche-raz-uzhe-oplacheno](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/04-ekran-oplaty-esche-raz-uzhe-oplacheno.jpg) [04-ekran-oplaty-esche-raz-uzhe-oplacheno-ves](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/04-ekran-oplaty-esche-raz-uzhe-oplacheno-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ← Тариф и покупки КНИГА СЕМЬИ Какой будет ваша книга? ПР0 полная iphone 51774202693 Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Оплачено (демо) ✓ · Цифровая · Полная · 16 900 ₸ К книге Цифровая книга Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Уже входит в вашу версию 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная 16 900 ₸ Ваша версия |
| 5 | Та же книга вторым запросом: нового заказа нет | ✅ прошёл | 0.1 с | [05-ta-zhe-kniga-vtorym-zaprosom-novogo-zaka](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/05-ta-zhe-kniga-vtorym-zaprosom-novogo-zaka.jpg) [05-ta-zhe-kniga-vtorym-zaprosom-novogo-zaka-ves](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/05-ta-zhe-kniga-vtorym-zaprosom-novogo-zaka-ves.jpg) | ответ 200: {"orderId":"d0bdc277…","number":4,"status":"paid","amountKzt":16900,"discountKzt":0,"plan":"digital-3","demo":true,"repeated":true,"redirectUrl":null} |
| 6 | 5-09 Версии ниже купить нельзя | ✅ прошёл | 0.3 с | [06-5-09-versii-nizhe-kupit-nel-zya](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/06-5-09-versii-nizhe-kupit-nel-zya.jpg) [06-5-09-versii-nizhe-kupit-nel-zya-ves](iphone/b3-1-s5-5-04-5-05-polnaya-so-stranicy/06-5-09-versii-nizhe-kupit-nel-zya-ves.jpg) |  |

### ✅ 5-06 5-08 Доплата до Полной: 2 000 и 4 000 ₸ — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | После Стандарта: тариф | ✅ прошёл | 0.4 с | [01-posle-standarta-tarif](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/01-posle-standarta-tarif.jpg) [01-posle-standarta-tarif-ves](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/01-posle-standarta-tarif-ves.jpg) |  |
| 2 | Доплатил 2 000 ₸ | ✅ прошёл | 1.9 с | [02-doplatil-2-000](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/02-doplatil-2-000.jpg) [02-doplatil-2-000-ves](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/02-doplatil-2-000-ves.jpg) |  |
| 3 | Книга показана как Полная | ✅ прошёл | 0.2 с | [03-kniga-pokazana-kak-polnaya](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/03-kniga-pokazana-kak-polnaya.jpg) [03-kniga-pokazana-kak-polnaya-ves](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/03-kniga-pokazana-kak-polnaya-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Уже входит в вашу версию 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнит |
| 4 | Короткая: тариф с доплатами | ✅ прошёл | 0.1 с | [04-korotkaya-tarif-s-doplatami](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/04-korotkaya-tarif-s-doplatami.jpg) [04-korotkaya-tarif-s-doplatami-ves](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/04-korotkaya-tarif-s-doplatami-ves.jpg) |  |
| 5 | Доплатил 4 000 ₸ одним заказом | ✅ прошёл | 2.0 с | [05-doplatil-4-000-odnim-zakazom](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/05-doplatil-4-000-odnim-zakazom.jpg) [05-doplatil-4-000-odnim-zakazom-ves](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/05-doplatil-4-000-odnim-zakazom-ves.jpg) |  |
| 6 | Заказов два, книга одна | ✅ прошёл | 0.0 с | [06-zakazov-dva-kniga-odna](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/06-zakazov-dva-kniga-odna.jpg) [06-zakazov-dva-kniga-odna-ves](iphone/b3-1-s5-5-06-5-08-doplata-do-polnoy-2/06-zakazov-dva-kniga-odna-ves.jpg) |  |

### ✅ 5-10 5-12 5-45 Печать после цифры: 25 000 и 45 000 ₸, чек — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: печать с зачётом | ✅ прошёл | 0.2 с | [01-tarif-pechat-s-zachetom](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/01-tarif-pechat-s-zachetom.jpg) [01-tarif-pechat-s-zachetom-ves](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/01-tarif-pechat-s-zachetom-ves.jpg) |  |
| 2 | Подарочная: к оплате 45 000 ₸ | ✅ прошёл | 0.2 с | [02-podarochnaya-k-oplate-45-000](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/02-podarochnaya-k-oplate-45-000.jpg) [02-podarochnaya-k-oplate-45-000-ves](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/02-podarochnaya-k-oplate-45-000-ves.jpg) |  |
| 3 | Печать Стандарт: заплатил 25 000 ₸ | ✅ прошёл | 1.9 с | [03-pechat-standart-zaplatil-25-000](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/03-pechat-standart-zaplatil-25-000.jpg) [03-pechat-standart-zaplatil-25-000-ves](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/03-pechat-standart-zaplatil-25-000-ves.jpg) |  |
| 4 | Чек в кабинете: номер, позиции, зачёт, итог | ✅ прошёл | 0.6 с | [04-chek-v-kabinete-nomer-pozicii-zachet-ito](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/04-chek-v-kabinete-nomer-pozicii-zachet-ito.jpg) [04-chek-v-kabinete-nomer-pozicii-zachet-ito-ves](iphone/b3-1-s5-5-10-5-12-5-45-pechat-posle-ci/04-chek-v-kabinete-nomer-pozicii-zachet-ito-ves.jpg) |  |

### ✅ 5-16 5-20 Вторая книга 11 920 ₸, код общины не складывается, третья полная — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вторая книга: 11 920 ₸ | ✅ прошёл | 0.3 с | [01-vtoraya-kniga-11-920](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/01-vtoraya-kniga-11-920.jpg) [01-vtoraya-kniga-11-920-ves](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/01-vtoraya-kniga-11-920-ves.jpg) |  |
| 2 | Код общины поверх: всё равно 11 920 ₸ | ✅ прошёл | 2.4 с | [02-kod-obschiny-poverh-vse-ravno-11-920](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/02-kod-obschiny-poverh-vse-ravno-11-920.jpg) [02-kod-obschiny-poverh-vse-ravno-11-920-ves](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/02-kod-obschiny-poverh-vse-ravno-11-920-ves.jpg) |  |
| 3 | Заплатил 11 920 ₸ | ✅ прошёл | 0.2 с | [03-zaplatil-11-920](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/03-zaplatil-11-920.jpg) [03-zaplatil-11-920-ves](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/03-zaplatil-11-920-ves.jpg) |  |
| 4 | Третья книга: 14 900 ₸, скидку не обещают | ✅ прошёл | 0.2 с | [04-tret-ya-kniga-14-900-skidku-ne-obeschayu](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/04-tret-ya-kniga-14-900-skidku-ne-obeschayu.jpg) [04-tret-ya-kniga-14-900-skidku-ne-obeschayu-ves](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/04-tret-ya-kniga-14-900-skidku-ne-obeschayu-ves.jpg) |  |
| 5 | 5-42 «Покупки» с двумя книгами | ✅ прошёл | 0.2 с | [05-5-42-pokupki-s-dvumya-knigami](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/05-5-42-pokupki-s-dvumya-knigami.jpg) [05-5-42-pokupki-s-dvumya-knigami-ves](iphone/b3-1-s5-5-16-5-20-vtoraya-kniga-11-920/05-5-42-pokupki-s-dvumya-knigami-ves.jpg) | Язык сайта: Русский ▾ O ← Мои книги КНИГА СЕМЬИ Покупки Все оплаты по книгам, где вы владелец: книга, состав заказа, сумма и чек. Книга «ПР0 вторая iphone 51774202693» Заказ № EU-2 оплачен Оплачен 25 декабря 2026 г. • Цифровая · Стандарт — 14 900 ₸ Скидка: −2 980 ₸ Сумма: 11 920 ₸ Это демо-оплата — деньги не списывались, чека нет. Тариф и покупки книги Книга «ПР0 первая iphone 51774202693» Заказ № EU-1 оплачен Оплачен 25 декабря 2026 г. • Цифровая · Стандарт — 14 900 ₸ Сумма: 14 900 ₸ Это демо-оплата — деньги не списывались, чека нет. Тариф и покупки книги |

### ✅ 5-17 5-18 Код общины: неверный и 12 665 ₸ — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Неверный код: ошибка, 14 900 ₸ | ✅ прошёл | 4.4 с | [01-nevernyy-kod-oshibka-14-900](iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny/01-nevernyy-kod-oshibka-14-900.jpg) [01-nevernyy-kod-oshibka-14-900-ves](iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny/01-nevernyy-kod-oshibka-14-900-ves.jpg) |  Цифровая книга Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная 16 900 ₸ 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, и о традициях семьи Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Глава «Внуки спрашивают» Глава «Голоса семьи» Печатная книга — от 39 900 ₸ Код общины или промокод Код общины (если есть) Применить Код не подошёл — проверьте, пожалуйста, написание Промокод Применить Промокод не складывается с другими скидками — остаётся бо́льшая |
| 2 | Код АКНЦ: 12 665 ₸ | ✅ прошёл | 2.1 с | [02-kod-aknc-12-665](iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny/02-kod-aknc-12-665.jpg) [02-kod-aknc-12-665-ves](iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny/02-kod-aknc-12-665-ves.jpg) |  |
| 3 | Заплатил 12 665 ₸ | ✅ прошёл | 1.8 с | [03-zaplatil-12-665](iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny/03-zaplatil-12-665.jpg) [03-zaplatil-12-665-ves](iphone/b3-1-s5-5-17-5-18-kod-obschiny-neverny/03-zaplatil-12-665-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 5-19 Книга центра: печать 33 915 и 50 915 ₸ без кода — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: печать со скидкой центра | ✅ прошёл | 0.4 с | [01-tarif-pechat-so-skidkoy-centra](iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91/01-tarif-pechat-so-skidkoy-centra.jpg) [01-tarif-pechat-so-skidkoy-centra-ves](iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91/01-tarif-pechat-so-skidkoy-centra-ves.jpg) |  |
| 2 | Цифра | ✅ прошёл | 0.3 с | [02-cifra](iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91/02-cifra.jpg) [02-cifra-ves](iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91/02-cifra-ves.jpg) | Стандарт цифра: 12 665 ₸; 15 % 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, и о традициях семьи Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Глава «Внуки спрашивают» Глава «Голоса семьи» Печатная книга — от 33 915 ₸ Код общины или промокод Код общины (если есть) Применить Код АКНЦ подставлен: −15 % Промокод Применить Промокод не складывается с другими скидками — остаётся бо́льшая. Коды на 100 % работают после входа по почте. Подарок и что появится позже Языки книги, аудиокнига и сказка → Код общины −2 235 ₸ Итого 12 665 ₸ Оплатить (демо) Демо: деньги не списываются |
| 3 | Подарочная: заплатил 50 915 ₸ | ✅ прошёл | 2.2 с | [03-podarochnaya-zaplatil-50-915](iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91/03-podarochnaya-zaplatil-50-915.jpg) [03-podarochnaya-zaplatil-50-915-ves](iphone/b3-1-s5-5-19-kniga-centra-pechat-33-91/03-podarochnaya-zaplatil-50-915-ves.jpg) |  |

### ✅ 5-21 5-22 5-26 Промокод по ссылке: 11 920 ₸, второй раз не действует — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка с кодом ведёт на главную | ✅ прошёл | 0.6 с | [01-ssylka-s-kodom-vedet-na-glavnuyu](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/01-ssylka-s-kodom-vedet-na-glavnuyu.jpg) [01-ssylka-s-kodom-vedet-na-glavnuyu-ves](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/01-ssylka-s-kodom-vedet-na-glavnuyu-ves.jpg) |  |
| 2 | Код подставлен: −2 980, к оплате 11 920 ₸ | ✅ прошёл | 0.6 с | [02-kod-podstavlen-2-980-k-oplate-11-920](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/02-kod-podstavlen-2-980-k-oplate-11-920.jpg) [02-kod-podstavlen-2-980-k-oplate-11-920-ves](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/02-kod-podstavlen-2-980-k-oplate-11-920-ves.jpg) |  |
| 3 | Заплатил 11 920 ₸ | ✅ прошёл | 1.7 с | [03-zaplatil-11-920](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/03-zaplatil-11-920.jpg) [03-zaplatil-11-920-ves](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/03-zaplatil-11-920-ves.jpg) |  |
| 4 | Тот же код на второй книге | ✅ прошёл | 0.4 с | [04-tot-zhe-kod-na-vtoroy-knige](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/04-tot-zhe-kod-na-vtoroy-knige.jpg) [04-tot-zhe-kod-na-vtoroy-knige-ves](iphone/b3-1-s5-5-21-5-22-5-26-promokod-po-ssy/04-tot-zhe-kod-na-vtoroy-knige-ves.jpg) | строка: Код не подошёл; итог 31 920 ₸ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ❌ 5-23 5-24 П-27 Кривая ссылка промокода и шесть неверных кодов — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ссылка с кодом NOPE0000 | ✅ прошёл | 0.9 с | [01-ssylka-s-kodom-nope0000](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/01-ssylka-s-kodom-nope0000.jpg) [01-ssylka-s-kodom-nope0000-ves](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/01-ssylka-s-kodom-nope0000-ves.jpg) | NOPE0000: 200 → / |
| 2 | Ссылка с кодом %25 | ❌ упал | 0.0 с | [02-ssylka-s-kodom-25-upal](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/02-ssylka-s-kodom-25-upal.jpg) | %25: 500 → /checkout/promo/%25 |
| 3 | Ссылка с кодом %E0%A4%A | ❌ упал | 0.0 с | [03-ssylka-s-kodom-e0-a4-a-upal](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/03-ssylka-s-kodom-e0-a4-a-upal.jpg) | %E0%A4%A: 500 → /checkout/promo/%E0%A4%A |
| 4 | Ссылка с кодом %D0%B7%D0%B8%D0%BC%D0%B0 | ✅ прошёл | 0.1 с | [04-ssylka-s-kodom-d0-b7-d0-b8-d0-bc-d0-b0](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/04-ssylka-s-kodom-d0-b7-d0-b8-d0-bc-d0-b0.jpg) [04-ssylka-s-kodom-d0-b7-d0-b8-d0-bc-d0-b0-ves](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/04-ssylka-s-kodom-d0-b7-d0-b8-d0-bc-d0-b0-ves.jpg) | %D0%B7%D0%B8%D0%BC%D0%B0: 200 → / |
| 5 | Оплата: цена полная | ✅ прошёл | 0.3 с | [05-oplata-cena-polnaya](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/05-oplata-cena-polnaya.jpg) [05-oplata-cena-polnaya-ves](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/05-oplata-cena-polnaya-ves.jpg) |  |
| 6 | Шесть неверных кодов: просят подождать | ✅ прошёл | 9.9 с | [06-shest-nevernyh-kodov-prosyat-podozhdat](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/06-shest-nevernyh-kodov-prosyat-podozhdat.jpg) [06-shest-nevernyh-kodov-prosyat-podozhdat-ves](iphone/b3-1-s5-5-23-5-24-p-27-krivaya-ssylka/06-shest-nevernyh-kodov-prosyat-podozhdat-ves.jpg) | Код не подошёл \| Код не подошёл \| Код не подошёл \| Код не подошёл \| Слишком много попыток — попробуйте, пожалуйста, через 10 минут \| Слишком много попыток — попробуйте, пожалуйста, через 10 минут \| Слишком много попыток — попробуйте, пожалуйста, через 10 минут |

Сайт сообщал:
- ответ 500: GET /checkout/promo/%25
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- ответ 500: GET /checkout/promo/%E0%A4%A
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ 5-25 5-32 Промокод у второй книги и подарочный код в обычном поле — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-25-5-32-promokod-u-vtoroy-kn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Скидка второй книги больше: код не нужен | ✅ прошёл | 0.9 с | [01-skidka-vtoroy-knigi-bol-she-kod-ne-nuzhe](iphone/b3-1-s5-5-25-5-32-promokod-u-vtoroy-kn/01-skidka-vtoroy-knigi-bol-she-kod-ne-nuzhe.jpg) [01-skidka-vtoroy-knigi-bol-she-kod-ne-nuzhe-ves](iphone/b3-1-s5-5-25-5-32-promokod-u-vtoroy-kn/01-skidka-vtoroy-knigi-bol-she-kod-ne-nuzhe-ves.jpg) | У вас уже скидка больше — оставили её |
| 2 | Подарочный код в поле промокода | ✅ прошёл | 0.9 с | [02-podarochnyy-kod-v-pole-promokoda](iphone/b3-1-s5-5-25-5-32-promokod-u-vtoroy-kn/02-podarochnyy-kod-v-pole-promokoda.jpg) [02-podarochnyy-kod-v-pole-promokoda-ves](iphone/b3-1-s5-5-25-5-32-promokod-u-vtoroy-kn/02-podarochnyy-kod-v-pole-promokoda-ves.jpg) | Это подарочный код. Активировать подарок → |

### ✅ 5-28 5-30 5-31 Подарок 100 % для одной из двух книг — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран подарка: выбор книги | ✅ прошёл | 0.3 с | [01-ekran-podarka-vybor-knigi](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/01-ekran-podarka-vybor-knigi.jpg) [01-ekran-podarka-vybor-knigi-ves](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/01-ekran-podarka-vybor-knigi-ves.jpg) |  |
| 2 | Проверил код | ✅ прошёл | 0.1 с | [02-proveril-kod](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/02-proveril-kod.jpg) [02-proveril-kod-ves](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/02-proveril-kod-ves.jpg) |  |
| 3 | Активировал | ✅ прошёл | 0.2 с | [03-aktiviroval](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/03-aktiviroval.jpg) |  |
| 4 | Заказ 0 ₸ только у выбранной книги | ✅ прошёл | 0.0 с | [04-zakaz-0-tol-ko-u-vybrannoy-knigi](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/04-zakaz-0-tol-ko-u-vybrannoy-knigi.jpg) |  |
| 5 | «Покупки»: заказ на 0 ₸ | ✅ прошёл | 0.1 с | [05-pokupki-zakaz-na-0](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/05-pokupki-zakaz-na-0.jpg) [05-pokupki-zakaz-na-0-ves](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/05-pokupki-zakaz-na-0-ves.jpg) | Язык сайта: Русский ▾ O ← Мои книги КНИГА СЕМЬИ Покупки Все оплаты по книгам, где вы владелец: книга, состав заказа, сумма и чек. Книга «ПР0 вторая iphone 51774202693» Заказ № EU-11 оплачен Оплачен 25 декабря 2026 г. • Цифровая · Стандарт — 14 900 ₸ Скидка: −14 900 ₸ Сумма: 0 ₸ Отправить чек на почту Тариф и покупки книги |
| 6 | Книга уже есть: подарок не тратится | ✅ прошёл | 0.5 с | [06-kniga-uzhe-est-podarok-ne-tratitsya](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/06-kniga-uzhe-est-podarok-ne-tratitsya.jpg) [06-kniga-uzhe-est-podarok-ne-tratitsya-ves](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/06-kniga-uzhe-est-podarok-ne-tratitsya-ves.jpg) |  |
| 7 | Использованный код не подходит | ✅ прошёл | 0.3 с | [07-ispol-zovannyy-kod-ne-podhodit](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/07-ispol-zovannyy-kod-ne-podhodit.jpg) [07-ispol-zovannyy-kod-ne-podhodit-ves](iphone/b3-1-s5-5-28-5-30-5-31-podarok-100-dly/07-ispol-zovannyy-kod-ne-podhodit-ves.jpg) | Код не подошёл |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ❌ 5-35 5-37 5-38 Страница банка, уведомления и сверка — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница банка: 14 900 ₸ | ✅ прошёл | 0.4 с | [01-stranica-banka-14-900](iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka/01-stranica-banka-14-900.jpg) |  |
| 2 | Вернулся без оплаты | ✅ прошёл | 0.2 с | [02-vernulsya-bez-oplaty](iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka/02-vernulsya-bez-oplaty.jpg) [02-vernulsya-bez-oplaty-ves](iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka/02-vernulsya-bez-oplaty-ves.jpg) |  |
| 3 | Оплатил на странице банка | ❌ упал | 30.3 с | [03-oplatil-na-stranice-banka-upal](iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka/03-oplatil-na-stranice-banka-upal.jpg) [03-oplatil-na-stranice-banka-upal-ves](iphone/b3-1-s5-5-35-5-37-5-38-stranica-banka/03-oplatil-na-stranice-banka-upal-ves.jpg) |  |

### ✅ 5-41 5-43 5-47 Чужие роли: не платят, не видят покупок, не возвращают — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | editor: экран оплаты без кнопки | ✅ прошёл | 0.2 с | [01-editor-ekran-oplaty-bez-knopki](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/01-editor-ekran-oplaty-bez-knopki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 роли iphone 51774202693 Оплату делает владелец книги. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | editor: сервер отказал, заказа нет | ✅ прошёл | 0.0 с |  |  |
| 3 | editor: «Покупки» без чужих заказов | ✅ прошёл | 0.1 с | [03-editor-pokupki-bez-chuzhih-zakazov](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/03-editor-pokupki-bez-chuzhih-zakazov.jpg) | Язык сайта: Русский ▾ O ← Мои книги КНИГА СЕМЬИ Покупки Все оплаты по книгам, где вы владелец: книга, состав заказа, сумма и чек. Покупок пока нет. Когда вы оплатите книгу или дополнение, заказ появится здесь. Книги, где вы соавтор или читатель, оплачивает их владелец — его покупок здесь нет. |
| 4 | editor: в кабинете книги нет возврата | ✅ прошёл | 0.1 с | [04-editor-v-kabinete-knigi-net-vozvrata](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/04-editor-v-kabinete-knigi-net-vozvrata.jpg) [04-editor-v-kabinete-knigi-net-vozvrata-ves](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/04-editor-v-kabinete-knigi-net-vozvrata-ves.jpg) |  |
| 5 | viewer: экран оплаты без кнопки | ✅ прошёл | 0.2 с | [05-viewer-ekran-oplaty-bez-knopki](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/05-viewer-ekran-oplaty-bez-knopki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 роли iphone 51774202693 Оплату делает владелец книги. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 6 | viewer: сервер отказал, заказа нет | ✅ прошёл | 0.0 с |  |  |
| 7 | viewer: «Покупки» без чужих заказов | ✅ прошёл | 0.1 с | [07-viewer-pokupki-bez-chuzhih-zakazov](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/07-viewer-pokupki-bez-chuzhih-zakazov.jpg) | Язык сайта: Русский ▾ O ← Мои книги КНИГА СЕМЬИ Покупки Все оплаты по книгам, где вы владелец: книга, состав заказа, сумма и чек. Покупок пока нет. Когда вы оплатите книгу или дополнение, заказ появится здесь. Книги, где вы соавтор или читатель, оплачивает их владелец — его покупок здесь нет. |
| 8 | viewer: в кабинете книги нет возврата | ✅ прошёл | 0.1 с | [08-viewer-v-kabinete-knigi-net-vozvrata](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/08-viewer-v-kabinete-knigi-net-vozvrata.jpg) [08-viewer-v-kabinete-knigi-net-vozvrata-ves](iphone/b3-1-s5-5-41-5-43-5-47-chuzhie-roli-ne/08-viewer-v-kabinete-knigi-net-vozvrata-ves.jpg) |  |

### ✅ 5-51 5-52 5-34 Возврат первой книги с вычетом, потом второй — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Семья видит вычет до заявки | ✅ прошёл | 0.3 с | [01-sem-ya-vidit-vychet-do-zayavki](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/01-sem-ya-vidit-vychet-do-zayavki.jpg) [01-sem-ya-vidit-vychet-do-zayavki-ves](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/01-sem-ya-vidit-vychet-do-zayavki-ves.jpg) |  |
| 2 | Команда без отметки: сначала сумма | ✅ прошёл | 1.6 с | [02-komanda-bez-otmetki-snachala-summa](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/02-komanda-bez-otmetki-snachala-summa.jpg) [02-komanda-bez-otmetki-snachala-summa-ves](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/02-komanda-bez-otmetki-snachala-summa-ves.jpg) | отказ: Заказ № 13 пока не возвращён. Вернём 11920 ₸, удержим 2980 ₸: на столько дешевле куплена вторая книга (заказ № 14). Согласны — отметьте «Скидку проверил» и нажмите ещё раз. |
| 3 | С отметкой: вернули 11 920 ₸ | ✅ прошёл | 1.3 с | [03-s-otmetkoy-vernuli-11-920](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/03-s-otmetkoy-vernuli-11-920.jpg) [03-s-otmetkoy-vernuli-11-920-ves](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/03-s-otmetkoy-vernuli-11-920-ves.jpg) | Заказ № 13: возвращено 11920 ₸ из 14900 ₸, удержана скидка второй книги, права сняты |
| 4 | Вернули вторую: дослали удержанное | ✅ прошёл | 1.3 с | [04-vernuli-vtoruyu-doslali-uderzhannoe](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/04-vernuli-vtoruyu-doslali-uderzhannoe.jpg) [04-vernuli-vtoruyu-doslali-uderzhannoe-ves](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/04-vernuli-vtoruyu-doslali-uderzhannoe-ves.jpg) | Заказ № 14: возврат проведён, права сняты |
| 5 | У семьи в «Покупках» | ✅ прошёл | 0.1 с | [05-u-sem-i-v-pokupkah](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/05-u-sem-i-v-pokupkah.jpg) [05-u-sem-i-v-pokupkah-ves](iphone/b3-1-s5-5-51-5-52-5-34-vozvrat-pervoy/05-u-sem-i-v-pokupkah-ves.jpg) | Язык сайта: Русский ▾ O ← Мои книги КНИГА СЕМЬИ Покупки Все оплаты по книгам, где вы владелец: книга, состав заказа, сумма и чек. Книга «ПР0 вторая iphone 51774202693» Заказ № EU-14 деньги возвращены Оплачен 25 декабря 2026 г. • Цифровая · Стандарт — 14 900 ₸ Скидка: −2 980 ₸ Сумма: 11 920 ₸ Возвращено: 11 920 ₸ Это демо-оплата — деньги не списывались, чека нет. Тариф и покупки книги Книга «ПР0 первая iphone 51774202693» Заказ № EU-13 деньги возвращены Оплачен 25 декабря 2026 г. • Цифровая · Стандарт — 14 900 ₸ Сумма: 14 900 ₸ Возвращено: 14 900 ₸ Это демо-оплата — деньги не списывались, чека  |

### ❌ 6-06 6-07 6-08 6-11 Купил Сказку, снял внука, написал, переписал один раз — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Тариф: сказку можно оформить | ✅ прошёл | 0.5 с | [01-tarif-skazku-mozhno-oformit](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/01-tarif-skazku-mozhno-oformit.jpg) [01-tarif-skazku-mozhno-oformit-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/01-tarif-skazku-mozhno-oformit-ves.jpg) |  |
| 2 | Нажал «Оформить» дважды подряд: одно списание 6 900 ₸ | ✅ прошёл | 0.3 с | [02-nazhal-oformit-dvazhdy-podryad-odno-spis](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/02-nazhal-oformit-dvazhdy-podryad-odno-spis.jpg) [02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/02-nazhal-oformit-dvazhdy-podryad-odno-spis-ves.jpg) | заказов: paid 6900 |
| 3 | Страница сказки: кому и финал | ✅ прошёл | 0.2 с | [03-stranica-skazki-komu-i-final](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/03-stranica-skazki-komu-i-final.jpg) [03-stranica-skazki-komu-i-final-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/03-stranica-skazki-komu-i-final-ves.jpg) |  |
| 4 | Снял галочку с Тимура | ✅ прошёл | 0.1 с | [04-snyal-galochku-s-timura](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/04-snyal-galochku-s-timura.jpg) [04-snyal-galochku-s-timura-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/04-snyal-galochku-s-timura-ves.jpg) |  |
| 5 | Сказка пишется | ✅ прошёл | 0.8 с | [05-skazka-pishetsya](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/05-skazka-pishetsya.jpg) [05-skazka-pishetsya-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/05-skazka-pishetsya-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Рисуем картинки: 4 из 11 СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Алина Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он  |
| 6 | Сказка готова | ✅ прошёл | 4.0 с | [06-skazka-gotova](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/06-skazka-gotova.jpg) [06-skazka-gotova-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/06-skazka-gotova-ves.jpg) |  |
| 7 | 10 страниц, обложка и мораль; посвящение только Алине | ✅ прошёл | 0.0 с | [07-10-stranic-oblozhka-i-moral-posvyascheni](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/07-10-stranic-oblozhka-i-moral-posvyascheni.jpg) [07-10-stranic-oblozhka-i-moral-posvyascheni-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/07-10-stranic-oblozhka-i-moral-posvyascheni-ves.jpg) |  |
| 8 | Листаю до страницы 3 | ✅ прошёл | 1.6 с | [08-listayu-do-stranicy-3](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/08-listayu-do-stranicy-3.jpg) [08-listayu-do-stranicy-3-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/08-listayu-do-stranicy-3-ves.jpg) |  |
| 9 | 6-11 Картинка из набора: «Нарисовать свою» | ❌ упал | 20.5 с | [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal.jpg) [09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/09-6-11-kartinka-iz-nabora-narisovat-svoyu-upal-ves.jpg) | картинка из набора: 200 {"page":2,"image":…,"fallback":false,"notice":null} |
| 10 | Переписать: спрашивает «точно?» | ✅ прошёл | 0.1 с | [10-perepisat-sprashivaet-tochno](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/10-perepisat-sprashivaet-tochno.jpg) [10-perepisat-sprashivaet-tochno-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/10-perepisat-sprashivaet-tochno-ves.jpg) | ырастешь, эту сказку расскажешь уже ты. 10 / 10 ЧЕМУ УЧИТ ЭТА СКАЗКА Кто умеет ждать и делиться, тот нигде не останется один. Конец ← → Скачать PDF · A5 Скачать PDF · A4 PDF — на выбранном языке. Картинки одни на все языки — меняется только текст. Для кого сказка? Отметьте внуков — сказка обратится к ним по имени Алина Тимур Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо. В конце сказать: «эта девочка — твоя бабушка» Поменяли внуков или финал — это попадёт в сказку, если написать её заново. Можно переписать ещё 1 раз — заново и текст, и картинки. Точно написать заново? Эта версия сказки не сохранится. Оставить как есть Да, написать заново ← Сказки и истории К книге семьи |
| 11 | Подтвердил: сказка переписана, права кончились | ✅ прошёл | 3.1 с | [11-podtverdil-skazka-perepisana-prava-konch](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/11-podtverdil-skazka-perepisana-prava-konch.jpg) [11-podtverdil-skazka-perepisana-prava-konch-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/11-podtverdil-skazka-perepisana-prava-konch-ves.jpg) |  |
| 12 | Второй раз нельзя: «эта версия окончательная», кнопки нет | ✅ прошёл | 0.7 с | [12-vtoroy-raz-nel-zya-eta-versiya-okonchate](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/12-vtoroy-raz-nel-zya-eta-versiya-okonchate.jpg) [12-vtoroy-raz-nel-zya-eta-versiya-okonchate-ves](iphone/b3-1-s6-6-06-6-07-6-08-6-11-kupil-skaz/12-vtoroy-raz-nel-zya-eta-versiya-okonchate-ves.jpg) |  |

### ✅ 6-09 Сбой ИИ посреди сказки, «Попробовать ещё раз» — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка не получилась: понятно, что делать | ✅ прошёл | 0.6 с | [01-skazka-ne-poluchilas-ponyatno-chto-delat](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/01-skazka-ne-poluchilas-ponyatno-chto-delat.jpg) [01-skazka-ne-poluchilas-ponyatno-chto-delat-ves](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/01-skazka-ne-poluchilas-ponyatno-chto-delat-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. Для кого сказка? Отметьте внуков — сказка обратится к ним по имени Алина Тимур Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо. В конце сказать: «эта девочка — твоя бабушка» Попробовать ещё раз Сказка не получилась — нажмите «Попробовать ещё раз». ← Сказки и истории К книге семьи |
| 2 | Нажал «Попробовать ещё раз»: сказка готова | ✅ прошёл | 3.2 с | [02-nazhal-poprobovat-esche-raz-skazka-gotov](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/02-nazhal-poprobovat-esche-raz-skazka-gotov.jpg) [02-nazhal-poprobovat-esche-raz-skazka-gotov-ves](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/02-nazhal-poprobovat-esche-raz-skazka-gotov-ves.jpg) |  |
| 3 | Попытка «заново» цела, второй раз не платили | ✅ прошёл | 0.0 с | [03-popytka-zanovo-cela-vtoroy-raz-ne-platil](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/03-popytka-zanovo-cela-vtoroy-raz-ne-platil.jpg) [03-popytka-zanovo-cela-vtoroy-raz-ne-platil-ves](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/03-popytka-zanovo-cela-vtoroy-raz-ne-platil-ves.jpg) | осталось переписываний: 1 |
| 4 | Сбой при «Написать заново»: прежняя сказка на месте, попытка вернулась | ✅ прошёл | 0.5 с | [04-sboy-pri-napisat-zanovo-prezhnyaya-skazk](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/04-sboy-pri-napisat-zanovo-prezhnyaya-skazk.jpg) [04-sboy-pri-napisat-zanovo-prezhnyaya-skazk-ves](iphone/b3-1-s6-6-09-sboy-ii-posredi-skazki-po/04-sboy-pri-napisat-zanovo-prezhnyaya-skazk-ves.jpg) | шаг со сбоем: 409 {"error":"not_ready","message":"Сказка не получилась — нажмите «Попробовать ещё раз»."} |

### ✅ 6-14 6-15 Внук «Белов Яков»: в сказке Яков, экран и PDF одинаковы — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сказка для Якова | ✅ прошёл | 2.3 с | [01-skazka-dlya-yakova](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/01-skazka-dlya-yakova.jpg) [01-skazka-dlya-yakova-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/01-skazka-dlya-yakova-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу ОФОРМЛЕНО · ДЕТЯМ ОТ 4–5 ЛЕТ Сказка Настоящая сказка для детей от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика. 10 страниц с картинками на всю страницу, обложка и мораль. Сказка пишется после оформления. СКАЗКА · 동화 Журавлёнок, который умел ждать Для тебя: Яков Листайте вправо → Обложка Давным-давно у тихой реки жила журавлиная семья. Самым маленьким в ней был Журавлёнок в синем шарфике. Он любил слушать, как шепчет вода, и никуда не спешил. «Кто умеет ждать, тот всё увидит», — говорила мама Журавлиха. 1 / 10 Однаж |
| 2 | Обращение «Яков», не «Белов» | ✅ прошёл | 0.0 с | [02-obraschenie-yakov-ne-belov](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/02-obraschenie-yakov-ne-belov.jpg) [02-obraschenie-yakov-ne-belov-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/02-obraschenie-yakov-ne-belov-ves.jpg) | обращение: Яков |
| 3 | В древе прибавилась внучка: посвящение прежнее, предложили переписать | ✅ прошёл | 3.4 с | [03-v-dreve-pribavilas-vnuchka-posvyaschenie](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/03-v-dreve-pribavilas-vnuchka-posvyaschenie.jpg) [03-v-dreve-pribavilas-vnuchka-posvyaschenie-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/03-v-dreve-pribavilas-vnuchka-posvyaschenie-ves.jpg) |  |
| 4 | PDF: посвящение то же | ✅ прошёл | 0.3 с | [04-pdf-posvyaschenie-to-zhe](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-posvyaschenie-to-zhe.jpg) [04-pdf-posvyaschenie-to-zhe-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-posvyaschenie-to-zhe-ves.jpg) [04-pdf-str-01](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-06.jpg) [04-pdf-str-07](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-07.jpg) [04-pdf-str-08](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-08.jpg) [04-pdf-str-09](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-09.jpg) [04-pdf-str-10](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-10.jpg) [04-pdf-str-11](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-11.jpg) [04-pdf-str-12](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/04-pdf-str-12.jpg) | PDF: страниц 12 |
| 5 | 6-15 Без флага имён: сказка пишется и открывается | ✅ прошёл | 1.3 с | [05-6-15-bez-flaga-imen-skazka-pishetsya-i-o](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/05-6-15-bez-flaga-imen-skazka-pishetsya-i-o.jpg) [05-6-15-bez-flaga-imen-skazka-pishetsya-i-o-ves](iphone/b3-1-s6-6-14-6-15-vnuk-belov-yakov-v-s/05-6-15-bez-flaga-imen-skazka-pishetsya-i-o-ves.jpg) | обращение: Белов |

### ✅ 6-18 6-20 Аудиокнига: нет, оформил, проверил, начал озвучку — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Аудиокниги пока нет | ✅ прошёл | 0.3 с | [01-audioknigi-poka-net](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/01-audioknigi-poka-net.jpg) |  |
| 2 | Экран покупки: 6 900 ₸ | ✅ прошёл | 0.1 с | [02-ekran-pokupki-6-900](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/02-ekran-pokupki-6-900.jpg) [02-ekran-pokupki-6-900-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/02-ekran-pokupki-6-900-ves.jpg) | адрес: /checkout/…/audiobook |
| 3 | Оплатил | ✅ прошёл | 2.2 с | [03-oplatil](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/03-oplatil.jpg) [03-oplatil-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/03-oplatil-ves.jpg) |  |
| 4 | Обе дорожки на экране | ✅ прошёл | 0.2 с | [04-obe-dorozhki-na-ekrane](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/04-obe-dorozhki-na-ekrane.jpg) [04-obe-dorozhki-na-ekrane-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/04-obe-dorozhki-na-ekrane-ves.jpg) |  |
| 5 | «Проверьте перед озвучкой»: кнопка просит отметить | ✅ прошёл | 0.1 с | [05-prover-te-pered-ozvuchkoy-knopka-prosit](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/05-prover-te-pered-ozvuchkoy-knopka-prosit.jpg) [05-prover-te-pered-ozvuchkoy-knopka-prosit-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/05-prover-te-pered-ozvuchkoy-knopka-prosit-ves.jpg) |  |
| 6 | «Прослушать имена» отвечает | ✅ прошёл | 0.0 с | [06-proslushat-imena-otvechaet](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/06-proslushat-imena-otvechaet.jpg) [06-proslushat-imena-otvechaet-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/06-proslushat-imena-otvechaet-ves.jpg) | Диктор читает имена… |
| 7 | Отметил четыре пункта и начал озвучку | ✅ прошёл | 3.0 с | [07-otmetil-chetyre-punkta-i-nachal-ozvuchku](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/07-otmetil-chetyre-punkta-i-nachal-ozvuchku.jpg) [07-otmetil-chetyre-punkta-i-nachal-ozvuchku-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/07-otmetil-chetyre-punkta-i-nachal-ozvuchku-ves.jpg) |  |
| 8 | Все пункты отмечены | ✅ прошёл | 0.0 с | [08-vse-punkty-otmecheny](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/08-vse-punkty-otmecheny.jpg) [08-vse-punkty-otmecheny-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/08-vse-punkty-otmecheny-ves.jpg) |  |
| 9 | После тиков: что стало с «Книгой вслух» | ✅ прошёл | 25.0 с | [09-posle-tikov-chto-stalo-s-knigoy-vsluh](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/09-posle-tikov-chto-stalo-s-knigoy-vsluh.jpg) [09-posle-tikov-chto-stalo-s-knigoy-vsluh-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/09-posle-tikov-chto-stalo-s-knigoy-vsluh-ves.jpg) | B: queued, A: ready; [{"track":"A","status":"ready","error":null,"chapters_done":4,"chapters_total":4},{"track":"B","status":"queued","error":"wait_book","chapters_done":0,"chapters_total":0}] |
| 10 | Второй раз подтверждать не нужно | ✅ прошёл | 0.0 с | [10-vtoroy-raz-podtverzhdat-ne-nuzhno](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/10-vtoroy-raz-podtverzhdat-ne-nuzhno.jpg) [10-vtoroy-raz-podtverzhdat-ne-nuzhno-ves](iphone/b3-1-s6-6-18-6-20-audiokniga-net-oform/10-vtoroy-raz-podtverzhdat-ne-nuzhno-ves.jpg) |  |

### ✅ 6-29 Соавтор и читатель: слушают, не подтверждают и не покупают — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Соавтор: аудиокнига | ✅ прошёл | 0.4 с | [01-soavtor-audiokniga](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/01-soavtor-audiokniga.jpg) [01-soavtor-audiokniga-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/01-soavtor-audiokniga-ves.jpg) |  |
| 2 | Соавтор: нет кнопок проверить, купить, отозвать | ✅ прошёл | 0.0 с | [02-soavtor-net-knopok-proverit-kupit-otozva](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/02-soavtor-net-knopok-proverit-kupit-otozva.jpg) [02-soavtor-net-knopok-proverit-kupit-otozva-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/02-soavtor-net-knopok-proverit-kupit-otozva-ves.jpg) |  |
| 3 | Соавтор: адреса и сервер отказывают | ✅ прошёл | 0.3 с | [03-soavtor-adresa-i-server-otkazyvayut](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/03-soavtor-adresa-i-server-otkazyvayut.jpg) [03-soavtor-adresa-i-server-otkazyvayut-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/03-soavtor-adresa-i-server-otkazyvayut-ves.jpg) | Соавтор: {"подтвердить":403,"купить":403,"отозвать":403}; экран проверки: 200 В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский Ждём книгу: соберём, к |
| 4 | Соавтор: экран покупки | ✅ прошёл | 0.2 с | [04-soavtor-ekran-pokupki](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/04-soavtor-ekran-pokupki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 аудио для родных iphone 51774202693 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как  |
| 5 | Читатель: аудиокнига | ✅ прошёл | 0.4 с | [05-chitatel-audiokniga](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/05-chitatel-audiokniga.jpg) [05-chitatel-audiokniga-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/05-chitatel-audiokniga-ves.jpg) |  |
| 6 | Читатель: нет кнопок проверить, купить, отозвать | ✅ прошёл | 0.0 с | [06-chitatel-net-knopok-proverit-kupit-otozv](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/06-chitatel-net-knopok-proverit-kupit-otozv.jpg) [06-chitatel-net-knopok-proverit-kupit-otozv-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/06-chitatel-net-knopok-proverit-kupit-otozv-ves.jpg) |  |
| 7 | Читатель: адреса и сервер отказывают | ✅ прошёл | 0.3 с | [07-chitatel-adresa-i-server-otkazyvayut](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/07-chitatel-adresa-i-server-otkazyvayut.jpg) [07-chitatel-adresa-i-server-otkazyvayut-ves](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/07-chitatel-adresa-i-server-otkazyvayut-ves.jpg) | Читатель: {"подтвердить":403,"купить":403,"отозвать":403}; экран проверки: 200 В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ O ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский Ждём книгу: соберём, к |
| 8 | Читатель: экран покупки | ✅ прошёл | 0.1 с | [08-chitatel-ekran-pokupki](iphone/b3-1-s6-6-29-soavtor-i-chitatel-slusha/08-chitatel-ekran-pokupki.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец ПР0 аудио для родных iphone 51774202693 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как  |

### ✅ 6-31 Аудиокнига с выключенным флагом — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Страница аудиокниги: книга | ✅ прошёл | 0.3 с | [01-stranica-audioknigi-kniga](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/01-stranica-audioknigi-kniga.jpg) [01-stranica-audioknigi-kniga-ves](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/01-stranica-audioknigi-kniga-ves.jpg) | адрес: /f/… |
| 2 | Покупка: тоже нет | ✅ прошёл | 0.2 с | [02-pokupka-tozhe-net](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/02-pokupka-tozhe-net.jpg) [02-pokupka-tozhe-net-ves](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/02-pokupka-tozhe-net-ves.jpg) | адрес: /checkout/…/plan |
| 3 | Ссылка родным: такой страницы нет | ✅ прошёл | 0.1 с | [03-ssylka-rodnym-takoy-stranicy-net](iphone/b3-1-s6-6-31-audiokniga-s-vyklyuchenny/03-ssylka-rodnym-takoy-stranicy-net.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 6-33 6-34 Голоса семьи: ссылка с экрана, родной записал голос — iPhone, вертикально

Роль: родные-голос · папка `iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Голоса семьи: ссылки ещё нет | ✅ прошёл | 0.3 с | [01-golosa-sem-i-ssylki-esche-net](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/01-golosa-sem-i-ssylki-esche-net.jpg) [01-golosa-sem-i-ssylki-esche-net-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/01-golosa-sem-i-ssylki-esche-net-ves.jpg) |  |
| 2 | Получил ссылку, скопировал | ✅ прошёл | 0.9 с | [02-poluchil-ssylku-skopiroval](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/02-poluchil-ssylku-skopiroval.jpg) [02-poluchil-ssylku-skopiroval-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/02-poluchil-ssylku-skopiroval-ves.jpg) |  |
| 3 | Родной открыл ссылку | ✅ прошёл | 0.4 с | [03-rodnoy-otkryl-ssylku](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/03-rodnoy-otkryl-ssylku.jpg) [03-rodnoy-otkryl-ssylku-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/03-rodnoy-otkryl-ssylku-ves.jpg) |  |
| 4 | Без имени и согласия к записи не пускают | ✅ прошёл | 0.0 с | [04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay.jpg) [04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/04-bez-imeni-i-soglasiya-k-zapisi-ne-puskay-ves.jpg) | Чтобы начать запись, напишите имя, выберите, кем приходитесь, и отметьте согласие. |
| 5 | Имя, кем приходится, согласие | ✅ прошёл | 0.2 с | [05-imya-kem-prihoditsya-soglasie](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/05-imya-kem-prihoditsya-soglasie.jpg) [05-imya-kem-prihoditsya-soglasie-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/05-imya-kem-prihoditsya-soglasie-ves.jpg) |  |
| 6 | Записал 8 секунд | ✅ прошёл | 8.9 с | [06-zapisal-8-sekund](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/06-zapisal-8-sekund.jpg) [06-zapisal-8-sekund-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/06-zapisal-8-sekund-ves.jpg) |  |
| 7 | «Спасибо! Ваш голос в книге» | ✅ прошёл | 0.4 с | [07-spasibo-vash-golos-v-knige](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/07-spasibo-vash-golos-v-knige.jpg) [07-spasibo-vash-golos-v-knige-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/07-spasibo-vash-golos-v-knige-ves.jpg) |  |
| 8 | Семья видит голос Алии, внучки | ✅ прошёл | 0.4 с | [08-sem-ya-vidit-golos-alii-vnuchki](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/08-sem-ya-vidit-golos-alii-vnuchki.jpg) [08-sem-ya-vidit-golos-alii-vnuchki-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/08-sem-ya-vidit-golos-alii-vnuchki-ves.jpg) |  |
| 9 | 6-33 Сделал новую ссылку | ❌ упал | 0.1 с | [09-6-33-sdelal-novuyu-ssylku-upal](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/09-6-33-sdelal-novuyu-ssylku-upal.jpg) [09-6-33-sdelal-novuyu-ssylku-upal-ves](iphone/b3-1-s6-6-33-6-34-golosa-sem-i-ssylka/09-6-33-sdelal-novuyu-ssylku-upal-ves.jpg) |  |

### ✅ 6-39 6-48 Читатель и соавтор: голоса и вопросы родных — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Читатель: голоса семьи | ✅ прошёл | 0.4 с | [01-chitatel-golosa-sem-i](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/01-chitatel-golosa-sem-i.jpg) |  |
| 2 | Читатель: ни ссылки, ни «Убрать» | ✅ прошёл | 0.0 с | [02-chitatel-ni-ssylki-ni-ubrat](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/02-chitatel-ni-ssylki-ni-ubrat.jpg) | ссылка 403, убрать 403 |
| 3 | Читатель: «Внуки спрашивают» закрыты | ✅ прошёл | 0.2 с | [03-chitatel-vnuki-sprashivayut-zakryty](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/03-chitatel-vnuki-sprashivayut-zakryty.jpg) | страница 200: В Книга: Вымышленная Мария ▾ Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — е; сервер: 403, 403 |
| 4 | Читатель: в меню книги | ✅ прошёл | 0.4 с | [04-chitatel-v-menyu-knigi](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/04-chitatel-v-menyu-knigi.jpg) [04-chitatel-v-menyu-knigi-ves](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/04-chitatel-v-menyu-knigi-ves.jpg) | есть «Внуки спрашивают»: 0 |
| 5 | Соавтор: голоса семьи | ✅ прошёл | 0.4 с | [05-soavtor-golosa-sem-i](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/05-soavtor-golosa-sem-i.jpg) [05-soavtor-golosa-sem-i-ves](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/05-soavtor-golosa-sem-i-ves.jpg) |  |
| 6 | Соавтор: «Внуки спрашивают» закрыты | ✅ прошёл | 0.3 с | [06-soavtor-vnuki-sprashivayut-zakryty](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/06-soavtor-vnuki-sprashivayut-zakryty.jpg) | страница 200: В Книга: Вымышленная Мария ▾ Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — е; сервер: 403, 403 |
| 7 | Соавтор: в меню книги | ✅ прошёл | 0.3 с | [07-soavtor-v-menyu-knigi](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/07-soavtor-v-menyu-knigi.jpg) [07-soavtor-v-menyu-knigi-ves](iphone/b3-1-s6-6-39-6-48-chitatel-i-soavtor-g/07-soavtor-v-menyu-knigi-ves.jpg) | есть «Внуки спрашивают»: 0 |

### ✅ 6-43 6-45 6-46 6-47 Внук задал вопрос, подсказки, трудная тема, убрать и вернуть — iPhone, вертикально

Роль: родные-вопрос · папка `iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Семья: ссылка для вопросов, скопировал | ✅ прошёл | 1.1 с | [01-sem-ya-ssylka-dlya-voprosov-skopiroval](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/01-sem-ya-ssylka-dlya-voprosov-skopiroval.jpg) [01-sem-ya-ssylka-dlya-voprosov-skopiroval-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/01-sem-ya-ssylka-dlya-voprosov-skopiroval-ves.jpg) |  |
| 2 | Внук открыл ссылку | ✅ прошёл | 0.5 с | [02-vnuk-otkryl-ssylku](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/02-vnuk-otkryl-ssylku.jpg) |  |
| 3 | 6-46 Очень короткий: подсказка, текст на месте | ✅ прошёл | 0.2 с | [03-6-46-ochen-korotkiy-podskazka-tekst-na-m](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/03-6-46-ochen-korotkiy-podskazka-tekst-na-m.jpg) [03-6-46-ochen-korotkiy-podskazka-tekst-na-m-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/03-6-46-ochen-korotkiy-podskazka-tekst-na-m-ves.jpg) | Вопрос получился совсем коротким. Напишите хотя бы пару слов. |
| 4 | 6-46 Со ссылкой: подсказка, текст на месте | ✅ прошёл | 0.2 с | [04-6-46-so-ssylkoy-podskazka-tekst-na-meste](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/04-6-46-so-ssylkoy-podskazka-tekst-na-meste.jpg) [04-6-46-so-ssylkoy-podskazka-tekst-na-meste-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/04-6-46-so-ssylkoy-podskazka-tekst-na-meste-ves.jpg) | В вопросе не нужны ссылки, почта и телефоны. Уберите их, пожалуйста. |
| 5 | 6-46 С телефоном: подсказка, текст на месте | ✅ прошёл | 0.1 с | [05-6-46-s-telefonom-podskazka-tekst-na-mest](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/05-6-46-s-telefonom-podskazka-tekst-na-mest.jpg) [05-6-46-s-telefonom-podskazka-tekst-na-mest-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/05-6-46-s-telefonom-podskazka-tekst-na-mest-ves.jpg) | В вопросе не нужны ссылки, почта и телефоны. Уберите их, пожалуйста. |
| 6 | 6-46 Возраст 0: подсказка, текст на месте | ✅ прошёл | 0.2 с | [06-6-46-vozrast-0-podskazka-tekst-na-meste](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/06-6-46-vozrast-0-podskazka-tekst-na-meste.jpg) [06-6-46-vozrast-0-podskazka-tekst-na-meste-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/06-6-46-vozrast-0-podskazka-tekst-na-meste-ves.jpg) | Возраст — числом от 1 до 120, или оставьте поле пустым. |
| 7 | 6-46 Пустой и длиннее 300 знаков | ✅ прошёл | 0.2 с | [07-6-46-pustoy-i-dlinnee-300-znakov](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/07-6-46-pustoy-i-dlinnee-300-znakov.jpg) [07-6-46-pustoy-i-dlinnee-300-znakov-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/07-6-46-pustoy-i-dlinnee-300-znakov-ves.jpg) | в поле осталось знаков: 300; 320 знаков запросом: 400 {"error":"long","message":"Вопрос получился длинным. Сократите его, пожалуйста, до 300 знаков."} |
| 8 | 6-43 «Спасибо! Вопрос отправлен.» | ✅ прошёл | 0.7 с | [08-6-43-spasibo-vopros-otpravlen](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/08-6-43-spasibo-vopros-otpravlen.jpg) |  |
| 9 | 6-47 Трудная тема: мягкий ответ | ✅ прошёл | 0.2 с | [09-6-47-trudnaya-tema-myagkiy-otvet](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/09-6-47-trudnaya-tema-myagkiy-otvet.jpg) | Спасибо! Вопрос отправлен. Тема непростая: в разговоре он не прозвучит сам, семья увидит его в списке. Задать ещё вопрос |
| 10 | Семья: подпись и состояния | ✅ прошёл | 0.2 с | [10-sem-ya-podpis-i-sostoyaniya](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/10-sem-ya-podpis-i-sostoyaniya.jpg) [10-sem-ya-podpis-i-sostoyaniya-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/10-sem-ya-podpis-i-sostoyaniya-ves.jpg) | рашивают Отправьте эту ссылку родным: внукам, детям, племянникам. Их вопросы прозвучат в разговоре ближе к концу, а ответы войдут в книгу. ССЫЛКА ДЛЯ ВОПРОСОВ Скопировать ссылку Сделать новую ссылку Старая ссылка перестанет работать, присланные вопросы останутся. ВОПРОСЫ «Кто из близких умер на войне и как это было?» спрашивает Тимур, 12 → Вымышленная Трудная тема — сам не прозвучит Убрать «Какая игрушка была у тебя любимой в детстве?» спрашивает Аня, 9 → Вымышленная Прозвучит в разговоре Убрать |
| 11 | 6-45 Убрал вопрос | ✅ прошёл | 0.1 с | [11-6-45-ubral-vopros](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/11-6-45-ubral-vopros.jpg) [11-6-45-ubral-vopros-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/11-6-45-ubral-vopros-ves.jpg) |  |
| 12 | Вернул вопрос | ✅ прошёл | 0.1 с | [12-vernul-vopros](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/12-vernul-vopros.jpg) [12-vernul-vopros-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/12-vernul-vopros-ves.jpg) |  |
| 13 | Сделал новую ссылку | ✅ прошёл | 0.2 с | [13-sdelal-novuyu-ssylku](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/13-sdelal-novuyu-ssylku.jpg) [13-sdelal-novuyu-ssylku-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/13-sdelal-novuyu-ssylku-ves.jpg) |  |
| 14 | Старая ссылка не работает | ✅ прошёл | 0.1 с | [14-staraya-ssylka-ne-rabotaet](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/14-staraya-ssylka-ne-rabotaet.jpg) | 200: Задайте вопрос рассказчику Ссылка для вопросов не подходит. Попросите у семьи новую. |
| 15 | 6-46 Двадцать первый вопрос | ✅ прошёл | 0.7 с | [15-6-46-dvadcat-pervyy-vopros](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/15-6-46-dvadcat-pervyy-vopros.jpg) [15-6-46-dvadcat-pervyy-vopros-ves](iphone/b3-1-s6-6-43-6-45-6-46-6-47-vnuk-zadal/15-6-46-dvadcat-pervyy-vopros-ves.jpg) | 19-й: 409 {"error":"limit","message":"Вопросов уже много. Когда рассказчик ответит на них, можно будет прислать новые."} |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ 6-46 Форма вопроса по-казахски и корейски — iPhone, вертикально

Роль: родные-вопрос · папка `iphone/b3-1-s6-6-46-forma-voprosa-po-kazahski`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Форма на kk | ✅ прошёл | 0.2 с | [01-forma-na-kk](iphone/b3-1-s6-6-46-forma-voprosa-po-kazahski/01-forma-na-kk.jpg) [01-forma-na-kk-ves](iphone/b3-1-s6-6-46-forma-voprosa-po-kazahski/01-forma-na-kk-ves.jpg) | ОТБАСЫ КІТАБЫ Сұрақ қойыңыз: Вымышленная Сіздің сұрағыңыз әңгіменің соңына қарай қойылады. Жауап кітаптағы «Немерелер сұрайды» тарауына әңгімешінің өз сөзімен енеді. Бұл сілтеме арқылы тек сұрақ қоюға |
| 2 | Форма на ko | ✅ прошёл | 0.1 с | [02-forma-na-ko](iphone/b3-1-s6-6-46-forma-voprosa-po-kazahski/02-forma-na-ko.jpg) | 가족의 책 질문하기: Вымышленная 질문은 대화가 끝나갈 무렵에 전해져요. 대답은 책의 「손주들이 묻습니다」 장에 들려주신 그대로 실려요. 이 링크로는 질문만 보낼 수 있어요. 책과 이야기는 열리지 않아요. 질문 이름 나이 (원하시면) 질문 보내기 |
