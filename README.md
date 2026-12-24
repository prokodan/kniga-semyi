# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51638114857
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-1-semya
- **Сценарий × устройство:** 15, прошло 1, не прошло 14

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 1-14 Битая картинка на /start: книга с ней | android | 2. Сказали, что фото не открылось, или показали снимок | сообщение или видимый снимок expect(received).toBe(expected) // Object.is equality Expected: true Received: false | android/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg |
| 1-14 Битая картинка на /start: книга с ней | desktop | 2. Сказали, что фото не открылось, или показали снимок | сообщение или видимый снимок expect(received).toBe(expected) // Object.is equality Expected: true Received: false | desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg |
| 1-14 Битая картинка на /start: книга с ней | iphone | 2. Сказали, что фото не открылось, или показали снимок | сообщение или видимый снимок expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg |
| 1-33 Отправка без сети: слова на экране | android | 2. Сообщение на русском: нет связи, запись цела | expect(received).not.toMatch(expected) Expected pattern: not /Failed to fetch\|Load failed\|NetworkError\|network connection was lost\|TypeError\|Internal Server Error/i Received string:      "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы роди | android/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-upal.jpg |
| 1-33 Отправка без сети: слова на экране | desktop | 2. Сообщение на русском: нет связи, запись цела | expect(received).not.toMatch(expected) Expected pattern: not /Failed to fetch\|Load failed\|NetworkError\|network connection was lost\|TypeError\|Internal Server Error/i Received string:      "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы роди | desktop/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-upal.jpg |
| 1-33 Отправка без сети: слова на экране | iphone | 2. Сообщение на русском: нет связи, запись цела | expect(received).not.toMatch(expected) Expected pattern: not /Failed to fetch\|Load failed\|NetworkError\|network connection was lost\|TypeError\|Internal Server Error/i Received string:      "В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы роди | iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-upal.jpg |
| 1-51 «Вписать руками»: дополнение вошло в правленую главу | android | 4. Вписанное в главе, своя правка цела, плашка ушла | expect(locator).toBeVisible() failed Locator: getByRole('link', { name: /Исправить имена и даты/ }) Expected: visible Timeout: 2000ms Error: element(s) not found Call log: | android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal.jpg |
| 1-51 «Вписать руками»: дополнение вошло в правленую главу | desktop | 4. Вписанное в главе, своя правка цела, плашка ушла | expect(locator).toBeVisible() failed Locator: getByRole('link', { name: /Исправить имена и даты/ }) Expected: visible Timeout: 2000ms Error: element(s) not found Call log: | desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal.jpg |
| 1-51 «Вписать руками»: дополнение вошло в правленую главу | iphone | 4. Вписанное в главе, своя правка цела, плашка ушла | expect(locator).toBeVisible() failed Locator: getByRole('link', { name: /Исправить имена и даты/ }) Expected: visible Timeout: 2000ms Error: element(s) not found Call log: | iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal.jpg |
| 1-56 Сборка без сети: что на экране через полсекунды и через 10 секунд | android | 2. Страница книги на месте, сообщение про связь видно | expect(received).toMatch(expected) Expected pattern: /Нет связи/ Received string:  "" | android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro-upal.jpg |
| 1-56 Сборка без сети: что на экране через полсекунды и через 10 секунд | android | 3. Сеть вернулась: книга собирается с той же страницы | locator.click: Timeout 10000ms exceeded. Call log: - waiting for getByRole('button', { name: /^(Собрать\|Пересобрать)/ })  | android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-upal.jpg |
| 1-56 Сборка без сети: что на экране через полсекунды и через 10 секунд | desktop | 2. Страница книги на месте, сообщение про связь видно | expect(received).toMatch(expected) Expected pattern: /Нет связи/ Received string:  "" | desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro-upal.jpg |
| 1-56 Сборка без сети: что на экране через полсекунды и через 10 секунд | desktop | 3. Сеть вернулась: книга собирается с той же страницы | locator.click: Timeout 10000ms exceeded. Call log: - waiting for getByRole('button', { name: /^(Собрать\|Пересобрать)/ })  | desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-upal.jpg |
| 1-58 Послушать рассказ при включённом files_enc: звук и перемотка | android | 2. В главе звук отдаётся, перемотка работает | ссылка на звук на странице expect(received).not.toBe(expected) // Object.is equality Expected: not "" | android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal.jpg |
| 1-58 Послушать рассказ при включённом files_enc: звук и перемотка | desktop | 2. В главе звук отдаётся, перемотка работает | ссылка на звук на странице expect(received).not.toBe(expected) // Object.is equality Expected: not "" | desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal.jpg |
| 1-58 Послушать рассказ при включённом files_enc: звук и перемотка | iphone | 2. В главе звук отдаётся, перемотка работает | ссылка на звук на странице expect(received).not.toBe(expected) // Object.is equality Expected: not "" | iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal.jpg |

