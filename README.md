# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51849776456
- **Место:** mock
- **Версия продукта:** 2230b6d
- **Сценарии с ветки:** z6/f10-progon-partiy
- **Сценарий × устройство:** 43, прошло 38, не прошло 5

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| /start: лист «Книга для внуков» — 1 / 2 касания и превью разворота | iphone | 3. Готовый тест упал | Error: expect(locator).toBeVisible() failed Locator: getByTestId('sheet-book-any') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/n1-start-start-list-kniga-dlya-vnukov-1-popytka-2/03-gotovyy-test-upal-upal.jpg |
| голоса семьи: ссылка, согласие, запись, удаление своей записи, права ссылки | iphone | 1. Готовый тест упал | Error: expect(locator).toBeVisible() failed Locator: getByTestId('voice-record') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-g5-golosa-sem-i-ssylka-soglasie-z-popytka-2/01-gotovyy-test-upal-upal.jpg |
| заплатили раньше подтверждения: разница вернулась зачётом на дополнение — один раз | iphone | — | упал до первого шага или между шагами | iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2 |
| путь платящей семьи: книга → интервью → глава → оплаты и допы → вторая книга → кабинет → админка | iphone | 1. Готовый тест упал | Error: expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in-popytka-2/01-gotovyy-test-upal-upal.jpg |
| цена до и после «Да, это наши»: на экране и в заказе одна сумма | iphone | 7. Готовый тест упал | Test timeout of 480000ms exceeded. | iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/07-gotovyy-test-upal-upal.jpg |

## Все шаги

### ✅ «Позже» на /start → на странице книги «Сделать меня владельцем» → кабинет — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('owner-banner-claim').getByRole('link', { name:  | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-owner-bann](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/04-ekran-pered-click-getbytestid-owner-bann.jpg) [04-ekran-pered-click-getbytestid-owner-bann-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/04-ekran-pered-click-getbytestid-owner-bann-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/05-ekran-pered-click-getbytestid-auth-send.jpg) [05-ekran-pered-click-getbytestid-auth-send-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/05-ekran-pered-click-getbytestid-auth-send-ves.jpg) |  |
| 6 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/06-ekran-pered-goto-f.jpg) [06-ekran-pered-goto-f-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/06-ekran-pered-goto-f-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ «Покупки»: чек отправлен; повтор сразу — «Чек уже отправлен, проверьте почту и папку «Спам»» — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-pokupki-chek-otpravlen-povtor`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account/orders | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account-orders](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/03-ekran-pered-goto-account-orders.jpg) [03-ekran-pered-goto-account-orders-ves](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/03-ekran-pered-goto-account-orders-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('orders-row').filter({ hasText: 'Чек дважды ipho | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-orders-row](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/04-ekran-pered-click-getbytestid-orders-row.jpg) [04-ekran-pered-click-getbytestid-orders-row-ves](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/04-ekran-pered-click-getbytestid-orders-row-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('orders-row').filter({ hasText: 'Чек дважды ipho | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-orders-row](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/05-ekran-pered-click-getbytestid-orders-row.jpg) [05-ekran-pered-click-getbytestid-orders-row-ves](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/05-ekran-pered-click-getbytestid-orders-row-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ «Рецепт семьи»: приглашение → вопросы голосом → карточка → пункт оглавления (390 / 768) — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g5-recept-sem-i-priglashenie-vopr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('recipe-begin') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-recipe-beg](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/01-ekran-pered-click-getbytestid-recipe-beg.jpg) |  |
| 2 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [02-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/02-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 3 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/03-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 4 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [04-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/04-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/05-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 6 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [06-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/06-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 7 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [07-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/07-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 8 | Экран перед «click» getByTestId('recipe-to-book') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-recipe-to](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/08-ekran-pered-click-getbytestid-recipe-to.jpg) [08-ekran-pered-click-getbytestid-recipe-to-ves](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/08-ekran-pered-click-getbytestid-recipe-to-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('toc-recipes') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-toc-recipe](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/09-ekran-pered-click-getbytestid-toc-recipe.jpg) [09-ekran-pered-click-getbytestid-toc-recipe-ves](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/09-ekran-pered-click-getbytestid-toc-recipe-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('recipe-hide') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-recipe-hid](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/10-ekran-pered-click-getbytestid-recipe-hid.jpg) [10-ekran-pered-click-getbytestid-recipe-hid-ves](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/10-ekran-pered-click-getbytestid-recipe-hid-ves.jpg) |  |
| 11 | Экран перед «goto» /f/…/recipes | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-f-recipes](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/11-ekran-pered-goto-f-recipes.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/12-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ «Сообщить о проблеме»: строка в feedback (админка «Операции») и событие, без текста в боте — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-soobschit-o-probleme-stroka-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('feedback-open') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-feedback-o](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/01-ekran-pered-click-getbytestid-feedback-o.jpg) [01-ekran-pered-click-getbytestid-feedback-o-ves](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/01-ekran-pered-click-getbytestid-feedback-o-ves.jpg) |  |
| 2 | Экран перед «check» getByRole('radio', { name: 'Не открывается или зависает' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbyrole-radio-name-n](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/02-ekran-pered-check-getbyrole-radio-name-n.jpg) [02-ekran-pered-check-getbyrole-radio-name-n-ves](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/02-ekran-pered-check-getbyrole-radio-name-n-ves.jpg) |  |
| 3 | Экран перед «goto» /admin/feedback | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin-feedback](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/03-ekran-pered-goto-admin-feedback.jpg) [03-ekran-pered-goto-admin-feedback-ves](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/03-ekran-pered-goto-admin-feedback-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «goto» /admin/feedback | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-admin-feedback](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/05-ekran-pered-goto-admin-feedback.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/06-konec-gotovogo-testa.jpg) |  |

### ✅ /listen v3: тёмный экран, кнопка голоса ≥ 72 px, без шрифта интерфейса — 390 / 768 / 1440 — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-record](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/04-ekran-pered-goto-record.jpg) [04-ekran-pered-goto-record-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/04-ekran-pered-goto-record-ves.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/05-ekran-pered-setinputfiles-locator-input.jpg) [05-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/05-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «goto» /f/…/chapter/roots | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-f-chapter-roots](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/07-ekran-pered-goto-f-chapter-roots.jpg) [07-ekran-pered-goto-f-chapter-roots-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/07-ekran-pered-goto-f-chapter-roots-ves.jpg) |  |
| 8 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [08-ekran-pered-reload-object-object](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/08-ekran-pered-reload-object-object.jpg) |  |
| 9 | Экран перед «click» locator('main a[href^="/chapter/"]').first() | ✅ прошёл | 0.0 с | [09-ekran-pered-click-locator-main-a-href-ch](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/09-ekran-pered-click-locator-main-a-href-ch.jpg) [09-ekran-pered-click-locator-main-a-href-ch-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/09-ekran-pered-click-locator-main-a-href-ch-ves.jpg) |  |
| 10 | Экран перед «goto» http://localhost:3000/listen/<ссылка> | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-http-localhost-3000-lis](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/10-ekran-pered-goto-http-localhost-3000-lis.jpg) [10-ekran-pered-goto-http-localhost-3000-lis-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/10-ekran-pered-goto-http-localhost-3000-lis-ves.jpg) |  |
| 11 | Экран перед «goto» http://localhost:3000/listen/<ссылка> | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-http-localhost-3000-lis](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/11-ekran-pered-goto-http-localhost-3000-lis.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/12-konec-gotovogo-testa.jpg) |  |

### ✅ /start с почтой: код сразу после создания → владелец; гостевая ссылка работает и видит «появился владелец» — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/03-ekran-pered-goto-account.jpg) [03-ekran-pered-goto-account-ves](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/03-ekran-pered-goto-account-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('account-books').getByRole('link', { name: 'Откр | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-account-bo](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/04-ekran-pered-click-getbytestid-account-bo.jpg) [04-ekran-pered-click-getbytestid-account-bo-ves](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/04-ekran-pered-click-getbytestid-account-bo-ves.jpg) |  |
| 5 | Экран перед «goto» /account/claim/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-account-claim](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/05-ekran-pered-goto-account-claim.jpg) [05-ekran-pered-goto-account-claim-ves](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/05-ekran-pered-goto-account-claim-ves.jpg) |  |
| 6 | Экран перед «goto» /account/claim/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-account-claim](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/06-ekran-pered-goto-account-claim.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/07-konec-gotovogo-testa-ves.jpg) |  |

### ❌ /start: лист «Книга для внуков» — 1 / 2 касания и превью разворота — iPhone, вертикально

Роль: владелец · папка `iphone/n1-start-start-list-kniga-dlya-vnukov-1`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/n1-start-start-list-kniga-dlya-vnukov-1/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-row-book-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-row](iphone/n1-start-start-list-kniga-dlya-vnukov-1/02-ekran-pered-click-getbytestid-start-row.jpg) [02-ekran-pered-click-getbytestid-start-row-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/02-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](iphone/n1-start-start-list-kniga-dlya-vnukov-1/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ /start: лист «Книга для внуков» — 1 / 2 касания и превью разворота — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/n1-start-start-list-kniga-dlya-vnukov-1-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/n1-start-start-list-kniga-dlya-vnukov-1-popytka-2/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1-popytka-2/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-row-book-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-row](iphone/n1-start-start-list-kniga-dlya-vnukov-1-popytka-2/02-ekran-pered-click-getbytestid-start-row.jpg) [02-ekran-pered-click-getbytestid-start-row-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1-popytka-2/02-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](iphone/n1-start-start-list-kniga-dlya-vnukov-1-popytka-2/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1-popytka-2/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ аудиокнига до покупки: пустой экран, ручки без файлов, чужая подпись — 404 — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g5-audiokniga-do-pokupki-pustoy-e`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /listen/audiobook/00000000…?s=AAA | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-listen-audiobook-000000](iphone/b3-1-g5-audiokniga-do-pokupki-pustoy-e/01-ekran-pered-goto-listen-audiobook-000000.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g5-audiokniga-do-pokupki-pustoy-e/02-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ версии книги: «Корни» → стена с тремя версиями → Короткая → «Глава N из 5» → апгрейд — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-versii-knigi-korni-stena-s-tre`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-record](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/01-ekran-pered-goto-record.jpg) [01-ekran-pered-goto-record-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/01-ekran-pered-goto-record-ves.jpg) |  |
| 2 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [02-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/02-ekran-pered-setinputfiles-locator-input.jpg) [02-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/02-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [04-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/04-ekran-pered-setinputfiles-locator-input.jpg) [04-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/04-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [06-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/06-ekran-pered-setinputfiles-locator-input.jpg) [06-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/06-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [08-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/08-ekran-pered-setinputfiles-locator-input.jpg) [08-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/08-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [10-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/10-ekran-pered-setinputfiles-locator-input.jpg) [10-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/10-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [12-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/12-ekran-pered-setinputfiles-locator-input.jpg) [12-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/12-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 13 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/13-ekran-pered-click-getbyrole-button-name.jpg) [13-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/13-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 14 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [14-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/14-ekran-pered-setinputfiles-locator-input.jpg) [14-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/14-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/15-konec-gotovogo-testa-ves.jpg) |  |

### ✅ версия и оплата на одном экране, 1280 px — iPhone, вертикально

Роль: владелец · папка `iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('checkout-fold-print').locator('summary') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-checkout-f](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/01-ekran-pered-click-getbytestid-checkout-f.jpg) [01-ekran-pered-click-getbytestid-checkout-f-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/01-ekran-pered-click-getbytestid-checkout-f-ves.jpg) |  |
| 2 | Экран перед «check» locator('input[name="plan"][value="digital-1"]') | ✅ прошёл | 0.0 с | [02-ekran-pered-check-locator-input-name-pla](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/02-ekran-pered-check-locator-input-name-pla.jpg) [02-ekran-pered-check-locator-input-name-pla-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/02-ekran-pered-check-locator-input-name-pla-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('checkout-fold-codes').locator('summary') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-checkout-f](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/03-ekran-pered-click-getbytestid-checkout-f.jpg) [03-ekran-pered-click-getbytestid-checkout-f-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/03-ekran-pered-click-getbytestid-checkout-f-ves.jpg) |  |
| 4 | Экран перед «click» locator('#community-code + button') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-community-code](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/04-ekran-pered-click-locator-community-code.jpg) [04-ekran-pered-click-locator-community-code-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/04-ekran-pered-click-locator-community-code-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-checkout-p](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/05-ekran-pered-click-getbytestid-checkout-p.jpg) [05-ekran-pered-click-getbytestid-checkout-p-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/05-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 6 | Экран перед «goto» /checkout/…?from=book | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-checkout-from-book](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/06-ekran-pered-goto-checkout-from-book.jpg) [06-ekran-pered-goto-checkout-from-book-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/06-ekran-pered-goto-checkout-from-book-ves.jpg) |  |
| 7 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-checkout](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/07-ekran-pered-goto-checkout.jpg) [07-ekran-pered-goto-checkout-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/07-ekran-pered-goto-checkout-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/08-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ внуки спрашивают: форма родных, «Убрать», вопрос в интервью с подписью — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» locator('[data-kin-form]').locator('button[type="submit"]') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-locator-data-kin-form](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/01-ekran-pered-click-locator-data-kin-form.jpg) |  |
| 2 | Экран перед «goto» /f/…/kin | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-f-kin](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/02-ekran-pered-goto-f-kin.jpg) |  |
| 3 | Экран перед «click» locator('[data-kin-row]').filter({ hasText: 'Какой у вас был | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-kin-row-f](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/03-ekran-pered-click-locator-data-kin-row-f.jpg) [03-ekran-pered-click-locator-data-kin-row-f-ves](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/03-ekran-pered-click-locator-data-kin-row-f-ves.jpg) |  |
| 4 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-record](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/04-ekran-pered-goto-record.jpg) [04-ekran-pered-goto-record-ves](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/04-ekran-pered-goto-record-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ вошедший → кружок → меню → «Покупки» → чек на почту; «Настройки» → имя → буква в кружке — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-f](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/03-ekran-pered-goto-f.jpg) [03-ekran-pered-goto-f-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/03-ekran-pered-goto-f-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('site-header-v3').getByTestId('account-nav-avata | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-site-heade](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/04-ekran-pered-click-getbytestid-site-heade.jpg) [04-ekran-pered-click-getbytestid-site-heade-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/04-ekran-pered-click-getbytestid-site-heade-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('site-header-v3').getByTestId('account-nav-menu' | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-site-heade](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/05-ekran-pered-click-getbytestid-site-heade.jpg) [05-ekran-pered-click-getbytestid-site-heade-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/05-ekran-pered-click-getbytestid-site-heade-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('orders-row').filter({ hasText: 'Шапка владельца | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-orders-row](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/06-ekran-pered-click-getbytestid-orders-row.jpg) [06-ekran-pered-click-getbytestid-orders-row-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/06-ekran-pered-click-getbytestid-orders-row-ves.jpg) |  |
| 7 | Экран перед «goto» /account/settings | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-account-settings](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/07-ekran-pered-goto-account-settings.jpg) [07-ekran-pered-goto-account-settings-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/07-ekran-pered-goto-account-settings-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('settings-name-save') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-settings-n](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/08-ekran-pered-click-getbytestid-settings-n.jpg) [08-ekran-pered-click-getbytestid-settings-n-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/08-ekran-pered-click-getbytestid-settings-n-ves.jpg) |  |
| 9 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-f](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/09-ekran-pered-goto-f.jpg) [09-ekran-pered-goto-f-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/09-ekran-pered-goto-f-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('account-nav-avatar') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-account-na](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/10-ekran-pered-click-getbytestid-account-na.jpg) [10-ekran-pered-click-getbytestid-account-na-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/10-ekran-pered-click-getbytestid-account-na-ves.jpg) |  |
| 11 | Экран перед «click» getByTestId('account-nav-logout') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-account-na](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/11-ekran-pered-click-getbytestid-account-na.jpg) [11-ekran-pered-click-getbytestid-account-na-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/11-ekran-pered-click-getbytestid-account-na-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/12-konec-gotovogo-testa-ves.jpg) |  |

