# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51637450100
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-1-semya
- **Сценарий × устройство:** 24, прошло 15, не прошло 9

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 1-36 Вернулся позже: слова о продолжении и тот же вопрос | android | 1. Открыл ссылку снова: сказано, что продолжаем | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /Продолжим\|остановились\|снова вас слышать/i Received string:  "ВКнига: Вымышленная Мария▾← К книгеВопросы: русский▾На каком языке спрашивать?Сменится со следующего вопроса. Записанное остаётся как есть.×По-ру | android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg |
| 1-36 Вернулся позже: слова о продолжении и тот же вопрос | desktop | 1. Открыл ссылку снова: сказано, что продолжаем | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /Продолжим\|остановились\|снова вас слышать/i Received string:  "ВКнига: Вымышленная Мария▾← К книгеВопросы: русский▾На каком языке спрашивать?Сменится со следующего вопроса. Записанное остаётся как есть.×По-ру | desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg |
| 1-36 Вернулся позже: слова о продолжении и тот же вопрос | iphone | 1. Открыл ссылку снова: сказано, что продолжаем | expect(locator).toContainText(expected) failed Locator: locator('body') Expected pattern: /Продолжим\|остановились\|снова вас слышать/i Received string:  "ВКнига: Вымышленная Мария▾← К книгеВопросы: русский▾На каком языке спрашивать?Сменится со следующего вопроса. Записанное остаётся как есть.×По-ру | iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg |
| 2-17 Третий язык куплен: что стало с готовой главой и PDF | android | 3. Сразу после покупки: русская и корейская глава на месте | expect(locator).toContainText(expected) failed Locator: locator('main').first() Expected substring: "Утром пахло хлебом." Received string:    "← ОглавлениеГлава 1 · рассказамиКорни뿌리Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты:Откуда мычитать →← Оглавление" Timeout: 50 | android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-upal.jpg |
| 2-17 Третий язык куплен: что стало с готовой главой и PDF | android | 4. Через две минуты в главе есть казахский | expect(received).toBe(expected) // Object.is equality Expected: 3 Received: 0 | android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal.jpg |
| 2-17 Третий язык куплен: что стало с готовой главой и PDF | desktop | 3. Сразу после покупки: русская и корейская глава на месте | expect(locator).toContainText(expected) failed Locator: locator('main').first() Expected substring: "Утром пахло хлебом." Received string:    "← ОглавлениеГлава 1 · рассказамиКорни뿌리Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты:Откуда мычитать →← Оглавление" Timeout: 50 | desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-upal.jpg |
| 2-17 Третий язык куплен: что стало с готовой главой и PDF | desktop | 4. Через две минуты в главе есть казахский | expect(received).toBe(expected) // Object.is equality Expected: 3 Received: 0 | desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal.jpg |
| 2-17 Третий язык куплен: что стало с готовой главой и PDF | iphone | 3. Сразу после покупки: русская и корейская глава на месте | expect(locator).toContainText(expected) failed Locator: locator('main').first() Expected substring: "Утром пахло хлебом." Received string:    "← ОглавлениеГлава 1 · рассказамиКорни뿌리Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты:Откуда мычитать →← Оглавление" Timeout: 50 | iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-upal.jpg |
| 2-17 Третий язык куплен: что стало с готовой главой и PDF | iphone | 4. Через две минуты в главе есть казахский | expect(received).toBe(expected) // Object.is equality Expected: 3 Received: 0 | iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal.jpg |
| 2-25 Абзац главы: пустой возвращает прежний, длинный обрезан | android | 3. 4 200 знаков обычными словами: сказано, что лишнее не поместилось | expect(locator).toContainText(expected) failed Locator: getByTestId('chapter-edit-result') Expected pattern: /длинн\|4000\|4 000/i Received string:  "Ваша правка сохранена — проверьте" Timeout: 2000ms Call log: | android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-obychnymi-slovami-skazano-c-upal.jpg |
| 2-25 Абзац главы: пустой возвращает прежний, длинный обрезан | desktop | 3. 4 200 знаков обычными словами: сказано, что лишнее не поместилось | expect(locator).toContainText(expected) failed Locator: getByTestId('chapter-edit-result') Expected pattern: /длинн\|4000\|4 000/i Received string:  "Ваша правка сохранена — проверьте" Timeout: 2000ms Call log: | desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-obychnymi-slovami-skazano-c-upal.jpg |
| 2-25 Абзац главы: пустой возвращает прежний, длинный обрезан | iphone | 3. 4 200 знаков обычными словами: сказано, что лишнее не поместилось | expect(locator).toContainText(expected) failed Locator: getByTestId('chapter-edit-result') Expected pattern: /длинн\|4000\|4 000/i Received string:  "Ваша правка сохранена — проверьте" Timeout: 2000ms Call log: | iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-obychnymi-slovami-skazano-c-upal.jpg |

