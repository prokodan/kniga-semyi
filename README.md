# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51663329027
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-1-semya
- **Сценарий × устройство:** 18, прошло 12, не прошло 6

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 1-51 «Вписать руками»: дополнение вошло в правленую главу · повтор 2 | android | 4. Вписанное в главе, своя правка цела, плашка ушла | expect(locator).toBeHidden() failed Locator:  getByText('✦ Есть новое дополнение') Expected: hidden Received: visible Timeout:  5000ms Call log: | android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal.jpg |
| 1-51 «Вписать руками»: дополнение вошло в правленую главу · повтор 2 | desktop | 4. Вписанное в главе, своя правка цела, плашка ушла | expect(locator).toBeHidden() failed Locator:  getByText('✦ Есть новое дополнение') Expected: hidden Received: visible Timeout:  5000ms Call log: | desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal.jpg |
| 1-51 «Вписать руками»: дополнение вошло в правленую главу · повтор 2 | iphone | 4. Вписанное в главе, своя правка цела, плашка ушла | expect(locator).toBeHidden() failed Locator:  getByText('✦ Есть новое дополнение') Expected: hidden Received: visible Timeout:  5000ms Call log: | iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal.jpg |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 | android | 4. Закрыл и вернулся: «Продолжаем с места» | expect(locator).toBeVisible() failed Locator:  getByTestId('ab-resume') Expected: visible Received: undefined  | нет |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 | android | 5. 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | locator.scrollIntoViewIfNeeded: Target page, context or browser has been closed | нет |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 | desktop | 4. Закрыл и вернулся: «Продолжаем с места» | expect(locator).toBeVisible() failed Locator:  getByTestId('ab-resume') Expected: visible Received: undefined  | нет |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 | desktop | 5. 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | locator.scrollIntoViewIfNeeded: Target page, context or browser has been closed | нет |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 | iphone | 4. Закрыл и вернулся: «Продолжаем с места» | expect(locator).toBeVisible() failed Locator:  getByTestId('ab-resume') Expected: visible Received: undefined  | нет |
| 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 | iphone | 5. 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | locator.scrollIntoViewIfNeeded: Target page, context or browser has been closed | нет |

## Все шаги

### ✅ 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR · повтор 2 — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал запись из памяти, отправил | ✅ прошёл | 1.3 с | [01-vybral-zapis-iz-pamyati-otpravil](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil.jpg) [01-vybral-zapis-iz-pamyati-otpravil-ves](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil-ves.jpg) |  |
| 2 | Открыл главу: этапы сборки | ✅ прошёл | 0.2 с | [02-otkryl-glavu-etapy-sborki](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki.jpg) [02-otkryl-glavu-etapy-sborki-ves](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki-ves.jpg) | сразу: Сохранить книгу ← Глава «Корни» В Вымышленная Мария КОРНИ Кукси у печки «Это я помню так ясно, будто это было вчера.» Я родился в сороковом году в Уштобе. Отец — аппади — работал в колхозе, мы сажали рис. Зимой мама, ома |
| 3 | Глава собралась, звук отдаётся | ✅ прошёл | 0.4 с | [03-glava-sobralas-zvuk-otdaetsya](android/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya.jpg) |  |

### ✅ 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR · повтор 2 — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал запись из памяти, отправил | ✅ прошёл | 1.5 с | [01-vybral-zapis-iz-pamyati-otpravil](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil.jpg) [01-vybral-zapis-iz-pamyati-otpravil-ves](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil-ves.jpg) |  |
| 2 | Открыл главу: этапы сборки | ✅ прошёл | 0.2 с | [02-otkryl-glavu-etapy-sborki](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki.jpg) [02-otkryl-glavu-etapy-sborki-ves](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki-ves.jpg) | сразу: Сохранить книгу ← Глава «Корни» КНИГА СЕМЬИ В Вымышленная Мария КОРНИ Кукси у печки «Это я помню так ясно, будто это было вчера.» Я родился в сороковом году в Уштобе. Отец — аппади — работал в колхозе, мы сажали рис. Зим |
| 3 | Глава собралась, звук отдаётся | ✅ прошёл | 0.5 с | [03-glava-sobralas-zvuk-otdaetsya](desktop/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya.jpg) |  |