### ✅ вход по коду: /login → код → кабинет → выход — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «click» getByTestId('account-logout') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-account-lo](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/02-ekran-pered-click-getbytestid-account-lo.jpg) [02-ekran-pered-click-getbytestid-account-lo-ves](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/02-ekran-pered-click-getbytestid-account-lo-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('account-logout') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-account-lo](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/03-ekran-pered-click-getbytestid-account-lo.jpg) [03-ekran-pered-click-getbytestid-account-lo-ves](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/03-ekran-pered-click-getbytestid-account-lo-ves.jpg) |  |
| 4 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-account](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/04-ekran-pered-goto-account.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/05-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ❌ голоса семьи: ссылка, согласие, запись, удаление своей записи, права ссылки — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g5-golosa-sem-i-ssylka-soglasie-z`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g5-golosa-sem-i-ssylka-soglasie-z/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g5-golosa-sem-i-ssylka-soglasie-z/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ голоса семьи: ссылка, согласие, запись, удаление своей записи, права ссылки — iPhone, вертикально, попытка 2

Роль: семья · папка `iphone/b3-1-g5-golosa-sem-i-ssylka-soglasie-z-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g5-golosa-sem-i-ssylka-soglasie-z-popytka-2/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g5-golosa-sem-i-ssylka-soglasie-z-popytka-2/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ гость → «Сохранить книгу» → почта и код → книга в «Мои книги»; на экране записи двери нет — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-record](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/04-ekran-pered-goto-record.jpg) [04-ekran-pered-goto-record-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/04-ekran-pered-goto-record-ves.jpg) |  |
| 5 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/05-ekran-pered-goto-f.jpg) |  |
| 6 | Экран перед «click» getByTestId('account-nav-save') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-account-na](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/06-ekran-pered-click-getbytestid-account-na.jpg) [06-ekran-pered-click-getbytestid-account-na-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/06-ekran-pered-click-getbytestid-account-na-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/07-ekran-pered-click-getbytestid-auth-send.jpg) [07-ekran-pered-click-getbytestid-auth-send-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/07-ekran-pered-click-getbytestid-auth-send-ves.jpg) |  |
| 8 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-f](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/08-ekran-pered-goto-f.jpg) [08-ekran-pered-goto-f-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/08-ekran-pered-goto-f-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Закрытый показ: центры и Род видит только список — iPhone, вертикально

Роль: владелец · папка `iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Список пуст, как сразу после включения: не видит никто | ✅ прошёл | 1.6 с | [01-spisok-pust-kak-srazu-posle-vklyucheniya](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/01-spisok-pust-kak-srazu-posle-vklyucheniya.jpg) [01-spisok-pust-kak-srazu-posle-vklyucheniya-ves](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/01-spisok-pust-kak-srazu-posle-vklyucheniya-ves.jpg) |  |
| 2 | Свой аккаунт в списке: центры — ещё нет, Род — ещё нет | ✅ прошёл | 0.9 с | [02-svoy-akkaunt-v-spiske-centry-esche-net-r](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/02-svoy-akkaunt-v-spiske-centry-esche-net-r.jpg) [02-svoy-akkaunt-v-spiske-centry-esche-net-r-ves](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/02-svoy-akkaunt-v-spiske-centry-esche-net-r-ves.jpg) |  |
| 3 | Чужой аккаунт и гость по-прежнему не видят | ✅ прошёл | 0.9 с | [03-chuzhoy-akkaunt-i-gost-po-prezhnemu-ne-v](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/03-chuzhoy-akkaunt-i-gost-po-prezhnemu-ne-v.jpg) [03-chuzhoy-akkaunt-i-gost-po-prezhnemu-ne-v-ves](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/03-chuzhoy-akkaunt-i-gost-po-prezhnemu-ne-v-ves.jpg) |  |
| 4 | Быстрый откат: убрали из списка — следующий же экран закрыт | ✅ прошёл | 1.0 с | [04-bystryy-otkat-ubrali-iz-spiska-sleduyusc](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/04-bystryy-otkat-ubrali-iz-spiska-sleduyusc.jpg) [04-bystryy-otkat-ubrali-iz-spiska-sleduyusc-ves](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/04-bystryy-otkat-ubrali-iz-spiska-sleduyusc-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ заплатили раньше подтверждения: разница вернулась зачётом на дополнение — один раз — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-zaplatili-ran-she-podtverzhden`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-checkout-plan-digital-2](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/03-ekran-pered-goto-checkout-plan-digital-2.jpg) [03-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/03-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-checkout-p](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/04-ekran-pered-click-getbytestid-checkout-p.jpg) [04-ekran-pered-click-getbytestid-checkout-p-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/04-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 5 | Экран перед «goto» /account/rod | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-account-rod](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/05-ekran-pered-goto-account-rod.jpg) [05-ekran-pered-goto-account-rod-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/05-ekran-pered-goto-account-rod-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('rod-new') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-rod-new](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/06-ekran-pered-click-getbytestid-rod-new.jpg) |  |
| 7 | Готовый тест упал | ❌ упал | 0.0 с | [07-gotovyy-test-upal-upal](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/07-gotovyy-test-upal-upal.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ⏱ заплатили раньше подтверждения: разница вернулась зачётом на дополнение — один раз — iPhone, вертикально, попытка 2

Роль: семья · папка `iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-checkout-plan-digital-2](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2/03-ekran-pered-goto-checkout-plan-digital-2.jpg) [03-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2/03-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-checkout-p](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2/04-ekran-pered-click-getbytestid-checkout-p.jpg) [04-ekran-pered-click-getbytestid-checkout-p-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2/04-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 5 | Экран перед «goto» /account/rod | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-account-rod](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2/05-ekran-pered-goto-account-rod.jpg) [05-ekran-pered-goto-account-rod-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2/05-ekran-pered-goto-account-rod-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('rod-new') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-rod-new](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden-popytka-2/06-ekran-pered-click-getbytestid-rod-new.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ кабинет книги: гость без входа — на /login; не участник — 404 — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-kabinet-knigi-gost-bez-vhoda-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g7-kabinet-knigi-gost-bez-vhoda-n/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [02-ekran-pered-reload-object-object](iphone/b3-1-g7-kabinet-knigi-gost-bez-vhoda-n/02-ekran-pered-reload-object-object.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g7-kabinet-knigi-gost-bez-vhoda-n/03-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ кабинет книги: оплата и заявка на возврат, экспорт, удаление с отменой, журнал — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-checkout](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/03-ekran-pered-goto-checkout.jpg) [03-ekran-pered-goto-checkout-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/03-ekran-pered-goto-checkout-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: /Оплатить.*\(демо\)/ }).first() | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-account](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/05-ekran-pered-goto-account.jpg) [05-ekran-pered-goto-account-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/05-ekran-pered-goto-account-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('account-books').locator('li').filter({ hasText: | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-account-bo](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/06-ekran-pered-click-getbytestid-account-bo.jpg) [06-ekran-pered-click-getbytestid-account-bo-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/06-ekran-pered-click-getbytestid-account-bo-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('order').first().getByTestId('receipt').locator( | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-order-firs](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/07-ekran-pered-click-getbytestid-order-firs.jpg) [07-ekran-pered-click-getbytestid-order-firs-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/07-ekran-pered-click-getbytestid-order-firs-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('refund-open').first() | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-refund-ope](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/08-ekran-pered-click-getbytestid-refund-ope.jpg) [08-ekran-pered-click-getbytestid-refund-ope-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/08-ekran-pered-click-getbytestid-refund-ope-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('refund-send').first() | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-refund-sen](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/09-ekran-pered-click-getbytestid-refund-sen.jpg) [09-ekran-pered-click-getbytestid-refund-sen-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/09-ekran-pered-click-getbytestid-refund-sen-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('export-request') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-export-req](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/10-ekran-pered-click-getbytestid-export-req.jpg) [10-ekran-pered-click-getbytestid-export-req-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/10-ekran-pered-click-getbytestid-export-req-ves.jpg) |  |
| 11 | Экран перед «check» getByTestId('deletion-confirm') | ✅ прошёл | 0.0 с | [11-ekran-pered-check-getbytestid-deletion-c](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/11-ekran-pered-check-getbytestid-deletion-c.jpg) [11-ekran-pered-check-getbytestid-deletion-c-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/11-ekran-pered-check-getbytestid-deletion-c-ves.jpg) |  |
| 12 | Экран перед «click» getByTestId('deletion-cancel') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-deletion-c](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/12-ekran-pered-click-getbytestid-deletion-c.jpg) [12-ekran-pered-click-getbytestid-deletion-c-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/12-ekran-pered-click-getbytestid-deletion-c-ves.jpg) |  |
| 13 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-f](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/13-ekran-pered-goto-f.jpg) [13-ekran-pered-goto-f-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/13-ekran-pered-goto-f-ves.jpg) |  |
| 14 | Конец готового теста | ✅ прошёл | 0.0 с | [14-konec-gotovogo-testa](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/14-konec-gotovogo-testa.jpg) [14-konec-gotovogo-testa-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/14-konec-gotovogo-testa-ves.jpg) |  |

### ✅ код из письма входит сам после шестой цифры; неверный — одна попытка, дальше кнопка — iPhone, вертикально

Роль: семья · папка `iphone/n1-vpered-kod-iz-pis-ma-vhodit-sam-posle`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/n1-vpered-kod-iz-pis-ma-vhodit-sam-posle/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/n1-vpered-kod-iz-pis-ma-vhodit-sam-posle/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/n1-vpered-kod-iz-pis-ma-vhodit-sam-posle/02-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ короткая форма: нужное на виду, необязательное свёрнуто, книга создаётся — iPhone, вертикально

Роль: владелец · папка `iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('start-more').locator('summary') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-start-more](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/03-ekran-pered-click-getbytestid-start-more.jpg) [03-ekran-pered-click-getbytestid-start-more-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/03-ekran-pered-click-getbytestid-start-more-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('start-more').locator('summary') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-start-more](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/04-ekran-pered-click-getbytestid-start-more.jpg) [04-ekran-pered-click-getbytestid-start-more-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/04-ekran-pered-click-getbytestid-start-more-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [06-ekran-pered-reload-object-object](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/06-ekran-pered-reload-object-object.jpg) [06-ekran-pered-reload-object-object-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/06-ekran-pered-reload-object-object-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-fit](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/07-ekran-pered-click-getbytestid-start-fit.jpg) [07-ekran-pered-click-getbytestid-start-fit-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/07-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 8 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [08-ekran-pered-check-getbyrole-checkbox-nam](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/08-ekran-pered-check-getbyrole-checkbox-nam.jpg) [08-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/08-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/10-konec-gotovogo-testa.jpg) [10-konec-gotovogo-testa-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/10-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: An invalid form control with name='birthYear' is not focusable.

### ✅ Набор партии: включённое видно, следующее — нет — iPhone, вертикально

Роль: семья · папка `iphone/f10-partii-nabor-partii-vklyuchennoe-vidn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сайт работает ровно с этим набором | ✅ прошёл | 0.1 с | [01-sayt-rabotaet-rovno-s-etim-naborom](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/01-sayt-rabotaet-rovno-s-etim-naborom.jpg) | чего не хватает из настроек: "готов к запуску: нет, не хватает: сайт: APP_ORIGIN, сайт: PROD_URL, accounts_v1: MAIL_DRIVER, accounts_v1: SMTP_URL, accounts_v1: MAIL_FROM, landing_v3: APP_ORIGIN" |
| 2 | Старт: вопрос о стране первым — есть | ✅ прошёл | 1.4 с | [02-start-vopros-o-strane-pervym-est](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/02-start-vopros-o-strane-pervym-est.jpg) [02-start-vopros-o-strane-pervym-est-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/02-start-vopros-o-strane-pervym-est-ves.jpg) |  |
| 3 | Старт: короткая форма — есть | ✅ прошёл | 0.5 с | [03-start-korotkaya-forma-est](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/03-start-korotkaya-forma-est.jpg) [03-start-korotkaya-forma-est-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/03-start-korotkaya-forma-est-ves.jpg) |  |
| 4 | Сайт по-английски — ещё нет | ✅ прошёл | 0.0 с | [04-sayt-po-angliyski-esche-net](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/04-sayt-po-angliyski-esche-net.jpg) [04-sayt-po-angliyski-esche-net-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/04-sayt-po-angliyski-esche-net-ves.jpg) |  |
| 5 | Книга: две ссылки, рассказчику и родным — есть | ✅ прошёл | 0.8 с | [05-kniga-dve-ssylki-rasskazchiku-i-rodnym-e](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/05-kniga-dve-ssylki-rasskazchiku-i-rodnym-e.jpg) [05-kniga-dve-ssylki-rasskazchiku-i-rodnym-e-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/05-kniga-dve-ssylki-rasskazchiku-i-rodnym-e-ves.jpg) |  |
| 6 | Оформление: три версии книги — есть | ✅ прошёл | 0.8 с | [06-oformlenie-tri-versii-knigi-est](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/06-oformlenie-tri-versii-knigi-est.jpg) [06-oformlenie-tri-versii-knigi-est-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/06-oformlenie-tri-versii-knigi-est-ves.jpg) |  |
| 7 | Оформление: промокод — есть | ✅ прошёл | 0.2 с | [07-oformlenie-promokod-est](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/07-oformlenie-promokod-est.jpg) [07-oformlenie-promokod-est-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/07-oformlenie-promokod-est-ves.jpg) |  |
| 8 | Аккаунт: «Мои книги» с полоской — ещё нет | ✅ прошёл | 0.3 с | [08-akkaunt-moi-knigi-s-poloskoy-esche-net](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/08-akkaunt-moi-knigi-s-poloskoy-esche-net.jpg) [08-akkaunt-moi-knigi-s-poloskoy-esche-net-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/08-akkaunt-moi-knigi-s-poloskoy-esche-net-ves.jpg) |  |
| 9 | Аккаунт: «Заказы» и «Настройки» — есть; «Как связаны книги» — ещё нет | ✅ прошёл | 0.2 с | [09-akkaunt-zakazy-i-nastroyki-est-kak-svyaz](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/09-akkaunt-zakazy-i-nastroyki-est-kak-svyaz.jpg) |  |
| 10 | Одной книге: две ссылки включаются и выключаются поимённо | ✅ прошёл | 1.5 с | [10-odnoy-knige-dve-ssylki-vklyuchayutsya-i](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/10-odnoy-knige-dve-ssylki-vklyuchayutsya-i.jpg) [10-odnoy-knige-dve-ssylki-vklyuchayutsya-i-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/10-odnoy-knige-dve-ssylki-vklyuchayutsya-i-ves.jpg) |  |
| 11 | Одной книге: версии и промокод включаются поимённо | ✅ прошёл | 0.8 с | [11-odnoy-knige-versii-i-promokod-vklyuchayu](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/11-odnoy-knige-versii-i-promokod-vklyuchayu.jpg) [11-odnoy-knige-versii-i-promokod-vklyuchayu-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/11-odnoy-knige-versii-i-promokod-vklyuchayu-ves.jpg) |  |
| 12 | Только всем: «Мои книги» и «Заказы» имя у одной книги не включает | ✅ прошёл | 0.3 с | [12-tol-ko-vsem-moi-knigi-i-zakazy-imya-u-od](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/12-tol-ko-vsem-moi-knigi-i-zakazy-imya-u-od.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ оплата без сети и с кодом общины; после оплаты — сразу в книгу — iPhone, вертикально

Роль: владелец · папка `iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-checkout-p](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/01-ekran-pered-click-getbytestid-checkout-p.jpg) [01-ekran-pered-click-getbytestid-checkout-p-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/01-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-checkout-p](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/02-ekran-pered-click-getbytestid-checkout-p.jpg) [02-ekran-pered-click-getbytestid-checkout-p-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/02-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('hub-paid-more') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-hub-paid-m](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/03-ekran-pered-click-getbytestid-hub-paid-m.jpg) [03-ekran-pered-click-getbytestid-hub-paid-m-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/03-ekran-pered-click-getbytestid-hub-paid-m-ves.jpg) |  |
| 4 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-checkout-plan-digital-2](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/04-ekran-pered-goto-checkout-plan-digital-2.jpg) [04-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/04-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 5 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-checkout-plan-digital-2](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/05-ekran-pered-goto-checkout-plan-digital-2.jpg) [05-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/05-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('checkout-fold-codes').locator('summary') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-checkout-f](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/06-ekran-pered-click-getbytestid-checkout-f.jpg) [06-ekran-pered-click-getbytestid-checkout-f-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/06-ekran-pered-click-getbytestid-checkout-f-ves.jpg) |  |
| 7 | Экран перед «click» locator('#community-code + button') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-locator-community-code](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/07-ekran-pered-click-locator-community-code.jpg) [07-ekran-pered-click-locator-community-code-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/07-ekran-pered-click-locator-community-code-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/08-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ первый PDF собирается сам; готовый при новом открытии сам не пересобирается — iPhone, вертикально

Роль: семья · папка `iphone/n1-vpered-pervyy-pdf-sobiraetsya-sam-got`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [01-ekran-pered-reload-object-object](iphone/n1-vpered-pervyy-pdf-sobiraetsya-sam-got/01-ekran-pered-reload-object-object.jpg) [01-ekran-pered-reload-object-object-ves](iphone/n1-vpered-pervyy-pdf-sobiraetsya-sam-got/01-ekran-pered-reload-object-object-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/n1-vpered-pervyy-pdf-sobiraetsya-sam-got/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/n1-vpered-pervyy-pdf-sobiraetsya-sam-got/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ передача владения целиком: соавтор → «Передать книгу» → ссылка из письма → «Принять книгу» → роли поменялись; удаление аккаунта: владельцу отказ, прежнему — удалён — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-peredacha-vladeniya-celikom-so`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account/books/5e7f0700… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account-books-5e7f0700](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/03-ekran-pered-goto-account-books-5e7f0700.jpg) [03-ekran-pered-goto-account-books-5e7f0700-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/03-ekran-pered-goto-account-books-5e7f0700-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('invite-send') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-invite-sen](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/04-ekran-pered-click-getbytestid-invite-sen.jpg) [04-ekran-pered-click-getbytestid-invite-sen-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/04-ekran-pered-click-getbytestid-invite-sen-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/05-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 6 | Экран перед «click» getByTestId('invite-accept') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-invite-acc](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/06-ekran-pered-click-getbytestid-invite-acc.jpg) |  |
| 7 | Экран перед «goto» /account/books/5e7f0700… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-account-books-5e7f0700](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/07-ekran-pered-goto-account-books-5e7f0700.jpg) [07-ekran-pered-goto-account-books-5e7f0700-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/07-ekran-pered-goto-account-books-5e7f0700-ves.jpg) |  |
| 8 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [08-ekran-pered-reload-object-object](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/08-ekran-pered-reload-object-object.jpg) [08-ekran-pered-reload-object-object-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/08-ekran-pered-reload-object-object-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('transfer-form').getByTestId('transfer-submit') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-transfer-f](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/09-ekran-pered-click-getbytestid-transfer-f.jpg) [09-ekran-pered-click-getbytestid-transfer-f-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/09-ekran-pered-click-getbytestid-transfer-f-ves.jpg) |  |
| 10 | Экран перед «goto» /account/books/5e7f0700… | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-account-books-5e7f0700](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/10-ekran-pered-goto-account-books-5e7f0700.jpg) [10-ekran-pered-goto-account-books-5e7f0700-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/10-ekran-pered-goto-account-books-5e7f0700-ves.jpg) |  |
| 11 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/11-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 12 | Экран перед «click» getByTestId('transfer-switch') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-transfer-s](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/12-ekran-pered-click-getbytestid-transfer-s.jpg) |  |
| 13 | Экран перед «goto» /account/transfer/… | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-account-transfer](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/13-ekran-pered-goto-account-transfer.jpg) [13-ekran-pered-goto-account-transfer-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/13-ekran-pered-goto-account-transfer-ves.jpg) |  |
| 14 | Экран перед «click» getByTestId('transfer-accept') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-transfer-a](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/14-ekran-pered-click-getbytestid-transfer-a.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/15-konec-gotovogo-testa.jpg) |  |

### ✅ переозвучка → прежняя версия слушается → возврат до подтверждения → прежняя на месте, ссылка родных та же — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/…/audiobook | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f-audiobook](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/01-ekran-pered-goto-f-audiobook.jpg) [01-ekran-pered-goto-f-audiobook-ves](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/01-ekran-pered-goto-f-audiobook-ves.jpg) |  |
| 2 | Экран перед «goto» /listen/audiobook/94882b9f…?s=oB1 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-listen-audiobook-94882b](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/02-ekran-pered-goto-listen-audiobook-94882b.jpg) [02-ekran-pered-goto-listen-audiobook-94882b-ves](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/02-ekran-pered-goto-listen-audiobook-94882b-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «goto» /admin/families?source=family&lab=94882b9f | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-admin-families-source-f](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/04-ekran-pered-goto-admin-families-source-f.jpg) |  |
| 5 | Экран перед «click» locator('[data-family="94882b9f…" | ✅ прошёл | 0.0 с | [05-ekran-pered-click-locator-data-family-94](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/05-ekran-pered-click-locator-data-family-94.jpg) [05-ekran-pered-click-locator-data-family-94-ves](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/05-ekran-pered-click-locator-data-family-94-ves.jpg) |  |
| 6 | Экран перед «goto» /f/…/audiobook | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f-audiobook](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/06-ekran-pered-goto-f-audiobook.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ печать по ссылке открыта сразу — iPhone, вертикально

Роль: владелец · папка `iphone/n1-oplata-pechat-po-ssylke-otkryta-srazu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/n1-oplata-pechat-po-ssylke-otkryta-srazu/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/n1-oplata-pechat-po-ssylke-otkryta-srazu/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ печать: адрес до оплаты, в базе — шифртекст; цифровая книга адреса не просит — iPhone, вертикально

Роль: владелец · папка `iphone/n1-oplata-pechat-adres-do-oplaty-v-baze`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /checkout/…?plan=print-1 | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-checkout-plan-print-1](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/01-ekran-pered-goto-checkout-plan-print-1.jpg) [01-ekran-pered-goto-checkout-plan-print-1-ves](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/01-ekran-pered-goto-checkout-plan-print-1-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-checkout-p](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/02-ekran-pered-click-getbytestid-checkout-p.jpg) [02-ekran-pered-click-getbytestid-checkout-p-ves](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/02-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-checkout-p](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/03-ekran-pered-click-getbytestid-checkout-p.jpg) [03-ekran-pered-click-getbytestid-checkout-p-ves](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/03-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ покупка (мок) → статусы → подтверждение «Книги вслух» → в очереди → плеер — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('ab-confirm-link') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-ab-confirm](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/01-ekran-pered-click-getbytestid-ab-confirm.jpg) [01-ekran-pered-click-getbytestid-ab-confirm-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/01-ekran-pered-click-getbytestid-ab-confirm-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('ab-names-listen') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-ab-names-l](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/02-ekran-pered-click-getbytestid-ab-names-l.jpg) [02-ekran-pered-click-getbytestid-ab-names-l-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/02-ekran-pered-click-getbytestid-ab-names-l-ves.jpg) |  |
| 3 | Экран перед «check» getByTestId('ab-checklist').locator('input').first() | ✅ прошёл | 0.0 с | [03-ekran-pered-check-getbytestid-ab-checkli](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/03-ekran-pered-check-getbytestid-ab-checkli.jpg) [03-ekran-pered-check-getbytestid-ab-checkli-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/03-ekran-pered-check-getbytestid-ab-checkli-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('ab-confirm-go') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-ab-confirm](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/04-ekran-pered-click-getbytestid-ab-confirm.jpg) [04-ekran-pered-click-getbytestid-ab-confirm-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/04-ekran-pered-click-getbytestid-ab-confirm-ves.jpg) |  |
| 5 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/05-ekran-pered-goto-f.jpg) [05-ekran-pered-goto-f-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/05-ekran-pered-goto-f-ves.jpg) |  |
| 6 | Экран перед «goto» /f/…/audiobook | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f-audiobook](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/06-ekran-pered-goto-f-audiobook.jpg) [06-ekran-pered-goto-f-audiobook-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/06-ekran-pered-goto-f-audiobook-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('ab-play') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-ab-play](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/07-ekran-pered-click-getbytestid-ab-play.jpg) [07-ekran-pered-click-getbytestid-ab-play-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/07-ekran-pered-click-getbytestid-ab-play-ves.jpg) |  |
| 8 | Экран перед «goto» /listen/audiobook/651e10d4…?s=Rgt | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-listen-audiobook-651e10](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/08-ekran-pered-goto-listen-audiobook-651e10.jpg) [08-ekran-pered-goto-listen-audiobook-651e10-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/08-ekran-pered-goto-listen-audiobook-651e10-ves.jpg) |  |
| 9 | Экран перед «goto» /f/…/audiobook | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-f-audiobook](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/09-ekran-pered-goto-f-audiobook.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/10-konec-gotovogo-testa.jpg) |  |