## Все шаги

### ✅ 1-34 Микрофон запрещён, потом разрешён: подсказка, файл, запись идёт — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p3-1-34-mikrofon-zapreschen-potom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Запретил микрофон, «Начать запись» | ✅ прошёл | 2.9 с | [01-zapretil-mikrofon-nachat-zapis](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis.jpg) [01-zapretil-mikrofon-nachat-zapis-ves](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis-ves.jpg) |  |
| 2 | Экран говорит, как разрешить микрофон, и предлагает файл | ✅ прошёл | 0.0 с | [02-ekran-govorit-kak-razreshit-mikrofon-i-p](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p.jpg) [02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves.jpg) | на экране: аша семья? 🔊 Прослушать вопрос Начать запись Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 3 | Разрешил в настройках, вернулся на страницу, записал | ✅ прошёл | 6.4 с | [03-razreshil-v-nastroykah-vernulsya-na-stra](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra.jpg) [03-razreshil-v-nastroykah-vernulsya-na-stra-ves](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra-ves.jpg) |  |
| 4 | Рассказ отправлен и лежит в книге | ✅ прошёл | 0.9 с | [04-rasskaz-otpravlen-i-lezhit-v-knige](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige.jpg) [04-rasskaz-otpravlen-i-lezhit-v-knige-ves](android/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige-ves.jpg) |  |

### ✅ 1-34 Микрофон запрещён, потом разрешён: подсказка, файл, запись идёт — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Запретил микрофон, «Начать запись» | ✅ прошёл | 2.4 с | [01-zapretil-mikrofon-nachat-zapis](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis.jpg) [01-zapretil-mikrofon-nachat-zapis-ves](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis-ves.jpg) |  |
| 2 | Экран говорит, как разрешить микрофон, и предлагает файл | ✅ прошёл | 0.0 с | [02-ekran-govorit-kak-razreshit-mikrofon-i-p](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p.jpg) [02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves.jpg) | на экране: с Нажмите — и вопрос прозвучит. Начать запись Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 3 | Разрешил в настройках, вернулся на страницу, записал | ✅ прошёл | 6.4 с | [03-razreshil-v-nastroykah-vernulsya-na-stra](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra.jpg) [03-razreshil-v-nastroykah-vernulsya-na-stra-ves](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra-ves.jpg) |  |
| 4 | Рассказ отправлен и лежит в книге | ✅ прошёл | 0.9 с | [04-rasskaz-otpravlen-i-lezhit-v-knige](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige.jpg) [04-rasskaz-otpravlen-i-lezhit-v-knige-ves](desktop/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige-ves.jpg) |  |

