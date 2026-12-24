# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51617817778
- **Место:** mock
- **Версия продукта:** cf49503
- **Сценарии с ветки:** z6/b1-proverka-padeniya
- **Сценарий × устройство:** 9, прошло 6, не прошло 3

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Нарочно упавший | android | 2. Мягкая проверка | expect(received).toBe(expected) // Object.is equality Expected: 2 Received: 1 | android/padenie-narochno-upavshiy-popytka-2/02-myagkaya-proverka-upal.jpg |
| Нарочно упавший | android | 3. Падает в первый раз | expect(locator).toBeVisible() failed Locator: getByText('/f/<ссылка>нет') Expected: visible Timeout: 1000ms Error: element(s) not found Call log: | android/padenie-narochno-upavshiy-popytka-2/03-padaet-v-pervyy-raz-upal.jpg |
| Нарочно упавший | ipad | 2. Мягкая проверка | expect(received).toBe(expected) // Object.is equality Expected: 2 Received: 1 | ipad/padenie-narochno-upavshiy-popytka-2/02-myagkaya-proverka-upal.jpg |
| Нарочно упавший | ipad | 3. Падает в первый раз | expect(locator).toBeVisible() failed Locator: getByText('/f/<ссылка>нет') Expected: visible Timeout: 1000ms Error: element(s) not found Call log: | ipad/padenie-narochno-upavshiy-popytka-2/03-padaet-v-pervyy-raz-upal.jpg |
| Нарочно упавший | iphone | 2. Мягкая проверка | expect(received).toBe(expected) // Object.is equality Expected: 2 Received: 1 | iphone/padenie-narochno-upavshiy-popytka-2/02-myagkaya-proverka-upal.jpg |
| Нарочно упавший | iphone | 3. Падает в первый раз | expect(locator).toBeVisible() failed Locator: getByText('/f/<ссылка>нет') Expected: visible Timeout: 1000ms Error: element(s) not found Call log: | iphone/padenie-narochno-upavshiy-popytka-2/03-padaet-v-pervyy-raz-upal.jpg |

## Все шаги

### ❌ Нарочно упавший — Телефон Android, вертикально

Роль: проверка стенда · папка `android/padenie-narochno-upavshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плохая вёрстка | ✅ прошёл | 2.0 с | [01-plohaya-verstka](android/padenie-narochno-upavshiy/01-plohaya-verstka.jpg) | прокрутка вбок на 2608 px: <div>, «Язык сайта», «Меняется сразу на этом устройстве. На кн»; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 2 | Мягкая проверка | ❌ упал | 0.0 с | [02-myagkaya-proverka-upal](android/padenie-narochno-upavshiy/02-myagkaya-proverka-upal.jpg) | прокрутка вбок на 2608 px: <div>, «Язык сайта», «Меняется сразу на этом устройстве. На кн»; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 3 | Падает в первый раз | ❌ упал | 1.0 с | [03-padaet-v-pervyy-raz-upal](android/padenie-narochno-upavshiy/03-padaet-v-pervyy-raz-upal.jpg) | прокрутка вбок на 2608 px: <div>, «Язык сайта», «Меняется сразу на этом устройстве. На кн»; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |

Сайт сообщал:
- консоль: ссылка семьи http://127.0.0.1:3000/f/<ссылка>

### ❌ Нарочно упавший — Телефон Android, вертикально, попытка 2

Роль: проверка стенда · папка `android/padenie-narochno-upavshiy-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плохая вёрстка | ✅ прошёл | 1.7 с | [01-plohaya-verstka](android/padenie-narochno-upavshiy-popytka-2/01-plohaya-verstka.jpg) | прокрутка вбок на 2608 px: <div>, «Язык сайта», «Меняется сразу на этом устройстве. На кн»; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 2 | Мягкая проверка | ❌ упал | 0.0 с | [02-myagkaya-proverka-upal](android/padenie-narochno-upavshiy-popytka-2/02-myagkaya-proverka-upal.jpg) | прокрутка вбок на 2608 px: <div>, «Язык сайта», «Меняется сразу на этом устройстве. На кн»; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 3 | Падает в первый раз | ❌ упал | 1.0 с | [03-padaet-v-pervyy-raz-upal](android/padenie-narochno-upavshiy-popytka-2/03-padaet-v-pervyy-raz-upal.jpg) | прокрутка вбок на 2608 px: <div>, «Язык сайта», «Меняется сразу на этом устройстве. На кн»; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |

Сайт сообщал:
- консоль: ссылка семьи http://127.0.0.1:3000/f/<ссылка>

### ❌ Нарочно упавший — iPad, вертикально

Роль: проверка стенда · папка `ipad/padenie-narochno-upavshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плохая вёрстка | ✅ прошёл | 2.0 с | [01-plohaya-verstka](ipad/padenie-narochno-upavshiy/01-plohaya-verstka.jpg) | прокрутка вбок на 2231 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 2 | Мягкая проверка | ❌ упал | 0.0 с | [02-myagkaya-proverka-upal](ipad/padenie-narochno-upavshiy/02-myagkaya-proverka-upal.jpg) | прокрутка вбок на 2231 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 3 | Падает в первый раз | ❌ упал | 1.0 с | [03-padaet-v-pervyy-raz-upal](ipad/padenie-narochno-upavshiy/03-padaet-v-pervyy-raz-upal.jpg) | прокрутка вбок на 2231 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |

Сайт сообщал:
- консоль: ссылка семьи http://127.0.0.1:3000/f/<ссылка>

### ❌ Нарочно упавший — iPad, вертикально, попытка 2

Роль: проверка стенда · папка `ipad/padenie-narochno-upavshiy-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плохая вёрстка | ✅ прошёл | 1.9 с | [01-plohaya-verstka](ipad/padenie-narochno-upavshiy-popytka-2/01-plohaya-verstka.jpg) | прокрутка вбок на 2231 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 2 | Мягкая проверка | ❌ упал | 0.0 с | [02-myagkaya-proverka-upal](ipad/padenie-narochno-upavshiy-popytka-2/02-myagkaya-proverka-upal.jpg) | прокрутка вбок на 2231 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 3 | Падает в первый раз | ❌ упал | 1.0 с | [03-padaet-v-pervyy-raz-upal](ipad/padenie-narochno-upavshiy-popytka-2/03-padaet-v-pervyy-raz-upal.jpg) | прокрутка вбок на 2231 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |

Сайт сообщал:
- консоль: ссылка семьи http://127.0.0.1:3000/f/<ссылка>

### ❌ Нарочно упавший — iPhone, вертикально

Роль: проверка стенда · папка `iphone/padenie-narochno-upavshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плохая вёрстка | ✅ прошёл | 2.4 с | [01-plohaya-verstka](iphone/padenie-narochno-upavshiy/01-plohaya-verstka.jpg) [01-plohaya-verstka-ves](iphone/padenie-narochno-upavshiy/01-plohaya-verstka-ves.jpg) | прокрутка вбок на 2630 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 2 | Мягкая проверка | ❌ упал | 0.0 с | [02-myagkaya-proverka-upal](iphone/padenie-narochno-upavshiy/02-myagkaya-proverka-upal.jpg) [02-myagkaya-proverka-upal-ves](iphone/padenie-narochno-upavshiy/02-myagkaya-proverka-upal-ves.jpg) | прокрутка вбок на 2630 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 3 | Падает в первый раз | ❌ упал | 1.0 с | [03-padaet-v-pervyy-raz-upal](iphone/padenie-narochno-upavshiy/03-padaet-v-pervyy-raz-upal.jpg) [03-padaet-v-pervyy-raz-upal-ves](iphone/padenie-narochno-upavshiy/03-padaet-v-pervyy-raz-upal-ves.jpg) | прокрутка вбок на 2630 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |

Сайт сообщал:
- консоль: ссылка семьи http://127.0.0.1:3000/f/<ссылка>

### ❌ Нарочно упавший — iPhone, вертикально, попытка 2

Роль: проверка стенда · папка `iphone/padenie-narochno-upavshiy-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плохая вёрстка | ✅ прошёл | 1.9 с | [01-plohaya-verstka](iphone/padenie-narochno-upavshiy-popytka-2/01-plohaya-verstka.jpg) [01-plohaya-verstka-ves](iphone/padenie-narochno-upavshiy-popytka-2/01-plohaya-verstka-ves.jpg) | прокрутка вбок на 2630 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 2 | Мягкая проверка | ❌ упал | 0.0 с | [02-myagkaya-proverka-upal](iphone/padenie-narochno-upavshiy-popytka-2/02-myagkaya-proverka-upal.jpg) [02-myagkaya-proverka-upal-ves](iphone/padenie-narochno-upavshiy-popytka-2/02-myagkaya-proverka-upal-ves.jpg) | прокрутка вбок на 2630 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 3 | Падает в первый раз | ❌ упал | 1.0 с | [03-padaet-v-pervyy-raz-upal](iphone/padenie-narochno-upavshiy-popytka-2/03-padaet-v-pervyy-raz-upal.jpg) [03-padaet-v-pervyy-raz-upal-ves](iphone/padenie-narochno-upavshiy-popytka-2/03-padaet-v-pervyy-raz-upal-ves.jpg) | прокрутка вбок на 2630 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |

Сайт сообщал:
- консоль: ссылка семьи http://127.0.0.1:3000/f/<ссылка>

### ✅ Путь семьи: главная, рассказ, глава, оплата, PDF — Телефон Android, вертикально

Роль: семья · папка `android/proba-put-sem-i-glavnaya-rasskaz-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыть главную | ✅ прошёл | 0.3 с | [01-otkryt-glavnuyu](android/proba-put-sem-i-glavnaya-rasskaz-gla/01-otkryt-glavnuyu.jpg) [01-otkryt-glavnuyu-ves](android/proba-put-sem-i-glavnaya-rasskaz-gla/01-otkryt-glavnuyu-ves.jpg) |  |
| 2 | Создать книгу | ✅ прошёл | 1.4 с | [02-sozdat-knigu](android/proba-put-sem-i-glavnaya-rasskaz-gla/02-sozdat-knigu.jpg) [02-sozdat-knigu-ves](android/proba-put-sem-i-glavnaya-rasskaz-gla/02-sozdat-knigu-ves.jpg) |  |
| 3 | Открыть первый вопрос | ✅ прошёл | 0.4 с | [03-otkryt-pervyy-vopros](android/proba-put-sem-i-glavnaya-rasskaz-gla/03-otkryt-pervyy-vopros.jpg) [03-otkryt-pervyy-vopros-ves](android/proba-put-sem-i-glavnaya-rasskaz-gla/03-otkryt-pervyy-vopros-ves.jpg) |  |
| 4 | Отправить рассказ | ✅ прошёл | 0.9 с | [04-otpravit-rasskaz](android/proba-put-sem-i-glavnaya-rasskaz-gla/04-otpravit-rasskaz.jpg) [04-otpravit-rasskaz-ves](android/proba-put-sem-i-glavnaya-rasskaz-gla/04-otpravit-rasskaz-ves.jpg) |  |
| 5 | Дождаться следующего вопроса | ✅ прошёл | 0.0 с | [05-dozhdat-sya-sleduyuschego-voprosa](android/proba-put-sem-i-glavnaya-rasskaz-gla/05-dozhdat-sya-sleduyuschego-voprosa.jpg) [05-dozhdat-sya-sleduyuschego-voprosa-ves](android/proba-put-sem-i-glavnaya-rasskaz-gla/05-dozhdat-sya-sleduyuschego-voprosa-ves.jpg) |  |
| 6 | Открыть раздел с рассказом | ✅ прошёл | 0.6 с | [06-otkryt-razdel-s-rasskazom](android/proba-put-sem-i-glavnaya-rasskaz-gla/06-otkryt-razdel-s-rasskazom.jpg) |  |
| 7 | Прочитать рассказ, рядом QR голоса | ✅ прошёл | 0.5 с | [07-prochitat-rasskaz-ryadom-qr-golosa](android/proba-put-sem-i-glavnaya-rasskaz-gla/07-prochitat-rasskaz-ryadom-qr-golosa.jpg) [07-prochitat-rasskaz-ryadom-qr-golosa-ves](android/proba-put-sem-i-glavnaya-rasskaz-gla/07-prochitat-rasskaz-ryadom-qr-golosa-ves.jpg) |  |
| 8 | Выбрать тариф | ✅ прошёл | 0.1 с | [08-vybrat-tarif](android/proba-put-sem-i-glavnaya-rasskaz-gla/08-vybrat-tarif.jpg) [08-vybrat-tarif-ves](android/proba-put-sem-i-glavnaya-rasskaz-gla/08-vybrat-tarif-ves.jpg) |  |
| 9 | Оплатить (демо) | ✅ прошёл | 0.1 с | [09-oplatit-demo](android/proba-put-sem-i-glavnaya-rasskaz-gla/09-oplatit-demo.jpg) [09-oplatit-demo-ves](android/proba-put-sem-i-glavnaya-rasskaz-gla/09-oplatit-demo-ves.jpg) |  |
| 10 | Собрать и открыть PDF | ✅ прошёл | 3.7 с | [10-sobrat-i-otkryt-pdf](android/proba-put-sem-i-glavnaya-rasskaz-gla/10-sobrat-i-otkryt-pdf.jpg) [10-sobrat-i-otkryt-pdf-ves](android/proba-put-sem-i-glavnaya-rasskaz-gla/10-sobrat-i-otkryt-pdf-ves.jpg) [10-pdf-str-01](android/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-01.jpg) [10-pdf-str-02](android/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-02.jpg) [10-pdf-str-03](android/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-03.jpg) [10-pdf-str-04](android/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-04.jpg) [10-pdf-str-05](android/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-05.jpg) | PDF: страниц 5 |

### ✅ Путь семьи: главная, рассказ, глава, оплата, PDF — iPad, вертикально

Роль: семья · папка `ipad/proba-put-sem-i-glavnaya-rasskaz-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыть главную | ✅ прошёл | 0.5 с | [01-otkryt-glavnuyu](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/01-otkryt-glavnuyu.jpg) [01-otkryt-glavnuyu-ves](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/01-otkryt-glavnuyu-ves.jpg) |  |
| 2 | Создать книгу | ✅ прошёл | 1.3 с | [02-sozdat-knigu](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/02-sozdat-knigu.jpg) [02-sozdat-knigu-ves](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/02-sozdat-knigu-ves.jpg) |  |
| 3 | Открыть первый вопрос | ✅ прошёл | 0.3 с | [03-otkryt-pervyy-vopros](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/03-otkryt-pervyy-vopros.jpg) [03-otkryt-pervyy-vopros-ves](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/03-otkryt-pervyy-vopros-ves.jpg) |  |
| 4 | Отправить рассказ | ✅ прошёл | 1.7 с | [04-otpravit-rasskaz](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/04-otpravit-rasskaz.jpg) [04-otpravit-rasskaz-ves](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/04-otpravit-rasskaz-ves.jpg) |  |
| 5 | Дождаться следующего вопроса | ✅ прошёл | 0.0 с | [05-dozhdat-sya-sleduyuschego-voprosa](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/05-dozhdat-sya-sleduyuschego-voprosa.jpg) [05-dozhdat-sya-sleduyuschego-voprosa-ves](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/05-dozhdat-sya-sleduyuschego-voprosa-ves.jpg) |  |
| 6 | Открыть раздел с рассказом | ✅ прошёл | 0.8 с | [06-otkryt-razdel-s-rasskazom](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/06-otkryt-razdel-s-rasskazom.jpg) |  |
| 7 | Прочитать рассказ, рядом QR голоса | ✅ прошёл | 0.4 с | [07-prochitat-rasskaz-ryadom-qr-golosa](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/07-prochitat-rasskaz-ryadom-qr-golosa.jpg) |  |
| 8 | Выбрать тариф | ✅ прошёл | 0.3 с | [08-vybrat-tarif](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/08-vybrat-tarif.jpg) [08-vybrat-tarif-ves](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/08-vybrat-tarif-ves.jpg) |  |
| 9 | Оплатить (демо) | ✅ прошёл | 0.2 с | [09-oplatit-demo](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/09-oplatit-demo.jpg) |  |
| 10 | Собрать и открыть PDF | ✅ прошёл | 3.7 с | [10-sobrat-i-otkryt-pdf](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/10-sobrat-i-otkryt-pdf.jpg) [10-pdf-str-01](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-01.jpg) [10-pdf-str-02](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-02.jpg) [10-pdf-str-03](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-03.jpg) [10-pdf-str-04](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-04.jpg) [10-pdf-str-05](ipad/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-05.jpg) | PDF: страниц 5 |