### ✅ покупки v3: выбор книги, «Тариф и покупки», допы — 390 / 768 / 1440 — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-checkout](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/01-ekran-pered-goto-checkout.jpg) [01-ekran-pered-goto-checkout-ves](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/01-ekran-pered-goto-checkout-ves.jpg) |  |
| 2 | Экран перед «goto» /extras/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-extras](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/02-ekran-pered-goto-extras.jpg) [02-ekran-pered-goto-extras-ves](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/02-ekran-pered-goto-extras-ves.jpg) |  |
| 3 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-checkout](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/03-ekran-pered-goto-checkout.jpg) |  |
| 4 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-checkout-plan](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/04-ekran-pered-goto-checkout-plan.jpg) [04-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/04-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 5 | Экран перед «goto» /extras/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-extras](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/05-ekran-pered-goto-extras.jpg) [05-ekran-pered-goto-extras-ves](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/05-ekran-pered-goto-extras-ves.jpg) |  |
| 6 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-checkout](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/06-ekran-pered-goto-checkout.jpg) |  |
| 7 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-checkout-plan](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/07-ekran-pered-goto-checkout-plan.jpg) [07-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/07-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 8 | Экран перед «goto» /extras/… | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-extras](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/08-ekran-pered-goto-extras.jpg) [08-ekran-pered-goto-extras-ves](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/08-ekran-pered-goto-extras-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/09-konec-gotovogo-testa.jpg) |  |