## Все шаги

### ❌ 1-14 Битая картинка на /start: книга с ней — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p4-1-14-bitaya-kartinka-na-start`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму, выбрал битую картинку | ✅ прошёл | 2.5 с | [01-zapolnil-formu-vybral-bituyu-kartinku](android/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku.jpg) [01-zapolnil-formu-vybral-bituyu-kartinku-ves](android/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku-ves.jpg) | на экране: де родились Где живёт рассказчик? Казахстан Изменить Другое фото 2 2. Языки и традиции Подобрали по вашей ссылке — проверьте Как будет устроена книга Рассказывает и слышит вопросы: по-русски · голос скоро Изменить Книга для внуков: только русский Изменить Традиции в вопросах: без особых Изменить Каз |
| 2 | Сказали, что фото не открылось, или показали снимок | ❌ упал | 0.0 с | [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal](android/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg) [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves](android/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves.jpg) | ширина снимка на экране: 0 |
| 3 | Создал книгу | ✅ прошёл | 0.5 с | [03-sozdal-knigu](android/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu.jpg) [03-sozdal-knigu-ves](android/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu-ves.jpg) | книга создана; книг: 1, фото в книге есть |

### ❌ 1-14 Битая картинка на /start: книга с ней — Компьютер

Роль: гость · папка `desktop/b3-1-p4-1-14-bitaya-kartinka-na-start`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму, выбрал битую картинку | ✅ прошёл | 2.4 с | [01-zapolnil-formu-vybral-bituyu-kartinku](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku.jpg) [01-zapolnil-formu-vybral-bituyu-kartinku-ves](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku-ves.jpg) | на экране: де родились Где живёт рассказчик? Казахстан Изменить Другое фото 2 2. Языки и традиции Подобрали по вашей ссылке — проверьте Как будет устроена книга Рассказывает и слышит вопросы: по-русски · голос скоро Изменить Книга для внуков: только русский Изменить Традиции в вопросах: без особых Изменить Каз |
| 2 | Сказали, что фото не открылось, или показали снимок | ❌ упал | 0.0 с | [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg) [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves.jpg) | ширина снимка на экране: 0 |
| 3 | Создал книгу | ✅ прошёл | 0.4 с | [03-sozdal-knigu](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu.jpg) [03-sozdal-knigu-ves](desktop/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu-ves.jpg) | книга создана; книг: 1, фото в книге есть |