### ✅ Путь семьи: главная, рассказ, глава, оплата, PDF — iPhone, вертикально

Роль: семья · папка `iphone/proba-put-sem-i-glavnaya-rasskaz-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыть главную | ✅ прошёл | 0.8 с | [01-otkryt-glavnuyu](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/01-otkryt-glavnuyu.jpg) [01-otkryt-glavnuyu-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/01-otkryt-glavnuyu-ves.jpg) |  |
| 2 | Создать книгу | ✅ прошёл | 1.6 с | [02-sozdat-knigu](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/02-sozdat-knigu.jpg) [02-sozdat-knigu-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/02-sozdat-knigu-ves.jpg) |  |
| 3 | Открыть первый вопрос | ✅ прошёл | 0.4 с | [03-otkryt-pervyy-vopros](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/03-otkryt-pervyy-vopros.jpg) [03-otkryt-pervyy-vopros-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/03-otkryt-pervyy-vopros-ves.jpg) |  |
| 4 | Отправить рассказ | ✅ прошёл | 2.0 с | [04-otpravit-rasskaz](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/04-otpravit-rasskaz.jpg) [04-otpravit-rasskaz-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/04-otpravit-rasskaz-ves.jpg) |  |
| 5 | Дождаться следующего вопроса | ✅ прошёл | 0.0 с | [05-dozhdat-sya-sleduyuschego-voprosa](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/05-dozhdat-sya-sleduyuschego-voprosa.jpg) [05-dozhdat-sya-sleduyuschego-voprosa-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/05-dozhdat-sya-sleduyuschego-voprosa-ves.jpg) |  |
| 6 | Открыть раздел с рассказом | ✅ прошёл | 1.0 с | [06-otkryt-razdel-s-rasskazom](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/06-otkryt-razdel-s-rasskazom.jpg) |  |
| 7 | Прочитать рассказ, рядом QR голоса | ✅ прошёл | 0.5 с | [07-prochitat-rasskaz-ryadom-qr-golosa](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/07-prochitat-rasskaz-ryadom-qr-golosa.jpg) [07-prochitat-rasskaz-ryadom-qr-golosa-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/07-prochitat-rasskaz-ryadom-qr-golosa-ves.jpg) |  |
| 8 | Выбрать тариф | ✅ прошёл | 0.2 с | [08-vybrat-tarif](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/08-vybrat-tarif.jpg) [08-vybrat-tarif-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/08-vybrat-tarif-ves.jpg) |  |
| 9 | Оплатить (демо) | ✅ прошёл | 0.2 с | [09-oplatit-demo](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/09-oplatit-demo.jpg) [09-oplatit-demo-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/09-oplatit-demo-ves.jpg) |  |
| 10 | Собрать и открыть PDF | ✅ прошёл | 4.2 с | [10-sobrat-i-otkryt-pdf](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-sobrat-i-otkryt-pdf.jpg) [10-sobrat-i-otkryt-pdf-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-sobrat-i-otkryt-pdf-ves.jpg) [10-pdf-str-01](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-01.jpg) [10-pdf-str-02](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-02.jpg) [10-pdf-str-03](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-03.jpg) [10-pdf-str-04](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-04.jpg) [10-pdf-str-05](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-05.jpg) | PDF: страниц 5 |

Сайт сообщал:
- ошибка страницы: /localhost:3000/api/voice/upcoming?session=8a239ee2… due to access control checks.

### ✅ Сразу хороший — Телефон Android, вертикально

Роль: проверка стенда · папка `android/padenie-srazu-horoshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Контакты | ✅ прошёл | 0.5 с | [01-kontakty](android/padenie-srazu-horoshiy/01-kontakty.jpg) [01-kontakty-ves](android/padenie-srazu-horoshiy/01-kontakty-ves.jpg) |  |

### ✅ Сразу хороший — iPad, вертикально

Роль: проверка стенда · папка `ipad/padenie-srazu-horoshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Контакты | ✅ прошёл | 0.5 с | [01-kontakty](ipad/padenie-srazu-horoshiy/01-kontakty.jpg) |  |

### ✅ Сразу хороший — iPhone, вертикально

Роль: проверка стенда · папка `iphone/padenie-srazu-horoshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Контакты | ✅ прошёл | 0.9 с | [01-kontakty](iphone/padenie-srazu-horoshiy/01-kontakty.jpg) [01-kontakty-ves](iphone/padenie-srazu-horoshiy/01-kontakty-ves.jpg) |  |
