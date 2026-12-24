# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51616867237
- **Место:** mock
- **Версия продукта:** 3d3b57e
- **Сценарии с ветки:** z6/b1-proverka-padeniya
- **Сценарий × устройство:** 4, прошло 2, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Нарочно упавший | desktop | 2. Мягкая проверка | expect(received).toBe(expected) // Object.is equality Expected: 2 Received: 1 | desktop/padenie-narochno-upavshiy-popytka-2/02-myagkaya-proverka-upal.jpg |
| Нарочно упавший | desktop | 3. Падает в первый раз | expect(locator).toBeVisible() failed Locator: getByText('/f/<ссылка>нет') Expected: visible Timeout: 1000ms Error: element(s) not found Call log: | desktop/padenie-narochno-upavshiy-popytka-2/03-padaet-v-pervyy-raz-upal.jpg |
| Нарочно упавший | iphone | 2. Мягкая проверка | expect(received).toBe(expected) // Object.is equality Expected: 2 Received: 1 | iphone/padenie-narochno-upavshiy-popytka-2/02-myagkaya-proverka-upal.jpg |
| Нарочно упавший | iphone | 3. Падает в первый раз | expect(locator).toBeVisible() failed Locator: getByText('/f/<ссылка>нет') Expected: visible Timeout: 1000ms Error: element(s) not found Call log: | iphone/padenie-narochno-upavshiy-popytka-2/03-padaet-v-pervyy-raz-upal.jpg |

## Все шаги

### ❌ Нарочно упавший — Компьютер

Роль: проверка стенда · папка `desktop/padenie-narochno-upavshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плохая вёрстка | ✅ прошёл | 1.9 с | [01-plohaya-verstka](desktop/padenie-narochno-upavshiy/01-plohaya-verstka.jpg) | прокрутка вбок на 1916 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 2 | Мягкая проверка | ❌ упал | 0.0 с | [02-myagkaya-proverka-upal](desktop/padenie-narochno-upavshiy/02-myagkaya-proverka-upal.jpg) | прокрутка вбок на 1916 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 3 | Падает в первый раз | ❌ упал | 1.0 с | [03-padaet-v-pervyy-raz-upal](desktop/padenie-narochno-upavshiy/03-padaet-v-pervyy-raz-upal.jpg) | прокрутка вбок на 1916 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |

Сайт сообщал:
- консоль: ссылка семьи http://127.0.0.1:3000/f/<ссылка>

### ❌ Нарочно упавший — Компьютер, попытка 2

Роль: проверка стенда · папка `desktop/padenie-narochno-upavshiy-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плохая вёрстка | ✅ прошёл | 1.7 с | [01-plohaya-verstka](desktop/padenie-narochno-upavshiy-popytka-2/01-plohaya-verstka.jpg) | прокрутка вбок на 1916 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 2 | Мягкая проверка | ❌ упал | 0.0 с | [02-myagkaya-proverka-upal](desktop/padenie-narochno-upavshiy-popytka-2/02-myagkaya-proverka-upal.jpg) | прокрутка вбок на 1916 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 3 | Падает в первый раз | ❌ упал | 1.0 с | [03-padaet-v-pervyy-raz-upal](desktop/padenie-narochno-upavshiy-popytka-2/03-padaet-v-pervyy-raz-upal.jpg) | прокрутка вбок на 1916 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |

Сайт сообщал:
- консоль: ссылка семьи http://127.0.0.1:3000/f/<ссылка>

### ❌ Нарочно упавший — iPhone, вертикально

Роль: проверка стенда · папка `iphone/padenie-narochno-upavshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плохая вёрстка | ✅ прошёл | 2.3 с | [01-plohaya-verstka](iphone/padenie-narochno-upavshiy/01-plohaya-verstka.jpg) [01-plohaya-verstka-ves](iphone/padenie-narochno-upavshiy/01-plohaya-verstka-ves.jpg) | прокрутка вбок на 2630 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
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

### ✅ Сразу хороший — Компьютер

Роль: проверка стенда · папка `desktop/padenie-srazu-horoshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Контакты | ✅ прошёл | 0.4 с | [01-kontakty](desktop/padenie-srazu-horoshiy/01-kontakty.jpg) |  |

### ✅ Сразу хороший — iPhone, вертикально

Роль: проверка стенда · папка `iphone/padenie-srazu-horoshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Контакты | ✅ прошёл | 0.8 с | [01-kontakty](iphone/padenie-srazu-horoshiy/01-kontakty.jpg) [01-kontakty-ves](iphone/padenie-srazu-horoshiy/01-kontakty-ves.jpg) |  |