### ✅ 1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR · повтор 2 — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал запись из памяти, отправил | ✅ прошёл | 1.5 с | [01-vybral-zapis-iz-pamyati-otpravil](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil.jpg) [01-vybral-zapis-iz-pamyati-otpravil-ves](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/01-vybral-zapis-iz-pamyati-otpravil-ves.jpg) |  |
| 2 | Открыл главу: этапы сборки | ✅ прошёл | 0.3 с | [02-otkryl-glavu-etapy-sborki](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki.jpg) [02-otkryl-glavu-etapy-sborki-ves](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/02-otkryl-glavu-etapy-sborki-ves.jpg) | сразу: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Глава «Корни» В Вымышленная Мария КОРНИ Кукси у печки «Это я помню так ясно, будто это было вчера.» Я родился в сороковом году в Уштобе. Отец — аппади — работал в колхозе, м |
| 3 | Глава собралась, звук отдаётся | ✅ прошёл | 0.4 с | [03-glava-sobralas-zvuk-otdaetsya](iphone/b3-1-p8-1-28-1-47-1-53-fayl-iz-diktofo/03-glava-sobralas-zvuk-otdaetsya.jpg) |  |

### ❌ 1-51 «Вписать руками»: дополнение вошло в правленую главу · повтор 2 — Телефон Android, вертикально

Роль: рассказчик · папка `android/b3-1-p4-1-51-vpisat-rukami-dopolnenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил заголовок, потом пришло дополнение | ✅ прошёл | 23.2 с | [01-popravil-zagolovok-potom-prishlo-dopolne](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne.jpg) [01-popravil-zagolovok-potom-prishlo-dopolne-ves](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne-ves.jpg) |  |
| 2 | «Пересобрать» → «Точно пересобрать?» → «Вписать руками» | ✅ прошёл | 0.1 с | [02-peresobrat-tochno-peresobrat-vpisat-ruka](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka.jpg) [02-peresobrat-tochno-peresobrat-vpisat-ruka-ves](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka-ves.jpg) |  |
| 3 | Дописал в текст главы и сохранил | ✅ прошёл | 0.1 с | [03-dopisal-v-tekst-glavy-i-sohranil](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil.jpg) |  |
| 4 | Вписанное в главе, своя правка цела, плашка ушла | ❌ упал | 28.9 с | [04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal.jpg) [04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal-ves](android/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal-ves.jpg) | «Глава готовится» после правки: 24 с; плашка после сохранения: осталась; заголовок: Самовар · моя правка |

### ❌ 1-51 «Вписать руками»: дополнение вошло в правленую главу · повтор 2 — Компьютер

Роль: рассказчик · папка `desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил заголовок, потом пришло дополнение | ✅ прошёл | 24.1 с | [01-popravil-zagolovok-potom-prishlo-dopolne](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne.jpg) [01-popravil-zagolovok-potom-prishlo-dopolne-ves](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne-ves.jpg) |  |
| 2 | «Пересобрать» → «Точно пересобрать?» → «Вписать руками» | ✅ прошёл | 0.1 с | [02-peresobrat-tochno-peresobrat-vpisat-ruka](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka.jpg) [02-peresobrat-tochno-peresobrat-vpisat-ruka-ves](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka-ves.jpg) |  |
| 3 | Дописал в текст главы и сохранил | ✅ прошёл | 0.2 с | [03-dopisal-v-tekst-glavy-i-sohranil](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil.jpg) |  |
| 4 | Вписанное в главе, своя правка цела, плашка ушла | ❌ упал | 29.0 с | [04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal.jpg) [04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal-ves](desktop/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal-ves.jpg) | «Глава готовится» после правки: 24 с; плашка после сохранения: осталась; заголовок: Самовар · моя правка |

### ❌ 1-51 «Вписать руками»: дополнение вошло в правленую главу · повтор 2 — iPhone, вертикально

Роль: рассказчик · папка `iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Поправил заголовок, потом пришло дополнение | ✅ прошёл | 24.4 с | [01-popravil-zagolovok-potom-prishlo-dopolne](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne.jpg) [01-popravil-zagolovok-potom-prishlo-dopolne-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/01-popravil-zagolovok-potom-prishlo-dopolne-ves.jpg) |  |
| 2 | «Пересобрать» → «Точно пересобрать?» → «Вписать руками» | ✅ прошёл | 0.2 с | [02-peresobrat-tochno-peresobrat-vpisat-ruka](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka.jpg) [02-peresobrat-tochno-peresobrat-vpisat-ruka-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/02-peresobrat-tochno-peresobrat-vpisat-ruka-ves.jpg) |  |
| 3 | Дописал в текст главы и сохранил | ✅ прошёл | 0.2 с | [03-dopisal-v-tekst-glavy-i-sohranil](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil.jpg) [03-dopisal-v-tekst-glavy-i-sohranil-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/03-dopisal-v-tekst-glavy-i-sohranil-ves.jpg) |  |
| 4 | Вписанное в главе, своя правка цела, плашка ушла | ❌ упал | 29.0 с | [04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal.jpg) [04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal-ves](iphone/b3-1-p4-1-51-vpisat-rukami-dopolnenie/04-vpisannoe-v-glave-svoya-pravka-cela-plas-upal-ves.jpg) | «Глава готовится» после правки: 24 с; плашка после сохранения: осталась; заголовок: Самовар · моя правка |

### ✅ 1-58 Послушать рассказ при включённом files_enc: звук и перемотка · повтор 2 — Телефон Android, вертикально

Роль: система · папка `android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 11.9 с | [01-zapisal-rasskaz-glava-gotova](android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova-ves.jpg) |  |
| 2 | В главе звук отдаётся, перемотка работает | ✅ прошёл | 0.5 с | [02-v-glave-zvuk-otdaetsya-peremotka-rabotae](android/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae.jpg) | звук через /api/media, ответы 200 и 206, audio/mp4 |