### ❌ 1-14 Битая картинка на /start: книга с ней — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p4-1-14-bitaya-kartinka-na-start`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнил форму, выбрал битую картинку | ✅ прошёл | 2.7 с | [01-zapolnil-formu-vybral-bituyu-kartinku](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku.jpg) [01-zapolnil-formu-vybral-bituyu-kartinku-ves](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/01-zapolnil-formu-vybral-bituyu-kartinku-ves.jpg) | на экране: де родились Где живёт рассказчик? Казахстан Изменить Другое фото 2 2.Языки и традиции Подобрали по вашей ссылке — проверьте Как будет устроена книга Рассказывает и слышит вопросы: по-русски · голос скоро Изменить Книга для внуков: только русский Изменить Традиции в вопросах: без особых Изменить Каза |
| 2 | Сказали, что фото не открылось, или показали снимок | ❌ упал | 0.0 с | [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal.jpg) [02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/02-skazali-chto-foto-ne-otkrylos-ili-pokaza-upal-ves.jpg) | ширина снимка на экране: 0 |
| 3 | Создал книгу | ✅ прошёл | 0.5 с | [03-sozdal-knigu](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu.jpg) [03-sozdal-knigu-ves](iphone/b3-1-p4-1-14-bitaya-kartinka-na-start/03-sozdal-knigu-ves.jpg) | книга создана; книг: 1, фото в книге есть |