### ✅ 1-34 Микрофон запрещён, потом разрешён: подсказка, файл, запись идёт — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Запретил микрофон, «Начать запись» | ✅ прошёл | 4.2 с | [01-zapretil-mikrofon-nachat-zapis](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis.jpg) [01-zapretil-mikrofon-nachat-zapis-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/01-zapretil-mikrofon-nachat-zapis-ves.jpg) |  |
| 2 | Экран говорит, как разрешить микрофон, и предлагает файл | ✅ прошёл | 0.0 с | [02-ekran-govorit-kak-razreshit-mikrofon-i-p](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p.jpg) [02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/02-ekran-govorit-kak-razreshit-mikrofon-i-p-ves.jpg) | на экране: аша семья? 🔊 Прослушать вопрос Начать запись Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 3 | Разрешил в настройках, вернулся на страницу, записал | ✅ прошёл | 6.5 с | [03-razreshil-v-nastroykah-vernulsya-na-stra](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra.jpg) [03-razreshil-v-nastroykah-vernulsya-na-stra-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/03-razreshil-v-nastroykah-vernulsya-na-stra-ves.jpg) |  |
| 4 | Рассказ отправлен и лежит в книге | ✅ прошёл | 1.7 с | [04-rasskaz-otpravlen-i-lezhit-v-knige](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige.jpg) [04-rasskaz-otpravlen-i-lezhit-v-knige-ves](iphone/b3-1-p3-1-34-mikrofon-zapreschen-potom/04-rasskaz-otpravlen-i-lezhit-v-knige-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.6 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.3 с | [02-na-drugom-telefone-tot-zhe-vopros](android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](android/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.4 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.2 с | [02-na-drugom-telefone-tot-zhe-vopros](desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](desktop/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ❌ 1-36 Вернулся позже: слова о продолжении и тот же вопрос — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл ссылку снова: сказано, что продолжаем | ❌ упал | 8.7 с | [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal.jpg) [01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/01-otkryl-ssylku-snova-skazano-chto-prodolz-upal-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | На другом телефоне тот же вопрос | ✅ прошёл | 2.6 с | [02-na-drugom-telefone-tot-zhe-vopros](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros.jpg) [02-na-drugom-telefone-tot-zhe-vopros-ves](iphone/b3-1-p3-1-36-vernulsya-pozzhe-slova-o/02-na-drugom-telefone-tot-zhe-vopros-ves.jpg) |  |

### ✅ 1-43 Рассказчик по ссылке у книги с владельцем: заплатить нельзя — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбор версии: «платит владелец», кнопки оплаты нет | ✅ прошёл | 0.2 с | [01-vybor-versii-platit-vladelec-knopki-opla](android/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k/01-vybor-versii-platit-vladelec-knopki-opla.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 платит владелец android 51637450100 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос оплаты отклонён, рассказы на месте | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ✅ 1-43 Рассказчик по ссылке у книги с владельцем: заплатить нельзя — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбор версии: «платит владелец», кнопки оплаты нет | ✅ прошёл | 0.2 с | [01-vybor-versii-platit-vladelec-knopki-opla](desktop/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k/01-vybor-versii-platit-vladelec-knopki-opla.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 платит владелец desktop 51637450100 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос оплаты отклонён, рассказы на месте | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ✅ 1-43 Рассказчик по ссылке у книги с владельцем: заплатить нельзя — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбор версии: «платит владелец», кнопки оплаты нет | ✅ прошёл | 0.3 с | [01-vybor-versii-platit-vladelec-knopki-opla](iphone/b3-1-p3-1-43-rasskazchik-po-ssylke-u-k/01-vybor-versii-platit-vladelec-knopki-opla.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 платит владелец iphone 51637450100 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос оплаты отклонён, рассказы на месте | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"need_owner","message":"Это может сделать только владелец книги. Войдите в аккаунт владельца."} |

### ❌ 2-17 Третий язык куплен: что стало с готовой главой и PDF — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До покупки: в главе две вкладки | ✅ прошёл | 2.9 с | [01-do-pokupki-v-glave-dve-vkladki](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki.jpg) [01-do-pokupki-v-glave-dve-vkladki-ves](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki-ves.jpg) | вкладки: Русский \| 한국어 |
| 2 | Купил казахский (демо) | ✅ прошёл | 0.5 с | [02-kupil-kazahskiy-demo](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo.jpg) [02-kupil-kazahskiy-demo-ves](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo-ves.jpg) |  |
| 3 | Сразу после покупки: русская и корейская глава на месте | ❌ упал | 7.2 с | [03-srazu-posle-pokupki-russkaya-i-koreyskay-upal](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-upal.jpg) | вкладки: ; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни 뿌리 Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ← Оглавление |
| 4 | Через две минуты в главе есть казахский | ❌ упал | 121.9 с | [04-cherez-dve-minuty-v-glave-est-kazahskiy-upal](android/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal.jpg) | вкладки: нет; в базе: ru rejected; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни 뿌리 Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ← Оглавление |

### ❌ 2-17 Третий язык куплен: что стало с готовой главой и PDF — Компьютер

Роль: владелец · папка `desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До покупки: в главе две вкладки | ✅ прошёл | 2.6 с | [01-do-pokupki-v-glave-dve-vkladki](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki.jpg) [01-do-pokupki-v-glave-dve-vkladki-ves](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki-ves.jpg) | вкладки: Русский \| 한국어 |
| 2 | Купил казахский (демо) | ✅ прошёл | 0.5 с | [02-kupil-kazahskiy-demo](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo.jpg) [02-kupil-kazahskiy-demo-ves](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo-ves.jpg) |  |
| 3 | Сразу после покупки: русская и корейская глава на месте | ❌ упал | 7.1 с | [03-srazu-posle-pokupki-russkaya-i-koreyskay-upal](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-upal.jpg) | вкладки: ; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни 뿌리 Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ← Оглавление |
| 4 | Через две минуты в главе есть казахский | ❌ упал | 120.9 с | [04-cherez-dve-minuty-v-glave-est-kazahskiy-upal](desktop/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal.jpg) | вкладки: нет; в базе: ru rejected; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни 뿌리 Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ← Оглавление |

### ❌ 2-17 Третий язык куплен: что стало с готовой главой и PDF — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До покупки: в главе две вкладки | ✅ прошёл | 3.1 с | [01-do-pokupki-v-glave-dve-vkladki](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki.jpg) [01-do-pokupki-v-glave-dve-vkladki-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/01-do-pokupki-v-glave-dve-vkladki-ves.jpg) | вкладки: Русский \| 한국어 |
| 2 | Купил казахский (демо) | ✅ прошёл | 0.5 с | [02-kupil-kazahskiy-demo](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo.jpg) [02-kupil-kazahskiy-demo-ves](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/02-kupil-kazahskiy-demo-ves.jpg) |  |
| 3 | Сразу после покупки: русская и корейская глава на месте | ❌ упал | 7.2 с | [03-srazu-posle-pokupki-russkaya-i-koreyskay-upal](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/03-srazu-posle-pokupki-russkaya-i-koreyskay-upal.jpg) | вкладки: ; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни 뿌리 Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ← Оглавление |
| 4 | Через две минуты в главе есть казахский | ❌ упал | 126.1 с | [04-cherez-dve-minuty-v-glave-est-kazahskiy-upal](iphone/b3-1-p3-2-17-tretiy-yazyk-kuplen-chto/04-cherez-dve-minuty-v-glave-est-kazahskiy-upal.jpg) | вкладки: нет; в базе: ru rejected; на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление ГЛАВА 1 · РАССКАЗАМИ Корни 뿌리 Рассказы раздела — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ← Оглавление |

### ✅ 2-18 Рассказчик по ссылке не может докупить язык — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p3-2-18-rasskazchik-po-ssylke-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес оплаты языка: платит владелец | ✅ прошёл | 0.2 с | [01-adres-oplaty-yazyka-platit-vladelec](android/b3-1-p3-2-18-rasskazchik-po-ssylke-ne/01-adres-oplaty-yazyka-platit-vladelec.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 язык рассказчиком android 51637450100 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ✅ 2-18 Рассказчик по ссылке не может докупить язык — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p3-2-18-rasskazchik-po-ssylke-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес оплаты языка: платит владелец | ✅ прошёл | 0.2 с | [01-adres-oplaty-yazyka-platit-vladelec](desktop/b3-1-p3-2-18-rasskazchik-po-ssylke-ne/01-adres-oplaty-yazyka-platit-vladelec.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 язык рассказчиком desktop 51637450100 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ✅ 2-18 Рассказчик по ссылке не может докупить язык — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p3-2-18-rasskazchik-po-ssylke-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес оплаты языка: платит владелец | ✅ прошёл | 0.3 с | [01-adres-oplaty-yazyka-platit-vladelec](iphone/b3-1-p3-2-18-rasskazchik-po-ssylke-ne/01-adres-oplaty-yazyka-platit-vladelec.jpg) | В Книга: Вымышленная Мария ▾ ← К книге КНИГА СЕМЬИ · 우리 이야기 Книгу оформляет владелец Б3-1 язык рассказчиком iphone 51637450100 Оплату делает владелец книги — o•••@e•••.com. Вам ничего платить не нужно: всё, что он оформит, откроется и у вас. Войти как владелец Вернуться к книге |
| 2 | Прямой запрос на оплату — отказ | ✅ прошёл | 0.0 с |  | ответ 403 |

### ❌ 2-25 Абзац главы: пустой возвращает прежний, длинный обрезан — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил абзац | ✅ прошёл | 0.6 с | [01-popravil-abzac](android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac.jpg) [01-popravil-abzac-ves](android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac-ves.jpg) | в поле 21 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 2 | Пустой абзац возвращает прежний текст | ✅ прошёл | 0.7 с | [02-pustoy-abzac-vozvraschaet-prezhniy-tekst](android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst.jpg) [02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves](android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves.jpg) | в поле 0 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 3 | 4 200 знаков обычными словами: сказано, что лишнее не поместилось | ❌ упал | 2.6 с | [03-4-200-znakov-obychnymi-slovami-skazano-c-upal](android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-obychnymi-slovami-skazano-c-upal.jpg) [03-4-200-znakov-obychnymi-slovami-skazano-c-upal-ves](android/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-obychnymi-slovami-skazano-c-upal-ves.jpg) | в поле 4000 знаков; сообщение: «Ваша правка сохранена — проверьте» |

### ❌ 2-25 Абзац главы: пустой возвращает прежний, длинный обрезан — Компьютер

Роль: соавтор · папка `desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил абзац | ✅ прошёл | 0.5 с | [01-popravil-abzac](desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac.jpg) [01-popravil-abzac-ves](desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac-ves.jpg) | в поле 21 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 2 | Пустой абзац возвращает прежний текст | ✅ прошёл | 0.6 с | [02-pustoy-abzac-vozvraschaet-prezhniy-tekst](desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst.jpg) [02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves](desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves.jpg) | в поле 0 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 3 | 4 200 знаков обычными словами: сказано, что лишнее не поместилось | ❌ упал | 2.4 с | [03-4-200-znakov-obychnymi-slovami-skazano-c-upal](desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-obychnymi-slovami-skazano-c-upal.jpg) [03-4-200-znakov-obychnymi-slovami-skazano-c-upal-ves](desktop/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-obychnymi-slovami-skazano-c-upal-ves.jpg) | в поле 4000 знаков; сообщение: «Ваша правка сохранена — проверьте» |

### ❌ 2-25 Абзац главы: пустой возвращает прежний, длинный обрезан — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил абзац | ✅ прошёл | 1.1 с | [01-popravil-abzac](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac.jpg) [01-popravil-abzac-ves](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/01-popravil-abzac-ves.jpg) | в поле 21 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 2 | Пустой абзац возвращает прежний текст | ✅ прошёл | 0.9 с | [02-pustoy-abzac-vozvraschaet-prezhniy-tekst](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst.jpg) [02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/02-pustoy-abzac-vozvraschaet-prezhniy-tekst-ves.jpg) | в поле 0 знаков; сообщение: «Ваша правка сохранена — проверьте» |
| 3 | 4 200 знаков обычными словами: сказано, что лишнее не поместилось | ❌ упал | 2.7 с | [03-4-200-znakov-obychnymi-slovami-skazano-c-upal](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-obychnymi-slovami-skazano-c-upal.jpg) [03-4-200-znakov-obychnymi-slovami-skazano-c-upal-ves](iphone/b3-1-p3-2-25-abzac-glavy-pustoy-vozvra/03-4-200-znakov-obychnymi-slovami-skazano-c-upal-ves.jpg) | в поле 4000 знаков; сообщение: «Ваша правка сохранена — проверьте» |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ✅ 2-27 Читатель: решения, рецепты и прямые запросы — Телефон Android, вертикально

Роль: читатель · папка `android/b3-1-p3-2-27-chitatel-resheniya-recept`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Решения: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [01-resheniya-chitaetsya-knopok-pravki-net](android/b3-1-p3-2-27-chitatel-resheniya-recept/01-resheniya-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← Оглавление |
| 2 | Рецепты: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [02-recepty-chitaetsya-knopok-pravki-net](android/b3-1-p3-2-27-chitatel-resheniya-recept/02-recepty-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← Б3-1 читатель решения android 51637450100 |
| 3 | Прямые запросы на правку — отказ | ✅ прошёл | 0.1 с |  | имя: 403, новое имя: 403, решение: 403, рассказ: 403 |

### ✅ 2-27 Читатель: решения, рецепты и прямые запросы — Компьютер

Роль: читатель · папка `desktop/b3-1-p3-2-27-chitatel-resheniya-recept`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Решения: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [01-resheniya-chitaetsya-knopok-pravki-net](desktop/b3-1-p3-2-27-chitatel-resheniya-recept/01-resheniya-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← Оглавление |
| 2 | Рецепты: читается, кнопок правки нет | ✅ прошёл | 0.1 с | [02-recepty-chitaetsya-knopok-pravki-net](desktop/b3-1-p3-2-27-chitatel-resheniya-recept/02-recepty-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← Б3-1 читатель решения desktop 51637450100 |
| 3 | Прямые запросы на правку — отказ | ✅ прошёл | 0.1 с |  | имя: 403, новое имя: 403, решение: 403, рассказ: 403 |

### ✅ 2-27 Читатель: решения, рецепты и прямые запросы — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-p3-2-27-chitatel-resheniya-recept`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Решения: читается, кнопок правки нет | ✅ прошёл | 0.3 с | [01-resheniya-chitaetsya-knopok-pravki-net](iphone/b3-1-p3-2-27-chitatel-resheniya-recept/01-resheniya-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← Оглавление |
| 2 | Рецепты: читается, кнопок правки нет | ✅ прошёл | 0.2 с | [02-recepty-chitaetsya-knopok-pravki-net](iphone/b3-1-p3-2-27-chitatel-resheniya-recept/02-recepty-chitaetsya-knopok-pravki-net.jpg) | ответ 200; кнопки и ссылки: ← Б3-1 читатель решения iphone 51637450100 |
| 3 | Прямые запросы на правку — отказ | ✅ прошёл | 0.1 с |  | имя: 403, новое имя: 403, решение: 403, рассказ: 403 |

### ✅ 2-29 «Это тот же…»: в словаре, главе и на древе остался один — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Объединить» → «Да, объединить» | ✅ прошёл | 1.0 с | [01-eto-tot-zhe-ob-edinit-da-ob-edinit](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit.jpg) [01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves.jpg) |  |
| 2 | После перезагрузки в словаре одна запись | ✅ прошёл | 0.1 с | [02-posle-perezagruzki-v-slovare-odna-zapis](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis.jpg) [02-posle-perezagruzki-v-slovare-odna-zapis-ves](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis-ves.jpg) |  |
| 3 | В главе одно имя, оба рассказа целы | ✅ прошёл | 0.2 с | [03-v-glave-odno-imya-oba-rasskaza-cely](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely.jpg) [03-v-glave-odno-imya-oba-rasskaza-cely-ves](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely-ves.jpg) | на экране: ← Оглавление ГЛАВА 1 Корни Два соседа Кузьма Лоскутов чинил лодки. Кузьма Лоскутов играл на гармони. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по поряд |
| 4 | Древо: второго имени нет | ✅ прошёл | 1.9 с | [04-drevo-vtorogo-imeni-net](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net.jpg) [04-drevo-vtorogo-imeni-net-ves](android/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net-ves.jpg) |  |

### ✅ 2-29 «Это тот же…»: в словаре, главе и на древе остался один — Компьютер

Роль: соавтор · папка `desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Объединить» → «Да, объединить» | ✅ прошёл | 1.0 с | [01-eto-tot-zhe-ob-edinit-da-ob-edinit](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit.jpg) [01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves.jpg) |  |
| 2 | После перезагрузки в словаре одна запись | ✅ прошёл | 0.2 с | [02-posle-perezagruzki-v-slovare-odna-zapis](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis.jpg) [02-posle-perezagruzki-v-slovare-odna-zapis-ves](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis-ves.jpg) |  |
| 3 | В главе одно имя, оба рассказа целы | ✅ прошёл | 0.2 с | [03-v-glave-odno-imya-oba-rasskaza-cely](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely.jpg) [03-v-glave-odno-imya-oba-rasskaza-cely-ves](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely-ves.jpg) | на экране: ← Оглавление ГЛАВА 1 Корни Два соседа Кузьма Лоскутов чинил лодки. Кузьма Лоскутов играл на гармони. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по поряд |
| 4 | Древо: второго имени нет | ✅ прошёл | 1.7 с | [04-drevo-vtorogo-imeni-net](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net.jpg) [04-drevo-vtorogo-imeni-net-ves](desktop/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net-ves.jpg) |  |

### ✅ 2-29 «Это тот же…»: в словаре, главе и на древе остался один — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Это тот же…» → «Объединить» → «Да, объединить» | ✅ прошёл | 2.1 с | [01-eto-tot-zhe-ob-edinit-da-ob-edinit](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit.jpg) [01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/01-eto-tot-zhe-ob-edinit-da-ob-edinit-ves.jpg) |  |
| 2 | После перезагрузки в словаре одна запись | ✅ прошёл | 0.2 с | [02-posle-perezagruzki-v-slovare-odna-zapis](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis.jpg) [02-posle-perezagruzki-v-slovare-odna-zapis-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/02-posle-perezagruzki-v-slovare-odna-zapis-ves.jpg) |  |
| 3 | В главе одно имя, оба рассказа целы | ✅ прошёл | 0.3 с | [03-v-glave-odno-imya-oba-rasskaza-cely](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely.jpg) [03-v-glave-odno-imya-oba-rasskaza-cely-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/03-v-glave-odno-imya-oba-rasskaza-cely-ves.jpg) | на экране: ← Оглавление ГЛАВА 1 Корни Два соседа Кузьма Лоскутов чинил лодки. Кузьма Лоскутов играл на гармони. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по поряд |
| 4 | Древо: второго имени нет | ✅ прошёл | 1.9 с | [04-drevo-vtorogo-imeni-net](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net.jpg) [04-drevo-vtorogo-imeni-net-ves](iphone/b3-1-p3-2-29-eto-tot-zhe-v-slovare-gla/04-drevo-vtorogo-imeni-net-ves.jpg) |  |