### ✅ 1-58 Послушать рассказ при включённом files_enc: звук и перемотка · повтор 2 — Компьютер

Роль: система · папка `desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 10.2 с | [01-zapisal-rasskaz-glava-gotova](desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova-ves.jpg) |  |
| 2 | В главе звук отдаётся, перемотка работает | ✅ прошёл | 0.6 с | [02-v-glave-zvuk-otdaetsya-peremotka-rabotae](desktop/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae.jpg) | звук через /api/media, ответы 200 и 206, audio/mp4 |

### ✅ 1-58 Послушать рассказ при включённом files_enc: звук и перемотка · повтор 2 — iPhone, вертикально

Роль: система · папка `iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Записал рассказ, глава готова | ✅ прошёл | 13.2 с | [01-zapisal-rasskaz-glava-gotova](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova.jpg) [01-zapisal-rasskaz-glava-gotova-ves](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/01-zapisal-rasskaz-glava-gotova-ves.jpg) |  |
| 2 | В главе звук отдаётся, перемотка работает | ✅ прошёл | 0.6 с | [02-v-glave-zvuk-otdaetsya-peremotka-rabotae](iphone/b3-1-p4-1-58-poslushat-rasskaz-pri-vkl/02-v-glave-zvuk-otdaetsya-peremotka-rabotae.jpg) | звук через /api/media, ответы 200 и 206, audio/mp4 |

### ✅ 12-03 12-04 12-09 Задание носителю: ответы, звук, диктовка, закрыл и продолжил, итог · повтор 2 — Телефон Android, вертикально

