# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51615962105
- **Место:** mock
- **Версия продукта:** 3d3b57e
- **Сценарии с ветки:** z6/b1-proverka-padeniya
- **Сценарий × устройство:** 5, прошло 4, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Нарочно упавший | desktop | 2. Мягкая проверка | expect(received).toBe(expected) // Object.is equality Expected: 2 Received: 1 | desktop/padenie-narochno-upavshiy-popytka-2/02-myagkaya-proverka-UPAL.jpg |
| Нарочно упавший | desktop | 3. Падает в первый раз | expect(locator).toBeVisible() failed Locator: getByText('/f/<ссылка>нет') Expected: visible Timeout: 1000ms Error: element(s) not found Call log: | desktop/padenie-narochno-upavshiy-popytka-2/03-padaet-v-pervyy-raz-UPAL.jpg |

## Все шаги

### ❌ Нарочно упавший — Компьютер

Роль: проверка стенда · папка `desktop/padenie-narochno-upavshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плохая вёрстка | ✅ прошёл | 2.1 с | [01-plohaya-verstka](desktop/padenie-narochno-upavshiy/01-plohaya-verstka.jpg) | прокрутка вбок на 1916 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 2 | Мягкая проверка | ❌ упал | 0.0 с | [02-myagkaya-proverka-UPAL](desktop/padenie-narochno-upavshiy/02-myagkaya-proverka-UPAL.jpg) | прокрутка вбок на 1916 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 3 | Падает в первый раз | ❌ упал | 1.0 с | [03-padaet-v-pervyy-raz-UPAL](desktop/padenie-narochno-upavshiy/03-padaet-v-pervyy-raz-UPAL.jpg) | прокрутка вбок на 1916 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |

Сайт сообщал:
- консоль: ссылка семьи http://127.0.0.1:3000/f/<ссылка>

### ❌ Нарочно упавший — Компьютер, попытка 2

Роль: проверка стенда · папка `desktop/padenie-narochno-upavshiy-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Плохая вёрстка | ✅ прошёл | 1.8 с | [01-plohaya-verstka](desktop/padenie-narochno-upavshiy-popytka-2/01-plohaya-verstka.jpg) | прокрутка вбок на 1916 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 2 | Мягкая проверка | ❌ упал | 0.0 с | [02-myagkaya-proverka-UPAL](desktop/padenie-narochno-upavshiy-popytka-2/02-myagkaya-proverka-UPAL.jpg) | прокрутка вбок на 1916 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |
| 3 | Падает в первый раз | ❌ упал | 1.0 с | [03-padaet-v-pervyy-raz-UPAL](desktop/padenie-narochno-upavshiy-popytka-2/03-padaet-v-pervyy-raz-UPAL.jpg) | прокрутка вбок на 1916 px: <div>; кнопки ниже 48 px (1): «x» 20; обрезан текст (1): «Очень длинный обрезанный текст» |

Сайт сообщал:
- консоль: ссылка семьи http://127.0.0.1:3000/f/<ссылка>

### ✅ Открытые страницы сайта — Компьютер