### ❌ 1-33 Отправка без сети: слова на экране — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p4-1-33-otpravka-bez-seti-slova-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ, выключил сеть, отправил | ✅ прошёл | 27.7 с | [01-zapisal-otvet-vyklyuchil-set-otpravil](android/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil.jpg) [01-zapisal-otvet-vyklyuchil-set-otpravil-ves](android/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Запись готова · 0:07. Прослушайте перед отправкой: Отправить рассказ Записать заново Failed to fetch или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | Сообщение на русском: нет связи, запись цела | ❌ упал | 0.0 с | [02-soobschenie-na-russkom-net-svyazi-zapis-upal](android/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-upal.jpg) [02-soobschenie-na-russkom-net-svyazi-zapis-upal-ves](android/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ 1-33 Отправка без сети: слова на экране — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p4-1-33-otpravka-bez-seti-slova-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ, выключил сеть, отправил | ✅ прошёл | 27.6 с | [01-zapisal-otvet-vyklyuchil-set-otpravil](desktop/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil.jpg) [01-zapisal-otvet-vyklyuchil-set-otpravil-ves](desktop/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Запись готова · 0:07. Прослушайте перед отправкой: Отправить рассказ Записать заново Failed to fetch или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | Сообщение на русском: нет связи, запись цела | ❌ упал | 0.0 с | [02-soobschenie-na-russkom-net-svyazi-zapis-upal](desktop/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-upal.jpg) [02-soobschenie-na-russkom-net-svyazi-zapis-upal-ves](desktop/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ❌ 1-33 Отправка без сети: слова на экране — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал ответ, выключил сеть, отправил | ✅ прошёл | 28.0 с | [01-zapisal-otvet-vyklyuchil-set-otpravil](iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil.jpg) [01-zapisal-otvet-vyklyuchil-set-otpravil-ves](iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/01-zapisal-otvet-vyklyuchil-set-otpravil-ves.jpg) | на экране: В Книга: Вымышленная Мария ▾ ← К книге Вопросы: русский ▾ Вопрос 1 из 8 в разделе «Корни» КОРНИ Где вы родились? Где тогда жила ваша семья? 🔊 Прослушать вопрос Запись готова · 0:07. Прослушайте перед отправкой: Отправить рассказ Записать заново Load failed или загрузить запись из диктофона Пропустить Вернуться позже Сообщить о проблеме |
| 2 | Сообщение на русском: нет связи, запись цела | ❌ упал | 0.0 с | [02-soobschenie-na-russkom-net-svyazi-zapis-upal](iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-upal.jpg) [02-soobschenie-na-russkom-net-svyazi-zapis-upal-ves](iphone/b3-1-p4-1-33-otpravka-bez-seti-slova-n/02-soobschenie-na-russkom-net-svyazi-zapis-upal-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ❌ 1-51 «Вписать руками»: дополнение вошло в правленую главу — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p4-1-51-vpisat-rukami-dopolnenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил заголовок, потом пришло дополнение | ✅ прошёл | 23.9 с | [01-popravil-zagolovok-potom-prishlo-dopolne](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne.jpg) [01-popravil-zagolovok-potom-prishlo-dopolne-ves](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne-ves.jpg) |  |
| 2 | «Пересобрать» → «Точно пересобрать?» → «Вписать руками» | ✅ прошёл | 0.1 с | [02-peresobrat-tochno-peresobrat-vpisat-ruka](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka.jpg) [02-peresobrat-tochno-peresobrat-vpisat-ruka-ves](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka-ves.jpg) |  |
| 3 | Дописал в текст главы и сохранил | ✅ прошёл | 0.2 с | [03-dopisal-v-tekst-glavy-i-sohranil](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil.jpg) |  |
| 4 | Вписанное в главе, своя правка цела, плашка ушла | ❌ упал | 60.0 с | [04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal.jpg) |  |

### ❌ 1-51 «Вписать руками»: дополнение вошло в правленую главу — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил заголовок, потом пришло дополнение | ✅ прошёл | 23.6 с | [01-popravil-zagolovok-potom-prishlo-dopolne](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne.jpg) [01-popravil-zagolovok-potom-prishlo-dopolne-ves](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne-ves.jpg) |  |
| 2 | «Пересобрать» → «Точно пересобрать?» → «Вписать руками» | ✅ прошёл | 0.1 с | [02-peresobrat-tochno-peresobrat-vpisat-ruka](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka.jpg) [02-peresobrat-tochno-peresobrat-vpisat-ruka-ves](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka-ves.jpg) |  |
| 3 | Дописал в текст главы и сохранил | ✅ прошёл | 0.2 с | [03-dopisal-v-tekst-glavy-i-sohranil](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil.jpg) |  |
| 4 | Вписанное в главе, своя правка цела, плашка ушла | ❌ упал | 60.0 с | [04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal.jpg) |  |

### ❌ 1-51 «Вписать руками»: дополнение вошло в правленую главу — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил заголовок, потом пришло дополнение | ✅ прошёл | 25.6 с | [01-popravil-zagolovok-potom-prishlo-dopolne](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne.jpg) [01-popravil-zagolovok-potom-prishlo-dopolne-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne-ves.jpg) |  |
| 2 | «Пересобрать» → «Точно пересобрать?» → «Вписать руками» | ✅ прошёл | 0.4 с | [02-peresobrat-tochno-peresobrat-vpisat-ruka](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka.jpg) [02-peresobrat-tochno-peresobrat-vpisat-ruka-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka-ves.jpg) |  |
| 3 | Дописал в текст главы и сохранил | ✅ прошёл | 0.2 с | [03-dopisal-v-tekst-glavy-i-sohranil](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil.jpg) [03-dopisal-v-tekst-glavy-i-sohranil-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil-ves.jpg) |  |
| 4 | Вписанное в главе, своя правка цела, плашка ушла | ❌ упал | 60.0 с | [04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal.jpg) [04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: /localhost:3000/api/stories/8fd6db30…?token=<скрыто> due to access control checks.

### ❌ 1-56 Сборка без сети: что на экране через полсекунды и через 10 секунд — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл книгу, выключил сеть, нажал «Собрать» | ✅ прошёл | 1.0 с | [01-otkryl-knigu-vyklyuchil-set-nazhal-sobra](android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/01-otkryl-knigu-vyklyuchil-set-nazhal-sobra.jpg) | через полсекунды: не нашёл; экран:  |
| 2 | Страница книги на месте, сообщение про связь видно | ❌ упал | 9.5 с | [02-stranica-knigi-na-meste-soobschenie-pro-upal](android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro-upal.jpg) | через 10 секунд адрес chrome-error:, экран: не нашёл; экран:  |
| 3 | Сеть вернулась: книга собирается с той же страницы | ❌ упал | 10.0 с | [03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-upal](android/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-upal.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to fetch RSC payload for http://localhost:3000/book/<скрыто>. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:31815) 

### ❌ 1-56 Сборка без сети: что на экране через полсекунды и через 10 секунд — Компьютер

Роль: владелец · папка `desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл книгу, выключил сеть, нажал «Собрать» | ✅ прошёл | 0.9 с | [01-otkryl-knigu-vyklyuchil-set-nazhal-sobra](desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/01-otkryl-knigu-vyklyuchil-set-nazhal-sobra.jpg) | через полсекунды: не нашёл; экран:  |
| 2 | Страница книги на месте, сообщение про связь видно | ❌ упал | 9.5 с | [02-stranica-knigi-na-meste-soobschenie-pro-upal](desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro-upal.jpg) | через 10 секунд адрес chrome-error:, экран: не нашёл; экран:  |
| 3 | Сеть вернулась: книга собирается с той же страницы | ❌ упал | 10.0 с | [03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-upal](desktop/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-upal.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to fetch RSC payload for http://localhost:3000/book/<скрыто>. Falling back to browser navigation. TypeError: Failed to fetch at n (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:2:36420) at M (http://localhost:3000/_next/static/chunks/00t6zuez0hszv.js:1:31815) 

### ✅ 1-56 Сборка без сети: что на экране через полсекунды и через 10 секунд — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыл книгу, выключил сеть, нажал «Собрать» | ✅ прошёл | 1.0 с | [01-otkryl-knigu-vyklyuchil-set-nazhal-sobra](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/01-otkryl-knigu-vyklyuchil-set-nazhal-sobra.jpg) [01-otkryl-knigu-vyklyuchil-set-nazhal-sobra-ves](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/01-otkryl-knigu-vyklyuchil-set-nazhal-sobra-ves.jpg) | через полсекунды:  с 5 рассказами, но собрать можно уже сейчас. Собрать PDF Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 2 | Страница книги на месте, сообщение про связь видно | ✅ прошёл | 9.5 с | [02-stranica-knigi-na-meste-soobschenie-pro](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro.jpg) [02-stranica-knigi-na-meste-soobschenie-pro-ves](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/02-stranica-knigi-na-meste-soobschenie-pro-ves.jpg) | через 10 секунд адрес http:, экран:  с 5 рассказами, но собрать можно уже сейчас. Собрать PDF Нет связи. Проверьте интернет и попробуйте ещё раз. |
| 3 | Сеть вернулась: книга собирается с той же страницы | ✅ прошёл | 0.1 с | [03-set-vernulas-kniga-sobiraetsya-s-toy-zhe](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe.jpg) [03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-ves](iphone/b3-1-p4-1-56-sborka-bez-seti-chto-na-e/03-set-vernulas-kniga-sobiraetsya-s-toy-zhe-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to fetch RSC payload for http://localhost:3000/book/<скрыто>. Falling back to browser navigation. TypeError: Load failed

### ❌ 1-58 Послушать рассказ при включённом files_enc: звук и перемотка — Телефон Android, вертикально

Роль: система · папка `android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 10.0 с | [01-zapisal-rasskaz-glava-gotova](android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova-ves.jpg) |  |
| 2 | В главе звук отдаётся, перемотка работает | ❌ упал | 0.2 с | [02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal](android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal.jpg) [02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal-ves](android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal-ves.jpg) |  |

### ❌ 1-58 Послушать рассказ при включённом files_enc: звук и перемотка — Компьютер

Роль: система · папка `desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 9.7 с | [01-zapisal-rasskaz-glava-gotova](desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova-ves.jpg) |  |
| 2 | В главе звук отдаётся, перемотка работает | ❌ упал | 0.2 с | [02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal](desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal.jpg) [02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal-ves](desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal-ves.jpg) |  |

### ❌ 1-58 Послушать рассказ при включённом files_enc: звук и перемотка — iPhone, вертикально

Роль: система · папка `iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 11.7 с | [01-zapisal-rasskaz-glava-gotova](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova-ves.jpg) |  |
| 2 | В главе звук отдаётся, перемотка работает | ❌ упал | 0.3 с | [02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal.jpg) [02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal-ves](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae-upal-ves.jpg) |  |