Роль: носитель · папка `android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Команда создала задание «Фразы», русский, S | ✅ прошёл | 0.7 с | [01-komanda-sozdala-zadanie-frazy-russkiy-s](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/01-komanda-sozdala-zadanie-frazy-russkiy-s.jpg) [01-komanda-sozdala-zadanie-frazy-russkiy-s-ves](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/01-komanda-sozdala-zadanie-frazy-russkiy-s-ves.jpg) |  |
| 2 | Открыл задание, «Начать» | ✅ прошёл | 0.7 с | [02-otkryl-zadanie-nachat](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/02-otkryl-zadanie-nachat.jpg) |  |
| 3 | 12-04 «Послушать»: звук или честное «Голоса пока нет» | ✅ прошёл | 2.5 с | [03-12-04-poslushat-zvuk-ili-chestnoe-golosa](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/03-12-04-poslushat-zvuk-ili-chestnoe-golosa.jpg) | после касания: «Голоса пока нет» |
| 4 | «Звучит нормально» | ✅ прошёл | 0.2 с | [04-zvuchit-normal-no](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/04-zvuchit-normal-no.jpg) |  |
| 5 | 12-04 Пустая правка не сохраняется | ✅ прошёл | 0.1 с | [05-12-04-pustaya-pravka-ne-sohranyaetsya](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/05-12-04-pustaya-pravka-ne-sohranyaetsya.jpg) [05-12-04-pustaya-pravka-ne-sohranyaetsya-ves](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/05-12-04-pustaya-pravka-ne-sohranyaetsya-ves.jpg) |  |
| 6 | 12-04 Надиктовал: текст в поле, его можно поправить | ✅ прошёл | 3.1 с | [06-12-04-nadiktoval-tekst-v-pole-ego-mozhno](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/06-12-04-nadiktoval-tekst-v-pole-ego-mozhno.jpg) [06-12-04-nadiktoval-tekst-v-pole-ego-mozhno-ves](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/06-12-04-nadiktoval-tekst-v-pole-ego-mozhno-ves.jpg) | услышано: Здравствуйте! Рады снова вас слышать. Продолжим с того места, где остановились.  |
| 7 | 12-04 Отметил ударение, произношение, интонацию, темп; сохранил правку | ✅ прошёл | 0.3 с | [07-12-04-otmetil-udarenie-proiznoshenie-int](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/07-12-04-otmetil-udarenie-proiznoshenie-int.jpg) | отметок голоса: 4 |
| 8 | «Не понял» и «Не уверен — пропустить» | ✅ прошёл | 0.3 с | [08-ne-ponyal-i-ne-uveren-propustit](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/08-ne-ponyal-i-ne-uveren-propustit.jpg) |  |
| 9 | 12-03 Закрыл вкладку, открыл в другом окне: продолжает с той же карточки | ✅ прошёл | 0.7 с | [09-12-03-zakryl-vkladku-otkryl-v-drugom-okn](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/09-12-03-zakryl-vkladku-otkryl-v-drugom-okn.jpg) | 5 из 10 40% |
| 10 | 12-04 Без микрофона: понятная подсказка | ✅ прошёл | 0.1 с | [10-12-04-bez-mikrofona-ponyatnaya-podskazka](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/10-12-04-bez-mikrofona-ponyatnaya-podskazka.jpg) [10-12-04-bez-mikrofona-ponyatnaya-podskazka-ves](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/10-12-04-bez-mikrofona-ponyatnaya-podskazka-ves.jpg) | подсказка: Не получилось расшифровать — напишите, пожалуйста, текстом. |
| 11 | 12-03 Остальные ответил, итог «Что изменится благодаря вам» | ✅ прошёл | 1.4 с | [11-12-03-ostal-nye-otvetil-itog-chto-izmeni](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/11-12-03-ostal-nye-otvetil-itog-chto-izmeni.jpg) | ● 7 — звучит нормально: оставляем как есть ● 1 — ваши правки: команда посмотрит, и принятые изменят текст в продукте ● 1 — непонятные места: перепишем проще ● 1 — замечания к голосу: переозвучим ● 1 — пропустили |
| 12 | 12-03 Почту можно оставить, но не обязательно | ✅ прошёл | 0.1 с | [12-12-03-pochtu-mozhno-ostavit-no-ne-obyaza](android/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/12-12-03-pochtu-mozhno-ostavit-no-ne-obyaza.jpg) |  |
| 13 | 12-09 Ссылка не попала в адреса запросов, страница закрыта от поиска | ✅ прошёл | 0.0 с |  | адресов со ссылкой, кроме самой страницы: нет; X-Robots-Tag: noindex, nofollow; Referrer-Policy: same-origin |

### ✅ 12-03 12-04 12-09 Задание носителю: ответы, звук, диктовка, закрыл и продолжил, итог · повтор 2 — Компьютер

Роль: носитель · папка `desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Команда создала задание «Фразы», русский, S | ✅ прошёл | 0.9 с | [01-komanda-sozdala-zadanie-frazy-russkiy-s](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/01-komanda-sozdala-zadanie-frazy-russkiy-s.jpg) [01-komanda-sozdala-zadanie-frazy-russkiy-s-ves](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/01-komanda-sozdala-zadanie-frazy-russkiy-s-ves.jpg) |  |
| 2 | Открыл задание, «Начать» | ✅ прошёл | 0.7 с | [02-otkryl-zadanie-nachat](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/02-otkryl-zadanie-nachat.jpg) |  |
| 3 | 12-04 «Послушать»: звук или честное «Голоса пока нет» | ✅ прошёл | 2.6 с | [03-12-04-poslushat-zvuk-ili-chestnoe-golosa](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/03-12-04-poslushat-zvuk-ili-chestnoe-golosa.jpg) | после касания: «Голоса пока нет» |
| 4 | «Звучит нормально» | ✅ прошёл | 0.2 с | [04-zvuchit-normal-no](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/04-zvuchit-normal-no.jpg) |  |
| 5 | 12-04 Пустая правка не сохраняется | ✅ прошёл | 0.1 с | [05-12-04-pustaya-pravka-ne-sohranyaetsya](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/05-12-04-pustaya-pravka-ne-sohranyaetsya.jpg) |  |
| 6 | 12-04 Надиктовал: текст в поле, его можно поправить | ✅ прошёл | 3.0 с | [06-12-04-nadiktoval-tekst-v-pole-ego-mozhno](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/06-12-04-nadiktoval-tekst-v-pole-ego-mozhno.jpg) | услышано: Здравствуйте! Рады снова вас слышать. Продолжим с того места, где остановились.  |
| 7 | 12-04 Отметил ударение, произношение, интонацию, темп; сохранил правку | ✅ прошёл | 0.3 с | [07-12-04-otmetil-udarenie-proiznoshenie-int](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/07-12-04-otmetil-udarenie-proiznoshenie-int.jpg) | отметок голоса: 4 |
| 8 | «Не понял» и «Не уверен — пропустить» | ✅ прошёл | 0.3 с | [08-ne-ponyal-i-ne-uveren-propustit](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/08-ne-ponyal-i-ne-uveren-propustit.jpg) |  |
| 9 | 12-03 Закрыл вкладку, открыл в другом окне: продолжает с той же карточки | ✅ прошёл | 0.8 с | [09-12-03-zakryl-vkladku-otkryl-v-drugom-okn](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/09-12-03-zakryl-vkladku-otkryl-v-drugom-okn.jpg) | 5 из 10 40% |
| 10 | 12-04 Без микрофона: понятная подсказка | ✅ прошёл | 0.1 с | [10-12-04-bez-mikrofona-ponyatnaya-podskazka](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/10-12-04-bez-mikrofona-ponyatnaya-podskazka.jpg) | подсказка: Не получилось расшифровать — напишите, пожалуйста, текстом. |
| 11 | 12-03 Остальные ответил, итог «Что изменится благодаря вам» | ✅ прошёл | 1.4 с | [11-12-03-ostal-nye-otvetil-itog-chto-izmeni](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/11-12-03-ostal-nye-otvetil-itog-chto-izmeni.jpg) | ● 7 — звучит нормально: оставляем как есть ● 1 — ваши правки: команда посмотрит, и принятые изменят текст в продукте ● 1 — непонятные места: перепишем проще ● 1 — замечания к голосу: переозвучим ● 1 — пропустили |
| 12 | 12-03 Почту можно оставить, но не обязательно | ✅ прошёл | 0.1 с | [12-12-03-pochtu-mozhno-ostavit-no-ne-obyaza](desktop/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/12-12-03-pochtu-mozhno-ostavit-no-ne-obyaza.jpg) |  |
| 13 | 12-09 Ссылка не попала в адреса запросов, страница закрыта от поиска | ✅ прошёл | 0.0 с |  | адресов со ссылкой, кроме самой страницы: нет; X-Robots-Tag: noindex, nofollow; Referrer-Policy: same-origin |