### ✅ промокоды: кампания в админке → ссылка → код подставлен на оплате; чужой код — ошибка — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-promokody-kampaniya-v-adminke`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-promokody-kampaniya-v-adminke/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/promo | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-promo](iphone/b3-1-g3-promokody-kampaniya-v-adminke/02-ekran-pered-goto-admin-promo.jpg) |  |
| 3 | Экран перед «click» getByTestId('promo-create').getByRole('button', { name: 'Соз | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-promo-crea](iphone/b3-1-g3-promokody-kampaniya-v-adminke/03-ekran-pered-click-getbytestid-promo-crea.jpg) [03-ekran-pered-click-getbytestid-promo-crea-ves](iphone/b3-1-g3-promokody-kampaniya-v-adminke/03-ekran-pered-click-getbytestid-promo-crea-ves.jpg) |  |
| 4 | Экран перед «goto» /checkout/promo/E2EMY3I6OLR | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-checkout-promo-e2emy3i6](iphone/b3-1-g3-promokody-kampaniya-v-adminke/04-ekran-pered-goto-checkout-promo-e2emy3i6.jpg) [04-ekran-pered-goto-checkout-promo-e2emy3i6-ves](iphone/b3-1-g3-promokody-kampaniya-v-adminke/04-ekran-pered-goto-checkout-promo-e2emy3i6-ves.jpg) |  |
| 5 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-checkout](iphone/b3-1-g3-promokody-kampaniya-v-adminke/05-ekran-pered-goto-checkout.jpg) [05-ekran-pered-goto-checkout-ves](iphone/b3-1-g3-promokody-kampaniya-v-adminke/05-ekran-pered-goto-checkout-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('promo-apply') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-promo-appl](iphone/b3-1-g3-promokody-kampaniya-v-adminke/06-ekran-pered-click-getbytestid-promo-appl.jpg) [06-ekran-pered-click-getbytestid-promo-appl-ves](iphone/b3-1-g3-promokody-kampaniya-v-adminke/06-ekran-pered-click-getbytestid-promo-appl-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g3-promokody-kampaniya-v-adminke/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g3-promokody-kampaniya-v-adminke/07-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ пустая глава — без «Выбрать книгу»: там зовут записывать — iPhone, вертикально

Роль: семья · папка `iphone/n1-vpered-pustaya-glava-bez-vybrat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/n1-vpered-pustaya-glava-bez-vybrat-knigu/01-konec-gotovogo-testa.jpg) |  |

### ❌ путь платящей семьи: книга → интервью → глава → оплаты и допы → вторая книга → кабинет → админка — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/01-gotovyy-test-upal-upal.jpg) |  |

### ❌ путь платящей семьи: книга → интервью → глава → оплаты и допы → вторая книга → кабинет → админка — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in-popytka-2/01-gotovyy-test-upal-upal.jpg) |  |

### ✅ Путь семьи: главная, рассказ, глава, оплата, PDF — iPhone, вертикально

Роль: семья · папка `iphone/proba-put-sem-i-glavnaya-rasskaz-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыть главную | ✅ прошёл | 0.4 с | [01-otkryt-glavnuyu](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/01-otkryt-glavnuyu.jpg) [01-otkryt-glavnuyu-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/01-otkryt-glavnuyu-ves.jpg) |  |
| 2 | Создать книгу | ✅ прошёл | 0.6 с | [02-sozdat-knigu](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/02-sozdat-knigu.jpg) [02-sozdat-knigu-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/02-sozdat-knigu-ves.jpg) |  |
| 3 | Открыть первый вопрос | ✅ прошёл | 0.3 с | [03-otkryt-pervyy-vopros](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/03-otkryt-pervyy-vopros.jpg) [03-otkryt-pervyy-vopros-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/03-otkryt-pervyy-vopros-ves.jpg) |  |
| 4 | Отправить рассказ | ✅ прошёл | 1.1 с | [04-otpravit-rasskaz](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/04-otpravit-rasskaz.jpg) [04-otpravit-rasskaz-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/04-otpravit-rasskaz-ves.jpg) |  |
| 5 | Дождаться следующего вопроса | ✅ прошёл | 0.0 с | [05-dozhdat-sya-sleduyuschego-voprosa](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/05-dozhdat-sya-sleduyuschego-voprosa.jpg) [05-dozhdat-sya-sleduyuschego-voprosa-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/05-dozhdat-sya-sleduyuschego-voprosa-ves.jpg) |  |
| 6 | Открыть раздел с рассказом | ✅ прошёл | 0.6 с | [06-otkryt-razdel-s-rasskazom](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/06-otkryt-razdel-s-rasskazom.jpg) [06-otkryt-razdel-s-rasskazom-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/06-otkryt-razdel-s-rasskazom-ves.jpg) |  |
| 7 | Прочитать рассказ, рядом QR голоса | ✅ прошёл | 0.4 с | [07-prochitat-rasskaz-ryadom-qr-golosa](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/07-prochitat-rasskaz-ryadom-qr-golosa.jpg) [07-prochitat-rasskaz-ryadom-qr-golosa-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/07-prochitat-rasskaz-ryadom-qr-golosa-ves.jpg) |  |
| 8 | Выбрать тариф | ✅ прошёл | 0.2 с | [08-vybrat-tarif](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/08-vybrat-tarif.jpg) [08-vybrat-tarif-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/08-vybrat-tarif-ves.jpg) |  |
| 9 | Оплатить (демо) | ✅ прошёл | 0.2 с | [09-oplatit-demo](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/09-oplatit-demo.jpg) [09-oplatit-demo-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/09-oplatit-demo-ves.jpg) |  |
| 10 | Собрать и открыть PDF | ✅ прошёл | 4.1 с | [10-sobrat-i-otkryt-pdf](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-sobrat-i-otkryt-pdf.jpg) [10-sobrat-i-otkryt-pdf-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-sobrat-i-otkryt-pdf-ves.jpg) [10-pdf-str-01](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-01.jpg) [10-pdf-str-02](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-02.jpg) [10-pdf-str-03](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-03.jpg) [10-pdf-str-04](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-04.jpg) [10-pdf-str-05](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-05.jpg) | PDF: страниц 5 |

### ✅ рассказ → следующий рассказ → следующая глава → «Выбрать книгу»; правка имён — на прежнем месте — iPhone, вертикально

Роль: семья · папка `iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /chapter/<ссылка>?token=… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-chapter-ssylka-token](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/01-ekran-pered-goto-chapter-ssylka-token.jpg) |  |
| 2 | Экран перед «click» getByTestId('next-story') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-next-story](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/02-ekran-pered-click-getbytestid-next-story.jpg) [02-ekran-pered-click-getbytestid-next-story-ves](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/02-ekran-pered-click-getbytestid-next-story-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('next-story') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-next-story](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/03-ekran-pered-click-getbytestid-next-story.jpg) [03-ekran-pered-click-getbytestid-next-story-ves](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/03-ekran-pered-click-getbytestid-next-story-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('choose-book') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-choose-boo](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/04-ekran-pered-click-getbytestid-choose-boo.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Семья и рассказчик — iPhone, вертикально

Роль: семья · папка `iphone/b5-semya-sem-ya-i-rasskazchik`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Семья: Главная | ✅ прошёл | 1.0 с | [01-sem-ya-glavnaya](iphone/b5-semya-sem-ya-i-rasskazchik/01-sem-ya-glavnaya.jpg) [01-sem-ya-glavnaya-ves](iphone/b5-semya-sem-ya-i-rasskazchik/01-sem-ya-glavnaya-ves.jpg) | ВИДНО {"zagolovki":["Голос старших — в книге, которую передают дальше","↓Из голоса — в главу, из главы — в книгу","↓1. Голос","↓2. Глава","↓3. Книга","↓Языки","↓Вся жизнь — от корней до слов внукам","↓Главы от первого лица","↓QR-код с голосом","↓Древо семьи","↓Наказ внукам","↓Истории принадлежат семье","↓Шифрование ключом семьи","↓Видят только свои","↓Голос — только с согласия","↓Первая глава — бесплатно, книга от 12 900 ₸","↓Живой архив голосов общины","↓Вопросы и ответы","↓Начните с одной истории"],"knopki":["Меню","↓Нужно ли регистрироваться?+","↓Что, если старшему трудно с телефоном?+","↓Сколько времени это занимает?+","↓На каких языках будет книга?+","↓Кто увидит записи?+","↓Можно ли получить настоящую книгу?+"],"ssylki":["Книга семьи","Начать","Как это работает","Языки","Для центров","Цены","Создать книгу","Войти","Создать книгу семьи","Как это работает","↓Смотреть цены →","↓Для центров →","↓Начать книгу","↓Цены","↓Центрам","↓Контакты","↓Оферта","↓Возврат","↓Политика конфиденциальности"],"polya":[],"slov":368,"ekranov":10.1} |
| 2 | Семья: Страна рассказчика | ✅ прошёл | 2.0 с | [02-sem-ya-strana-rasskazchika](iphone/b5-semya-sem-ya-i-rasskazchik/02-sem-ya-strana-rasskazchika.jpg) [02-sem-ya-strana-rasskazchika-ves](iphone/b5-semya-sem-ya-i-rasskazchik/02-sem-ya-strana-rasskazchika-ves.jpg) | ВИДНО {"zagolovki":["Создадим книгу"],"knopki":["Дальше"],"ssylki":["Книга семьи — на главную","↓Политика конфиденциальности"],"polya":["select-one: Где живёт рассказчик?КазахстанРоссияКыргызстанУзбекистанРесп"],"slov":39,"ekranov":1.2}; страна по умолчанию оставлена KZ |
| 3 | Семья: Форма книги | ✅ прошёл | 0.0 с | [03-sem-ya-forma-knigi](iphone/b5-semya-sem-ya-i-rasskazchik/03-sem-ya-forma-knigi.jpg) [03-sem-ya-forma-knigi-ves](iphone/b5-semya-sem-ya-i-rasskazchik/03-sem-ya-forma-knigi-ves.jpg) | ВИДНО {"zagolovki":["Создадим книгу"],"knopki":["↓Изменить: Языки и традиции","↓Казахская семья? Добавьте традиции","↓Год и место рождения, фото, дата подарка (можно пропустить)","↓Создать книгу"],"ssylki":["Книга семьи — на главную","↓Изменить","↓Политикой конфиденциальности","↓обработкой данных","↓Политика конфиденциальности"],"polya":["text*: Имя, как зовут в семье","↓email: Ваша почтаПришлём код — книга сохранится в ваш аккаунт и не ","↓text: Как назовём книгу?","↓text: Год рождения","↓text: Где родились","↓date: Когда хотите подарить книгу? (можно пропустить)","↓checkbox: Рассказчик (рассказчица) знает, что его (её) рассказ записыв"],"slov":135,"ekranov":3.5} |
| 4 | Семья: форма заполнена | ✅ прошёл | 0.0 с | [04-sem-ya-forma-zapolnena](iphone/b5-semya-sem-ya-i-rasskazchik/04-sem-ya-forma-zapolnena.jpg) [04-sem-ya-forma-zapolnena-ves](iphone/b5-semya-sem-ya-i-rasskazchik/04-sem-ya-forma-zapolnena-ves.jpg) |  |
| 5 | Семья: Код из письма | ✅ прошёл | 0.2 с | [05-sem-ya-kod-iz-pis-ma](iphone/b5-semya-sem-ya-i-rasskazchik/05-sem-ya-kod-iz-pis-ma.jpg) [05-sem-ya-kod-iz-pis-ma-ves](iphone/b5-semya-sem-ya-i-rasskazchik/05-sem-ya-kod-iz-pis-ma-ves.jpg) | ВИДНО {"zagolovki":["Создадим книгу"],"knopki":["↓Войти","↓Отправить ещё раз через 60 с","↓Другая почта"],"ssylki":["Книга семьи — на главную","↓Подтвердить позже — открыть книгу","↓Политика конфиденциальности"],"polya":["↓text*: Код из письма"],"slov":75,"ekranov":2} |
| 6 | Семья: Книга создана | ✅ прошёл | 0.2 с | [06-sem-ya-kniga-sozdana](iphone/b5-semya-sem-ya-i-rasskazchik/06-sem-ya-kniga-sozdana.jpg) [06-sem-ya-kniga-sozdana-ves](iphone/b5-semya-sem-ya-i-rasskazchik/06-sem-ya-kniga-sozdana-ves.jpg) | ВИДНО {"zagolovki":["Ф10 простота iphone 51849776456","Книга создана ✓","↓Оглавление","↓Языки книги"],"knopki":["Мой аккаунт","Выйти","Отправить рассказчику","Скопировать","↓Отправить родным","↓Скопировать","↓Добавить фото рассказчика","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","Мои книги","Покупки","Настройки","↓Сравнить версии книги","↓Записать первый рассказ","↓Словарьлюди, места, слова","↓Древокто кому кем приходится","↓Книга PDFсобрать и скачать","↓Сказки и историималышам и постарше","↓Тариф и покупкикнига, печать, языки, сказка","↓Пригласить родныхзаписывать вместе","↓Подарок: история для самых маленькихОткроется, когда книга будет запис","↓Русский и корейскийглава по-русски, рядом перевод на корейский","↓Русский и казахскийглава по-русски, рядом перевод на казахский","↓Политика конфиденциальности"],"polya":[],"slov":215,"ekranov":5.3} |
| 7 | Семья: ссылка отправлена | ✅ прошёл | 0.0 с | [07-sem-ya-ssylka-otpravlena](iphone/b5-semya-sem-ya-i-rasskazchik/07-sem-ya-ssylka-otpravlena.jpg) [07-sem-ya-ssylka-otpravlena-ves](iphone/b5-semya-sem-ya-i-rasskazchik/07-sem-ya-ssylka-otpravlena-ves.jpg) |  |
| 8 | Рассказчик: Ссылка от дочери: приветствие | ✅ прошёл | 0.3 с | [08-rasskazchik-ssylka-ot-docheri-privetstvi](iphone/b5-semya-sem-ya-i-rasskazchik/08-rasskazchik-ssylka-ot-docheri-privetstvi.jpg) [08-rasskazchik-ssylka-ot-docheri-privetstvi-ves](iphone/b5-semya-sem-ya-i-rasskazchik/08-rasskazchik-ssylka-ot-docheri-privetstvi-ves.jpg) | ВИДНО {"zagolovki":["Здравствуйте, Вымышленная Мария!"],"knopki":["❚❚ Пауза","К первому вопросу"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":50,"ekranov":1.2} |
| 9 | Рассказчик: Вопрос 1 | ✅ прошёл | 0.0 с | [09-rasskazchik-vopros-1](iphone/b5-semya-sem-ya-i-rasskazchik/09-rasskazchik-vopros-1.jpg) [09-rasskazchik-vopros-1-ves](iphone/b5-semya-sem-ya-i-rasskazchik/09-rasskazchik-vopros-1-ves.jpg) | ВИДНО {"zagolovki":["Где вы родились? Где тогда жила ваша семья?"],"knopki":["🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","Пропустить","Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":46,"ekranov":1.7} |
| 10 | Рассказчик: идёт запись | ✅ прошёл | 0.0 с | [10-rasskazchik-idet-zapis](iphone/b5-semya-sem-ya-i-rasskazchik/10-rasskazchik-idet-zapis.jpg) [10-rasskazchik-idet-zapis-ves](iphone/b5-semya-sem-ya-i-rasskazchik/10-rasskazchik-idet-zapis-ves.jpg) |  |
| 11 | Рассказчик: запись готова, проверить и отправить | ✅ прошёл | 0.0 с | [11-rasskazchik-zapis-gotova-proverit-i-otpr](iphone/b5-semya-sem-ya-i-rasskazchik/11-rasskazchik-zapis-gotova-proverit-i-otpr.jpg) [11-rasskazchik-zapis-gotova-proverit-i-otpr-ves](iphone/b5-semya-sem-ya-i-rasskazchik/11-rasskazchik-zapis-gotova-proverit-i-otpr-ves.jpg) |  |
| 12 | Рассказчик: сразу после отправки | ✅ прошёл | 0.0 с | [12-rasskazchik-srazu-posle-otpravki](iphone/b5-semya-sem-ya-i-rasskazchik/12-rasskazchik-srazu-posle-otpravki.jpg) [12-rasskazchik-srazu-posle-otpravki-ves](iphone/b5-semya-sem-ya-i-rasskazchik/12-rasskazchik-srazu-posle-otpravki-ves.jpg) |  |
| 13 | Рассказчик: Вопрос 2 | ✅ прошёл | 0.0 с | [13-rasskazchik-vopros-2](iphone/b5-semya-sem-ya-i-rasskazchik/13-rasskazchik-vopros-2.jpg) [13-rasskazchik-vopros-2-ves](iphone/b5-semya-sem-ya-i-rasskazchik/13-rasskazchik-vopros-2-ves.jpg) | ВИДНО {"zagolovki":["Были ли у вас братья и сёстры? Сколько вас было, как их звали?"],"knopki":["🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":56,"ekranov":1.8} |
| 14 | Рассказчик: Вопрос 3 | ✅ прошёл | 0.0 с | [14-rasskazchik-vopros-3](iphone/b5-semya-sem-ya-i-rasskazchik/14-rasskazchik-vopros-3.jpg) [14-rasskazchik-vopros-3-ves](iphone/b5-semya-sem-ya-i-rasskazchik/14-rasskazchik-vopros-3-ves.jpg) | ВИДНО {"zagolovki":["Расскажите о вашей маме. Какой она была?"],"knopki":["🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":51,"ekranov":1.7} |
| 15 | Рассказчик: Уточнение 4 | ✅ прошёл | 0.0 с | [15-rasskazchik-utochnenie-4](iphone/b5-semya-sem-ya-i-rasskazchik/15-rasskazchik-utochnenie-4.jpg) [15-rasskazchik-utochnenie-4-ves](iphone/b5-semya-sem-ya-i-rasskazchik/15-rasskazchik-utochnenie-4-ves.jpg) | ВИДНО {"zagolovki":["Вы называли её омани, а как её звали по имени?"],"knopki":["🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":50,"ekranov":1.8} |
| 16 | Рассказчик: Вопрос 5 | ✅ прошёл | 0.0 с | [16-rasskazchik-vopros-5](iphone/b5-semya-sem-ya-i-rasskazchik/16-rasskazchik-vopros-5.jpg) [16-rasskazchik-vopros-5-ves](iphone/b5-semya-sem-ya-i-rasskazchik/16-rasskazchik-vopros-5-ves.jpg) | ВИДНО {"zagolovki":["А каким был ваш папа? Что вы о нём помните?"],"knopki":["🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":53,"ekranov":1.7} |
| 17 | Рассказчик: Уточнение 6 | ✅ прошёл | 0.0 с | [17-rasskazchik-utochnenie-6](iphone/b5-semya-sem-ya-i-rasskazchik/17-rasskazchik-utochnenie-6.jpg) [17-rasskazchik-utochnenie-6-ves](iphone/b5-semya-sem-ya-i-rasskazchik/17-rasskazchik-utochnenie-6-ves.jpg) | ВИДНО {"zagolovki":["Вы называли его аппади, а как его звали по имени?"],"knopki":["🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":50,"ekranov":1.8} |
| 18 | Рассказчик: Вопрос 7 | ✅ прошёл | 0.0 с | [18-rasskazchik-vopros-7](iphone/b5-semya-sem-ya-i-rasskazchik/18-rasskazchik-vopros-7.jpg) [18-rasskazchik-vopros-7-ves](iphone/b5-semya-sem-ya-i-rasskazchik/18-rasskazchik-vopros-7-ves.jpg) | ВИДНО {"zagolovki":["Что вы знаете о своих бабушках и дедушках?"],"knopki":["🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":51,"ekranov":1.7} |
| 19 | Рассказчик: Вопрос 8 | ✅ прошёл | 0.0 с | [19-rasskazchik-vopros-8](iphone/b5-semya-sem-ya-i-rasskazchik/19-rasskazchik-vopros-8.jpg) [19-rasskazchik-vopros-8-ves](iphone/b5-semya-sem-ya-i-rasskazchik/19-rasskazchik-vopros-8-ves.jpg) | ВИДНО {"zagolovki":["Какие истории о прошлом вашей семьи рассказывали вам родители, бабушки"],"knopki":["🔊 Прослушать вопрос","↓Понятно","Начать запись","↓или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":55,"ekranov":1.8} |
| 20 | Рассказчик: Глава записана, на сегодня всё | ✅ прошёл | 0.0 с | [20-rasskazchik-glava-zapisana-na-segodnya-v](iphone/b5-semya-sem-ya-i-rasskazchik/20-rasskazchik-glava-zapisana-na-segodnya-v.jpg) [20-rasskazchik-glava-zapisana-na-segodnya-v-ves](iphone/b5-semya-sem-ya-i-rasskazchik/20-rasskazchik-glava-zapisana-na-segodnya-v-ves.jpg) | ВИДНО {"zagolovki":["Глава «Корни» записана"],"knopki":["↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге","Посмотреть главу «Корни»","↓Войти как владелец"],"polya":[],"slov":53,"ekranov":1.4}; ИТОГ Рассказчик \| экранов 10 \| нажатий 25 \| полей 0 \| решений 17; СЧЁТ {"e":"Ссылка от дочери: приветствие","n":["К первому вопросу"],"p":[],"r":[]}; СЧЁТ {"e":"Вопрос 1","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Вопрос 2","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Вопрос 3","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Уточнение 4","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Вопрос 5","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Уточнение 6","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Вопрос 7","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Вопрос 8","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Глава записана, на сегодня всё","n":[],"p":[],"r":["закончить на сегодня или посмотреть главу"]} |
| 21 | Семья: Книга после «Корней» | ✅ прошёл | 0.2 с | [21-sem-ya-kniga-posle-korney](iphone/b5-semya-sem-ya-i-rasskazchik/21-sem-ya-kniga-posle-korney.jpg) [21-sem-ya-kniga-posle-korney-ves](iphone/b5-semya-sem-ya-i-rasskazchik/21-sem-ya-kniga-posle-korney-ves.jpg) | ВИДНО {"zagolovki":["Ф10 простота iphone 51849776456","↓Оглавление","↓Ещё один язык книги"],"knopki":["Мой аккаунт","Выйти","Добавить фото рассказчика","↓Отправить рассказчику","↓Скопировать","↓Отправить родным","↓Скопировать","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","Мои книги","Покупки","Настройки","Сравнить версии книги","Продолжить запись","↓1Корнирассказами","↓Решениявопросов нет","↓Словарьлюди, места, слова","↓Древокто кому кем приходится","↓Книга PDFсобрать и скачать","↓Сказки и историималышам и постарше","↓Тариф и покупкикнига, печать, языки, сказка","↓Пригласить родныхзаписывать вместе","↓Подарок: история для самых маленькихОткроется, когда книга будет запис","↓Добавить казахский4 900 ₸","↓Добавить корейский4 900 ₸","↓Политика конфиденциальности"],"polya":[],"slov":171,"ekranov":4.6} |
| 22 | Семья: Раздел «Корни» | ✅ прошёл | 0.2 с | [22-sem-ya-razdel-korni](iphone/b5-semya-sem-ya-i-rasskazchik/22-sem-ya-razdel-korni.jpg) [22-sem-ya-razdel-korni-ves](iphone/b5-semya-sem-ya-i-rasskazchik/22-sem-ya-razdel-korni-ves.jpg) | ВИДНО {"zagolovki":["Корни"],"knopki":["Мой аккаунт","Выйти"],"ssylki":["Книга семьи — на главную","Мои книги","Покупки","Настройки","← Оглавление","Кукси у печкичитать →","Выбрать книгу","↓← Оглавление"],"polya":[],"slov":37,"ekranov":1.3} |
| 23 | Семья: Версия и оплата | ✅ прошёл | 0.2 с | [23-sem-ya-versiya-i-oplata](iphone/b5-semya-sem-ya-i-rasskazchik/23-sem-ya-versiya-i-oplata.jpg) [23-sem-ya-versiya-i-oplata-ves](iphone/b5-semya-sem-ya-i-rasskazchik/23-sem-ya-versiya-i-oplata-ves.jpg) | ВИДНО {"zagolovki":["Какой будет ваша книга?","↓Скоро"],"knopki":["Мой аккаунт","Выйти","↓Печатная книга — от 39 900 ₸","↓Код общины или промокод","↓Применить","↓Применить","↓Подарок и что появится позже","Оплатить (демо)"],"ssylki":["Книга семьи — на главную","Мои книги","Покупки","Настройки","← К книге","↓Языки книги, аудиокнига и сказка →"],"polya":["radio: Короткая12 900 ₸5 главоколо 16 вопросовдо 1 ч записиГлавные ","↓radio: СоветуемСтандарт14 900 ₸8 главоколо 28 вопросов1–2 ч записиГ","↓radio: Полная16 900 ₸8 глав + 2 главы родныхоколо 40 вопросов2–3,5 ","↓radio: Стандарт39 900 ₸Настоящая книга в руки + цифровая версия","↓radio: Подарочная59 900 ₸Подарочное издание в твёрдой обложке — к ю","↓text: Код общины (если есть)","↓text: Промокод"],"slov":107,"ekranov":3.6} |
| 24 | Семья: Книга после оплаты | ✅ прошёл | 0.2 с | [24-sem-ya-kniga-posle-oplaty](iphone/b5-semya-sem-ya-i-rasskazchik/24-sem-ya-kniga-posle-oplaty.jpg) [24-sem-ya-kniga-posle-oplaty-ves](iphone/b5-semya-sem-ya-i-rasskazchik/24-sem-ya-kniga-posle-oplaty-ves.jpg) | ВИДНО {"zagolovki":["Ф10 простота iphone 51849776456","Спасибо! Оплата прошла","↓Оглавление","↓Ещё один язык книги"],"knopki":["Мой аккаунт","Выйти","Добавить фото рассказчика","↓Отправить рассказчику","↓Скопировать","↓Отправить родным","↓Скопировать","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","Мои книги","Покупки","Настройки","Посмотреть дополнения","↓Хотите полнее?+2 000 ₸ — «Внуки спрашивают» и «Голоса семьи»","↓Продолжить запись","↓1Корнирассказами","↓Решениявопросов нет","↓Словарьлюди, места, слова","↓Древокто кому кем приходится","↓Книга PDFсобрать и скачать","↓Сказки и историималышам и постарше","↓Тариф и покупкикнига, печать, языки, сказка","↓Пригласить родныхзаписывать вместе","↓Подарок: история для самых маленькихОткроется, когда книга будет запис","↓Добавить казахский4 900 ₸","↓Добавить корейский4 900 ₸","↓Записать книгу для ещё одного родственникаВторая книга — со скидкой 20","↓Политика конфиденциальности"],"polya":[],"slov":207,"ekranov":5.5} |
| 25 | Семья: PDF собирается сам | ✅ прошёл | 0.0 с | [25-sem-ya-pdf-sobiraetsya-sam](iphone/b5-semya-sem-ya-i-rasskazchik/25-sem-ya-pdf-sobiraetsya-sam.jpg) [25-sem-ya-pdf-sobiraetsya-sam-ves](iphone/b5-semya-sem-ya-i-rasskazchik/25-sem-ya-pdf-sobiraetsya-sam-ves.jpg) |  |
| 26 | Семья: PDF собрался сам | ✅ прошёл | 3.3 с | [26-sem-ya-pdf-sobralsya-sam](iphone/b5-semya-sem-ya-i-rasskazchik/26-sem-ya-pdf-sobralsya-sam.jpg) [26-sem-ya-pdf-sobralsya-sam-ves](iphone/b5-semya-sem-ya-i-rasskazchik/26-sem-ya-pdf-sobralsya-sam-ves.jpg) | ВИДНО {"zagolovki":["Б5 Вымышленная Мария"],"knopki":["Мой аккаунт","Выйти","↓Пересобрать с новыми главами"],"ssylki":["Книга семьи — на главную","Мои книги","Покупки","Настройки","← Ф10 простота iphone 51849776456","↓Открыть книгу (PDF)","↓Скачать PDF"],"polya":[],"slov":38,"ekranov":1.5}; ИТОГ Семья \| экранов 10 \| нажатий 10 \| полей 3 \| решений 10; СЧЁТ {"e":"Главная","n":["Начать"],"p":[],"r":[]}; СЧЁТ {"e":"Страна рассказчика","n":["Дальше"],"p":[],"r":["где живёт рассказчик"]}; СЧЁТ {"e":"Форма книги","n":["☑ рассказчик знает о записи","Создать книгу"],"p":["имя рассказчика","почта"],"r":["кто рассказчик","подходит ли подбор языков и традиций","почта сейчас или позже"]}; СЧЁТ {"e":"Код из письма","n":[],"p":["код из письма"],"r":[]}; СЧЁТ {"e":"Книга создана","n":["Отправить рассказчику"],"p":[],"r":["записывать самой или отправить ссылку"]}; СЧЁТ {"e":"Книга после «Корней»","n":["1 Корни рассказами"],"p":[],"r":["что делать дальше"]}; СЧЁТ {"e":"Раздел «Корни»","n":["Выбрать книгу"],"p":[],"r":["продолжать ли"]}; СЧЁТ {"e":"Версия и оплата","n":["Оплатить (демо)"],"p":[],"r":["версия книги","цифра или печать"]}; СЧЁТ {"e":"Книга после оплаты","n":["Книга PDF"],"p":[],"r":["что делать дальше"]}; СЧЁТ {"e":"PDF собрался сам","n":["Открыть книгу (PDF)"],"p":[],"r":[]} |
| 27 | Рассказчик вернулся: Ссылка второй раз: сразу вопрос | ✅ прошёл | 0.5 с | [27-rasskazchik-vernulsya-ssylka-vtoroy-raz](iphone/b5-semya-sem-ya-i-rasskazchik/27-rasskazchik-vernulsya-ssylka-vtoroy-raz.jpg) [27-rasskazchik-vernulsya-ssylka-vtoroy-raz-ves](iphone/b5-semya-sem-ya-i-rasskazchik/27-rasskazchik-vernulsya-ssylka-vtoroy-raz-ves.jpg) | ВИДНО {"zagolovki":["Каким был дом, в котором вы росли?"],"knopki":["🔊 Прослушать вопрос","↓Понятно","Начать запись","↓или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":53,"ekranov":1.9}; ИТОГ Рассказчик вернулся \| экранов 1 \| нажатий 1 \| полей 0 \| решений 1; СЧЁТ {"e":"Ссылка второй раз: сразу вопрос","n":["Начать запись"],"p":[],"r":["ответить, пропустить или позже"]} |

### ✅ согласие на /start по-прежнему обязательно, почта не уходит в запрос создания книги — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-soglasie-na-start-po-prezhnemu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Указать сейчас' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Т7а (#1037): владелец выпускает новую ссылку — прежняя «устарела», новая открывает книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/03-ekran-pered-goto-account.jpg) [03-ekran-pered-goto-account-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/03-ekran-pered-goto-account-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('account-books').locator('li').filter({ hasText: | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-account-bo](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/04-ekran-pered-click-getbytestid-account-bo.jpg) [04-ekran-pered-click-getbytestid-account-bo-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/04-ekran-pered-click-getbytestid-account-bo-ves.jpg) |  |
| 5 | Экран перед «check» getByTestId('owner-link-confirm') | ✅ прошёл | 0.0 с | [05-ekran-pered-check-getbytestid-owner-link](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/05-ekran-pered-check-getbytestid-owner-link.jpg) [05-ekran-pered-check-getbytestid-owner-link-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/05-ekran-pered-check-getbytestid-owner-link-ves.jpg) |  |
| 6 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/06-ekran-pered-goto-f.jpg) |  |
| 7 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-account](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/07-ekran-pered-goto-account.jpg) [07-ekran-pered-goto-account-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/07-ekran-pered-goto-account-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('account-books').locator('li').filter({ hasText: | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-account-bo](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/08-ekran-pered-click-getbytestid-account-bo.jpg) [08-ekran-pered-click-getbytestid-account-bo-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/08-ekran-pered-click-getbytestid-account-bo-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ ушли на обычном вопросе: один сигнал о записанном рассказе; без рассказа — ни одного — iPhone, вертикально

Роль: семья · папка `iphone/n1-vpered-ushli-na-obychnom-voprose-odin`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/05-ekran-pered-setinputfiles-locator-input.jpg) [05-ekran-pered-setinputfiles-locator-input-ves](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/05-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('record-skip') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-record-ski](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/07-ekran-pered-click-getbytestid-record-ski.jpg) [07-ekran-pered-click-getbytestid-record-ski-ves](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/07-ekran-pered-click-getbytestid-record-ski-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/n1-vpered-ushli-na-obychnom-voprose-odin/08-konec-gotovogo-testa-ves.jpg) |  |

### ✅ флаг выключен этой семье («!account_nav» в labs) — шапка книги как раньше — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/04-ekran-pered-goto-f.jpg) [04-ekran-pered-goto-f-ves](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/04-ekran-pered-goto-f-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/05-konec-gotovogo-testa-ves.jpg) |  |

### ❌ цена до и после «Да, это наши»: на экране и в заказе одна сумма — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-checkout-plan-digital-2](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/03-ekran-pered-goto-checkout-plan-digital-2.jpg) [03-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/03-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-checkout-p](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/04-ekran-pered-click-getbytestid-checkout-p.jpg) [04-ekran-pered-click-getbytestid-checkout-p-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/04-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 5 | Экран перед «goto» /account/rod | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-account-rod](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/05-ekran-pered-goto-account-rod.jpg) [05-ekran-pered-goto-account-rod-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/05-ekran-pered-goto-account-rod-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('rod-new') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-rod-new](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/06-ekran-pered-click-getbytestid-rod-new.jpg) |  |
| 7 | Готовый тест упал | ❌ упал | 0.0 с | [07-gotovyy-test-upal-upal](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/07-gotovyy-test-upal-upal.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ цена до и после «Да, это наши»: на экране и в заказе одна сумма — iPhone, вертикально, попытка 2

Роль: семья · папка `iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-checkout-plan-digital-2](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/03-ekran-pered-goto-checkout-plan-digital-2.jpg) [03-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/03-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-checkout-p](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/04-ekran-pered-click-getbytestid-checkout-p.jpg) [04-ekran-pered-click-getbytestid-checkout-p-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/04-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 5 | Экран перед «goto» /account/rod | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-account-rod](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/05-ekran-pered-goto-account-rod.jpg) [05-ekran-pered-goto-account-rod-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/05-ekran-pered-goto-account-rod-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('rod-new') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-rod-new](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/06-ekran-pered-click-getbytestid-rod-new.jpg) |  |
| 7 | Готовый тест упал | ❌ упал | 0.0 с | [07-gotovyy-test-upal-upal](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n-popytka-2/07-gotovyy-test-upal-upal.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ цена изменилась на открытом экране: показали новую, без согласия не списали, с согласием — ровно её — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-checkout-p](iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr/01-ekran-pered-click-getbytestid-checkout-p.jpg) [01-ekran-pered-click-getbytestid-checkout-p-ves](iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr/01-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-checkout-p](iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr/02-ekran-pered-click-getbytestid-checkout-p.jpg) [02-ekran-pered-click-getbytestid-checkout-p-ves](iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr/02-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr/03-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ шапка экранов аккаунта: кружок и меню на /account, «Покупках», «Настройках», «Безопасности» и в приглашении — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/03-ekran-pered-goto-account.jpg) [03-ekran-pered-goto-account-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/03-ekran-pered-goto-account-ves.jpg) |  |
| 4 | Экран перед «goto» /account/orders | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-account-orders](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/04-ekran-pered-goto-account-orders.jpg) [04-ekran-pered-goto-account-orders-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/04-ekran-pered-goto-account-orders-ves.jpg) |  |
| 5 | Экран перед «goto» /account/settings | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-account-settings](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/05-ekran-pered-goto-account-settings.jpg) |  |
| 6 | Экран перед «goto» /account/security | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-account-security](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/06-ekran-pered-goto-account-security.jpg) [06-ekran-pered-goto-account-security-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/06-ekran-pered-goto-account-security-ves.jpg) |  |
| 7 | Экран перед «goto» /account/invite | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-account-invite](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/07-ekran-pered-goto-account-invite.jpg) [07-ekran-pered-goto-account-invite-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/07-ekran-pered-goto-account-invite-ves.jpg) |  |
| 8 | Экран перед «goto» /account/settings | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-account-settings](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/08-ekran-pered-goto-account-settings.jpg) [08-ekran-pered-goto-account-settings-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/08-ekran-pered-goto-account-settings-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('account-nav-avatar') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-account-na](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/09-ekran-pered-click-getbytestid-account-na.jpg) [09-ekran-pered-click-getbytestid-account-na-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/09-ekran-pered-click-getbytestid-account-na-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/10-konec-gotovogo-testa.jpg) |  |
