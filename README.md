# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51627965111
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-1-semya
- **Сценарий × устройство:** 92, прошло 57, не прошло 35

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 1-06 Цены на сайте и в книге одинаковы | desktop | 1. Открыл «Цены», раскрыл вопросы | не закончен | нет |
| 1-14 Фото на /start: не картинка, больше 4 МБ, обычное | android | 3. Выбрал негодный файл (битая картинка): понятное сообщение | expect(locator).toBeVisible() failed Locator: getByText(/Это фото не получилось открыть/) Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal.jpg |
| 1-14 Фото на /start: не картинка, больше 4 МБ, обычное | desktop | 3. Выбрал негодный файл (битая картинка): понятное сообщение | expect(locator).toBeVisible() failed Locator: getByText(/Это фото не получилось открыть/) Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal.jpg |
| 1-14 Фото на /start: не картинка, больше 4 МБ, обычное | ipad | 3. Выбрал негодный файл (битая картинка): понятное сообщение | expect(locator).toBeVisible() failed Locator: getByText(/Это фото не получилось открыть/) Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal.jpg |
| 1-14 Фото на /start: не картинка, больше 4 МБ, обычное | iphone | 3. Выбрал негодный файл (битая картинка): понятное сообщение | expect(locator).toBeVisible() failed Locator: getByText(/Это фото не получилось открыть/) Expected: visible Timeout: 15000ms Error: element(s) not found Call log: | iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal.jpg |
| 1-20 Приглашение команды: годное и негодное | android | 3. У книги условия приглашения | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | android/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal.jpg |
| 1-20 Приглашение команды: годное и негодное | desktop | 3. У книги условия приглашения | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | desktop/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal.jpg |
| 1-20 Приглашение команды: годное и негодное | ipad | 3. У книги условия приглашения | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal.jpg |
| 1-20 Приглашение команды: годное и негодное | iphone | 3. У книги условия приглашения | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   0 | iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | android | 7. Открыл: книга без ключа | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | android | 8. Открыл: запись без ключа | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | android | 11. Открыл: несуществующая глава | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | desktop | 7. Открыл: книга без ключа | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | desktop | 8. Открыл: запись без ключа | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | desktop | 11. Открыл: несуществующая глава | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | ipad | 7. Открыл: книга без ключа | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | ipad | 8. Открыл: запись без ключа | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | ipad | 11. Открыл: несуществующая глава | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | iphone | 7. Открыл: книга без ключа | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | iphone | 8. Открыл: запись без ключа | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha-upal.jpg |
| 1-23 Неверный ключ, без ключа, чужой рассказ | iphone | 11. Открыл: несуществующая глава | сказано, что не открылось expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava-upal.jpg |
| 1-33 Отправка без сети и повтор | android | 3. Понятное сообщение, запись не пропала | expect(locator).toBeVisible() failed Locator: getByText(/интернет\|Нет связи\|Не получилось отправить/i).first() Expected: visible Timeout: 60000ms Error: element(s) not found Call log: | android/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-upal.jpg |
| 1-33 Отправка без сети и повтор | desktop | 3. Понятное сообщение, запись не пропала | expect(locator).toBeVisible() failed Locator: getByText(/интернет\|Нет связи\|Не получилось отправить/i).first() Expected: visible Timeout: 60000ms Error: element(s) not found Call log: | desktop/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-upal.jpg |
| 1-33 Отправка без сети и повтор | ipad | 3. Понятное сообщение, запись не пропала | expect(locator).toBeVisible() failed Locator: getByText(/интернет\|Нет связи\|Не получилось отправить/i).first() Expected: visible Timeout: 60000ms Error: element(s) not found Call log: | ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-upal.jpg |
| 1-33 Отправка без сети и повтор | iphone | 3. Понятное сообщение, запись не пропала | expect(locator).toBeVisible() failed Locator: getByText(/интернет\|Нет связи\|Не получилось отправить/i).first() Expected: visible Timeout: 60000ms Error: element(s) not found Call log: | iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | android | 3. Открыл ссылку снова на этом телефоне | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится Начать запись или | android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | android | 4. Открыл на другом телефоне: то же место | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится Начать запись или | android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | desktop | 3. Открыл ссылку снова на этом телефоне | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится Начать запись или | desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | desktop | 4. Открыл на другом телефоне: то же место | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится Начать запись или | desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | ipad | 3. Открыл ссылку снова на этом телефоне | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится 🎙 Чтобы телефон  | ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | ipad | 4. Открыл на другом телефоне: то же место | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится 🎙 Чтобы телефон  | ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | iphone | 3. Открыл ссылку снова на этом телефоне | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится 🎙 Чтобы телефон  | iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg |
| 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне | iphone | 4. Открыл на другом телефоне: то же место | expect(received).toMatch(expected) Expected pattern: /Продолжим\|остановились\|вернёмся\|возвращени/i Received string:  "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Расскажите о вашей маме. Какой она была? Вопрос · голос готовится 🎙 Чтобы телефон  | iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg |
| 1-43 Рассказчик у стены оплаты: платит владелец | android | — | упал до первого шага или между шагами | android/b3-1-s1x-1-43-rasskazchik-u-steny-oplat |
| 1-43 Рассказчик у стены оплаты: платит владелец | desktop | — | упал до первого шага или между шагами | desktop/b3-1-s1x-1-43-rasskazchik-u-steny-oplat |
| 1-43 Рассказчик у стены оплаты: платит владелец | ipad | — | упал до первого шага или между шагами | ipad/b3-1-s1x-1-43-rasskazchik-u-steny-oplat |
| 1-43 Рассказчик у стены оплаты: платит владелец | iphone | — | упал до первого шага или между шагами | iphone/b3-1-s1x-1-43-rasskazchik-u-steny-oplat |
| 1-51 Дополнение к готовой главе: пересобрать и «Вписать руками» | android | 5. «Вписать руками»: дописал в текст и сохранил | locator.inputValue: Test timeout of 480000ms exceeded. Call log: - waiting for getByLabel('Текст главы', { exact: true })  | нет |
| 1-51 Дополнение к готовой главе: пересобрать и «Вписать руками» | desktop | 5. «Вписать руками»: дописал в текст и сохранил | locator.inputValue: Test timeout of 480000ms exceeded. Call log: - waiting for getByLabel('Текст главы', { exact: true })  | нет |
| 1-51 Дополнение к готовой главе: пересобрать и «Вписать руками» | ipad | 5. «Вписать руками»: дописал в текст и сохранил | locator.inputValue: Test timeout of 480000ms exceeded. Call log: - waiting for getByLabel('Текст главы', { exact: true })  | нет |
| 1-51 Дополнение к готовой главе: пересобрать и «Вписать руками» | iphone | 5. «Вписать руками»: дописал в текст и сохранил | locator.inputValue: Test timeout of 480000ms exceeded. Call log: - waiting for getByLabel('Текст главы', { exact: true })  | нет |
| 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка | android | 3. 1-56 Сообщение о связи, можно нажать ещё раз | expect(locator).toBeVisible() failed Locator: getByText(/Нет связи/) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat-upal.jpg |
| 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка | android | 7. 1-56 Две сборки разом: вторая получает отказ «уже собирается» | expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 1 Array [ 200, -   409, | нет |
| 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка | desktop | 3. 1-56 Сообщение о связи, можно нажать ещё раз | expect(locator).toBeVisible() failed Locator: getByText(/Нет связи/) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat-upal.jpg |
| 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка | desktop | 7. 1-56 Две сборки разом: вторая получает отказ «уже собирается» | expect(received).toEqual(expected) // deep equality - Expected  - 1 + Received  + 1 Array [ 200, -   409, | нет |
| 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка | android | 2. Послушал рассказ: звук отдаётся, перемотка работает | expect(locator).toBeVisible() failed Locator: getByRole('heading', { level: 1 }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal.jpg |
| 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка | desktop | 2. Послушал рассказ: звук отдаётся, перемотка работает | expect(locator).toBeVisible() failed Locator: getByRole('heading', { level: 1 }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal.jpg |
| 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка | ipad | 2. Послушал рассказ: звук отдаётся, перемотка работает | expect(locator).toBeVisible() failed Locator: getByRole('heading', { level: 1 }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal.jpg |
| 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка | iphone | 2. Послушал рассказ: звук отдаётся, перемотка работает | expect(locator).toBeVisible() failed Locator: getByRole('heading', { level: 1 }).first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal.jpg |

## Все шаги

### ✅ 1-06 Цены на сайте и в книге одинаковы — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Цены», раскрыл вопросы | ✅ прошёл | 1.6 с | [01-otkryl-ceny-raskryl-voprosy](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy.jpg) [01-otkryl-ceny-raskryl-voprosy-ves](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy-ves.jpg) | на сайте: digital-1 — 12 900 ₸; digital-2 — 14 900 ₸; digital-3 — 16 900 ₸; print-1 — 39 900 ₸; print-2 — 59 900 ₸; extra.tale2 — 6 900 ₸; extra.lang — 4 900 ₸; extra.audiobook — 6 900 ₸; extra.audiobook.lang — 2 900 ₸; extra.audiobook.redo — 2 900 ₸; extra.little_story — В подарок |
| 2 | Кнопка создания ведёт на /start | ✅ прошёл | 0.1 с | [02-knopka-sozdaniya-vedet-na-start](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/02-knopka-sozdaniya-vedet-na-start.jpg) |  |
| 3 | Экран выбора версии внутри книги | ✅ прошёл | 0.3 с | [03-ekran-vybora-versii-vnutri-knigi](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi.jpg) [03-ekran-vybora-versii-vnutri-knigi-ves](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi-ves.jpg) | в книге: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Тариф и покупки КНИГА СЕМЬИ · 우리 이야기 Какой будет ваша книга? Б3-1 цены android 51627965111 Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга 디지털 책 Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная 16 900 ₸ 8 г |
| 4 | На «Ценах» есть версии книги с ценой | ✅ прошёл | 0.0 с |  |  |
| 5 | Цена digital-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [05-cena-digital-1-iz-cen-stoit-i-na-oplate](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate.jpg) [05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 6 | Цена digital-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [06-cena-digital-2-iz-cen-stoit-i-na-oplate](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate.jpg) [06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 7 | Цена digital-3 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [07-cena-digital-3-iz-cen-stoit-i-na-oplate](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate.jpg) [07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 8 | Цена print-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [08-cena-print-1-iz-cen-stoit-i-na-oplate](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate.jpg) [08-cena-print-1-iz-cen-stoit-i-na-oplate-ves](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 9 | Цена print-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [09-cena-print-2-iz-cen-stoit-i-na-oplate](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate.jpg) [09-cena-print-2-iz-cen-stoit-i-na-oplate-ves](android/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |

### ⏱ 1-06 Цены на сайте и в книге одинаковы — Компьютер

Роль: гость · папка `desktop/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Цены», раскрыл вопросы | ⏱ не закончен | 0.0 с |  |  |

### ✅ 1-06 Цены на сайте и в книге одинаковы — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Цены», раскрыл вопросы | ✅ прошёл | 2.0 с | [01-otkryl-ceny-raskryl-voprosy](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy.jpg) [01-otkryl-ceny-raskryl-voprosy-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy-ves.jpg) | на сайте: digital-1 — 12 900 ₸; digital-2 — 14 900 ₸; digital-3 — 16 900 ₸; print-1 — 39 900 ₸; print-2 — 59 900 ₸; extra.tale2 — 6 900 ₸; extra.lang — 4 900 ₸; extra.audiobook — 6 900 ₸; extra.audiobook.lang — 2 900 ₸; extra.audiobook.redo — 2 900 ₸; extra.little_story — В подарок |
| 2 | Кнопка создания ведёт на /start | ✅ прошёл | 0.3 с | [02-knopka-sozdaniya-vedet-na-start](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/02-knopka-sozdaniya-vedet-na-start.jpg) |  |
| 3 | Экран выбора версии внутри книги | ✅ прошёл | 0.5 с | [03-ekran-vybora-versii-vnutri-knigi](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi.jpg) [03-ekran-vybora-versii-vnutri-knigi-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi-ves.jpg) | в книге: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Тариф и покупки КНИГА СЕМЬИ · 우리 이야기 Какой будет ваша книга? Б3-1 цены ipad 51627965111 Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга 디지털 책 Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная 16 900 ₸ 8 глав |
| 4 | На «Ценах» есть версии книги с ценой | ✅ прошёл | 0.0 с |  |  |
| 5 | Цена digital-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [05-cena-digital-1-iz-cen-stoit-i-na-oplate](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate.jpg) [05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 6 | Цена digital-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [06-cena-digital-2-iz-cen-stoit-i-na-oplate](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate.jpg) [06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 7 | Цена digital-3 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [07-cena-digital-3-iz-cen-stoit-i-na-oplate](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate.jpg) [07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 8 | Цена print-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [08-cena-print-1-iz-cen-stoit-i-na-oplate](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate.jpg) [08-cena-print-1-iz-cen-stoit-i-na-oplate-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 9 | Цена print-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [09-cena-print-2-iz-cen-stoit-i-na-oplate](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate.jpg) [09-cena-print-2-iz-cen-stoit-i-na-oplate-ves](ipad/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |

### ✅ 1-06 Цены на сайте и в книге одинаковы — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл «Цены», раскрыл вопросы | ✅ прошёл | 1.7 с | [01-otkryl-ceny-raskryl-voprosy](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy.jpg) [01-otkryl-ceny-raskryl-voprosy-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/01-otkryl-ceny-raskryl-voprosy-ves.jpg) | на сайте: digital-1 — 12 900 ₸; digital-2 — 14 900 ₸; digital-3 — 16 900 ₸; print-1 — 39 900 ₸; print-2 — 59 900 ₸; extra.tale2 — 6 900 ₸; extra.lang — 4 900 ₸; extra.audiobook — 6 900 ₸; extra.audiobook.lang — 2 900 ₸; extra.audiobook.redo — 2 900 ₸; extra.little_story — В подарок |
| 2 | Кнопка создания ведёт на /start | ✅ прошёл | 0.1 с | [02-knopka-sozdaniya-vedet-na-start](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/02-knopka-sozdaniya-vedet-na-start.jpg) [02-knopka-sozdaniya-vedet-na-start-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/02-knopka-sozdaniya-vedet-na-start-ves.jpg) |  |
| 3 | Экран выбора версии внутри книги | ✅ прошёл | 0.2 с | [03-ekran-vybora-versii-vnutri-knigi](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi.jpg) [03-ekran-vybora-versii-vnutri-knigi-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/03-ekran-vybora-versii-vnutri-knigi-ves.jpg) | в книге: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Тариф и покупки КНИГА СЕМЬИ · 우리 이야기 Какой будет ваша книга? Б3-1 цены iphone 51627965111 Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)». Цифровая книга 디지털 책 Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная 16 900 ₸ 8 гл |
| 4 | На «Ценах» есть версии книги с ценой | ✅ прошёл | 0.0 с |  |  |
| 5 | Цена digital-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [05-cena-digital-1-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate.jpg) [05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/05-cena-digital-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 6 | Цена digital-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [06-cena-digital-2-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate.jpg) [06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/06-cena-digital-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 7 | Цена digital-3 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [07-cena-digital-3-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate.jpg) [07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/07-cena-digital-3-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 8 | Цена print-1 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [08-cena-print-1-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate.jpg) [08-cena-print-1-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/08-cena-print-1-iz-cen-stoit-i-na-oplate-ves.jpg) |  |
| 9 | Цена print-2 из «Цен» стоит и на оплате | ✅ прошёл | 0.0 с | [09-cena-print-2-iz-cen-stoit-i-na-oplate](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate.jpg) [09-cena-print-2-iz-cen-stoit-i-na-oplate-ves](iphone/b3-1-s1x-1-06-ceny-na-sayte-i-v-knige-o/09-cena-print-2-iz-cen-stoit-i-na-oplate-ves.jpg) |  |

### ✅ 1-08 Оферта и возврат: открываются, ждут юриста, закрыты от поиска — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Документ /legal/offer | ✅ прошёл | 0.8 с | [01-dokument-legal-offer](android/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer.jpg) [01-dokument-legal-offer-ves](android/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer-ves.jpg) |  |
| 2 | Документ /legal/refund | ✅ прошёл | 0.1 с | [02-dokument-legal-refund](android/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund.jpg) [02-dokument-legal-refund-ves](android/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund-ves.jpg) |  |

### ✅ 1-08 Оферта и возврат: открываются, ждут юриста, закрыты от поиска — Компьютер

Роль: гость · папка `desktop/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Документ /legal/offer | ✅ прошёл | 0.9 с | [01-dokument-legal-offer](desktop/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer.jpg) [01-dokument-legal-offer-ves](desktop/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer-ves.jpg) |  |
| 2 | Документ /legal/refund | ✅ прошёл | 0.1 с | [02-dokument-legal-refund](desktop/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund.jpg) [02-dokument-legal-refund-ves](desktop/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund-ves.jpg) |  |

### ✅ 1-08 Оферта и возврат: открываются, ждут юриста, закрыты от поиска — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Документ /legal/offer | ✅ прошёл | 0.8 с | [01-dokument-legal-offer](ipad/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer.jpg) [01-dokument-legal-offer-ves](ipad/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer-ves.jpg) |  |
| 2 | Документ /legal/refund | ✅ прошёл | 0.2 с | [02-dokument-legal-refund](ipad/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund.jpg) [02-dokument-legal-refund-ves](ipad/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund-ves.jpg) |  |

### ✅ 1-08 Оферта и возврат: открываются, ждут юриста, закрыты от поиска — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Документ /legal/offer | ✅ прошёл | 0.7 с | [01-dokument-legal-offer](iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer.jpg) [01-dokument-legal-offer-ves](iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/01-dokument-legal-offer-ves.jpg) |  |
| 2 | Документ /legal/refund | ✅ прошёл | 0.1 с | [02-dokument-legal-refund](iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund.jpg) [02-dokument-legal-refund-ves](iphone/b3-1-s1x-1-08-oferta-i-vozvrat-otkryvay/02-dokument-legal-refund-ves.jpg) |  |

### ✅ 1-10 1-13 1-15 Новая карточка /start: согласие, политика, возврат, книга как ввели — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил имя, год и название | ✅ прошёл | 0.5 с | [01-zapolnil-imya-god-i-nazvanie](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie.jpg) [01-zapolnil-imya-god-i-nazvanie-ves](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie-ves.jpg) | карточка start_v3: есть |
| 2 | 1-13 Без галочки книга не создаётся, экран просит её поставить | ✅ прошёл | 1.1 с | [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek.jpg) [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves.jpg) | кнопка неактивна; подсказка: Поставьте галочку согласия — тогда можно будет создать книгу. |
| 3 | 1-13 Политика открывается отдельно, введённое на месте | ✅ прошёл | 0.3 с | [03-1-13-politika-otkryvaetsya-otdel-no-vved](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved.jpg) [03-1-13-politika-otkryvaetsya-otdel-no-vved-ves](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved-ves.jpg) |  |
| 4 | 1-15 Обновил страницу: введённое на месте | ✅ прошёл | 0.2 с | [04-1-15-obnovil-stranicu-vvedennoe-na-meste](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste.jpg) [04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves.jpg) |  |
| 5 | 1-15 Ушёл на другую страницу и вернулся «Назад» | ✅ прошёл | 0.3 с | [05-1-15-ushel-na-druguyu-stranicu-i-vernuls](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls.jpg) [05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves.jpg) |  |
| 6 | 1-10 Согласие, «Создать книгу» | ✅ прошёл | 0.5 с | [06-1-10-soglasie-sozdat-knigu](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu.jpg) [06-1-10-soglasie-sozdat-knigu-ves](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu-ves.jpg) |  |
| 7 | 1-10 Имя, год и название такие, как ввели | ✅ прошёл | 0.0 с | [07-1-10-imya-god-i-nazvanie-takie-kak-vveli](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli.jpg) [07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves.jpg) | в книге: Вымышленная Анна, 1948; на экране: В Книга: Вымышленная Анна ▾ Сохранить книгу Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она не потеряется, даже если сообщение со ссылкой удалится. Сделать меня владельцем КНИГА СЕМЬИ Б3-1 ст |
| 8 | 1-15 После создания /start пустой | ✅ прошёл | 0.1 с | [08-1-15-posle-sozdaniya-start-pustoy](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy.jpg) [08-1-15-posle-sozdaniya-start-pustoy-ves](android/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy-ves.jpg) |  |

### ✅ 1-10 1-13 1-15 Новая карточка /start: согласие, политика, возврат, книга как ввели — Компьютер

Роль: гость · папка `desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил имя, год и название | ✅ прошёл | 0.4 с | [01-zapolnil-imya-god-i-nazvanie](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie.jpg) [01-zapolnil-imya-god-i-nazvanie-ves](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie-ves.jpg) | карточка start_v3: есть |
| 2 | 1-13 Без галочки книга не создаётся, экран просит её поставить | ✅ прошёл | 1.1 с | [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek.jpg) [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves.jpg) | кнопка неактивна; подсказка: Поставьте галочку согласия — тогда можно будет создать книгу. |
| 3 | 1-13 Политика открывается отдельно, введённое на месте | ✅ прошёл | 0.3 с | [03-1-13-politika-otkryvaetsya-otdel-no-vved](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved.jpg) [03-1-13-politika-otkryvaetsya-otdel-no-vved-ves](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved-ves.jpg) |  |
| 4 | 1-15 Обновил страницу: введённое на месте | ✅ прошёл | 0.1 с | [04-1-15-obnovil-stranicu-vvedennoe-na-meste](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste.jpg) [04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves.jpg) |  |
| 5 | 1-15 Ушёл на другую страницу и вернулся «Назад» | ✅ прошёл | 0.2 с | [05-1-15-ushel-na-druguyu-stranicu-i-vernuls](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls.jpg) [05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves.jpg) |  |
| 6 | 1-10 Согласие, «Создать книгу» | ✅ прошёл | 0.5 с | [06-1-10-soglasie-sozdat-knigu](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu.jpg) [06-1-10-soglasie-sozdat-knigu-ves](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu-ves.jpg) |  |
| 7 | 1-10 Имя, год и название такие, как ввели | ✅ прошёл | 0.0 с | [07-1-10-imya-god-i-nazvanie-takie-kak-vveli](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli.jpg) [07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves.jpg) | в книге: Вымышленная Анна, 1948; на экране: В Книга: Вымышленная Анна ▾ Сохранить книгу Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она не потеряется, даже если сообщение со ссылкой удалится. Сделать меня владельцем КНИГА СЕМЬИ Б3-1 ст |
| 8 | 1-15 После создания /start пустой | ✅ прошёл | 0.1 с | [08-1-15-posle-sozdaniya-start-pustoy](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy.jpg) [08-1-15-posle-sozdaniya-start-pustoy-ves](desktop/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy-ves.jpg) |  |

### ✅ 1-10 1-13 1-15 Новая карточка /start: согласие, политика, возврат, книга как ввели — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил имя, год и название | ✅ прошёл | 1.0 с | [01-zapolnil-imya-god-i-nazvanie](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie.jpg) [01-zapolnil-imya-god-i-nazvanie-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie-ves.jpg) | карточка start_v3: есть |
| 2 | 1-13 Без галочки книга не создаётся, экран просит её поставить | ✅ прошёл | 1.1 с | [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek.jpg) [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves.jpg) | кнопка неактивна; подсказка: Поставьте галочку согласия — тогда можно будет создать книгу. |
| 3 | 1-13 Политика открывается отдельно, введённое на месте | ✅ прошёл | 0.5 с | [03-1-13-politika-otkryvaetsya-otdel-no-vved](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved.jpg) [03-1-13-politika-otkryvaetsya-otdel-no-vved-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved-ves.jpg) |  |
| 4 | 1-15 Обновил страницу: введённое на месте | ✅ прошёл | 0.1 с | [04-1-15-obnovil-stranicu-vvedennoe-na-meste](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste.jpg) [04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves.jpg) |  |
| 5 | 1-15 Ушёл на другую страницу и вернулся «Назад» | ✅ прошёл | 0.5 с | [05-1-15-ushel-na-druguyu-stranicu-i-vernuls](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls.jpg) [05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves.jpg) |  |
| 6 | 1-10 Согласие, «Создать книгу» | ✅ прошёл | 0.6 с | [06-1-10-soglasie-sozdat-knigu](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu.jpg) [06-1-10-soglasie-sozdat-knigu-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu-ves.jpg) |  |
| 7 | 1-10 Имя, год и название такие, как ввели | ✅ прошёл | 0.0 с | [07-1-10-imya-god-i-nazvanie-takie-kak-vveli](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli.jpg) [07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves.jpg) | в книге: Вымышленная Анна, 1948; на экране: В Книга: Вымышленная Анна ▾ Сохранить книгу Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она не потеряется, даже если сообщение со ссылкой удалится. Сделать меня владельцем КНИГА СЕМЬИ Б3-1 ст |
| 8 | 1-15 После создания /start пустой | ✅ прошёл | 0.2 с | [08-1-15-posle-sozdaniya-start-pustoy](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy.jpg) [08-1-15-posle-sozdaniya-start-pustoy-ves](ipad/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy-ves.jpg) |  |

### ✅ 1-10 1-13 1-15 Новая карточка /start: согласие, политика, возврат, книга как ввели — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил имя, год и название | ✅ прошёл | 0.6 с | [01-zapolnil-imya-god-i-nazvanie](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie.jpg) [01-zapolnil-imya-god-i-nazvanie-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/01-zapolnil-imya-god-i-nazvanie-ves.jpg) | карточка start_v3: есть |
| 2 | 1-13 Без галочки книга не создаётся, экран просит её поставить | ✅ прошёл | 1.1 с | [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek.jpg) [02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/02-1-13-bez-galochki-kniga-ne-sozdaetsya-ek-ves.jpg) | кнопка неактивна; подсказка: Поставьте галочку согласия — тогда можно будет создать книгу. |
| 3 | 1-13 Политика открывается отдельно, введённое на месте | ✅ прошёл | 0.4 с | [03-1-13-politika-otkryvaetsya-otdel-no-vved](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved.jpg) [03-1-13-politika-otkryvaetsya-otdel-no-vved-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/03-1-13-politika-otkryvaetsya-otdel-no-vved-ves.jpg) |  |
| 4 | 1-15 Обновил страницу: введённое на месте | ✅ прошёл | 0.2 с | [04-1-15-obnovil-stranicu-vvedennoe-na-meste](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste.jpg) [04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/04-1-15-obnovil-stranicu-vvedennoe-na-meste-ves.jpg) |  |
| 5 | 1-15 Ушёл на другую страницу и вернулся «Назад» | ✅ прошёл | 0.5 с | [05-1-15-ushel-na-druguyu-stranicu-i-vernuls](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls.jpg) [05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/05-1-15-ushel-na-druguyu-stranicu-i-vernuls-ves.jpg) |  |
| 6 | 1-10 Согласие, «Создать книгу» | ✅ прошёл | 0.6 с | [06-1-10-soglasie-sozdat-knigu](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu.jpg) [06-1-10-soglasie-sozdat-knigu-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/06-1-10-soglasie-sozdat-knigu-ves.jpg) |  |
| 7 | 1-10 Имя, год и название такие, как ввели | ✅ прошёл | 0.0 с | [07-1-10-imya-god-i-nazvanie-takie-kak-vveli](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli.jpg) [07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/07-1-10-imya-god-i-nazvanie-takie-kak-vveli-ves.jpg) | в книге: Вымышленная Анна, 1948; на экране: В Книга: Вымышленная Анна ▾ Сохранить книгу Тестовый запуск: оплата демо, деньги не списываются. Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы. Сохраните книгу в аккаунт — тогда она не потеряется, даже если сообщение со ссылкой удалится. Сделать меня владельцем КНИГА СЕМЬИ Б3-1 ст |
| 8 | 1-15 После создания /start пустой | ✅ прошёл | 0.2 с | [08-1-15-posle-sozdaniya-start-pustoy](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy.jpg) [08-1-15-posle-sozdaniya-start-pustoy-ves](iphone/b3-1-s1x-1-10-1-13-1-15-novaya-kartochk/08-1-15-posle-sozdaniya-start-pustoy-ves.jpg) |  |

### ✅ 1-11 1-19 /start без новой карточки и без шага «Страна» — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s1x-1-11-1-19-start-bez-novoy-kart`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие флаги включены | ✅ прошёл | 0.0 с |  | start_v3 вкл, country_gate_v1 вкл, family_region вкл; обе строки проверяются только в прогоне «как в проде»: эти флаги общие на сайт |

### ✅ 1-11 1-19 /start без новой карточки и без шага «Страна» — Компьютер

Роль: гость · папка `desktop/b3-1-s1x-1-11-1-19-start-bez-novoy-kart`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие флаги включены | ✅ прошёл | 0.0 с |  | start_v3 вкл, country_gate_v1 вкл, family_region вкл; обе строки проверяются только в прогоне «как в проде»: эти флаги общие на сайт |

### ✅ 1-11 1-19 /start без новой карточки и без шага «Страна» — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-11-1-19-start-bez-novoy-kart`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие флаги включены | ✅ прошёл | 0.0 с |  | start_v3 вкл, country_gate_v1 вкл, family_region вкл; обе строки проверяются только в прогоне «как в проде»: эти флаги общие на сайт |

### ✅ 1-11 1-19 /start без новой карточки и без шага «Страна» — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-11-1-19-start-bez-novoy-kart`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Какие флаги включены | ✅ прошёл | 0.0 с |  | start_v3 вкл, country_gate_v1 вкл, family_region вкл; обе строки проверяются только в прогоне «как в проде»: эти флаги общие на сайт |

### ✅ 1-12 Почта на /start: с кодом — владелец, без кода — книга всё равно есть — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s1x-1-12-pochta-na-start-s-kodom-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Позже», потом «Указать сейчас», почта, код | ✅ прошёл | 1.1 с | [01-pozzhe-potom-ukazat-seychas-pochta-kod](android/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod.jpg) [01-pozzhe-potom-ukazat-seychas-pochta-kod-ves](android/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod-ves.jpg) |  |
| 2 | Человек сразу владелец | ✅ прошёл | 0.1 с | [02-chelovek-srazu-vladelec](android/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec.jpg) [02-chelovek-srazu-vladelec-ves](android/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec-ves.jpg) |  |
| 3 | Второй раз: код запросил и пропустил | ✅ прошёл | 0.8 с | [03-vtoroy-raz-kod-zaprosil-i-propustil](android/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil.jpg) [03-vtoroy-raz-kod-zaprosil-i-propustil-ves](android/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil-ves.jpg) |  |
| 4 | Книга создана, владельца пока нет | ✅ прошёл | 0.0 с | [04-kniga-sozdana-vladel-ca-poka-net](android/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net.jpg) [04-kniga-sozdana-vladel-ca-poka-net-ves](android/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net-ves.jpg) | роли: нет; на экране: щение со ссылкой удалится. Сделать меня владельцем КНИГА СЕМЬИ Б3-1 почта без кода android 51627965111 Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Отправить семье Скопировать В  |

### ✅ 1-12 Почта на /start: с кодом — владелец, без кода — книга всё равно есть — Компьютер

Роль: владелец · папка `desktop/b3-1-s1x-1-12-pochta-na-start-s-kodom-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Позже», потом «Указать сейчас», почта, код | ✅ прошёл | 0.8 с | [01-pozzhe-potom-ukazat-seychas-pochta-kod](desktop/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod.jpg) [01-pozzhe-potom-ukazat-seychas-pochta-kod-ves](desktop/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod-ves.jpg) |  |
| 2 | Человек сразу владелец | ✅ прошёл | 0.0 с | [02-chelovek-srazu-vladelec](desktop/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec.jpg) [02-chelovek-srazu-vladelec-ves](desktop/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec-ves.jpg) |  |
| 3 | Второй раз: код запросил и пропустил | ✅ прошёл | 0.7 с | [03-vtoroy-raz-kod-zaprosil-i-propustil](desktop/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil.jpg) [03-vtoroy-raz-kod-zaprosil-i-propustil-ves](desktop/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil-ves.jpg) |  |
| 4 | Книга создана, владельца пока нет | ✅ прошёл | 0.0 с | [04-kniga-sozdana-vladel-ca-poka-net](desktop/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net.jpg) [04-kniga-sozdana-vladel-ca-poka-net-ves](desktop/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net-ves.jpg) | роли: нет; на экране: щение со ссылкой удалится. Сделать меня владельцем КНИГА СЕМЬИ Б3-1 почта без кода desktop 51627965111 Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Отправить семье Скопировать В  |

### ✅ 1-12 Почта на /start: с кодом — владелец, без кода — книга всё равно есть — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Позже», потом «Указать сейчас», почта, код | ✅ прошёл | 1.6 с | [01-pozzhe-potom-ukazat-seychas-pochta-kod](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod.jpg) [01-pozzhe-potom-ukazat-seychas-pochta-kod-ves](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod-ves.jpg) |  |
| 2 | Человек сразу владелец | ✅ прошёл | 0.1 с | [02-chelovek-srazu-vladelec](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec.jpg) [02-chelovek-srazu-vladelec-ves](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec-ves.jpg) |  |
| 3 | Второй раз: код запросил и пропустил | ✅ прошёл | 1.3 с | [03-vtoroy-raz-kod-zaprosil-i-propustil](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil.jpg) [03-vtoroy-raz-kod-zaprosil-i-propustil-ves](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil-ves.jpg) |  |
| 4 | Книга создана, владельца пока нет | ✅ прошёл | 0.0 с | [04-kniga-sozdana-vladel-ca-poka-net](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net.jpg) [04-kniga-sozdana-vladel-ca-poka-net-ves](ipad/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net-ves.jpg) | роли: нет; на экране: щение со ссылкой удалится. Сделать меня владельцем КНИГА СЕМЬИ Б3-1 почта без кода ipad 51627965111 Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Отправить семье Скопировать В 📷  |

### ✅ 1-12 Почта на /start: с кодом — владелец, без кода — книга всё равно есть — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Позже», потом «Указать сейчас», почта, код | ✅ прошёл | 1.4 с | [01-pozzhe-potom-ukazat-seychas-pochta-kod](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod.jpg) [01-pozzhe-potom-ukazat-seychas-pochta-kod-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/01-pozzhe-potom-ukazat-seychas-pochta-kod-ves.jpg) |  |
| 2 | Человек сразу владелец | ✅ прошёл | 0.1 с | [02-chelovek-srazu-vladelec](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec.jpg) [02-chelovek-srazu-vladelec-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/02-chelovek-srazu-vladelec-ves.jpg) |  |
| 3 | Второй раз: код запросил и пропустил | ✅ прошёл | 1.2 с | [03-vtoroy-raz-kod-zaprosil-i-propustil](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil.jpg) [03-vtoroy-raz-kod-zaprosil-i-propustil-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/03-vtoroy-raz-kod-zaprosil-i-propustil-ves.jpg) |  |
| 4 | Книга создана, владельца пока нет | ✅ прошёл | 0.0 с | [04-kniga-sozdana-vladel-ca-poka-net](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net.jpg) [04-kniga-sozdana-vladel-ca-poka-net-ves](iphone/b3-1-s1x-1-12-pochta-na-start-s-kodom-v/04-kniga-sozdana-vladel-ca-poka-net-ves.jpg) | роли: нет; на экране: щение со ссылкой удалится. Сделать меня владельцем КНИГА СЕМЬИ Б3-1 почта без кода iphone 51627965111 Книга создана ✓ Это ваша ссылка на книгу — сохраните её и отправьте родным. По ней можно вернуться в любой момент, без пароля. Отправить семье Скопировать В � |

### ❌ 1-14 Фото на /start: не картинка, больше 4 МБ, обычное — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s1x-1-14-foto-na-start-ne-kartinka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму | ✅ прошёл | 0.4 с | [01-zapolnil-formu](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu.jpg) [01-zapolnil-formu-ves](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu-ves.jpg) |  |
| 2 | Выбрал негодный файл (текстовый файл): понятное сообщение | ✅ прошёл | 0.0 с | [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony.jpg) [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves.jpg) |  |
| 3 | Выбрал негодный файл (битая картинка): понятное сообщение | ❌ упал | 15.0 с | [03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal.jpg) [03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal-ves](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal-ves.jpg) |  |
| 4 | Выбрал снимок больше 4 МБ: принят, сообщение об ошибке ушло | ✅ прошёл | 1.5 с | [04-vybral-snimok-bol-she-4-mb-prinyat-soobs](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-vybral-snimok-bol-she-4-mb-prinyat-soobs.jpg) [04-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves.jpg) | размер снимка: 7.3 МБ |
| 5 | Поменял на обычный снимок | ✅ прошёл | 0.1 с | [05-pomenyal-na-obychnyy-snimok](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-pomenyal-na-obychnyy-snimok.jpg) [05-pomenyal-na-obychnyy-snimok-ves](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-pomenyal-na-obychnyy-snimok-ves.jpg) |  |
| 6 | Создал книгу | ✅ прошёл | 0.3 с | [06-sozdal-knigu](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-sozdal-knigu.jpg) [06-sozdal-knigu-ves](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-sozdal-knigu-ves.jpg) |  |
| 7 | Фото сохранилось и видно на странице книги | ✅ прошёл | 0.2 с | [07-foto-sohranilos-i-vidno-na-stranice-knig](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/07-foto-sohranilos-i-vidno-na-stranice-knig.jpg) [07-foto-sohranilos-i-vidno-na-stranice-knig-ves](android/b3-1-s1x-1-14-foto-na-start-ne-kartinka/07-foto-sohranilos-i-vidno-na-stranice-knig-ves.jpg) | картинки: «» видна (файл семьи); «» видна; «» видна; «Вымышленная Мария» видна (файл семьи) |

### ❌ 1-14 Фото на /start: не картинка, больше 4 МБ, обычное — Компьютер

Роль: гость · папка `desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму | ✅ прошёл | 0.3 с | [01-zapolnil-formu](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu.jpg) [01-zapolnil-formu-ves](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu-ves.jpg) |  |
| 2 | Выбрал негодный файл (текстовый файл): понятное сообщение | ✅ прошёл | 0.0 с | [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony.jpg) [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves.jpg) |  |
| 3 | Выбрал негодный файл (битая картинка): понятное сообщение | ❌ упал | 15.0 с | [03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal.jpg) [03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal-ves](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal-ves.jpg) |  |
| 4 | Выбрал снимок больше 4 МБ: принят, сообщение об ошибке ушло | ✅ прошёл | 1.4 с | [04-vybral-snimok-bol-she-4-mb-prinyat-soobs](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-vybral-snimok-bol-she-4-mb-prinyat-soobs.jpg) [04-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves.jpg) | размер снимка: 7.3 МБ |
| 5 | Поменял на обычный снимок | ✅ прошёл | 0.1 с | [05-pomenyal-na-obychnyy-snimok](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-pomenyal-na-obychnyy-snimok.jpg) [05-pomenyal-na-obychnyy-snimok-ves](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-pomenyal-na-obychnyy-snimok-ves.jpg) |  |
| 6 | Создал книгу | ✅ прошёл | 0.3 с | [06-sozdal-knigu](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-sozdal-knigu.jpg) [06-sozdal-knigu-ves](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-sozdal-knigu-ves.jpg) |  |
| 7 | Фото сохранилось и видно на странице книги | ✅ прошёл | 0.2 с | [07-foto-sohranilos-i-vidno-na-stranice-knig](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/07-foto-sohranilos-i-vidno-na-stranice-knig.jpg) [07-foto-sohranilos-i-vidno-na-stranice-knig-ves](desktop/b3-1-s1x-1-14-foto-na-start-ne-kartinka/07-foto-sohranilos-i-vidno-na-stranice-knig-ves.jpg) | картинки: «» видна (файл семьи); «» видна; «» видна; «Вымышленная Мария» видна (файл семьи) |

### ❌ 1-14 Фото на /start: не картинка, больше 4 МБ, обычное — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму | ✅ прошёл | 0.7 с | [01-zapolnil-formu](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu.jpg) [01-zapolnil-formu-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu-ves.jpg) |  |
| 2 | Выбрал негодный файл (текстовый файл): понятное сообщение | ✅ прошёл | 0.0 с | [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony.jpg) [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves.jpg) |  |
| 3 | Выбрал негодный файл (битая картинка): понятное сообщение | ❌ упал | 15.0 с | [03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal.jpg) [03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal-ves.jpg) |  |
| 4 | Выбрал снимок больше 4 МБ: принят, сообщение об ошибке ушло | ✅ прошёл | 1.1 с | [04-vybral-snimok-bol-she-4-mb-prinyat-soobs](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-vybral-snimok-bol-she-4-mb-prinyat-soobs.jpg) [04-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves.jpg) | размер снимка: 7.3 МБ |
| 5 | Поменял на обычный снимок | ✅ прошёл | 0.1 с | [05-pomenyal-na-obychnyy-snimok](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-pomenyal-na-obychnyy-snimok.jpg) [05-pomenyal-na-obychnyy-snimok-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-pomenyal-na-obychnyy-snimok-ves.jpg) |  |
| 6 | Создал книгу | ✅ прошёл | 0.3 с | [06-sozdal-knigu](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-sozdal-knigu.jpg) [06-sozdal-knigu-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-sozdal-knigu-ves.jpg) |  |
| 7 | Фото сохранилось и видно на странице книги | ✅ прошёл | 0.2 с | [07-foto-sohranilos-i-vidno-na-stranice-knig](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/07-foto-sohranilos-i-vidno-na-stranice-knig.jpg) [07-foto-sohranilos-i-vidno-na-stranice-knig-ves](ipad/b3-1-s1x-1-14-foto-na-start-ne-kartinka/07-foto-sohranilos-i-vidno-na-stranice-knig-ves.jpg) | картинки: «» видна (файл семьи); «» видна; «» видна; «Вымышленная Мария» видна (файл семьи) |

### ❌ 1-14 Фото на /start: не картинка, больше 4 МБ, обычное — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму | ✅ прошёл | 0.5 с | [01-zapolnil-formu](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu.jpg) [01-zapolnil-formu-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/01-zapolnil-formu-ves.jpg) |  |
| 2 | Выбрал негодный файл (текстовый файл): понятное сообщение | ✅ прошёл | 0.0 с | [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony.jpg) [02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/02-vybral-negodnyy-fayl-tekstovyy-fayl-pony-ves.jpg) |  |
| 3 | Выбрал негодный файл (битая картинка): понятное сообщение | ❌ упал | 15.0 с | [03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal.jpg) [03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/03-vybral-negodnyy-fayl-bitaya-kartinka-pon-upal-ves.jpg) |  |
| 4 | Выбрал снимок больше 4 МБ: принят, сообщение об ошибке ушло | ✅ прошёл | 1.0 с | [04-vybral-snimok-bol-she-4-mb-prinyat-soobs](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-vybral-snimok-bol-she-4-mb-prinyat-soobs.jpg) [04-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/04-vybral-snimok-bol-she-4-mb-prinyat-soobs-ves.jpg) | размер снимка: 7.3 МБ |
| 5 | Поменял на обычный снимок | ✅ прошёл | 0.1 с | [05-pomenyal-na-obychnyy-snimok](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-pomenyal-na-obychnyy-snimok.jpg) [05-pomenyal-na-obychnyy-snimok-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/05-pomenyal-na-obychnyy-snimok-ves.jpg) |  |
| 6 | Создал книгу | ✅ прошёл | 0.3 с | [06-sozdal-knigu](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-sozdal-knigu.jpg) [06-sozdal-knigu-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/06-sozdal-knigu-ves.jpg) |  |
| 7 | Фото сохранилось и видно на странице книги | ✅ прошёл | 0.2 с | [07-foto-sohranilos-i-vidno-na-stranice-knig](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/07-foto-sohranilos-i-vidno-na-stranice-knig.jpg) [07-foto-sohranilos-i-vidno-na-stranice-knig-ves](iphone/b3-1-s1x-1-14-foto-na-start-ne-kartinka/07-foto-sohranilos-i-vidno-na-stranice-knig-ves.jpg) | картинки: «» видна (файл семьи); «» видна; «» видна; «Вымышленная Мария» видна (файл семьи) |

### ✅ 1-16 «Создать книгу» дважды и без сети — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Два быстрых нажатия | ✅ прошёл | 0.5 с | [01-dva-bystryh-nazhatiya](android/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya.jpg) [01-dva-bystryh-nazhatiya-ves](android/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya-ves.jpg) |  |
| 2 | Книга одна | ✅ прошёл | 0.0 с | [02-kniga-odna](android/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna.jpg) [02-kniga-odna-ves](android/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna-ves.jpg) |  |
| 3 | Нажал без сети | ✅ прошёл | 3.4 с | [03-nazhal-bez-seti](android/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti.jpg) [03-nazhal-bez-seti-ves](android/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti-ves.jpg) |  |
| 4 | Экран говорит об ошибке, введённое на месте | ✅ прошёл | 0.0 с | [04-ekran-govorit-ob-oshibke-vvedennoe-na-me](android/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me.jpg) [04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves](android/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves.jpg) | на экране: делать меня владельцем». Указать сейчас Failed to fetch Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая книгу, вы соглашаетесь с Политикой конфиденциальности и обработкой данных. Создать книг — ошибка по-английски (П-02) |
| 5 | Сеть вернулась: повтор создаёт одну книгу | ✅ прошёл | 0.2 с | [05-set-vernulas-povtor-sozdaet-odnu-knigu](android/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu.jpg) [05-set-vernulas-povtor-sozdaet-odnu-knigu-ves](android/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ 1-16 «Создать книгу» дважды и без сети — Компьютер

Роль: гость · папка `desktop/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Два быстрых нажатия | ✅ прошёл | 0.6 с | [01-dva-bystryh-nazhatiya](desktop/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya.jpg) [01-dva-bystryh-nazhatiya-ves](desktop/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya-ves.jpg) |  |
| 2 | Книга одна | ✅ прошёл | 0.0 с | [02-kniga-odna](desktop/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna.jpg) [02-kniga-odna-ves](desktop/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna-ves.jpg) |  |
| 3 | Нажал без сети | ✅ прошёл | 3.5 с | [03-nazhal-bez-seti](desktop/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti.jpg) [03-nazhal-bez-seti-ves](desktop/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti-ves.jpg) |  |
| 4 | Экран говорит об ошибке, введённое на месте | ✅ прошёл | 0.0 с | [04-ekran-govorit-ob-oshibke-vvedennoe-na-me](desktop/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me.jpg) [04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves](desktop/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves.jpg) | на экране: делать меня владельцем». Указать сейчас Failed to fetch Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая книгу, вы соглашаетесь с Политикой конфиденциальности и обработкой данных. Создать книг — ошибка по-английски (П-02) |
| 5 | Сеть вернулась: повтор создаёт одну книгу | ✅ прошёл | 0.2 с | [05-set-vernulas-povtor-sozdaet-odnu-knigu](desktop/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu.jpg) [05-set-vernulas-povtor-sozdaet-odnu-knigu-ves](desktop/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ 1-16 «Создать книгу» дважды и без сети — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Два быстрых нажатия | ✅ прошёл | 0.8 с | [01-dva-bystryh-nazhatiya](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya.jpg) [01-dva-bystryh-nazhatiya-ves](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya-ves.jpg) |  |
| 2 | Книга одна | ✅ прошёл | 0.0 с | [02-kniga-odna](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna.jpg) [02-kniga-odna-ves](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna-ves.jpg) |  |
| 3 | Нажал без сети | ✅ прошёл | 3.4 с | [03-nazhal-bez-seti](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti.jpg) [03-nazhal-bez-seti-ves](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti-ves.jpg) |  |
| 4 | Экран говорит об ошибке, введённое на месте | ✅ прошёл | 0.0 с | [04-ekran-govorit-ob-oshibke-vvedennoe-na-me](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me.jpg) [04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves.jpg) | на экране: делать меня владельцем». Указать сейчас Load failed Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая книгу, вы соглашаетесь с Политикой конфиденциальности и обработкой данных. Создать книгу По — ошибка по-английски (П-02) |
| 5 | Сеть вернулась: повтор создаёт одну книгу | ✅ прошёл | 0.2 с | [05-set-vernulas-povtor-sozdaet-odnu-knigu](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu.jpg) [05-set-vernulas-povtor-sozdaet-odnu-knigu-ves](ipad/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 1-16 «Создать книгу» дважды и без сети — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Два быстрых нажатия | ✅ прошёл | 0.7 с | [01-dva-bystryh-nazhatiya](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya.jpg) [01-dva-bystryh-nazhatiya-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/01-dva-bystryh-nazhatiya-ves.jpg) |  |
| 2 | Книга одна | ✅ прошёл | 0.0 с | [02-kniga-odna](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna.jpg) [02-kniga-odna-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/02-kniga-odna-ves.jpg) |  |
| 3 | Нажал без сети | ✅ прошёл | 3.3 с | [03-nazhal-bez-seti](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti.jpg) [03-nazhal-bez-seti-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/03-nazhal-bez-seti-ves.jpg) |  |
| 4 | Экран говорит об ошибке, введённое на месте | ✅ прошёл | 0.0 с | [04-ekran-govorit-ob-oshibke-vvedennoe-na-me](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me.jpg) [04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/04-ekran-govorit-ob-oshibke-vvedennoe-na-me-ves.jpg) | на экране: делать меня владельцем». Указать сейчас Load failed Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна) Создавая книгу, вы соглашаетесь с Политикой конфиденциальности и обработкой данных. Создать книгу По — ошибка по-английски (П-02) |
| 5 | Сеть вернулась: повтор создаёт одну книгу | ✅ прошёл | 0.2 с | [05-set-vernulas-povtor-sozdaet-odnu-knigu](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu.jpg) [05-set-vernulas-povtor-sozdaet-odnu-knigu-ves](iphone/b3-1-s1x-1-16-sozdat-knigu-dvazhdy-i-be/05-set-vernulas-povtor-sozdaet-odnu-knigu-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ 1-20 Приглашение команды: годное и негодное — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s1x-1-20-priglashenie-komandy-godn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Годное приглашение: видно «По приглашению команды» | ✅ прошёл | 0.2 с | [01-godnoe-priglashenie-vidno-po-priglasheni](android/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni.jpg) [01-godnoe-priglashenie-vidno-po-priglasheni-ves](android/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni-ves.jpg) |  |
| 2 | Создал книгу | ✅ прошёл | 0.2 с | [02-sozdal-knigu](android/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu.jpg) [02-sozdal-knigu-ves](android/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu-ves.jpg) |  |
| 3 | У книги условия приглашения | ❌ упал | 0.0 с | [03-u-knigi-usloviya-priglasheniya-upal](android/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal.jpg) [03-u-knigi-usloviya-priglasheniya-upal-ves](android/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal-ves.jpg) | флаги книги: нет |
| 4 | Негодное приглашение (неверное): обычный старт | ✅ прошёл | 0.1 с | [04-negodnoe-priglashenie-nevernoe-obychnyy](android/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy.jpg) [04-negodnoe-priglashenie-nevernoe-obychnyy-ves](android/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy-ves.jpg) |  |
| 5 | Негодное приглашение (просроченный билет): обычный старт | ✅ прошёл | 0.1 с | [05-negodnoe-priglashenie-prosrochennyy-bile](android/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile.jpg) [05-negodnoe-priglashenie-prosrochennyy-bile-ves](android/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile-ves.jpg) |  |

### ❌ 1-20 Приглашение команды: годное и негодное — Компьютер

Роль: гость · папка `desktop/b3-1-s1x-1-20-priglashenie-komandy-godn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Годное приглашение: видно «По приглашению команды» | ✅ прошёл | 0.3 с | [01-godnoe-priglashenie-vidno-po-priglasheni](desktop/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni.jpg) [01-godnoe-priglashenie-vidno-po-priglasheni-ves](desktop/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni-ves.jpg) |  |
| 2 | Создал книгу | ✅ прошёл | 0.3 с | [02-sozdal-knigu](desktop/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu.jpg) [02-sozdal-knigu-ves](desktop/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu-ves.jpg) |  |
| 3 | У книги условия приглашения | ❌ упал | 0.0 с | [03-u-knigi-usloviya-priglasheniya-upal](desktop/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal.jpg) [03-u-knigi-usloviya-priglasheniya-upal-ves](desktop/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal-ves.jpg) | флаги книги: нет |
| 4 | Негодное приглашение (неверное): обычный старт | ✅ прошёл | 0.1 с | [04-negodnoe-priglashenie-nevernoe-obychnyy](desktop/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy.jpg) [04-negodnoe-priglashenie-nevernoe-obychnyy-ves](desktop/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy-ves.jpg) |  |
| 5 | Негодное приглашение (просроченный билет): обычный старт | ✅ прошёл | 0.1 с | [05-negodnoe-priglashenie-prosrochennyy-bile](desktop/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile.jpg) [05-negodnoe-priglashenie-prosrochennyy-bile-ves](desktop/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile-ves.jpg) |  |

### ❌ 1-20 Приглашение команды: годное и негодное — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-20-priglashenie-komandy-godn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Годное приглашение: видно «По приглашению команды» | ✅ прошёл | 0.5 с | [01-godnoe-priglashenie-vidno-po-priglasheni](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni.jpg) [01-godnoe-priglashenie-vidno-po-priglasheni-ves](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni-ves.jpg) |  |
| 2 | Создал книгу | ✅ прошёл | 0.3 с | [02-sozdal-knigu](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu.jpg) [02-sozdal-knigu-ves](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu-ves.jpg) |  |
| 3 | У книги условия приглашения | ❌ упал | 0.0 с | [03-u-knigi-usloviya-priglasheniya-upal](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal.jpg) [03-u-knigi-usloviya-priglasheniya-upal-ves](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal-ves.jpg) | флаги книги: нет |
| 4 | Негодное приглашение (неверное): обычный старт | ✅ прошёл | 0.1 с | [04-negodnoe-priglashenie-nevernoe-obychnyy](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy.jpg) [04-negodnoe-priglashenie-nevernoe-obychnyy-ves](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy-ves.jpg) |  |
| 5 | Негодное приглашение (просроченный билет): обычный старт | ✅ прошёл | 0.1 с | [05-negodnoe-priglashenie-prosrochennyy-bile](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile.jpg) [05-negodnoe-priglashenie-prosrochennyy-bile-ves](ipad/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile-ves.jpg) |  |

### ❌ 1-20 Приглашение команды: годное и негодное — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-20-priglashenie-komandy-godn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Годное приглашение: видно «По приглашению команды» | ✅ прошёл | 0.4 с | [01-godnoe-priglashenie-vidno-po-priglasheni](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni.jpg) [01-godnoe-priglashenie-vidno-po-priglasheni-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/01-godnoe-priglashenie-vidno-po-priglasheni-ves.jpg) |  |
| 2 | Создал книгу | ✅ прошёл | 0.3 с | [02-sozdal-knigu](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu.jpg) [02-sozdal-knigu-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/02-sozdal-knigu-ves.jpg) |  |
| 3 | У книги условия приглашения | ❌ упал | 0.0 с | [03-u-knigi-usloviya-priglasheniya-upal](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal.jpg) [03-u-knigi-usloviya-priglasheniya-upal-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/03-u-knigi-usloviya-priglasheniya-upal-ves.jpg) | флаги книги: нет |
| 4 | Негодное приглашение (неверное): обычный старт | ✅ прошёл | 0.1 с | [04-negodnoe-priglashenie-nevernoe-obychnyy](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy.jpg) [04-negodnoe-priglashenie-nevernoe-obychnyy-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/04-negodnoe-priglashenie-nevernoe-obychnyy-ves.jpg) |  |
| 5 | Негодное приглашение (просроченный билет): обычный старт | ✅ прошёл | 0.1 с | [05-negodnoe-priglashenie-prosrochennyy-bile](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile.jpg) [05-negodnoe-priglashenie-prosrochennyy-bile-ves](iphone/b3-1-s1x-1-20-priglashenie-komandy-godn/05-negodnoe-priglashenie-prosrochennyy-bile-ves.jpg) |  |

### ✅ 1-22 1-57 Читатель: не записывает, свою книгу скачивает, чужую нет — Телефон Android, вертикально

Роль: читатель · папка `android/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Обе книги собраны в PDF | ✅ прошёл | 0.6 с |  |  |
| 2 | 1-22 Экран записи: «Вы читатель этой книги», кнопок записи нет | ✅ прошёл | 0.1 с | [02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi](android/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi.jpg) |  |
| 3 | 1-22 Книга читается | ✅ прошёл | 0.1 с | [03-1-22-kniga-chitaetsya](android/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya.jpg) [03-1-22-kniga-chitaetsya-ves](android/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya-ves.jpg) | действия записи на странице книги: Подарок: история для самых маленьких Откроется, когда книга будет записана целиком: осталось 16 тем в 8 разделах → |
| 4 | 1-22 Прямой запрос на запись /api/sessions: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 5 | 1-22 Прямой запрос на запись /api/upload-url: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 6 | 1-22 Прямой запрос на запись /api/stories: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 7 | 1-22 Рассказов не прибавилось | ✅ прошёл | 0.0 с |  |  |
| 8 | 1-57 Читатель скачивает свою книгу | ✅ прошёл | 0.2 с | [08-1-57-chitatel-skachivaet-svoyu-knigu](android/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu.jpg) [08-1-57-chitatel-skachivaet-svoyu-knigu-ves](android/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu-ves.jpg) [08-pdf-str-01](android/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-01.jpg) [08-pdf-str-02](android/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-02.jpg) [08-pdf-str-03](android/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-03.jpg) [08-pdf-str-04](android/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-04.jpg) [08-pdf-str-05](android/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-05.jpg) [08-pdf-str-06](android/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-06.jpg) | PDF: страниц 6 |
| 9 | 1-57 PDF чужой книги по её номеру не отдаётся | ✅ прошёл | 0.0 с |  | со своим ключом 403, без ключа 403 |

### ✅ 1-22 1-57 Читатель: не записывает, свою книгу скачивает, чужую нет — Компьютер

Роль: читатель · папка `desktop/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Обе книги собраны в PDF | ✅ прошёл | 0.4 с |  |  |
| 2 | 1-22 Экран записи: «Вы читатель этой книги», кнопок записи нет | ✅ прошёл | 0.1 с | [02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi](desktop/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi.jpg) |  |
| 3 | 1-22 Книга читается | ✅ прошёл | 0.2 с | [03-1-22-kniga-chitaetsya](desktop/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya.jpg) [03-1-22-kniga-chitaetsya-ves](desktop/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya-ves.jpg) | действия записи на странице книги: Подарок: история для самых маленьких Откроется, когда книга будет записана целиком: осталось 16 тем в 8 разделах → |
| 4 | 1-22 Прямой запрос на запись /api/sessions: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 5 | 1-22 Прямой запрос на запись /api/upload-url: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 6 | 1-22 Прямой запрос на запись /api/stories: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 7 | 1-22 Рассказов не прибавилось | ✅ прошёл | 0.0 с |  |  |
| 8 | 1-57 Читатель скачивает свою книгу | ✅ прошёл | 0.2 с | [08-1-57-chitatel-skachivaet-svoyu-knigu](desktop/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu.jpg) [08-1-57-chitatel-skachivaet-svoyu-knigu-ves](desktop/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu-ves.jpg) [08-pdf-str-01](desktop/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-01.jpg) [08-pdf-str-02](desktop/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-02.jpg) [08-pdf-str-03](desktop/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-03.jpg) [08-pdf-str-04](desktop/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-04.jpg) [08-pdf-str-05](desktop/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-05.jpg) [08-pdf-str-06](desktop/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-06.jpg) | PDF: страниц 6 |
| 9 | 1-57 PDF чужой книги по её номеру не отдаётся | ✅ прошёл | 0.0 с |  | со своим ключом 403, без ключа 403 |

### ✅ 1-22 1-57 Читатель: не записывает, свою книгу скачивает, чужую нет — iPad, вертикально

Роль: читатель · папка `ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Обе книги собраны в PDF | ✅ прошёл | 0.7 с |  |  |
| 2 | 1-22 Экран записи: «Вы читатель этой книги», кнопок записи нет | ✅ прошёл | 0.3 с | [02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi.jpg) |  |
| 3 | 1-22 Книга читается | ✅ прошёл | 0.4 с | [03-1-22-kniga-chitaetsya](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya.jpg) [03-1-22-kniga-chitaetsya-ves](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya-ves.jpg) | действия записи на странице книги: Подарок: история для самых маленьких Откроется, когда книга будет записана целиком: осталось 16 тем в 8 разделах → |
| 4 | 1-22 Прямой запрос на запись /api/sessions: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 5 | 1-22 Прямой запрос на запись /api/upload-url: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 6 | 1-22 Прямой запрос на запись /api/stories: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 7 | 1-22 Рассказов не прибавилось | ✅ прошёл | 0.0 с |  |  |
| 8 | 1-57 Читатель скачивает свою книгу | ✅ прошёл | 0.4 с | [08-1-57-chitatel-skachivaet-svoyu-knigu](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu.jpg) [08-pdf-str-01](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-01.jpg) [08-pdf-str-02](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-02.jpg) [08-pdf-str-03](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-03.jpg) [08-pdf-str-04](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-04.jpg) [08-pdf-str-05](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-05.jpg) [08-pdf-str-06](ipad/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-06.jpg) | PDF: страниц 6 |
| 9 | 1-57 PDF чужой книги по её номеру не отдаётся | ✅ прошёл | 0.0 с |  | со своим ключом 403, без ключа 403 |

### ✅ 1-22 1-57 Читатель: не записывает, свою книгу скачивает, чужую нет — iPhone, вертикально

Роль: читатель · папка `iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Обе книги собраны в PDF | ✅ прошёл | 0.7 с |  |  |
| 2 | 1-22 Экран записи: «Вы читатель этой книги», кнопок записи нет | ✅ прошёл | 0.3 с | [02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/02-1-22-ekran-zapisi-vy-chitatel-etoy-knigi.jpg) |  |
| 3 | 1-22 Книга читается | ✅ прошёл | 0.2 с | [03-1-22-kniga-chitaetsya](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya.jpg) [03-1-22-kniga-chitaetsya-ves](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/03-1-22-kniga-chitaetsya-ves.jpg) | действия записи на странице книги: Подарок: история для самых маленьких Откроется, когда книга будет записана целиком: осталось 16 тем в 8 разделах → |
| 4 | 1-22 Прямой запрос на запись /api/sessions: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 5 | 1-22 Прямой запрос на запись /api/upload-url: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 6 | 1-22 Прямой запрос на запись /api/stories: отказ 403 | ✅ прошёл | 0.0 с |  | ответ 403: {"error":"forbidden","message":"У вашей роли нет прав на это действие."} |
| 7 | 1-22 Рассказов не прибавилось | ✅ прошёл | 0.0 с |  |  |
| 8 | 1-57 Читатель скачивает свою книгу | ✅ прошёл | 0.3 с | [08-1-57-chitatel-skachivaet-svoyu-knigu](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu.jpg) [08-1-57-chitatel-skachivaet-svoyu-knigu-ves](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-1-57-chitatel-skachivaet-svoyu-knigu-ves.jpg) [08-pdf-str-01](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-05.jpg) [08-pdf-str-06](iphone/b3-1-s1x-1-22-1-57-chitatel-ne-zapisyva/08-pdf-str-06.jpg) | PDF: страниц 6 |
| 9 | 1-57 PDF чужой книги по её номеру не отдаётся | ✅ прошёл | 0.0 с |  | со своим ключом 403, без ключа 403 |

### ❌ 1-23 Неверный ключ, без ключа, чужой рассказ — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл: книга с неверным ключом | ✅ прошёл | 0.7 с | [01-otkryl-kniga-s-nevernym-klyuchom](android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/01-otkryl-kniga-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 2 | Открыл: запись с неверным ключом | ✅ прошёл | 0.2 с | [02-otkryl-zapis-s-nevernym-klyuchom](android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/02-otkryl-zapis-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 3 | Открыл: PDF с неверным ключом | ✅ прошёл | 0.1 с | [03-otkryl-pdf-s-nevernym-klyuchom](android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/03-otkryl-pdf-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 4 | Открыл: глава с неверным ключом | ✅ прошёл | 0.1 с | [04-otkryl-glava-s-nevernym-klyuchom](android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/04-otkryl-glava-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 5 | Открыл: рассказ с неверным ключом | ✅ прошёл | 0.1 с | [05-otkryl-rasskaz-s-nevernym-klyuchom](android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/05-otkryl-rasskaz-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 6 | Открыл: рассказ без ключа | ✅ прошёл | 0.1 с | [06-otkryl-rasskaz-bez-klyucha](android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/06-otkryl-rasskaz-bez-klyucha.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 7 | Открыл: книга без ключа | ❌ упал | 0.1 с | [07-otkryl-kniga-bez-klyucha-upal](android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 8 | Открыл: запись без ключа | ❌ упал | 0.1 с | [08-otkryl-zapis-bez-klyucha-upal](android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 9 | Открыл: чужой рассказ со своим ключом | ✅ прошёл | 0.1 с | [09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom](android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 10 | Открыл: несуществующий рассказ | ✅ прошёл | 0.1 с | [10-otkryl-nesuschestvuyuschiy-rasskaz](android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/10-otkryl-nesuschestvuyuschiy-rasskaz.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 11 | Открыл: несуществующая глава | ❌ упал | 0.1 с | [11-otkryl-nesuschestvuyuschaya-glava-upal](android/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную; ссылок на главную: 1, кнопка «На главную»: есть |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 1-23 Неверный ключ, без ключа, чужой рассказ — Компьютер

Роль: гость · папка `desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл: книга с неверным ключом | ✅ прошёл | 0.8 с | [01-otkryl-kniga-s-nevernym-klyuchom](desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/01-otkryl-kniga-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 2 | Открыл: запись с неверным ключом | ✅ прошёл | 0.2 с | [02-otkryl-zapis-s-nevernym-klyuchom](desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/02-otkryl-zapis-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 3 | Открыл: PDF с неверным ключом | ✅ прошёл | 0.2 с | [03-otkryl-pdf-s-nevernym-klyuchom](desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/03-otkryl-pdf-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 4 | Открыл: глава с неверным ключом | ✅ прошёл | 0.1 с | [04-otkryl-glava-s-nevernym-klyuchom](desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/04-otkryl-glava-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 5 | Открыл: рассказ с неверным ключом | ✅ прошёл | 0.1 с | [05-otkryl-rasskaz-s-nevernym-klyuchom](desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/05-otkryl-rasskaz-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 6 | Открыл: рассказ без ключа | ✅ прошёл | 0.1 с | [06-otkryl-rasskaz-bez-klyucha](desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/06-otkryl-rasskaz-bez-klyucha.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 7 | Открыл: книга без ключа | ❌ упал | 0.1 с | [07-otkryl-kniga-bez-klyucha-upal](desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 8 | Открыл: запись без ключа | ❌ упал | 0.1 с | [08-otkryl-zapis-bez-klyucha-upal](desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 9 | Открыл: чужой рассказ со своим ключом | ✅ прошёл | 0.2 с | [09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom](desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 10 | Открыл: несуществующий рассказ | ✅ прошёл | 0.1 с | [10-otkryl-nesuschestvuyuschiy-rasskaz](desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/10-otkryl-nesuschestvuyuschiy-rasskaz.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 11 | Открыл: несуществующая глава | ❌ упал | 0.1 с | [11-otkryl-nesuschestvuyuschaya-glava-upal](desktop/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную; ссылок на главную: 1, кнопка «На главную»: есть |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 1-23 Неверный ключ, без ключа, чужой рассказ — iPad, вертикально

Роль: гость · папка `ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл: книга с неверным ключом | ✅ прошёл | 0.9 с | [01-otkryl-kniga-s-nevernym-klyuchom](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/01-otkryl-kniga-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 2 | Открыл: запись с неверным ключом | ✅ прошёл | 0.2 с | [02-otkryl-zapis-s-nevernym-klyuchom](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/02-otkryl-zapis-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 3 | Открыл: PDF с неверным ключом | ✅ прошёл | 0.3 с | [03-otkryl-pdf-s-nevernym-klyuchom](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/03-otkryl-pdf-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 4 | Открыл: глава с неверным ключом | ✅ прошёл | 0.2 с | [04-otkryl-glava-s-nevernym-klyuchom](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/04-otkryl-glava-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 5 | Открыл: рассказ с неверным ключом | ✅ прошёл | 0.2 с | [05-otkryl-rasskaz-s-nevernym-klyuchom](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/05-otkryl-rasskaz-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 6 | Открыл: рассказ без ключа | ✅ прошёл | 0.2 с | [06-otkryl-rasskaz-bez-klyucha](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/06-otkryl-rasskaz-bez-klyucha.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 7 | Открыл: книга без ключа | ❌ упал | 0.2 с | [07-otkryl-kniga-bez-klyucha-upal](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 8 | Открыл: запись без ключа | ❌ упал | 0.1 с | [08-otkryl-zapis-bez-klyucha-upal](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 9 | Открыл: чужой рассказ со своим ключом | ✅ прошёл | 0.2 с | [09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 10 | Открыл: несуществующий рассказ | ✅ прошёл | 0.2 с | [10-otkryl-nesuschestvuyuschiy-rasskaz](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/10-otkryl-nesuschestvuyuschiy-rasskaz.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 11 | Открыл: несуществующая глава | ❌ упал | 0.2 с | [11-otkryl-nesuschestvuyuschaya-glava-upal](ipad/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную; ссылок на главную: 1, кнопка «На главную»: есть |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 1-23 Неверный ключ, без ключа, чужой рассказ — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл: книга с неверным ключом | ✅ прошёл | 0.9 с | [01-otkryl-kniga-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/01-otkryl-kniga-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 2 | Открыл: запись с неверным ключом | ✅ прошёл | 0.1 с | [02-otkryl-zapis-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/02-otkryl-zapis-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 3 | Открыл: PDF с неверным ключом | ✅ прошёл | 0.2 с | [03-otkryl-pdf-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/03-otkryl-pdf-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 4 | Открыл: глава с неверным ключом | ✅ прошёл | 0.2 с | [04-otkryl-glava-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/04-otkryl-glava-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 5 | Открыл: рассказ с неверным ключом | ✅ прошёл | 0.2 с | [05-otkryl-rasskaz-s-nevernym-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/05-otkryl-rasskaz-s-nevernym-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 6 | Открыл: рассказ без ключа | ✅ прошёл | 0.1 с | [06-otkryl-rasskaz-bez-klyucha](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/06-otkryl-rasskaz-bez-klyucha.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 7 | Открыл: книга без ключа | ❌ упал | 0.2 с | [07-otkryl-kniga-bez-klyucha-upal](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/07-otkryl-kniga-bez-klyucha-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 8 | Открыл: запись без ключа | ❌ упал | 0.1 с | [08-otkryl-zapis-bez-klyucha-upal](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/08-otkryl-zapis-bez-klyucha-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную; ссылок на главную: 1, кнопка «На главную»: есть |
| 9 | Открыл: чужой рассказ со своим ключом | ✅ прошёл | 0.3 с | [09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/09-otkryl-chuzhoy-rasskaz-so-svoim-klyuchom.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 10 | Открыл: несуществующий рассказ | ✅ прошёл | 0.2 с | [10-otkryl-nesuschestvuyuschiy-rasskaz](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/10-otkryl-nesuschestvuyuschiy-rasskaz.jpg) | ответ 200; Ссылка не открылась Похоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце. Если книги ещё нет — её можно создать за пару минут; ссылок на главную: 1, кнопка «На главную»: есть |
| 11 | Открыл: несуществующая глава | ❌ упал | 0.2 с | [11-otkryl-nesuschestvuyuschaya-glava-upal](iphone/b3-1-s1x-1-23-nevernyy-klyuch-bez-klyuc/11-otkryl-nesuschestvuyuschaya-glava-upal.jpg) | ответ 404; КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. К книге На главную; ссылок на главную: 1, кнопка «На главную»: есть |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 1-27 «Записать заново»: уходит только вторая запись — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал 12 секунд, «Готово» | ✅ прошёл | 12.6 с | [01-zapisal-12-sekund-gotovo](android/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo.jpg) [01-zapisal-12-sekund-gotovo-ves](android/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo-ves.jpg) |  |
| 2 | «Записать заново», записал 5 секунд | ✅ прошёл | 5.2 с | [02-zapisat-zanovo-zapisal-5-sekund](android/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund.jpg) [02-zapisat-zanovo-zapisal-5-sekund-ves](android/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund-ves.jpg) |  |
| 3 | Отправил | ✅ прошёл | 0.8 с | [03-otpravil](android/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil.jpg) [03-otpravil-ves](android/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil-ves.jpg) |  |
| 4 | Отправлена одна запись — вторая | ✅ прошёл | 0.0 с | [04-otpravlena-odna-zapis-vtoraya](android/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya.jpg) [04-otpravlena-odna-zapis-vtoraya-ves](android/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya-ves.jpg) | запросов 1, длина в запросе 5; в книге: 5 с |
| 5 | Первая запись не всплыла как черновик | ✅ прошёл | 3.2 с | [05-pervaya-zapis-ne-vsplyla-kak-chernovik](android/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik.jpg) [05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves](android/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves.jpg) |  |

### ✅ 1-27 «Записать заново»: уходит только вторая запись — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал 12 секунд, «Готово» | ✅ прошёл | 12.7 с | [01-zapisal-12-sekund-gotovo](desktop/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo.jpg) [01-zapisal-12-sekund-gotovo-ves](desktop/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo-ves.jpg) |  |
| 2 | «Записать заново», записал 5 секунд | ✅ прошёл | 5.2 с | [02-zapisat-zanovo-zapisal-5-sekund](desktop/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund.jpg) [02-zapisat-zanovo-zapisal-5-sekund-ves](desktop/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund-ves.jpg) |  |
| 3 | Отправил | ✅ прошёл | 0.9 с | [03-otpravil](desktop/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil.jpg) [03-otpravil-ves](desktop/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil-ves.jpg) |  |
| 4 | Отправлена одна запись — вторая | ✅ прошёл | 0.0 с | [04-otpravlena-odna-zapis-vtoraya](desktop/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya.jpg) [04-otpravlena-odna-zapis-vtoraya-ves](desktop/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya-ves.jpg) | запросов 1, длина в запросе 5; в книге: 5 с |
| 5 | Первая запись не всплыла как черновик | ✅ прошёл | 3.2 с | [05-pervaya-zapis-ne-vsplyla-kak-chernovik](desktop/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik.jpg) [05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves](desktop/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves.jpg) |  |

### ✅ 1-27 «Записать заново»: уходит только вторая запись — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал 12 секунд, «Готово» | ✅ прошёл | 13.4 с | [01-zapisal-12-sekund-gotovo](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo.jpg) [01-zapisal-12-sekund-gotovo-ves](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo-ves.jpg) |  |
| 2 | «Записать заново», записал 5 секунд | ✅ прошёл | 5.3 с | [02-zapisat-zanovo-zapisal-5-sekund](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund.jpg) [02-zapisat-zanovo-zapisal-5-sekund-ves](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund-ves.jpg) |  |
| 3 | Отправил | ✅ прошёл | 0.9 с | [03-otpravil](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil.jpg) [03-otpravil-ves](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil-ves.jpg) |  |
| 4 | Отправлена одна запись — вторая | ✅ прошёл | 0.0 с | [04-otpravlena-odna-zapis-vtoraya](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya.jpg) [04-otpravlena-odna-zapis-vtoraya-ves](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya-ves.jpg) | запросов 1, длина в запросе 5; в книге: 5 с |
| 5 | Первая запись не всплыла как черновик | ✅ прошёл | 3.3 с | [05-pervaya-zapis-ne-vsplyla-kak-chernovik](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik.jpg) [05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves](ipad/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 1-27 «Записать заново»: уходит только вторая запись — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал 12 секунд, «Готово» | ✅ прошёл | 13.2 с | [01-zapisal-12-sekund-gotovo](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo.jpg) [01-zapisal-12-sekund-gotovo-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/01-zapisal-12-sekund-gotovo-ves.jpg) |  |
| 2 | «Записать заново», записал 5 секунд | ✅ прошёл | 5.2 с | [02-zapisat-zanovo-zapisal-5-sekund](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund.jpg) [02-zapisat-zanovo-zapisal-5-sekund-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/02-zapisat-zanovo-zapisal-5-sekund-ves.jpg) |  |
| 3 | Отправил | ✅ прошёл | 0.4 с | [03-otpravil](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil.jpg) [03-otpravil-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/03-otpravil-ves.jpg) |  |
| 4 | Отправлена одна запись — вторая | ✅ прошёл | 0.0 с | [04-otpravlena-odna-zapis-vtoraya](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya.jpg) [04-otpravlena-odna-zapis-vtoraya-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/04-otpravlena-odna-zapis-vtoraya-ves.jpg) | запросов 1, длина в запросе 5; в книге: 5 с |
| 5 | Первая запись не всплыла как черновик | ✅ прошёл | 3.3 с | [05-pervaya-zapis-ne-vsplyla-kak-chernovik](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik.jpg) [05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves](iphone/b3-1-s1x-1-27-zapisat-zanovo-uhodit-tol/05-pervaya-zapis-ne-vsplyla-kak-chernovik-ves.jpg) |  |

### ✅ 1-29 Загрузить картинку и файл больше 50 МБ — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись | ✅ прошёл | 0.3 с | [01-otkryl-zapis](android/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis.jpg) [01-otkryl-zapis-ves](android/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis-ves.jpg) |  |
| 2 | Выбрал картинку: «Это не похоже на аудиозапись» | ✅ прошёл | 0.0 с | [02-vybral-kartinku-eto-ne-pohozhe-na-audioz](android/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz.jpg) [02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves](android/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves.jpg) |  |
| 3 | Выбрал звук больше 50 МБ: «Файл больше 50 МБ» | ✅ прошёл | 0.1 с | [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5](android/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5.jpg) [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves](android/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves.jpg) |  |
| 4 | Выбрал хороший файл: отправился | ✅ прошёл | 0.9 с | [04-vybral-horoshiy-fayl-otpravilsya](android/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya.jpg) [04-vybral-horoshiy-fayl-otpravilsya-ves](android/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya-ves.jpg) |  |

### ✅ 1-29 Загрузить картинку и файл больше 50 МБ — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись | ✅ прошёл | 0.4 с | [01-otkryl-zapis](desktop/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis.jpg) [01-otkryl-zapis-ves](desktop/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis-ves.jpg) |  |
| 2 | Выбрал картинку: «Это не похоже на аудиозапись» | ✅ прошёл | 0.0 с | [02-vybral-kartinku-eto-ne-pohozhe-na-audioz](desktop/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz.jpg) [02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves](desktop/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves.jpg) |  |
| 3 | Выбрал звук больше 50 МБ: «Файл больше 50 МБ» | ✅ прошёл | 0.1 с | [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5](desktop/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5.jpg) [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves](desktop/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves.jpg) |  |
| 4 | Выбрал хороший файл: отправился | ✅ прошёл | 1.0 с | [04-vybral-horoshiy-fayl-otpravilsya](desktop/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya.jpg) [04-vybral-horoshiy-fayl-otpravilsya-ves](desktop/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya-ves.jpg) |  |

### ✅ 1-29 Загрузить картинку и файл больше 50 МБ — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись | ✅ прошёл | 0.5 с | [01-otkryl-zapis](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis.jpg) [01-otkryl-zapis-ves](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis-ves.jpg) |  |
| 2 | Выбрал картинку: «Это не похоже на аудиозапись» | ✅ прошёл | 0.0 с | [02-vybral-kartinku-eto-ne-pohozhe-na-audioz](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz.jpg) [02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves.jpg) |  |
| 3 | Выбрал звук больше 50 МБ: «Файл больше 50 МБ» | ✅ прошёл | 0.1 с | [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5.jpg) [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves.jpg) |  |
| 4 | Выбрал хороший файл: отправился | ✅ прошёл | 1.6 с | [04-vybral-horoshiy-fayl-otpravilsya](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya.jpg) [04-vybral-horoshiy-fayl-otpravilsya-ves](ipad/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya-ves.jpg) |  |

### ✅ 1-29 Загрузить картинку и файл больше 50 МБ — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл запись | ✅ прошёл | 0.4 с | [01-otkryl-zapis](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis.jpg) [01-otkryl-zapis-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/01-otkryl-zapis-ves.jpg) |  |
| 2 | Выбрал картинку: «Это не похоже на аудиозапись» | ✅ прошёл | 0.0 с | [02-vybral-kartinku-eto-ne-pohozhe-na-audioz](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz.jpg) [02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/02-vybral-kartinku-eto-ne-pohozhe-na-audioz-ves.jpg) |  |
| 3 | Выбрал звук больше 50 МБ: «Файл больше 50 МБ» | ✅ прошёл | 0.1 с | [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5.jpg) [03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/03-vybral-zvuk-bol-she-50-mb-fayl-bol-she-5-ves.jpg) |  |
| 4 | Выбрал хороший файл: отправился | ✅ прошёл | 1.3 с | [04-vybral-horoshiy-fayl-otpravilsya](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya.jpg) [04-vybral-horoshiy-fayl-otpravilsya-ves](iphone/b3-1-s1x-1-29-zagruzit-kartinku-i-fayl/04-vybral-horoshiy-fayl-otpravilsya-ves.jpg) |  |

### ❌ 1-33 Отправка без сети и повтор — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s1x-1-33-otpravka-bez-seti-i-povto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ | ✅ прошёл | 7.5 с | [01-zapisal-otvet](android/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet.jpg) [01-zapisal-otvet-ves](android/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet-ves.jpg) |  |
| 2 | Выключил сеть, «Отправить рассказ» | ✅ прошёл | 0.0 с | [02-vyklyuchil-set-otpravit-rasskaz](android/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz.jpg) [02-vyklyuchil-set-otpravit-rasskaz-ves](android/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz-ves.jpg) |  |
| 3 | Понятное сообщение, запись не пропала | ❌ упал | 60.0 с | [03-ponyatnoe-soobschenie-zapis-ne-propala-upal](android/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-upal.jpg) [03-ponyatnoe-soobschenie-zapis-ne-propala-upal-ves](android/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-upal-ves.jpg) |  |
| 4 | Сеть вернулась, нажал ещё раз: отправлено один раз | ✅ прошёл | 3.9 с | [04-set-vernulas-nazhal-esche-raz-otpravleno](android/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno.jpg) [04-set-vernulas-nazhal-esche-raz-otpravleno-ves](android/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ 1-33 Отправка без сети и повтор — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s1x-1-33-otpravka-bez-seti-i-povto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ | ✅ прошёл | 7.7 с | [01-zapisal-otvet](desktop/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet.jpg) [01-zapisal-otvet-ves](desktop/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet-ves.jpg) |  |
| 2 | Выключил сеть, «Отправить рассказ» | ✅ прошёл | 0.0 с | [02-vyklyuchil-set-otpravit-rasskaz](desktop/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz.jpg) [02-vyklyuchil-set-otpravit-rasskaz-ves](desktop/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz-ves.jpg) |  |
| 3 | Понятное сообщение, запись не пропала | ❌ упал | 60.0 с | [03-ponyatnoe-soobschenie-zapis-ne-propala-upal](desktop/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-upal.jpg) [03-ponyatnoe-soobschenie-zapis-ne-propala-upal-ves](desktop/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-upal-ves.jpg) |  |
| 4 | Сеть вернулась, нажал ещё раз: отправлено один раз | ✅ прошёл | 3.9 с | [04-set-vernulas-nazhal-esche-raz-otpravleno](desktop/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno.jpg) [04-set-vernulas-nazhal-esche-raz-otpravleno-ves](desktop/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ 1-33 Отправка без сети и повтор — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ | ✅ прошёл | 7.7 с | [01-zapisal-otvet](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet.jpg) [01-zapisal-otvet-ves](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet-ves.jpg) |  |
| 2 | Выключил сеть, «Отправить рассказ» | ✅ прошёл | 0.1 с | [02-vyklyuchil-set-otpravit-rasskaz](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz.jpg) [02-vyklyuchil-set-otpravit-rasskaz-ves](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz-ves.jpg) |  |
| 3 | Понятное сообщение, запись не пропала | ❌ упал | 60.0 с | [03-ponyatnoe-soobschenie-zapis-ne-propala-upal](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-upal.jpg) [03-ponyatnoe-soobschenie-zapis-ne-propala-upal-ves](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-upal-ves.jpg) |  |
| 4 | Сеть вернулась, нажал ещё раз: отправлено один раз | ✅ прошёл | 3.9 с | [04-set-vernulas-nazhal-esche-raz-otpravleno](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno.jpg) [04-set-vernulas-nazhal-esche-raz-otpravleno-ves](ipad/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ 1-33 Отправка без сети и повтор — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ | ✅ прошёл | 7.8 с | [01-zapisal-otvet](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet.jpg) [01-zapisal-otvet-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/01-zapisal-otvet-ves.jpg) |  |
| 2 | Выключил сеть, «Отправить рассказ» | ✅ прошёл | 0.1 с | [02-vyklyuchil-set-otpravit-rasskaz](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz.jpg) [02-vyklyuchil-set-otpravit-rasskaz-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/02-vyklyuchil-set-otpravit-rasskaz-ves.jpg) |  |
| 3 | Понятное сообщение, запись не пропала | ❌ упал | 60.0 с | [03-ponyatnoe-soobschenie-zapis-ne-propala-upal](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-upal.jpg) [03-ponyatnoe-soobschenie-zapis-ne-propala-upal-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/03-ponyatnoe-soobschenie-zapis-ne-propala-upal-ves.jpg) |  |
| 4 | Сеть вернулась, нажал ещё раз: отправлено один раз | ✅ прошёл | 3.9 с | [04-set-vernulas-nazhal-esche-raz-otpravleno](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno.jpg) [04-set-vernulas-nazhal-esche-raz-otpravleno-ves](iphone/b3-1-s1x-1-33-otpravka-bez-seti-i-povto/04-set-vernulas-nazhal-esche-raz-otpravleno-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ❌ 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ответил на первый вопрос | ✅ прошёл | 1.2 с | [01-otvetil-na-pervyy-vopros](android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros.jpg) [01-otvetil-na-pervyy-vopros-ves](android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros-ves.jpg) |  |
| 2 | Нажал «Вернуться позже» | ✅ прошёл | 4.0 с | [02-nazhal-vernut-sya-pozzhe](android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe.jpg) [02-nazhal-vernut-sya-pozzhe-ves](android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe-ves.jpg) | после нажатия: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Хорошо, вернёмся к этому, когда захотите. Расскажите о вашей маме. Какой она была? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 3 | Открыл ссылку снова на этом телефоне | ❌ упал | 0.1 с | [03-otkryl-ssylku-snova-na-etom-telefone-upal](android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg) [03-otkryl-ssylku-snova-na-etom-telefone-upal-ves](android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 4 | Открыл на другом телефоне: то же место | ❌ упал | 0.3 с | [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal](android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg) [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves](android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 5 | Ответ в книге один | ✅ прошёл | 0.0 с | [05-otvet-v-knige-odin](android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin.jpg) [05-otvet-v-knige-odin-ves](android/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin-ves.jpg) |  |

### ❌ 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ответил на первый вопрос | ✅ прошёл | 1.3 с | [01-otvetil-na-pervyy-vopros](desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros.jpg) [01-otvetil-na-pervyy-vopros-ves](desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros-ves.jpg) |  |
| 2 | Нажал «Вернуться позже» | ✅ прошёл | 4.0 с | [02-nazhal-vernut-sya-pozzhe](desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe.jpg) [02-nazhal-vernut-sya-pozzhe-ves](desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe-ves.jpg) | после нажатия: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Хорошо, вернёмся к этому, когда захотите. Расскажите о вашей маме. Какой она была? 🔊 Прослушать вопрос Начать запись или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 3 | Открыл ссылку снова на этом телефоне | ❌ упал | 0.3 с | [03-otkryl-ssylku-snova-na-etom-telefone-upal](desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg) [03-otkryl-ssylku-snova-na-etom-telefone-upal-ves](desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 4 | Открыл на другом телефоне: то же место | ❌ упал | 0.4 с | [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal](desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg) [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves](desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 5 | Ответ в книге один | ✅ прошёл | 0.0 с | [05-otvet-v-knige-odin](desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin.jpg) [05-otvet-v-knige-odin-ves](desktop/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin-ves.jpg) |  |

### ❌ 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ответил на первый вопрос | ✅ прошёл | 1.7 с | [01-otvetil-na-pervyy-vopros](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros.jpg) [01-otvetil-na-pervyy-vopros-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros-ves.jpg) |  |
| 2 | Нажал «Вернуться позже» | ✅ прошёл | 4.1 с | [02-nazhal-vernut-sya-pozzhe](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe.jpg) [02-nazhal-vernut-sya-pozzhe-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe-ves.jpg) | после нажатия: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Хорошо, вернёмся к этому, когда захотите. Расскажите о вашей маме. Какой она была? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропус |
| 3 | Открыл ссылку снова на этом телефоне | ❌ упал | 0.3 с | [03-otkryl-ssylku-snova-na-etom-telefone-upal](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg) [03-otkryl-ssylku-snova-na-etom-telefone-upal-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 4 | Открыл на другом телефоне: то же место | ❌ упал | 0.6 с | [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg) [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 5 | Ответ в книге один | ✅ прошёл | 0.0 с | [05-otvet-v-knige-odin](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin.jpg) [05-otvet-v-knige-odin-ves](ipad/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin-ves.jpg) |  |

### ❌ 1-36 «Вернуться позже»: продолжить на этом и на другом телефоне — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Ответил на первый вопрос | ✅ прошёл | 1.6 с | [01-otvetil-na-pervyy-vopros](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros.jpg) [01-otvetil-na-pervyy-vopros-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/01-otvetil-na-pervyy-vopros-ves.jpg) |  |
| 2 | Нажал «Вернуться позже» | ✅ прошёл | 4.1 с | [02-nazhal-vernut-sya-pozzhe](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe.jpg) [02-nazhal-vernut-sya-pozzhe-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/02-nazhal-vernut-sya-pozzhe-ves.jpg) | после нажатия: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 2 из 8 в разделе «Корни» КОРНИ Хорошо, вернёмся к этому, когда захотите. Расскажите о вашей маме. Какой она была? 🔊 Прослушать вопрос 🎙 Чтобы телефон не спрашивал про микрофон каждый раз: нажмите «аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить». Понятно Начать запись или загрузить запись из диктофона Пропус |
| 3 | Открыл ссылку снова на этом телефоне | ❌ упал | 0.3 с | [03-otkryl-ssylku-snova-na-etom-telefone-upal](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal.jpg) [03-otkryl-ssylku-snova-na-etom-telefone-upal-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/03-otkryl-ssylku-snova-na-etom-telefone-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 4 | Открыл на другом телефоне: то же место | ❌ упал | 0.5 с | [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal.jpg) [04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/04-otkryl-na-drugom-telefone-to-zhe-mesto-upal-ves.jpg) | был вопрос «Были ли у вас братья и сёстры? Сколько вас было, как их звали?», теперь «Расскажите о вашей маме. Какой она была?»; слова о продолжении: нет |
| 5 | Ответ в книге один | ✅ прошёл | 0.0 с | [05-otvet-v-knige-odin](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin.jpg) [05-otvet-v-knige-odin-ves](iphone/b3-1-s1x-1-36-vernut-sya-pozzhe-prodolz/05-otvet-v-knige-odin-ves.jpg) |  |

### ✅ 1-39 Долгое ожидание: «Дальше, не ждать» — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Отправил ответ, расшифровка «зависла» | ✅ прошёл | 0.4 с | [01-otpravil-otvet-rasshifrovka-zavisla](android/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla.jpg) [01-otpravil-otvet-rasshifrovka-zavisla-ves](android/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla-ves.jpg) |  |
| 2 | Появилась кнопка «Дальше, не ждать» | ✅ прошёл | 9.9 с | [02-poyavilas-knopka-dal-she-ne-zhdat](android/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat.jpg) [02-poyavilas-knopka-dal-she-ne-zhdat-ves](android/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat-ves.jpg) | кнопка через 10 с после отправки; на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Слушаем ваш рассказ и готовим следующий вопрос… Дальше, не ждать Сообщить о проблеме |
| 3 | Ведёт к следующему вопросу, рассказ сохранён | ✅ прошёл | 0.9 с | [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so](android/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so.jpg) [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves](android/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ 1-39 Долгое ожидание: «Дальше, не ждать» — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Отправил ответ, расшифровка «зависла» | ✅ прошёл | 0.6 с | [01-otpravil-otvet-rasshifrovka-zavisla](desktop/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla.jpg) [01-otpravil-otvet-rasshifrovka-zavisla-ves](desktop/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla-ves.jpg) |  |
| 2 | Появилась кнопка «Дальше, не ждать» | ✅ прошёл | 9.9 с | [02-poyavilas-knopka-dal-she-ne-zhdat](desktop/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat.jpg) [02-poyavilas-knopka-dal-she-ne-zhdat-ves](desktop/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat-ves.jpg) | кнопка через 10 с после отправки; на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Слушаем ваш рассказ и готовим следующий вопрос… Дальше, не ждать Сообщить о проблеме |
| 3 | Ведёт к следующему вопросу, рассказ сохранён | ✅ прошёл | 0.9 с | [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so](desktop/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so.jpg) [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves](desktop/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ 1-39 Долгое ожидание: «Дальше, не ждать» — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Отправил ответ, расшифровка «зависла» | ✅ прошёл | 0.8 с | [01-otpravil-otvet-rasshifrovka-zavisla](ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla.jpg) [01-otpravil-otvet-rasshifrovka-zavisla-ves](ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla-ves.jpg) |  |
| 2 | Появилась кнопка «Дальше, не ждать» | ✅ прошёл | 9.9 с | [02-poyavilas-knopka-dal-she-ne-zhdat](ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat.jpg) [02-poyavilas-knopka-dal-she-ne-zhdat-ves](ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat-ves.jpg) | кнопка через 10 с после отправки; на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Слушаем ваш рассказ и готовим следующий вопрос… Дальше, не ждать Сообщить о проблеме |
| 3 | Ведёт к следующему вопросу, рассказ сохранён | ✅ прошёл | 1.0 с | [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so](ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so.jpg) [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves](ipad/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ 1-39 Долгое ожидание: «Дальше, не ждать» — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Отправил ответ, расшифровка «зависла» | ✅ прошёл | 0.7 с | [01-otpravil-otvet-rasshifrovka-zavisla](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla.jpg) [01-otpravil-otvet-rasshifrovka-zavisla-ves](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/01-otpravil-otvet-rasshifrovka-zavisla-ves.jpg) |  |
| 2 | Появилась кнопка «Дальше, не ждать» | ✅ прошёл | 9.9 с | [02-poyavilas-knopka-dal-she-ne-zhdat](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat.jpg) [02-poyavilas-knopka-dal-she-ne-zhdat-ves](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/02-poyavilas-knopka-dal-she-ne-zhdat-ves.jpg) | кнопка через 10 с после отправки; на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Слушаем ваш рассказ и готовим следующий вопрос… Дальше, не ждать Сообщить о проблеме |
| 3 | Ведёт к следующему вопросу, рассказ сохранён | ✅ прошёл | 0.9 с | [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so.jpg) [03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves](iphone/b3-1-s1x-1-39-dolgoe-ozhidanie-dal-she/03-vedet-k-sleduyuschemu-voprosu-rasskaz-so-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ❌ 1-43 Рассказчик у стены оплаты: платит владелец — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s1x-1-43-rasskazchik-u-steny-oplat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ 1-43 Рассказчик у стены оплаты: платит владелец — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s1x-1-43-rasskazchik-u-steny-oplat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ 1-43 Рассказчик у стены оплаты: платит владелец — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-43-rasskazchik-u-steny-oplat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ 1-43 Рассказчик у стены оплаты: платит владелец — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-43-rasskazchik-u-steny-oplat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ 1-46 Плашка «Тестовый запуск» выключена у книги — Телефон Android, вертикально

Роль: семья · папка `android/b3-1-s1x-1-46-plashka-testovyy-zapusk-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Флаг как есть | ✅ прошёл | 0.8 с | [01-flag-kak-est](android/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est.jpg) [01-flag-kak-est-ves](android/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est-ves.jpg) | плашка: 1, «Сообщить о проблеме»: 1 |
| 2 | Флаг выключен: плашки нет | ✅ прошёл | 0.1 с | [02-flag-vyklyuchen-plashki-net](android/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net.jpg) [02-flag-vyklyuchen-plashki-net-ves](android/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net-ves.jpg) |  |
| 3 | Есть ли у семьи другой путь пожаловаться | ✅ прошёл | 0.0 с | [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya](android/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya.jpg) [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves](android/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves.jpg) | «Сообщить о проблеме»: осталась; другие пути: нет |

### ✅ 1-46 Плашка «Тестовый запуск» выключена у книги — Компьютер

Роль: семья · папка `desktop/b3-1-s1x-1-46-plashka-testovyy-zapusk-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Флаг как есть | ✅ прошёл | 0.6 с | [01-flag-kak-est](desktop/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est.jpg) [01-flag-kak-est-ves](desktop/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est-ves.jpg) | плашка: 1, «Сообщить о проблеме»: 1 |
| 2 | Флаг выключен: плашки нет | ✅ прошёл | 0.1 с | [02-flag-vyklyuchen-plashki-net](desktop/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net.jpg) [02-flag-vyklyuchen-plashki-net-ves](desktop/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net-ves.jpg) |  |
| 3 | Есть ли у семьи другой путь пожаловаться | ✅ прошёл | 0.0 с | [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya](desktop/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya.jpg) [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves](desktop/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves.jpg) | «Сообщить о проблеме»: осталась; другие пути: нет |

### ✅ 1-46 Плашка «Тестовый запуск» выключена у книги — iPad, вертикально

Роль: семья · папка `ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Флаг как есть | ✅ прошёл | 1.1 с | [01-flag-kak-est](ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est.jpg) [01-flag-kak-est-ves](ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est-ves.jpg) | плашка: 1, «Сообщить о проблеме»: 1 |
| 2 | Флаг выключен: плашки нет | ✅ прошёл | 0.3 с | [02-flag-vyklyuchen-plashki-net](ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net.jpg) [02-flag-vyklyuchen-plashki-net-ves](ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net-ves.jpg) |  |
| 3 | Есть ли у семьи другой путь пожаловаться | ✅ прошёл | 0.0 с | [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya](ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya.jpg) [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves](ipad/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves.jpg) | «Сообщить о проблеме»: осталась; другие пути: нет |

### ✅ 1-46 Плашка «Тестовый запуск» выключена у книги — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Флаг как есть | ✅ прошёл | 0.8 с | [01-flag-kak-est](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est.jpg) [01-flag-kak-est-ves](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/01-flag-kak-est-ves.jpg) | плашка: 1, «Сообщить о проблеме»: 1 |
| 2 | Флаг выключен: плашки нет | ✅ прошёл | 0.2 с | [02-flag-vyklyuchen-plashki-net](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net.jpg) [02-flag-vyklyuchen-plashki-net-ves](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/02-flag-vyklyuchen-plashki-net-ves.jpg) |  |
| 3 | Есть ли у семьи другой путь пожаловаться | ✅ прошёл | 0.0 с | [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya.jpg) [03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves](iphone/b3-1-s1x-1-46-plashka-testovyy-zapusk-v/03-est-li-u-sem-i-drugoy-put-pozhalovat-sya-ves.jpg) | «Сообщить о проблеме»: осталась; другие пути: нет |

### ✅ 1-48 Глава не собралась: «Перезапустить сборку» — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s1x-1-48-glava-ne-sobralas-perezap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл рассказ: «Глава пока не собралась» | ✅ прошёл | 0.8 с | [01-otkryl-rasskaz-glava-poka-ne-sobralas](android/b3-1-s1x-1-48-glava-ne-sobralas-perezap/01-otkryl-rasskaz-glava-poka-ne-sobralas.jpg) | на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» В Вымышленная Мария Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? ИИ не ответил вовремя Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |
| 2 | Нажал «Перезапустить сборку» | ✅ прошёл | 0.1 с | [02-nazhal-perezapustit-sborku](android/b3-1-s1x-1-48-glava-ne-sobralas-perezap/02-nazhal-perezapustit-sborku.jpg) |  |
| 3 | Глава собралась | ✅ прошёл | 2.3 с | [03-glava-sobralas](android/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas.jpg) [03-glava-sobralas-ves](android/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas-ves.jpg) |  |
| 4 | Второй копии нет, слова рассказчика те же | ✅ прошёл | 0.0 с |  |  |

### ✅ 1-48 Глава не собралась: «Перезапустить сборку» — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s1x-1-48-glava-ne-sobralas-perezap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл рассказ: «Глава пока не собралась» | ✅ прошёл | 0.6 с | [01-otkryl-rasskaz-glava-poka-ne-sobralas](desktop/b3-1-s1x-1-48-glava-ne-sobralas-perezap/01-otkryl-rasskaz-glava-poka-ne-sobralas.jpg) | на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» КНИГА СЕМЬИ В Вымышленная Мария Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? ИИ не ответил вовремя Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |
| 2 | Нажал «Перезапустить сборку» | ✅ прошёл | 0.0 с | [02-nazhal-perezapustit-sborku](desktop/b3-1-s1x-1-48-glava-ne-sobralas-perezap/02-nazhal-perezapustit-sborku.jpg) |  |
| 3 | Глава собралась | ✅ прошёл | 2.8 с | [03-glava-sobralas](desktop/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas.jpg) [03-glava-sobralas-ves](desktop/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas-ves.jpg) |  |
| 4 | Второй копии нет, слова рассказчика те же | ✅ прошёл | 0.0 с |  |  |

### ✅ 1-48 Глава не собралась: «Перезапустить сборку» — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-48-glava-ne-sobralas-perezap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл рассказ: «Глава пока не собралась» | ✅ прошёл | 1.0 с | [01-otkryl-rasskaz-glava-poka-ne-sobralas](ipad/b3-1-s1x-1-48-glava-ne-sobralas-perezap/01-otkryl-rasskaz-glava-poka-ne-sobralas.jpg) | на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» КНИГА СЕМЬИ В Вымышленная Мария Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? ИИ не ответил вовремя Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |
| 2 | Нажал «Перезапустить сборку» | ✅ прошёл | 1.1 с | [02-nazhal-perezapustit-sborku](ipad/b3-1-s1x-1-48-glava-ne-sobralas-perezap/02-nazhal-perezapustit-sborku.jpg) |  |
| 3 | Глава собралась | ✅ прошёл | 1.4 с | [03-glava-sobralas](ipad/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas.jpg) |  |
| 4 | Второй копии нет, слова рассказчика те же | ✅ прошёл | 0.0 с |  |  |

### ✅ 1-48 Глава не собралась: «Перезапустить сборку» — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл рассказ: «Глава пока не собралась» | ✅ прошёл | 0.6 с | [01-otkryl-rasskaz-glava-poka-ne-sobralas](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/01-otkryl-rasskaz-glava-poka-ne-sobralas.jpg) [01-otkryl-rasskaz-glava-poka-ne-sobralas-ves](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/01-otkryl-rasskaz-glava-poka-ne-sobralas-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» В Вымышленная Мария Глава пока не собралась Запись сохранена — ничего не потерялось. Попробуем ещё раз? ИИ не ответил вовремя Перезапустить сборку Обычно это 1–3 минуты. Страницу можно закрыть — глава соберётся сама. |
| 2 | Нажал «Перезапустить сборку» | ✅ прошёл | 0.7 с | [02-nazhal-perezapustit-sborku](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/02-nazhal-perezapustit-sborku.jpg) [02-nazhal-perezapustit-sborku-ves](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/02-nazhal-perezapustit-sborku-ves.jpg) |  |
| 3 | Глава собралась | ✅ прошёл | 1.8 с | [03-glava-sobralas](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas.jpg) [03-glava-sobralas-ves](iphone/b3-1-s1x-1-48-glava-ne-sobralas-perezap/03-glava-sobralas-ves.jpg) |  |
| 4 | Второй копии нет, слова рассказчика те же | ✅ прошёл | 0.0 с |  |  |

### ❌ 1-51 Дополнение к готовой главе: пересобрать и «Вписать руками» — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовая глава без правок: видно дополнение | ✅ прошёл | 0.2 с | [01-gotovaya-glava-bez-pravok-vidno-dopolnen](android/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen.jpg) [01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves](android/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves.jpg) |  |
| 2 | «Пересобрать главу с дополнением»: плашка ушла | ✅ прошёл | 2.2 с | [02-peresobrat-glavu-s-dopolneniem-plashka-u](android/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u.jpg) [02-peresobrat-glavu-s-dopolneniem-plashka-u-ves](android/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u-ves.jpg) |  |
| 3 | Вторую главу поправил руками, потом пришло дополнение | ✅ прошёл | 22.7 с | [03-vtoruyu-glavu-popravil-rukami-potom-pris](android/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris.jpg) [03-vtoruyu-glavu-popravil-rukami-potom-pris-ves](android/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris-ves.jpg) |  |
| 4 | Пересборка переспрашивает «Точно пересобрать?» | ✅ прошёл | 0.1 с | [04-peresborka-peresprashivaet-tochno-pereso](android/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso.jpg) [04-peresborka-peresprashivaet-tochno-pereso-ves](android/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso-ves.jpg) |  |
| 5 | «Вписать руками»: дописал в текст и сохранил | ❌ упал | 453.1 с |  | на экране правки дополнение видно |

### ❌ 1-51 Дополнение к готовой главе: пересобрать и «Вписать руками» — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовая глава без правок: видно дополнение | ✅ прошёл | 0.3 с | [01-gotovaya-glava-bez-pravok-vidno-dopolnen](desktop/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen.jpg) [01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves](desktop/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves.jpg) |  |
| 2 | «Пересобрать главу с дополнением»: плашка ушла | ✅ прошёл | 2.3 с | [02-peresobrat-glavu-s-dopolneniem-plashka-u](desktop/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u.jpg) [02-peresobrat-glavu-s-dopolneniem-plashka-u-ves](desktop/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u-ves.jpg) |  |
| 3 | Вторую главу поправил руками, потом пришло дополнение | ✅ прошёл | 22.7 с | [03-vtoruyu-glavu-popravil-rukami-potom-pris](desktop/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris.jpg) [03-vtoruyu-glavu-popravil-rukami-potom-pris-ves](desktop/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris-ves.jpg) |  |
| 4 | Пересборка переспрашивает «Точно пересобрать?» | ✅ прошёл | 0.0 с | [04-peresborka-peresprashivaet-tochno-pereso](desktop/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso.jpg) [04-peresborka-peresprashivaet-tochno-pereso-ves](desktop/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso-ves.jpg) |  |
| 5 | «Вписать руками»: дописал в текст и сохранил | ❌ упал | 453.2 с |  | на экране правки дополнение видно |

### ❌ 1-51 Дополнение к готовой главе: пересобрать и «Вписать руками» — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовая глава без правок: видно дополнение | ✅ прошёл | 0.5 с | [01-gotovaya-glava-bez-pravok-vidno-dopolnen](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen.jpg) [01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves.jpg) |  |
| 2 | «Пересобрать главу с дополнением»: плашка ушла | ✅ прошёл | 2.6 с | [02-peresobrat-glavu-s-dopolneniem-plashka-u](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u.jpg) |  |
| 3 | Вторую главу поправил руками, потом пришло дополнение | ✅ прошёл | 23.5 с | [03-vtoruyu-glavu-popravil-rukami-potom-pris](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris.jpg) [03-vtoruyu-glavu-popravil-rukami-potom-pris-ves](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris-ves.jpg) |  |
| 4 | Пересборка переспрашивает «Точно пересобрать?» | ✅ прошёл | 0.1 с | [04-peresborka-peresprashivaet-tochno-pereso](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso.jpg) [04-peresborka-peresprashivaet-tochno-pereso-ves](ipad/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso-ves.jpg) |  |
| 5 | «Вписать руками»: дописал в текст и сохранил | ❌ упал | 451.2 с |  | на экране правки дополнение видно |

### ❌ 1-51 Дополнение к готовой главе: пересобрать и «Вписать руками» — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовая глава без правок: видно дополнение | ✅ прошёл | 0.3 с | [01-gotovaya-glava-bez-pravok-vidno-dopolnen](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen.jpg) [01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/01-gotovaya-glava-bez-pravok-vidno-dopolnen-ves.jpg) |  |
| 2 | «Пересобрать главу с дополнением»: плашка ушла | ✅ прошёл | 2.2 с | [02-peresobrat-glavu-s-dopolneniem-plashka-u](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u.jpg) [02-peresobrat-glavu-s-dopolneniem-plashka-u-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/02-peresobrat-glavu-s-dopolneniem-plashka-u-ves.jpg) |  |
| 3 | Вторую главу поправил руками, потом пришло дополнение | ✅ прошёл | 22.7 с | [03-vtoruyu-glavu-popravil-rukami-potom-pris](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris.jpg) [03-vtoruyu-glavu-popravil-rukami-potom-pris-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/03-vtoruyu-glavu-popravil-rukami-potom-pris-ves.jpg) |  |
| 4 | Пересборка переспрашивает «Точно пересобрать?» | ✅ прошёл | 0.1 с | [04-peresborka-peresprashivaet-tochno-pereso](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso.jpg) [04-peresborka-peresprashivaet-tochno-pereso-ves](iphone/b3-1-s1x-1-51-dopolnenie-k-gotovoy-glav/04-peresborka-peresprashivaet-tochno-pereso-ves.jpg) |  |
| 5 | «Вписать руками»: дописал в текст и сохранил | ❌ упал | 452.8 с |  | на экране правки дополнение видно |

### ✅ 1-52 Собранная глава: языки, голос, переходы, дозапись — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл главу «Корни» | ✅ прошёл | 0.2 с | [01-otkryl-glavu-korni](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni.jpg) [01-otkryl-glavu-korni-ves](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni-ves.jpg) |  |
| 2 | Переключил язык на казахский | ✅ прошёл | 0.0 с | [02-pereklyuchil-yazyk-na-kazahskiy](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy.jpg) [02-pereklyuchil-yazyk-na-kazahskiy-ves](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy-ves.jpg) |  |
| 3 | «Послушать главу» открывает страницу голосов | ✅ прошёл | 0.1 с | [03-poslushat-glavu-otkryvaet-stranicu-golos](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/03-poslushat-glavu-otkryvaet-stranicu-golos.jpg) | открылось: КНИГА СЕМЬИ В Вымышленная Мария ГЛАВА «Корни» Дом у дороги Записи скоро появятся здесь. РАССКАЗЫ ГЛАВЫ ПО ПОРЯДКУ ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер 1. Откуда мы нет записи ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер  |
| 4 | «Следующая глава →» и «← Оглавление» | ✅ прошёл | 0.8 с | [04-sleduyuschaya-glava-i-oglavlenie](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie.jpg) [04-sleduyuschaya-glava-i-oglavlenie-ves](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie-ves.jpg) |  |
| 5 | Дозаписал рассказ в «Корни» | ✅ прошёл | 1.2 с | [05-dozapisal-rasskaz-v-korni](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-dozapisal-rasskaz-v-korni.jpg) [05-dozapisal-rasskaz-v-korni-ves](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-dozapisal-rasskaz-v-korni-ves.jpg) | новый рассказ попал в раздел «roots» |
| 6 | Видно «Записано после сборки…» или ход новой сборки | ✅ прошёл | 17.7 с | [06-vidno-zapisano-posle-sborki-ili-hod-novo](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-vidno-zapisano-posle-sborki-ili-hod-novo.jpg) [06-vidno-zapisano-posle-sborki-ili-hod-novo-ves](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-vidno-zapisano-posle-sborki-ili-hod-novo-ves.jpg) | «Записано после сборки»: 1; ход сборки: нет |
| 7 | Та же глава: владелец | ✅ прошёл | 0.1 с | [07-ta-zhe-glava-vladelec](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-ta-zhe-glava-vladelec.jpg) [07-ta-zhe-glava-vladelec-ves](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-ta-zhe-glava-vladelec-ves.jpg) |  |
| 8 | Та же глава: соавтор | ✅ прошёл | 0.1 с | [08-ta-zhe-glava-soavtor](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-ta-zhe-glava-soavtor.jpg) [08-ta-zhe-glava-soavtor-ves](android/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-ta-zhe-glava-soavtor-ves.jpg) |  |

### ✅ 1-52 Собранная глава: языки, голос, переходы, дозапись — Компьютер

Роль: рассказчик · папка `desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл главу «Корни» | ✅ прошёл | 0.3 с | [01-otkryl-glavu-korni](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni.jpg) [01-otkryl-glavu-korni-ves](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni-ves.jpg) |  |
| 2 | Переключил язык на казахский | ✅ прошёл | 0.0 с | [02-pereklyuchil-yazyk-na-kazahskiy](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy.jpg) [02-pereklyuchil-yazyk-na-kazahskiy-ves](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy-ves.jpg) |  |
| 3 | «Послушать главу» открывает страницу голосов | ✅ прошёл | 0.1 с | [03-poslushat-glavu-otkryvaet-stranicu-golos](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/03-poslushat-glavu-otkryvaet-stranicu-golos.jpg) | открылось: КНИГА СЕМЬИ В Вымышленная Мария ГЛАВА «Корни» Дом у дороги Записи скоро появятся здесь. РАССКАЗЫ ГЛАВЫ ПО ПОРЯДКУ ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер 1. Откуда мы нет записи ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер  |
| 4 | «Следующая глава →» и «← Оглавление» | ✅ прошёл | 0.7 с | [04-sleduyuschaya-glava-i-oglavlenie](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie.jpg) [04-sleduyuschaya-glava-i-oglavlenie-ves](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie-ves.jpg) |  |
| 5 | Дозаписал рассказ в «Корни» | ✅ прошёл | 1.2 с | [05-dozapisal-rasskaz-v-korni](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-dozapisal-rasskaz-v-korni.jpg) [05-dozapisal-rasskaz-v-korni-ves](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-dozapisal-rasskaz-v-korni-ves.jpg) | новый рассказ попал в раздел «roots» |
| 6 | Видно «Записано после сборки…» или ход новой сборки | ✅ прошёл | 17.4 с | [06-vidno-zapisano-posle-sborki-ili-hod-novo](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-vidno-zapisano-posle-sborki-ili-hod-novo.jpg) [06-vidno-zapisano-posle-sborki-ili-hod-novo-ves](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-vidno-zapisano-posle-sborki-ili-hod-novo-ves.jpg) | «Записано после сборки»: 1; ход сборки: нет |
| 7 | Та же глава: владелец | ✅ прошёл | 0.1 с | [07-ta-zhe-glava-vladelec](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-ta-zhe-glava-vladelec.jpg) [07-ta-zhe-glava-vladelec-ves](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-ta-zhe-glava-vladelec-ves.jpg) |  |
| 8 | Та же глава: соавтор | ✅ прошёл | 0.2 с | [08-ta-zhe-glava-soavtor](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-ta-zhe-glava-soavtor.jpg) [08-ta-zhe-glava-soavtor-ves](desktop/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-ta-zhe-glava-soavtor-ves.jpg) |  |

### ✅ 1-52 Собранная глава: языки, голос, переходы, дозапись — iPad, вертикально

Роль: рассказчик · папка `ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл главу «Корни» | ✅ прошёл | 0.5 с | [01-otkryl-glavu-korni](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni.jpg) |  |
| 2 | Переключил язык на казахский | ✅ прошёл | 0.1 с | [02-pereklyuchil-yazyk-na-kazahskiy](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy.jpg) |  |
| 3 | «Послушать главу» открывает страницу голосов | ✅ прошёл | 0.3 с | [03-poslushat-glavu-otkryvaet-stranicu-golos](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/03-poslushat-glavu-otkryvaet-stranicu-golos.jpg) | открылось: КНИГА СЕМЬИ В Вымышленная Мария ГЛАВА «Корни» Дом у дороги Записи скоро появятся здесь. РАССКАЗЫ ГЛАВЫ ПО ПОРЯДКУ ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер 1. Откуда мы нет записи ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер  |
| 4 | «Следующая глава →» и «← Оглавление» | ✅ прошёл | 1.0 с | [04-sleduyuschaya-glava-i-oglavlenie](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie.jpg) [04-sleduyuschaya-glava-i-oglavlenie-ves](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie-ves.jpg) |  |
| 5 | Дозаписал рассказ в «Корни» | ✅ прошёл | 4.9 с | [05-dozapisal-rasskaz-v-korni](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-dozapisal-rasskaz-v-korni.jpg) [05-dozapisal-rasskaz-v-korni-ves](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-dozapisal-rasskaz-v-korni-ves.jpg) | новый рассказ попал в раздел «roots» |
| 6 | Видно «Записано после сборки…» или ход новой сборки | ✅ прошёл | 14.6 с | [06-vidno-zapisano-posle-sborki-ili-hod-novo](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-vidno-zapisano-posle-sborki-ili-hod-novo.jpg) [06-vidno-zapisano-posle-sborki-ili-hod-novo-ves](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-vidno-zapisano-posle-sborki-ili-hod-novo-ves.jpg) | «Записано после сборки»: 1; ход сборки: нет |
| 7 | Та же глава: владелец | ✅ прошёл | 0.4 с | [07-ta-zhe-glava-vladelec](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-ta-zhe-glava-vladelec.jpg) [07-ta-zhe-glava-vladelec-ves](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-ta-zhe-glava-vladelec-ves.jpg) |  |
| 8 | Та же глава: соавтор | ✅ прошёл | 0.3 с | [08-ta-zhe-glava-soavtor](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-ta-zhe-glava-soavtor.jpg) [08-ta-zhe-glava-soavtor-ves](ipad/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-ta-zhe-glava-soavtor-ves.jpg) |  |

### ✅ 1-52 Собранная глава: языки, голос, переходы, дозапись — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл главу «Корни» | ✅ прошёл | 0.3 с | [01-otkryl-glavu-korni](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni.jpg) [01-otkryl-glavu-korni-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/01-otkryl-glavu-korni-ves.jpg) |  |
| 2 | Переключил язык на казахский | ✅ прошёл | 0.1 с | [02-pereklyuchil-yazyk-na-kazahskiy](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy.jpg) [02-pereklyuchil-yazyk-na-kazahskiy-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/02-pereklyuchil-yazyk-na-kazahskiy-ves.jpg) |  |
| 3 | «Послушать главу» открывает страницу голосов | ✅ прошёл | 0.2 с | [03-poslushat-glavu-otkryvaet-stranicu-golos](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/03-poslushat-glavu-otkryvaet-stranicu-golos.jpg) [03-poslushat-glavu-otkryvaet-stranicu-golos-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/03-poslushat-glavu-otkryvaet-stranicu-golos-ves.jpg) | открылось: КНИГА СЕМЬИ В Вымышленная Мария ГЛАВА «Корни» Дом у дороги Записи скоро появятся здесь. РАССКАЗЫ ГЛАВЫ ПО ПОРЯДКУ ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер 1. Откуда мы нет записи ЧТО РАССКАЗЫВАЛИ СТАРШИЕ Үлкендер айтқан әңгімелер  |
| 4 | «Следующая глава →» и «← Оглавление» | ✅ прошёл | 0.8 с | [04-sleduyuschaya-glava-i-oglavlenie](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie.jpg) [04-sleduyuschaya-glava-i-oglavlenie-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/04-sleduyuschaya-glava-i-oglavlenie-ves.jpg) |  |
| 5 | Дозаписал рассказ в «Корни» | ✅ прошёл | 1.5 с | [05-dozapisal-rasskaz-v-korni](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-dozapisal-rasskaz-v-korni.jpg) [05-dozapisal-rasskaz-v-korni-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/05-dozapisal-rasskaz-v-korni-ves.jpg) | новый рассказ попал в раздел «roots» |
| 6 | Видно «Записано после сборки…» или ход новой сборки | ✅ прошёл | 17.3 с | [06-vidno-zapisano-posle-sborki-ili-hod-novo](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-vidno-zapisano-posle-sborki-ili-hod-novo.jpg) [06-vidno-zapisano-posle-sborki-ili-hod-novo-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/06-vidno-zapisano-posle-sborki-ili-hod-novo-ves.jpg) | «Записано после сборки»: 1; ход сборки: нет |
| 7 | Та же глава: владелец | ✅ прошёл | 0.2 с | [07-ta-zhe-glava-vladelec](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-ta-zhe-glava-vladelec.jpg) [07-ta-zhe-glava-vladelec-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/07-ta-zhe-glava-vladelec-ves.jpg) |  |
| 8 | Та же глава: соавтор | ✅ прошёл | 0.2 с | [08-ta-zhe-glava-soavtor](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-ta-zhe-glava-soavtor.jpg) [08-ta-zhe-glava-soavtor-ves](iphone/b3-1-s1x-1-52-sobrannaya-glava-yazyki-g/08-ta-zhe-glava-soavtor-ves.jpg) |  |

### ❌ 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 1-56 Книга без глав: экран объясняет, чего не хватает | ✅ прошёл | 0.2 с | [01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch.jpg) |  |
| 2 | 1-56 Нажал сборку без сети | ✅ прошёл | 0.3 с | [02-1-56-nazhal-sborku-bez-seti](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/02-1-56-nazhal-sborku-bez-seti.jpg) |  |
| 3 | 1-56 Сообщение о связи, можно нажать ещё раз | ❌ упал | 20.0 с | [03-1-56-soobschenie-o-svyazi-mozhno-nazhat-upal](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat-upal.jpg) |  |
| 4 | 1-55 1-56 Нажал «Собрать» дважды, виден ход | ✅ прошёл | 0.3 с | [04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho.jpg) | запросов на сборку с экрана: 1; ассказами, но собрать можно уже сейчас. Собираем PDF… |
| 5 | 1-55 Книга готова: «Открыть» и «Скачать» | ✅ прошёл | 2.2 с | [05-1-55-kniga-gotova-otkryt-i-skachat](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat.jpg) [05-1-55-kniga-gotova-otkryt-i-skachat-ves](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat-ves.jpg) | готово: ига семьи: Б3-1 PDF android 51627965111 Книга готова: 7 стр. формата A5, собрана 24 декабря в 22:39. Готово для книги: 2 главы (3 рассказа). Книга будет полнее с 5 рассказами, но собрать можно уже сей |
| 6 | 1-55 PDF: обложка, главы, QR — страницы на снимках | ✅ прошёл | 0.0 с | [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s.jpg) [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s-ves](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s-ves.jpg) [06-pdf-str-01](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-01.jpg) [06-pdf-str-02](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-02.jpg) [06-pdf-str-03](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-03.jpg) [06-pdf-str-04](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-04.jpg) [06-pdf-str-05](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-05.jpg) [06-pdf-str-06](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-06.jpg) [06-pdf-str-07](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-07.jpg) | PDF: страниц 7 |
| 7 | 1-56 Две сборки разом: вторая получает отказ «уже собирается» | ❌ упал | 0.4 с |  | ответы: 200, 200 |
| 8 | 1-55 Поправил рассказ главы | ✅ прошёл | 0.5 с | [08-1-55-popravil-rasskaz-glavy](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy.jpg) [08-1-55-popravil-rasskaz-glavy-ves](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy-ves.jpg) |  |
| 9 | 1-55 Страница предлагает собрать заново | ✅ прошёл | 21.4 с | [09-1-55-stranica-predlagaet-sobrat-zanovo](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo.jpg) [09-1-55-stranica-predlagaet-sobrat-zanovo-ves](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo-ves.jpg) | подсказка: а A5, собрана 24 декабря в 22:39. Главы обновились — пересоберите книгу, чтобы в PDF был новый текст. Готово для книги: 2 главы (3 рассказа). Книга будет полнее с 5 рассказами, но собрать можно уже сейчас. Открыть книгу (PDF) Скачать PDF Пе |
| 10 | 1-55 Пересобрал: новый PDF открывается | ✅ прошёл | 3.2 с | [10-1-55-peresobral-novyy-pdf-otkryvaetsya](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya.jpg) [10-1-55-peresobral-novyy-pdf-otkryvaetsya-ves](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya-ves.jpg) [10-pdf-str-01](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-01.jpg) [10-pdf-str-02](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-02.jpg) [10-pdf-str-03](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-03.jpg) [10-pdf-str-04](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-04.jpg) [10-pdf-str-05](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-05.jpg) [10-pdf-str-06](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-06.jpg) [10-pdf-str-07](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-07.jpg) [10-pdf-str-08](android/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-08.jpg) | PDF: страниц 8 |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to fetch RSC payload for http://localhost:3000/book/<скрыто>. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:31815) 

### ❌ 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка — Компьютер

Роль: владелец · папка `desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 1-56 Книга без глав: экран объясняет, чего не хватает | ✅ прошёл | 0.2 с | [01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch.jpg) |  |
| 2 | 1-56 Нажал сборку без сети | ✅ прошёл | 0.3 с | [02-1-56-nazhal-sborku-bez-seti](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/02-1-56-nazhal-sborku-bez-seti.jpg) |  |
| 3 | 1-56 Сообщение о связи, можно нажать ещё раз | ❌ упал | 20.0 с | [03-1-56-soobschenie-o-svyazi-mozhno-nazhat-upal](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat-upal.jpg) |  |
| 4 | 1-55 1-56 Нажал «Собрать» дважды, виден ход | ✅ прошёл | 0.3 с | [04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho.jpg) | запросов на сборку с экрана: 1; ассказами, но собрать можно уже сейчас. Собираем PDF… |
| 5 | 1-55 Книга готова: «Открыть» и «Скачать» | ✅ прошёл | 0.1 с | [05-1-55-kniga-gotova-otkryt-i-skachat](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat.jpg) [05-1-55-kniga-gotova-otkryt-i-skachat-ves](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat-ves.jpg) | готово: ига семьи: Б3-1 PDF desktop 51627965111 Книга готова: 7 стр. формата A5, собрана 24 декабря в 22:47. Готово для книги: 2 главы (3 рассказа). Книга будет полнее с 5 рассказами, но собрать можно уже сей |
| 6 | 1-55 PDF: обложка, главы, QR — страницы на снимках | ✅ прошёл | 0.0 с | [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s.jpg) [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s-ves](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s-ves.jpg) [06-pdf-str-01](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-01.jpg) [06-pdf-str-02](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-02.jpg) [06-pdf-str-03](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-03.jpg) [06-pdf-str-04](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-04.jpg) [06-pdf-str-05](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-05.jpg) [06-pdf-str-06](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-06.jpg) [06-pdf-str-07](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-07.jpg) | PDF: страниц 7 |
| 7 | 1-56 Две сборки разом: вторая получает отказ «уже собирается» | ❌ упал | 0.3 с |  | ответы: 200, 200 |
| 8 | 1-55 Поправил рассказ главы | ✅ прошёл | 0.5 с | [08-1-55-popravil-rasskaz-glavy](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy.jpg) [08-1-55-popravil-rasskaz-glavy-ves](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy-ves.jpg) |  |
| 9 | 1-55 Страница предлагает собрать заново | ✅ прошёл | 21.4 с | [09-1-55-stranica-predlagaet-sobrat-zanovo](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo.jpg) [09-1-55-stranica-predlagaet-sobrat-zanovo-ves](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo-ves.jpg) | подсказка: а A5, собрана 24 декабря в 22:47. Главы обновились — пересоберите книгу, чтобы в PDF был новый текст. Готово для книги: 2 главы (3 рассказа). Книга будет полнее с 5 рассказами, но собрать можно уже сейчас. Открыть книгу (PDF) Скачать PDF Пе |
| 10 | 1-55 Пересобрал: новый PDF открывается | ✅ прошёл | 3.2 с | [10-1-55-peresobral-novyy-pdf-otkryvaetsya](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya.jpg) [10-1-55-peresobral-novyy-pdf-otkryvaetsya-ves](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya-ves.jpg) [10-pdf-str-01](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-01.jpg) [10-pdf-str-02](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-02.jpg) [10-pdf-str-03](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-03.jpg) [10-pdf-str-04](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-04.jpg) [10-pdf-str-05](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-05.jpg) [10-pdf-str-06](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-06.jpg) [10-pdf-str-07](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-07.jpg) [10-pdf-str-08](desktop/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-08.jpg) | PDF: страниц 8 |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to fetch RSC payload for http://localhost:3000/book/<скрыто>. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:31815) 

### ✅ 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка — iPad, вертикально

Роль: владелец · папка `ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 1-56 Книга без глав: экран объясняет, чего не хватает | ✅ прошёл | 0.4 с | [01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch.jpg) |  |
| 2 | 1-56 Нажал сборку без сети | ✅ прошёл | 0.4 с | [02-1-56-nazhal-sborku-bez-seti](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/02-1-56-nazhal-sborku-bez-seti.jpg) |  |
| 3 | 1-56 Сообщение о связи, можно нажать ещё раз | ✅ прошёл | 0.0 с | [03-1-56-soobschenie-o-svyazi-mozhno-nazhat](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat.jpg) |  |
| 4 | 1-55 1-56 Нажал «Собрать» дважды, виден ход | ✅ прошёл | 0.4 с | [04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho.jpg) | запросов на сборку с экрана: 1; ассказами, но собрать можно уже сейчас. Собираем PDF… |
| 5 | 1-55 Книга готова: «Открыть» и «Скачать» | ✅ прошёл | 2.4 с | [05-1-55-kniga-gotova-otkryt-i-skachat](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat.jpg) | готово:  Книга семьи: Б3-1 PDF ipad 51627965111 Книга готова: 7 стр. формата A5, собрана 24 декабря в 22:49. Готово для книги: 2 главы (3 рассказа). Книга будет полнее с 5 рассказами, но собрать можно уже сей |
| 6 | 1-55 PDF: обложка, главы, QR — страницы на снимках | ✅ прошёл | 0.1 с | [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s.jpg) [06-pdf-str-01](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-01.jpg) [06-pdf-str-02](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-02.jpg) [06-pdf-str-03](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-03.jpg) [06-pdf-str-04](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-04.jpg) [06-pdf-str-05](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-05.jpg) [06-pdf-str-06](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-06.jpg) [06-pdf-str-07](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-07.jpg) | PDF: страниц 7 |
| 7 | 1-56 Две сборки разом: вторая получает отказ «уже собирается» | ✅ прошёл | 0.2 с |  | ответы: 200, 409 |
| 8 | 1-55 Поправил рассказ главы | ✅ прошёл | 0.6 с | [08-1-55-popravil-rasskaz-glavy](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy.jpg) [08-1-55-popravil-rasskaz-glavy-ves](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy-ves.jpg) |  |
| 9 | 1-55 Страница предлагает собрать заново | ✅ прошёл | 21.8 с | [09-1-55-stranica-predlagaet-sobrat-zanovo](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo.jpg) | подсказка: а A5, собрана 24 декабря в 22:50. Главы обновились — пересоберите книгу, чтобы в PDF был новый текст. Готово для книги: 2 главы (3 рассказа). Книга будет полнее с 5 рассказами, но собрать можно уже сейчас. Открыть книгу (PDF) Скачать PDF Пе |
| 10 | 1-55 Пересобрал: новый PDF открывается | ✅ прошёл | 3.3 с | [10-1-55-peresobral-novyy-pdf-otkryvaetsya](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya.jpg) [10-pdf-str-01](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-01.jpg) [10-pdf-str-02](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-02.jpg) [10-pdf-str-03](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-03.jpg) [10-pdf-str-04](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-04.jpg) [10-pdf-str-05](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-05.jpg) [10-pdf-str-06](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-06.jpg) [10-pdf-str-07](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-07.jpg) [10-pdf-str-08](ipad/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-08.jpg) | PDF: страниц 8 |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to fetch RSC payload for http://localhost:3000/book/<скрыто>. Falling back to browser navigation. TypeError: Load failed

### ✅ 1-55 1-56 PDF: одна сборка, без сети, без глав, пересборка — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 1-56 Книга без глав: экран объясняет, чего не хватает | ✅ прошёл | 0.2 с | [01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch.jpg) [01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/01-1-56-kniga-bez-glav-ekran-ob-yasnyaet-ch-ves.jpg) |  |
| 2 | 1-56 Нажал сборку без сети | ✅ прошёл | 0.3 с | [02-1-56-nazhal-sborku-bez-seti](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/02-1-56-nazhal-sborku-bez-seti.jpg) [02-1-56-nazhal-sborku-bez-seti-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/02-1-56-nazhal-sborku-bez-seti-ves.jpg) |  |
| 3 | 1-56 Сообщение о связи, можно нажать ещё раз | ✅ прошёл | 0.0 с | [03-1-56-soobschenie-o-svyazi-mozhno-nazhat](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat.jpg) [03-1-56-soobschenie-o-svyazi-mozhno-nazhat-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/03-1-56-soobschenie-o-svyazi-mozhno-nazhat-ves.jpg) |  |
| 4 | 1-55 1-56 Нажал «Собрать» дважды, виден ход | ✅ прошёл | 0.4 с | [04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho.jpg) [04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/04-1-55-1-56-nazhal-sobrat-dvazhdy-viden-ho-ves.jpg) | запросов на сборку с экрана: 1; ассказами, но собрать можно уже сейчас. Собираем PDF… Книга в очереди · 0%. Можно закрыть страницу — книга соберётся сама. |
| 5 | 1-55 Книга готова: «Открыть» и «Скачать» | ✅ прошёл | 0.1 с | [05-1-55-kniga-gotova-otkryt-i-skachat](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat.jpg) [05-1-55-kniga-gotova-otkryt-i-skachat-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/05-1-55-kniga-gotova-otkryt-i-skachat-ves.jpg) | готово: нига семьи: Б3-1 PDF iphone 51627965111 Книга готова: 7 стр. формата A5, собрана 24 декабря в 22:39. Готово для книги: 2 главы (3 рассказа). Книга будет полнее с 5 рассказами, но собрать можно уже сей |
| 6 | 1-55 PDF: обложка, главы, QR — страницы на снимках | ✅ прошёл | 0.0 с | [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s.jpg) [06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-1-55-pdf-oblozhka-glavy-qr-stranicy-na-s-ves.jpg) [06-pdf-str-01](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-01.jpg) [06-pdf-str-02](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-02.jpg) [06-pdf-str-03](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-03.jpg) [06-pdf-str-04](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-04.jpg) [06-pdf-str-05](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-05.jpg) [06-pdf-str-06](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-06.jpg) [06-pdf-str-07](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/06-pdf-str-07.jpg) | PDF: страниц 7 |
| 7 | 1-56 Две сборки разом: вторая получает отказ «уже собирается» | ✅ прошёл | 0.2 с |  | ответы: 200, 409 |
| 8 | 1-55 Поправил рассказ главы | ✅ прошёл | 0.4 с | [08-1-55-popravil-rasskaz-glavy](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy.jpg) [08-1-55-popravil-rasskaz-glavy-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/08-1-55-popravil-rasskaz-glavy-ves.jpg) |  |
| 9 | 1-55 Страница предлагает собрать заново | ✅ прошёл | 21.6 с | [09-1-55-stranica-predlagaet-sobrat-zanovo](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo.jpg) [09-1-55-stranica-predlagaet-sobrat-zanovo-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/09-1-55-stranica-predlagaet-sobrat-zanovo-ves.jpg) | подсказка: а A5, собрана 24 декабря в 22:39. Главы обновились — пересоберите книгу, чтобы в PDF был новый текст. Готово для книги: 2 главы (3 рассказа). Книга будет полнее с 5 рассказами, но собрать можно уже сейчас. Открыть книгу (PDF) Скачать PDF Пе |
| 10 | 1-55 Пересобрал: новый PDF открывается | ✅ прошёл | 3.2 с | [10-1-55-peresobral-novyy-pdf-otkryvaetsya](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya.jpg) [10-1-55-peresobral-novyy-pdf-otkryvaetsya-ves](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-1-55-peresobral-novyy-pdf-otkryvaetsya-ves.jpg) [10-pdf-str-01](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-01.jpg) [10-pdf-str-02](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-02.jpg) [10-pdf-str-03](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-03.jpg) [10-pdf-str-04](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-04.jpg) [10-pdf-str-05](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-05.jpg) [10-pdf-str-06](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-06.jpg) [10-pdf-str-07](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-07.jpg) [10-pdf-str-08](iphone/b3-1-s1x-1-55-1-56-pdf-odna-sborka-bez/10-pdf-str-08.jpg) | PDF: страниц 8 |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to fetch RSC payload for http://localhost:3000/book/<скрыто>. Falling back to browser navigation. TypeError: Load failed

### ❌ 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка — Телефон Android, вертикально

Роль: система · папка `android/b3-1-s1x-1-58-fayly-sem-i-slushat-skach`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 1.3 с | [01-zapisal-rasskaz-glava-gotova](android/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](android/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova-ves.jpg) | files_enc включён |
| 2 | Послушал рассказ: звук отдаётся, перемотка работает | ❌ упал | 20.1 с | [02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal](android/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal.jpg) [02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal-ves](android/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal-ves.jpg) |  |
| 3 | Собрал и скачал PDF | ✅ прошёл | 0.2 с | [03-pdf-str-01](android/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-01.jpg) [03-pdf-str-02](android/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-02.jpg) [03-pdf-str-03](android/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-03.jpg) [03-pdf-str-04](android/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-04.jpg) [03-pdf-str-05](android/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-05.jpg) | PDF: страниц 5 |
| 4 | Негодная ссылка на файл: «Ссылка устарела — обновите страницу.» | ✅ прошёл | 0.0 с | [04-negodnaya-ssylka-na-fayl-ssylka-ustarela](android/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/04-negodnaya-ssylka-na-fayl-ssylka-ustarela.jpg) | срок истечь не ждали: у просроченной и испорченной ссылки один ответ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ❌ 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка — Компьютер

Роль: система · папка `desktop/b3-1-s1x-1-58-fayly-sem-i-slushat-skach`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 1.2 с | [01-zapisal-rasskaz-glava-gotova](desktop/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](desktop/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova-ves.jpg) | files_enc включён |
| 2 | Послушал рассказ: звук отдаётся, перемотка работает | ❌ упал | 20.1 с | [02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal](desktop/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal.jpg) [02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal-ves](desktop/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal-ves.jpg) |  |
| 3 | Собрал и скачал PDF | ✅ прошёл | 0.2 с | [03-pdf-str-01](desktop/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-01.jpg) [03-pdf-str-02](desktop/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-02.jpg) [03-pdf-str-03](desktop/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-03.jpg) [03-pdf-str-04](desktop/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-04.jpg) [03-pdf-str-05](desktop/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-05.jpg) | PDF: страниц 5 |
| 4 | Негодная ссылка на файл: «Ссылка устарела — обновите страницу.» | ✅ прошёл | 0.0 с | [04-negodnaya-ssylka-na-fayl-ssylka-ustarela](desktop/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/04-negodnaya-ssylka-na-fayl-ssylka-ustarela.jpg) | срок истечь не ждали: у просроченной и испорченной ссылки один ответ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ❌ 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка — iPad, вертикально

Роль: система · папка `ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 1.7 с | [01-zapisal-rasskaz-glava-gotova](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova-ves.jpg) | files_enc включён |
| 2 | Послушал рассказ: звук отдаётся, перемотка работает | ❌ упал | 20.2 с | [02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal.jpg) |  |
| 3 | Собрал и скачал PDF | ✅ прошёл | 0.5 с | [03-pdf-str-01](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-01.jpg) [03-pdf-str-02](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-02.jpg) [03-pdf-str-03](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-03.jpg) [03-pdf-str-04](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-04.jpg) [03-pdf-str-05](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-05.jpg) | PDF: страниц 5 |
| 4 | Негодная ссылка на файл: «Ссылка устарела — обновите страницу.» | ✅ прошёл | 0.0 с | [04-negodnaya-ssylka-na-fayl-ssylka-ustarela](ipad/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/04-negodnaya-ssylka-na-fayl-ssylka-ustarela.jpg) | срок истечь не ждали: у просроченной и испорченной ссылки один ответ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ❌ 1-58 Файлы семьи: слушать, скачать, устаревшая ссылка — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 1.5 с | [01-zapisal-rasskaz-glava-gotova](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/01-zapisal-rasskaz-glava-gotova-ves.jpg) | files_enc включён |
| 2 | Послушал рассказ: звук отдаётся, перемотка работает | ❌ упал | 20.1 с | [02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal.jpg) [02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal-ves](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/02-poslushal-rasskaz-zvuk-otdaetsya-peremot-upal-ves.jpg) |  |
| 3 | Собрал и скачал PDF | ✅ прошёл | 0.2 с | [03-pdf-str-01](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-01.jpg) [03-pdf-str-02](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-02.jpg) [03-pdf-str-03](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-03.jpg) [03-pdf-str-04](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-04.jpg) [03-pdf-str-05](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/03-pdf-str-05.jpg) | PDF: страниц 5 |
| 4 | Негодная ссылка на файл: «Ссылка устарела — обновите страницу.» | ✅ прошёл | 0.0 с | [04-negodnaya-ssylka-na-fayl-ssylka-ustarela](iphone/b3-1-s1x-1-58-fayly-sem-i-slushat-skach/04-negodnaya-ssylka-na-fayl-ssylka-ustarela.jpg) | срок истечь не ждали: у просроченной и испорченной ссылки один ответ |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 403 (Forbidden)

### ✅ 1-59 Ошибка браузера на записи: экран не мешает, личного не шлём — Телефон Android, вертикально

Роль: система · папка `android/b3-1-s1x-1-59-oshibka-brauzera-na-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Микрофон запрещён, нажал «Начать запись» | ✅ прошёл | 2.5 с | [01-mikrofon-zapreschen-nazhal-nachat-zapis](android/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis.jpg) [01-mikrofon-zapreschen-nazhal-nachat-zapis-ves](android/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis-ves.jpg) | на экране: шать вопрос Начать запись Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | Ошибка в браузере: экран записи работает дальше | ✅ прошёл | 2.0 с | [02-oshibka-v-brauzere-ekran-zapisi-rabotaet](android/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet.jpg) [02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves](android/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves.jpg) |  |
| 3 | В отчёте об ошибке нет имени, ключа и почты | ✅ прошёл | 0.0 с |  | отчёт не ушёл: на стенде нет SENTRY_DSN, журнал ошибок проверить нечем |

Сайт сообщал:
- ошибка страницы: проба осмотра: Вымышленная Аграфена proba@example.com /record/<скрыто>

### ✅ 1-59 Ошибка браузера на записи: экран не мешает, личного не шлём — Компьютер

Роль: система · папка `desktop/b3-1-s1x-1-59-oshibka-brauzera-na-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Микрофон запрещён, нажал «Начать запись» | ✅ прошёл | 2.5 с | [01-mikrofon-zapreschen-nazhal-nachat-zapis](desktop/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis.jpg) [01-mikrofon-zapreschen-nazhal-nachat-zapis-ves](desktop/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis-ves.jpg) | на экране: шать вопрос Начать запись Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз. или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | Ошибка в браузере: экран записи работает дальше | ✅ прошёл | 2.0 с | [02-oshibka-v-brauzere-ekran-zapisi-rabotaet](desktop/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet.jpg) [02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves](desktop/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves.jpg) |  |
| 3 | В отчёте об ошибке нет имени, ключа и почты | ✅ прошёл | 0.0 с |  | отчёт не ушёл: на стенде нет SENTRY_DSN, журнал ошибок проверить нечем |

Сайт сообщал:
- ошибка страницы: проба осмотра: Вымышленная Аграфена proba@example.com /record/<скрыто>

### ✅ 1-59 Ошибка браузера на записи: экран не мешает, личного не шлём — iPad, вертикально

Роль: система · папка `ipad/b3-1-s1x-1-59-oshibka-brauzera-na-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Микрофон запрещён, нажал «Начать запись» | ✅ прошёл | 2.6 с | [01-mikrofon-zapreschen-nazhal-nachat-zapis](ipad/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis.jpg) [01-mikrofon-zapreschen-nazhal-nachat-zapis-ves](ipad/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis-ves.jpg) | на экране: В Книга: Вымышленная Аграфена ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Начать запись Этот браузер не умеет записывать звук. Загрузите запись из диктофона кнопкой ниже. |
| 2 | Ошибка в браузере: экран записи работает дальше | ✅ прошёл | 2.0 с | [02-oshibka-v-brauzere-ekran-zapisi-rabotaet](ipad/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet.jpg) [02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves](ipad/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves.jpg) |  |
| 3 | В отчёте об ошибке нет имени, ключа и почты | ✅ прошёл | 0.0 с |  | отчёт не ушёл: на стенде нет SENTRY_DSN, журнал ошибок проверить нечем |

Сайт сообщал:
- ошибка страницы: проба осмотра: Вымышленная Аграфена proba@example.com /record/<скрыто>

### ✅ 1-59 Ошибка браузера на записи: экран не мешает, личного не шлём — iPhone, вертикально

Роль: система · папка `iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Микрофон запрещён, нажал «Начать запись» | ✅ прошёл | 2.5 с | [01-mikrofon-zapreschen-nazhal-nachat-zapis](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis.jpg) [01-mikrofon-zapreschen-nazhal-nachat-zapis-ves](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/01-mikrofon-zapreschen-nazhal-nachat-zapis-ves.jpg) | на экране: В Книга: Вымышленная Аграфена ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Начать запись Этот браузер не умеет записывать звук. Загрузите запись из диктофона кнопкой ниже. |
| 2 | Ошибка в браузере: экран записи работает дальше | ✅ прошёл | 2.0 с | [02-oshibka-v-brauzere-ekran-zapisi-rabotaet](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet.jpg) [02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves](iphone/b3-1-s1x-1-59-oshibka-brauzera-na-zapis/02-oshibka-v-brauzere-ekran-zapisi-rabotaet-ves.jpg) |  |
| 3 | В отчёте об ошибке нет имени, ключа и почты | ✅ прошёл | 0.0 с |  | отчёт не ушёл: на стенде нет SENTRY_DSN, журнал ошибок проверить нечем |

Сайт сообщал:
- ошибка страницы: проба осмотра: Вымышленная Аграфена proba@example.com /record/<скрыто>