### ✅ 12-03 12-04 12-09 Задание носителю: ответы, звук, диктовка, закрыл и продолжил, итог · повтор 2 — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Команда создала задание «Фразы», русский, S | ✅ прошёл | 0.8 с | [01-komanda-sozdala-zadanie-frazy-russkiy-s](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/01-komanda-sozdala-zadanie-frazy-russkiy-s.jpg) [01-komanda-sozdala-zadanie-frazy-russkiy-s-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/01-komanda-sozdala-zadanie-frazy-russkiy-s-ves.jpg) |  |
| 2 | Открыл задание, «Начать» | ✅ прошёл | 0.7 с | [02-otkryl-zadanie-nachat](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/02-otkryl-zadanie-nachat.jpg) |  |
| 3 | 12-04 «Послушать»: звук или честное «Голоса пока нет» | ✅ прошёл | 2.6 с | [03-12-04-poslushat-zvuk-ili-chestnoe-golosa](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/03-12-04-poslushat-zvuk-ili-chestnoe-golosa.jpg) | после касания: «Голоса пока нет» |
| 4 | «Звучит нормально» | ✅ прошёл | 0.2 с | [04-zvuchit-normal-no](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/04-zvuchit-normal-no.jpg) |  |
| 5 | 12-04 Пустая правка не сохраняется | ✅ прошёл | 0.2 с | [05-12-04-pustaya-pravka-ne-sohranyaetsya](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/05-12-04-pustaya-pravka-ne-sohranyaetsya.jpg) [05-12-04-pustaya-pravka-ne-sohranyaetsya-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/05-12-04-pustaya-pravka-ne-sohranyaetsya-ves.jpg) |  |
| 6 | 12-04 Надиктовал: текст в поле, его можно поправить | ✅ прошёл | 3.1 с | [06-12-04-nadiktoval-tekst-v-pole-ego-mozhno](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/06-12-04-nadiktoval-tekst-v-pole-ego-mozhno.jpg) [06-12-04-nadiktoval-tekst-v-pole-ego-mozhno-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/06-12-04-nadiktoval-tekst-v-pole-ego-mozhno-ves.jpg) | услышано: Здравствуйте! Рады снова вас слышать. Продолжим с того места, где остановились.  |
| 7 | 12-04 Отметил ударение, произношение, интонацию, темп; сохранил правку | ✅ прошёл | 0.4 с | [07-12-04-otmetil-udarenie-proiznoshenie-int](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/07-12-04-otmetil-udarenie-proiznoshenie-int.jpg) | отметок голоса: 4 |
| 8 | «Не понял» и «Не уверен — пропустить» | ✅ прошёл | 0.3 с | [08-ne-ponyal-i-ne-uveren-propustit](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/08-ne-ponyal-i-ne-uveren-propustit.jpg) |  |
| 9 | 12-03 Закрыл вкладку, открыл в другом окне: продолжает с той же карточки | ✅ прошёл | 0.7 с | [09-12-03-zakryl-vkladku-otkryl-v-drugom-okn](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/09-12-03-zakryl-vkladku-otkryl-v-drugom-okn.jpg) | 5 из 10 40% |
| 10 | 12-04 Без микрофона: понятная подсказка | ✅ прошёл | 0.0 с | [10-12-04-bez-mikrofona-ponyatnaya-podskazka](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/10-12-04-bez-mikrofona-ponyatnaya-podskazka.jpg) [10-12-04-bez-mikrofona-ponyatnaya-podskazka-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/10-12-04-bez-mikrofona-ponyatnaya-podskazka-ves.jpg) | кнопки «Надиктовать» нет: браузер не умеет записывать |
| 11 | 12-03 Остальные ответил, итог «Что изменится благодаря вам» | ✅ прошёл | 1.7 с | [11-12-03-ostal-nye-otvetil-itog-chto-izmeni](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/11-12-03-ostal-nye-otvetil-itog-chto-izmeni.jpg) [11-12-03-ostal-nye-otvetil-itog-chto-izmeni-ves](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/11-12-03-ostal-nye-otvetil-itog-chto-izmeni-ves.jpg) | ● 7 — звучит нормально: оставляем как есть ● 1 — ваши правки: команда посмотрит, и принятые изменят текст в продукте ● 1 — непонятные места: перепишем проще ● 1 — замечания к голосу: переозвучим ● 1 — пропустили |
| 12 | 12-03 Почту можно оставить, но не обязательно | ✅ прошёл | 0.1 с | [12-12-03-pochtu-mozhno-ostavit-no-ne-obyaza](iphone/b3-1-s12-12-03-12-04-12-09-zadanie-nosi/12-12-03-pochtu-mozhno-ostavit-no-ne-obyaza.jpg) |  |
| 13 | 12-09 Ссылка не попала в адреса запросов, страница закрыта от поиска | ✅ прошёл | 0.0 с |  | адресов со ссылкой, кроме самой страницы: нет; X-Robots-Tag: noindex, nofollow; Referrer-Policy: same-origin |