Роль: гость · папка `desktop/stranicy-otkrytye-stranicy-sayta`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Главная | ✅ прошёл | 0.3 с | [01-glavnaya](desktop/stranicy-otkrytye-stranicy-sayta/01-glavnaya.jpg) [01-glavnaya-ves](desktop/stranicy-otkrytye-stranicy-sayta/01-glavnaya-ves.jpg) |  |
| 2 | Цены | ✅ прошёл | 0.1 с | [02-ceny](desktop/stranicy-otkrytye-stranicy-sayta/02-ceny.jpg) [02-ceny-ves](desktop/stranicy-otkrytye-stranicy-sayta/02-ceny-ves.jpg) |  |
| 3 | Центры | ✅ прошёл | 0.1 с | [03-centry](desktop/stranicy-otkrytye-stranicy-sayta/03-centry.jpg) [03-centry-ves](desktop/stranicy-otkrytye-stranicy-sayta/03-centry-ves.jpg) |  |
| 4 | Контакты | ✅ прошёл | 0.1 с | [04-kontakty](desktop/stranicy-otkrytye-stranicy-sayta/04-kontakty.jpg) |  |
| 5 | Начать книгу | ✅ прошёл | 0.1 с | [05-nachat-knigu](desktop/stranicy-otkrytye-stranicy-sayta/05-nachat-knigu.jpg) [05-nachat-knigu-ves](desktop/stranicy-otkrytye-stranicy-sayta/05-nachat-knigu-ves.jpg) |  |
| 6 | Вход | ✅ прошёл | 0.1 с | [06-vhod](desktop/stranicy-otkrytye-stranicy-sayta/06-vhod.jpg) |  |
| 7 | Меню сайта | ✅ прошёл | 0.1 с | [07-menyu-sayta](desktop/stranicy-otkrytye-stranicy-sayta/07-menyu-sayta.jpg) [07-menyu-sayta-ves](desktop/stranicy-otkrytye-stranicy-sayta/07-menyu-sayta-ves.jpg) |  |

### ✅ Открытые страницы сайта — iPhone, вертикально

Роль: гость · папка `iphone/stranicy-otkrytye-stranicy-sayta`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Главная | ✅ прошёл | 0.5 с | [01-glavnaya](iphone/stranicy-otkrytye-stranicy-sayta/01-glavnaya.jpg) [01-glavnaya-ves](iphone/stranicy-otkrytye-stranicy-sayta/01-glavnaya-ves.jpg) |  |
| 2 | Цены | ✅ прошёл | 0.1 с | [02-ceny](iphone/stranicy-otkrytye-stranicy-sayta/02-ceny.jpg) [02-ceny-ves](iphone/stranicy-otkrytye-stranicy-sayta/02-ceny-ves.jpg) |  |
| 3 | Центры | ✅ прошёл | 0.1 с | [03-centry](iphone/stranicy-otkrytye-stranicy-sayta/03-centry.jpg) [03-centry-ves](iphone/stranicy-otkrytye-stranicy-sayta/03-centry-ves.jpg) |  |
| 4 | Контакты | ✅ прошёл | 0.1 с | [04-kontakty](iphone/stranicy-otkrytye-stranicy-sayta/04-kontakty.jpg) [04-kontakty-ves](iphone/stranicy-otkrytye-stranicy-sayta/04-kontakty-ves.jpg) |  |
| 5 | Начать книгу | ✅ прошёл | 0.2 с | [05-nachat-knigu](iphone/stranicy-otkrytye-stranicy-sayta/05-nachat-knigu.jpg) [05-nachat-knigu-ves](iphone/stranicy-otkrytye-stranicy-sayta/05-nachat-knigu-ves.jpg) |  |
| 6 | Вход | ✅ прошёл | 0.1 с | [06-vhod](iphone/stranicy-otkrytye-stranicy-sayta/06-vhod.jpg) |  |
| 7 | Меню сайта | ✅ прошёл | 0.8 с | [07-menyu-sayta](iphone/stranicy-otkrytye-stranicy-sayta/07-menyu-sayta.jpg) [07-menyu-sayta-ves](iphone/stranicy-otkrytye-stranicy-sayta/07-menyu-sayta-ves.jpg) |  |

### ✅ Сразу хороший — Компьютер

Роль: проверка стенда · папка `desktop/padenie-srazu-horoshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Контакты | ✅ прошёл | 0.7 с | [01-kontakty](desktop/padenie-srazu-horoshiy/01-kontakty.jpg) |  |

### ✅ Сразу хороший — iPhone, вертикально

Роль: проверка стенда · папка `iphone/padenie-srazu-horoshiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Контакты | ✅ прошёл | 0.7 с | [01-kontakty](iphone/padenie-srazu-horoshiy/01-kontakty.jpg) [01-kontakty-ves](iphone/padenie-srazu-horoshiy/01-kontakty-ves.jpg) |  |