### ✅ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу · повтор 2 — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ✅ прошёл | 0.3 с | [01-ekran-pokupki-otkryl-est-promokod](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod.jpg) [01-ekran-pokupki-otkryl-est-promokod-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod-ves.jpg) |  |
| 2 | Код −20 %: 5 520 ₸ | ✅ прошёл | 0.1 с | [02-kod-20-5-520](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520.jpg) [02-kod-20-5-520-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520-ves.jpg) |  |
| 3 | Оплатил 5 520 ₸ | ✅ прошёл | 1.6 с | [03-oplatil-5-520](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520.jpg) [03-oplatil-5-520-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520-ves.jpg) |  |
| 4 | Готовая аудиокнига: что докупить | ✅ прошёл | 0.2 с | [04-gotovaya-audiokniga-chto-dokupit](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit.jpg) [04-gotovaya-audiokniga-chto-dokupit-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная +2 000 ₸ доплата к вашей версии · полная цена 16 900 ₸ 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, |
| 5 | Кнопки докупок на странице тарифа | ✅ прошёл | 1.0 с | [05-knopki-dokupok-na-stranice-tarifa](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa.jpg) [05-knopki-dokupok-na-stranice-tarifa-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa-ves.jpg) | Аудиокнига Аудиокнига есть ✓ Ваша аудиокнига — русский: голос рассказчика и книга вслух. Книга вслух — казахский Диктор прочитает книгу по главам и на этом языке. Голос рассказчика остаётся в его настоящих записях. Добавить казахский · 2 900 ₸ Переозвучка — русский Если вы поправили текст книги, диктор прочитает её заново. Перед озвучкой вы ещё раз всё проверите. Переозвучить · 2 900 ₸ |
| 6 | Второй язык и переозвучка оплачены | ✅ прошёл | 0.2 с | [06-vtoroy-yazyk-i-pereozvuchka-oplacheny](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny.jpg) [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves.jpg) |  |
| 7 | Пока новая собирается, прежняя слушается | ✅ прошёл | 0.0 с | [07-poka-novaya-sobiraetsya-prezhnyaya-slush](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush.jpg) [07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves](android/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves.jpg) |  |

### ✅ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу · повтор 2 — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ✅ прошёл | 0.3 с | [01-ekran-pokupki-otkryl-est-promokod](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod.jpg) [01-ekran-pokupki-otkryl-est-promokod-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod-ves.jpg) |  |
| 2 | Код −20 %: 5 520 ₸ | ✅ прошёл | 0.1 с | [02-kod-20-5-520](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520.jpg) [02-kod-20-5-520-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520-ves.jpg) |  |
| 3 | Оплатил 5 520 ₸ | ✅ прошёл | 1.7 с | [03-oplatil-5-520](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520.jpg) [03-oplatil-5-520-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520-ves.jpg) |  |
| 4 | Готовая аудиокнига: что докупить | ✅ прошёл | 0.3 с | [04-gotovaya-audiokniga-chto-dokupit](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit.jpg) [04-gotovaya-audiokniga-chto-dokupit-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная +2 000 ₸ доплата к вашей версии · полная цена 16 900 ₸ 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, |
| 5 | Кнопки докупок на странице тарифа | ✅ прошёл | 1.0 с | [05-knopki-dokupok-na-stranice-tarifa](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa.jpg) [05-knopki-dokupok-na-stranice-tarifa-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa-ves.jpg) | Аудиокнига Аудиокнига есть ✓ Ваша аудиокнига — русский: голос рассказчика и книга вслух. Книга вслух — казахский Диктор прочитает книгу по главам и на этом языке. Голос рассказчика остаётся в его настоящих записях. Добавить казахский · 2 900 ₸ Переозвучка — русский Если вы поправили текст книги, диктор прочитает её заново. Перед озвучкой вы ещё раз всё проверите. Переозвучить · 2 900 ₸ |
| 6 | Второй язык и переозвучка оплачены | ✅ прошёл | 0.4 с | [06-vtoroy-yazyk-i-pereozvuchka-oplacheny](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny.jpg) [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves.jpg) |  |
| 7 | Пока новая собирается, прежняя слушается | ✅ прошёл | 0.0 с | [07-poka-novaya-sobiraetsya-prezhnyaya-slush](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush.jpg) [07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves](desktop/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves.jpg) |  |

### ✅ 6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу · повтор 2 — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран покупки, открыл «Есть промокод?» | ✅ прошёл | 0.3 с | [01-ekran-pokupki-otkryl-est-promokod](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod.jpg) [01-ekran-pokupki-otkryl-est-promokod-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/01-ekran-pokupki-otkryl-est-promokod-ves.jpg) |  |
| 2 | Код −20 %: 5 520 ₸ | ✅ прошёл | 0.1 с | [02-kod-20-5-520](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520.jpg) [02-kod-20-5-520-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/02-kod-20-5-520-ves.jpg) |  |
| 3 | Оплатил 5 520 ₸ | ✅ прошёл | 1.6 с | [03-oplatil-5-520](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520.jpg) [03-oplatil-5-520-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/03-oplatil-5-520-ves.jpg) |  |
| 4 | Готовая аудиокнига: что докупить | ✅ прошёл | 0.2 с | [04-gotovaya-audiokniga-chto-dokupit](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit.jpg) [04-gotovaya-audiokniga-chto-dokupit-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/04-gotovaya-audiokniga-chto-dokupit-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге Тариф и покупки Всё, что уже есть у вашей книги, и что можно добавить. Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт семьи» «Решения» Полная +2 000 ₸ доплата к вашей версии · полная цена 16 900 ₸ 8 глав + 2 главы родных около 40 вопросов 2–3,5 ч записи Все вопросы, |
| 5 | Кнопки докупок на странице тарифа | ✅ прошёл | 1.0 с | [05-knopki-dokupok-na-stranice-tarifa](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa.jpg) [05-knopki-dokupok-na-stranice-tarifa-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/05-knopki-dokupok-na-stranice-tarifa-ves.jpg) | Аудиокнига Аудиокнига есть ✓ Ваша аудиокнига — русский: голос рассказчика и книга вслух. Книга вслух — казахский Диктор прочитает книгу по главам и на этом языке. Голос рассказчика остаётся в его настоящих записях. Добавить казахский · 2 900 ₸ Переозвучка — русский Если вы поправили текст книги, диктор прочитает её заново. Перед озвучкой вы ещё раз всё проверите. Переозвучить · 2 900 ₸ |
| 6 | Второй язык и переозвучка оплачены | ✅ прошёл | 0.4 с | [06-vtoroy-yazyk-i-pereozvuchka-oplacheny](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny.jpg) [06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/06-vtoroy-yazyk-i-pereozvuchka-oplacheny-ves.jpg) |  |
| 7 | Пока новая собирается, прежняя слушается | ✅ прошёл | 0.0 с | [07-poka-novaya-sobiraetsya-prezhnyaya-slush](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush.jpg) [07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves](iphone/b3-1-p6-6-19-6-32-vtoroy-yazyk-i-pereo/07-poka-novaya-sobiraetsya-prezhnyaya-slush-ves.jpg) |  |

### ❌ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 — Телефон Android, вертикально

Роль: владелец · папка `android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 0.3 с | [01-pleer-s-dvumya-dorozhkami](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:40 Скорость 1× Главы 1 0:40 2 0:40 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать ссылку |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.1 с | [02-smenil-dorozhku-yazyk-i-skorost](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ✅ прошёл | 7.4 с | [03-sleduyuschaya-glava-idet-sama](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama.jpg) [03-sleduyuschaya-glava-idet-sama-ves](android/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-ves.jpg) | звук: пауза false, место 3.6, длина 40, готов 4, ошибка нет; было «1», стало «2» |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ❌ упал | 410.6 с |  | после возврата: глава «1», дорожка Голос рассказчика, язык один |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ❌ упал | 0.0 с |  |  |

### ❌ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 — Компьютер

Роль: владелец · папка `desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 0.3 с | [01-pleer-s-dvumya-dorozhkami](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:40 Скорость 1× Главы 1 0:40 2 0:40 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать ссылку |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.1 с | [02-smenil-dorozhku-yazyk-i-skorost](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ✅ прошёл | 7.4 с | [03-sleduyuschaya-glava-idet-sama](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama.jpg) [03-sleduyuschaya-glava-idet-sama-ves](desktop/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-ves.jpg) | звук: пауза false, место 3.6, длина 40, готов 4, ошибка нет; было «1», стало «2» |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ❌ упал | 410.4 с |  | после возврата: глава «1», дорожка Голос рассказчика, язык один |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ❌ упал | 0.0 с |  |  |

### ❌ 6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2 — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плеер с двумя дорожками | ✅ прошёл | 0.4 с | [01-pleer-s-dvumya-dorozhkami](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami.jpg) [01-pleer-s-dvumya-dorozhkami-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/01-pleer-s-dvumya-dorozhkami-ves.jpg) | В Книга: Вымышленная Мария ▾ Язык сайта: Русский ▾ Сохранить книгу ← К книге АУДИОКНИГА Аудиокнига Живой голос рассказчика и книга, прочитанная вслух, — по главам. Голос рассказчика · русский В очереди — скоро начнём Книга вслух · русский Ждёт вашей проверки Проверить и начать озвучку Страницу можно закрыть: главы появятся здесь по мере готовности. Голос рассказчика Книга вслух 1 0:00 0:40 Скорость 1× Главы 1 0:40 2 0:40 Скачать Голос рассказчика · английский MP3 по главам, .zip Книга вслух · английский MP3 по главам, .zip Поделиться с родными По этой ссылке можно только слушать: без скачивания, правок и покупок. Наведите камеру телефона — откроется аудиокнига. Скопировать ссылку Отозвать сс |
| 2 | Сменил дорожку, язык и скорость | ✅ прошёл | 0.1 с | [02-smenil-dorozhku-yazyk-i-skorost](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost.jpg) [02-smenil-dorozhku-yazyk-i-skorost-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/02-smenil-dorozhku-yazyk-i-skorost-ves.jpg) |  |
| 3 | Следующая глава идёт сама | ✅ прошёл | 7.4 с | [03-sleduyuschaya-glava-idet-sama](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama.jpg) [03-sleduyuschaya-glava-idet-sama-ves](iphone/b3-1-p6-6-23-6-24-6-27-6-28-pleer-prod/03-sleduyuschaya-glava-idet-sama-ves.jpg) | звук: пауза false, место 3.7, длина 40, готов 4, ошибка нет; было «1», стало «2» |
| 4 | Закрыл и вернулся: «Продолжаем с места» | ❌ упал | 410.4 с |  | после возврата: глава «1», дорожка Голос рассказчика, язык один |
| 5 | 6-24 «Скачать»: zip со всеми главами по порядку, .m4b | ❌ упал | 0.0 с |  |  |
