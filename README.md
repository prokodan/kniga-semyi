# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51625537890
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 10, прошло 2, не прошло 8

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| П-08 Начатый подарок старше 90 дней нельзя отозвать | desktop | 4. У начатого подарка есть «Отозвать подарок» | expect(locator).toHaveCount(expected) failed Locator:  getByTestId('gift-revoke') Expected: 1 Received: 0 Timeout:  5000ms Call log: | desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/04-u-nachatogo-podarka-est-otozvat-podarok-upal.jpg |
| П-08 Начатый подарок старше 90 дней нельзя отозвать | desktop | 5. Или книгу можно вернуть на странице «Баланс» | expect(locator).toHaveCount(expected) failed Locator:  getByTestId('balance-waiting').locator('details') Expected: 1 Received: 0 Timeout:  5000ms Call log: | desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/05-ili-knigu-mozhno-vernut-na-stranice-bala-upal.jpg |
| П-08 Начатый подарок старше 90 дней нельзя отозвать | iphone | 4. У начатого подарка есть «Отозвать подарок» | expect(locator).toHaveCount(expected) failed Locator:  getByTestId('gift-revoke') Expected: 1 Received: 0 Timeout:  5000ms Call log: | iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/04-u-nachatogo-podarka-est-otozvat-podarok-upal.jpg |
| П-08 Начатый подарок старше 90 дней нельзя отозвать | iphone | 5. Или книгу можно вернуть на странице «Баланс» | expect(locator).toHaveCount(expected) failed Locator:  getByTestId('balance-waiting').locator('details') Expected: 1 Received: 0 Timeout:  5000ms Call log: | iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/05-ili-knigu-mozhno-vernut-na-stranice-bala-upal.jpg |
| П-21 Старейшина: двойное нажатие «Добавить старейшину» | desktop | 2. Дважды быстро нажать «Добавить старейшину»: запись одна | старейшин в базе expect(received).toBe(expected) // Object.is equality Expected: 1 Received: 2 | desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal.jpg |
| П-21 Старейшина: двойное нажатие «Добавить старейшину» | iphone | 2. Дважды быстро нажать «Добавить старейшину»: запись одна | старейшин в базе expect(received).toBe(expected) // Object.is equality Expected: 1 Received: 2 | iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal.jpg |
| П-22 Счёт: повторное нажатие и письмо «счёт готов» | desktop | 3. «Назад» к той же форме и снова «Получить счёт» | письмо только о новом счёте expect(received).toBe(expected) // Object.is equality Expected: 0 Received: 1 | desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg |
| П-22 Счёт: повторное нажатие и письмо «счёт готов» | iphone | 3. «Назад» к той же форме и снова «Получить счёт» | письмо только о новом счёте expect(received).toBe(expected) // Object.is equality Expected: 0 Received: 1 | iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg |
| П-25 Подарок: «Назад» и второй подарок другому человеку | desktop | 3. «Назад» и подарить третьему: подарок создан, а не только «Подарок готов» | expect(received).toBe(expected) // Object.is equality Expected: 1 Received: 0 | desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/03-nazad-i-podarit-tret-emu-podarok-sozdan-upal.jpg |
| П-25 Подарок: «Назад» и второй подарок другому человеку | iphone | 3. «Назад» и подарить третьему: подарок создан, а не только «Подарок готов» | expect(received).toBe(expected) // Object.is equality Expected: 1 Received: 0 | iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/03-nazad-i-podarit-tret-emu-podarok-sozdan-upal.jpg |

## Все шаги

### ✅ 7-44 «Освободить книгу» через 30 дней без первой главы — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга отложена, не списана | ✅ прошёл | 20.1 с | [01-novaya-kniga-otlozhena-ne-spisana](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana.jpg) [01-novaya-kniga-otlozhena-ne-spisana-ves](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana-ves.jpg) | обе книги в «ждут первой главы» не видны |
| 2 | Прошло больше 30 дней: «Освободить книгу» | ✅ прошёл | 0.4 с | [02-proshlo-bol-she-30-dney-osvobodit-knigu](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu.jpg) [02-proshlo-bol-she-30-dney-osvobodit-knigu-ves](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu-ves.jpg) | кнопок «Освободить»: 1 |
| 3 | «Да, освободить книгу»: книга вернулась на баланс | ✅ прошёл | 0.1 с | [03-da-osvobodit-knigu-kniga-vernulas-na-bal](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal.jpg) [03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves.jpg) | книга в базе: none |
| 4 | Карточка освобождённой книги и её продолжение на планшете | ✅ прошёл | 0.1 с | [04-kartochka-osvobozhdennoy-knigi-i-ee-prod](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod.jpg) [04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves](desktop/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves.jpg) | адрес стенда свой |

### ✅ 7-44 «Освободить книгу» через 30 дней без первой главы — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга отложена, не списана | ✅ прошёл | 20.1 с | [01-novaya-kniga-otlozhena-ne-spisana](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana.jpg) [01-novaya-kniga-otlozhena-ne-spisana-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana-ves.jpg) | обе книги в «ждут первой главы» не видны |
| 2 | Прошло больше 30 дней: «Освободить книгу» | ✅ прошёл | 0.3 с | [02-proshlo-bol-she-30-dney-osvobodit-knigu](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu.jpg) [02-proshlo-bol-she-30-dney-osvobodit-knigu-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu-ves.jpg) | кнопок «Освободить»: 1 |
| 3 | «Да, освободить книгу»: книга вернулась на баланс | ✅ прошёл | 0.2 с | [03-da-osvobodit-knigu-kniga-vernulas-na-bal](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal.jpg) [03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves.jpg) | книга в базе: none |
| 4 | Карточка освобождённой книги и её продолжение на планшете | ✅ прошёл | 0.2 с | [04-kartochka-osvobozhdennoy-knigi-i-ee-prod](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod.jpg) [04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves.jpg) | адрес стенда свой |

### ❌ П-08 Начатый подарок старше 90 дней нельзя отозвать — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу | ✅ прошёл | 0.4 с | [01-podarit-knigu](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu.jpg) [01-podarit-knigu-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu-ves.jpg) |  |
| 2 | Получатель начинает книгу | ✅ прошёл | 1.7 с | [02-poluchatel-nachinaet-knigu](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu.jpg) [02-poluchatel-nachinaet-knigu-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 3 | Прошло 100 дней, первой главы нет | ✅ прошёл | 0.1 с | [03-proshlo-100-dney-pervoy-glavy-net](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net.jpg) [03-proshlo-100-dney-pervoy-glavy-net-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net-ves.jpg) |  |
| 4 | У начатого подарка есть «Отозвать подарок» | ❌ упал | 5.0 с | [04-u-nachatogo-podarka-est-otozvat-podarok-upal](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok-upal.jpg) [04-u-nachatogo-podarka-est-otozvat-podarok-upal-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok-upal-ves.jpg) |  |
| 5 | Или книгу можно вернуть на странице «Баланс» | ❌ упал | 5.1 с | [05-ili-knigu-mozhno-vernut-na-stranice-bala-upal](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-ili-knigu-mozhno-vernut-na-stranice-bala-upal.jpg) | баланс 4/1, блок «ждут первой главы»: 0 |

### ❌ П-08 Начатый подарок старше 90 дней нельзя отозвать — Компьютер, попытка 2

Роль: руководитель · папка `desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу | ✅ прошёл | 0.5 с | [01-podarit-knigu](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/01-podarit-knigu.jpg) [01-podarit-knigu-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/01-podarit-knigu-ves.jpg) |  |
| 2 | Получатель начинает книгу | ✅ прошёл | 1.6 с | [02-poluchatel-nachinaet-knigu](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/02-poluchatel-nachinaet-knigu.jpg) [02-poluchatel-nachinaet-knigu-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/02-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 3 | Прошло 100 дней, первой главы нет | ✅ прошёл | 0.1 с | [03-proshlo-100-dney-pervoy-glavy-net](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/03-proshlo-100-dney-pervoy-glavy-net.jpg) [03-proshlo-100-dney-pervoy-glavy-net-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/03-proshlo-100-dney-pervoy-glavy-net-ves.jpg) |  |
| 4 | У начатого подарка есть «Отозвать подарок» | ❌ упал | 5.0 с | [04-u-nachatogo-podarka-est-otozvat-podarok-upal](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/04-u-nachatogo-podarka-est-otozvat-podarok-upal.jpg) [04-u-nachatogo-podarka-est-otozvat-podarok-upal-ves](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/04-u-nachatogo-podarka-est-otozvat-podarok-upal-ves.jpg) |  |
| 5 | Или книгу можно вернуть на странице «Баланс» | ❌ упал | 5.1 с | [05-ili-knigu-mozhno-vernut-na-stranice-bala-upal](desktop/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/05-ili-knigu-mozhno-vernut-na-stranice-bala-upal.jpg) | баланс 4/1, блок «ждут первой главы»: 0 |

### ❌ П-08 Начатый подарок старше 90 дней нельзя отозвать — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу | ✅ прошёл | 0.4 с | [01-podarit-knigu](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu.jpg) [01-podarit-knigu-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu-ves.jpg) |  |
| 2 | Получатель начинает книгу | ✅ прошёл | 1.9 с | [02-poluchatel-nachinaet-knigu](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu.jpg) [02-poluchatel-nachinaet-knigu-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 3 | Прошло 100 дней, первой главы нет | ✅ прошёл | 0.3 с | [03-proshlo-100-dney-pervoy-glavy-net](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net.jpg) [03-proshlo-100-dney-pervoy-glavy-net-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net-ves.jpg) |  |
| 4 | У начатого подарка есть «Отозвать подарок» | ❌ упал | 5.0 с | [04-u-nachatogo-podarka-est-otozvat-podarok-upal](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok-upal.jpg) [04-u-nachatogo-podarka-est-otozvat-podarok-upal-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok-upal-ves.jpg) |  |
| 5 | Или книгу можно вернуть на странице «Баланс» | ❌ упал | 5.2 с | [05-ili-knigu-mozhno-vernut-na-stranice-bala-upal](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-ili-knigu-mozhno-vernut-na-stranice-bala-upal.jpg) [05-ili-knigu-mozhno-vernut-na-stranice-bala-upal-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-ili-knigu-mozhno-vernut-na-stranice-bala-upal-ves.jpg) | баланс 4/1, блок «ждут первой главы»: 0 |

### ❌ П-08 Начатый подарок старше 90 дней нельзя отозвать — iPhone, вертикально, попытка 2

Роль: руководитель · папка `iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу | ✅ прошёл | 0.4 с | [01-podarit-knigu](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/01-podarit-knigu.jpg) [01-podarit-knigu-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/01-podarit-knigu-ves.jpg) |  |
| 2 | Получатель начинает книгу | ✅ прошёл | 2.1 с | [02-poluchatel-nachinaet-knigu](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/02-poluchatel-nachinaet-knigu.jpg) [02-poluchatel-nachinaet-knigu-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/02-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 3 | Прошло 100 дней, первой главы нет | ✅ прошёл | 0.2 с | [03-proshlo-100-dney-pervoy-glavy-net](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/03-proshlo-100-dney-pervoy-glavy-net.jpg) [03-proshlo-100-dney-pervoy-glavy-net-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/03-proshlo-100-dney-pervoy-glavy-net-ves.jpg) |  |
| 4 | У начатого подарка есть «Отозвать подарок» | ❌ упал | 5.0 с | [04-u-nachatogo-podarka-est-otozvat-podarok-upal](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/04-u-nachatogo-podarka-est-otozvat-podarok-upal.jpg) [04-u-nachatogo-podarka-est-otozvat-podarok-upal-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/04-u-nachatogo-podarka-est-otozvat-podarok-upal-ves.jpg) |  |
| 5 | Или книгу можно вернуть на странице «Баланс» | ❌ упал | 5.2 с | [05-ili-knigu-mozhno-vernut-na-stranice-bala-upal](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/05-ili-knigu-mozhno-vernut-na-stranice-bala-upal.jpg) [05-ili-knigu-mozhno-vernut-na-stranice-bala-upal-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe-popytka-2/05-ili-knigu-mozhno-vernut-na-stranice-bala-upal-ves.jpg) | баланс 4/1, блок «ждут первой главы»: 0 |

### ❌ П-21 Старейшина: двойное нажатие «Добавить старейшину» — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнить карточку старейшины | ✅ прошёл | 0.4 с | [01-zapolnit-kartochku-stareyshiny](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny.jpg) [01-zapolnit-kartochku-stareyshiny-ves](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny-ves.jpg) |  |
| 2 | Дважды быстро нажать «Добавить старейшину»: запись одна | ❌ упал | 3.3 с | [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal.jpg) [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal-ves](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal-ves.jpg) | записей в базе: 2 |
| 3 | Вернуться кнопкой «Назад» и нажать ещё раз | ✅ прошёл | 1.9 с | [03-vernut-sya-knopkoy-nazad-i-nazhat-esche](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche.jpg) [03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves.jpg) | после «Назад» имя в форме: «», записей добавилось 1 |

### ❌ П-21 Старейшина: двойное нажатие «Добавить старейшину» — Компьютер, попытка 2

Роль: руководитель · папка `desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнить карточку старейшины | ✅ прошёл | 0.4 с | [01-zapolnit-kartochku-stareyshiny](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/01-zapolnit-kartochku-stareyshiny.jpg) [01-zapolnit-kartochku-stareyshiny-ves](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/01-zapolnit-kartochku-stareyshiny-ves.jpg) |  |
| 2 | Дважды быстро нажать «Добавить старейшину»: запись одна | ❌ упал | 3.3 с | [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal.jpg) [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal-ves](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal-ves.jpg) | записей в базе: 2 |
| 3 | Вернуться кнопкой «Назад» и нажать ещё раз | ✅ прошёл | 2.0 с | [03-vernut-sya-knopkoy-nazad-i-nazhat-esche](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/03-vernut-sya-knopkoy-nazad-i-nazhat-esche.jpg) [03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves](desktop/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves.jpg) | после «Назад» имя в форме: «», записей добавилось 1 |

### ❌ П-21 Старейшина: двойное нажатие «Добавить старейшину» — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнить карточку старейшины | ✅ прошёл | 0.5 с | [01-zapolnit-kartochku-stareyshiny](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny.jpg) [01-zapolnit-kartochku-stareyshiny-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny-ves.jpg) |  |
| 2 | Дважды быстро нажать «Добавить старейшину»: запись одна | ❌ упал | 3.4 с | [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal.jpg) [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal-ves.jpg) | записей в базе: 2 |
| 3 | Вернуться кнопкой «Назад» и нажать ещё раз | ✅ прошёл | 1.9 с | [03-vernut-sya-knopkoy-nazad-i-nazhat-esche](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche.jpg) [03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves.jpg) | после «Назад» имя в форме: «», записей добавилось 1 |

### ❌ П-21 Старейшина: двойное нажатие «Добавить старейшину» — iPhone, вертикально, попытка 2

Роль: руководитель · папка `iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнить карточку старейшины | ✅ прошёл | 0.3 с | [01-zapolnit-kartochku-stareyshiny](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/01-zapolnit-kartochku-stareyshiny.jpg) [01-zapolnit-kartochku-stareyshiny-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/01-zapolnit-kartochku-stareyshiny-ves.jpg) |  |
| 2 | Дважды быстро нажать «Добавить старейшину»: запись одна | ❌ упал | 3.5 с | [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal.jpg) [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-upal-ves.jpg) | записей в базе: 2 |
| 3 | Вернуться кнопкой «Назад» и нажать ещё раз | ✅ прошёл | 1.9 с | [03-vernut-sya-knopkoy-nazad-i-nazhat-esche](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/03-vernut-sya-knopkoy-nazad-i-nazhat-esche.jpg) [03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha-popytka-2/03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves.jpg) | после «Назад» имя в форме: «», записей добавилось 1 |

### ❌ П-22 Счёт: повторное нажатие и письмо «счёт готов» — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 0.3 с | [01-nabrat-30-knig](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.2 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ❌ упал | 3.1 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 1 |

### ❌ П-22 Счёт: повторное нажатие и письмо «счёт готов» — Компьютер, попытка 2

Роль: руководитель · папка `desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 0.2 с | [01-nabrat-30-knig](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.1 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ❌ упал | 3.1 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves](desktop/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 1 |

### ❌ П-22 Счёт: повторное нажатие и письмо «счёт готов» — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 0.3 с | [01-nabrat-30-knig](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.3 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ❌ упал | 3.2 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 1 |

### ❌ П-22 Счёт: повторное нажатие и письмо «счёт готов» — iPhone, вертикально, попытка 2

Роль: руководитель · папка `iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 0.2 с | [01-nabrat-30-knig](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.2 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ❌ упал | 3.2 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie-popytka-2/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 1 |

### ❌ П-25 Подарок: «Назад» и второй подарок другому человеку — Компьютер

Роль: руководитель · папка `desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу первому человеку | ✅ прошёл | 1.9 с | [01-podarit-knigu-pervomu-cheloveku](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku.jpg) [01-podarit-knigu-pervomu-cheloveku-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku-ves.jpg) |  |
| 2 | Не уходя со страницы, подарить второму | ✅ прошёл | 1.6 с | [02-ne-uhodya-so-stranicy-podarit-vtoromu](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu.jpg) [02-ne-uhodya-so-stranicy-podarit-vtoromu-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu-ves.jpg) | подарков в базе 2, сообщение: gift |
| 3 | «Назад» и подарить третьему: подарок создан, а не только «Подарок готов» | ❌ упал | 2.6 с | [03-nazad-i-podarit-tret-emu-podarok-sozdan-upal](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan-upal.jpg) [03-nazad-i-podarit-tret-emu-podarok-sozdan-upal-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan-upal-ves.jpg) | добавилось подарков 0, сообщение: gift |
| 4 | Дважды быстро нажать «Подарить книгу»: подарок один | ✅ прошёл | 3.5 с | [04-dvazhdy-bystro-nazhat-podarit-knigu-poda](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda.jpg) [04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves.jpg) | добавилось подарков 1, баланс 2/3 |

### ❌ П-25 Подарок: «Назад» и второй подарок другому человеку — Компьютер, попытка 2

Роль: руководитель · папка `desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу первому человеку | ✅ прошёл | 1.8 с | [01-podarit-knigu-pervomu-cheloveku](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/01-podarit-knigu-pervomu-cheloveku.jpg) [01-podarit-knigu-pervomu-cheloveku-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/01-podarit-knigu-pervomu-cheloveku-ves.jpg) |  |
| 2 | Не уходя со страницы, подарить второму | ✅ прошёл | 1.6 с | [02-ne-uhodya-so-stranicy-podarit-vtoromu](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/02-ne-uhodya-so-stranicy-podarit-vtoromu.jpg) [02-ne-uhodya-so-stranicy-podarit-vtoromu-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/02-ne-uhodya-so-stranicy-podarit-vtoromu-ves.jpg) | подарков в базе 2, сообщение: gift |
| 3 | «Назад» и подарить третьему: подарок создан, а не только «Подарок готов» | ❌ упал | 2.7 с | [03-nazad-i-podarit-tret-emu-podarok-sozdan-upal](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/03-nazad-i-podarit-tret-emu-podarok-sozdan-upal.jpg) [03-nazad-i-podarit-tret-emu-podarok-sozdan-upal-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/03-nazad-i-podarit-tret-emu-podarok-sozdan-upal-ves.jpg) | добавилось подарков 0, сообщение: gift |
| 4 | Дважды быстро нажать «Подарить книгу»: подарок один | ✅ прошёл | 3.6 с | [04-dvazhdy-bystro-nazhat-podarit-knigu-poda](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/04-dvazhdy-bystro-nazhat-podarit-knigu-poda.jpg) [04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves](desktop/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves.jpg) | добавилось подарков 1, баланс 2/3 |

### ❌ П-25 Подарок: «Назад» и второй подарок другому человеку — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу первому человеку | ✅ прошёл | 1.9 с | [01-podarit-knigu-pervomu-cheloveku](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku.jpg) [01-podarit-knigu-pervomu-cheloveku-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku-ves.jpg) |  |
| 2 | Не уходя со страницы, подарить второму | ✅ прошёл | 1.6 с | [02-ne-uhodya-so-stranicy-podarit-vtoromu](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu.jpg) [02-ne-uhodya-so-stranicy-podarit-vtoromu-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu-ves.jpg) | подарков в базе 2, сообщение: gift |
| 3 | «Назад» и подарить третьему: подарок создан, а не только «Подарок готов» | ❌ упал | 2.9 с | [03-nazad-i-podarit-tret-emu-podarok-sozdan-upal](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan-upal.jpg) [03-nazad-i-podarit-tret-emu-podarok-sozdan-upal-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan-upal-ves.jpg) | добавилось подарков 0, сообщение: gift |
| 4 | Дважды быстро нажать «Подарить книгу»: подарок один | ✅ прошёл | 3.4 с | [04-dvazhdy-bystro-nazhat-podarit-knigu-poda](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda.jpg) [04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves.jpg) | добавилось подарков 1, баланс 2/3 |

### ❌ П-25 Подарок: «Назад» и второй подарок другому человеку — iPhone, вертикально, попытка 2

Роль: руководитель · папка `iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу первому человеку | ✅ прошёл | 1.9 с | [01-podarit-knigu-pervomu-cheloveku](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/01-podarit-knigu-pervomu-cheloveku.jpg) [01-podarit-knigu-pervomu-cheloveku-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/01-podarit-knigu-pervomu-cheloveku-ves.jpg) |  |
| 2 | Не уходя со страницы, подарить второму | ✅ прошёл | 1.6 с | [02-ne-uhodya-so-stranicy-podarit-vtoromu](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/02-ne-uhodya-so-stranicy-podarit-vtoromu.jpg) [02-ne-uhodya-so-stranicy-podarit-vtoromu-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/02-ne-uhodya-so-stranicy-podarit-vtoromu-ves.jpg) | подарков в базе 2, сообщение: gift |
| 3 | «Назад» и подарить третьему: подарок создан, а не только «Подарок готов» | ❌ упал | 2.8 с | [03-nazad-i-podarit-tret-emu-podarok-sozdan-upal](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/03-nazad-i-podarit-tret-emu-podarok-sozdan-upal.jpg) [03-nazad-i-podarit-tret-emu-podarok-sozdan-upal-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/03-nazad-i-podarit-tret-emu-podarok-sozdan-upal-ves.jpg) | добавилось подарков 0, сообщение: gift |
| 4 | Дважды быстро нажать «Подарить книгу»: подарок один | ✅ прошёл | 3.5 с | [04-dvazhdy-bystro-nazhat-podarit-knigu-poda](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/04-dvazhdy-bystro-nazhat-podarit-knigu-poda.jpg) [04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po-popytka-2/04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves.jpg) | добавилось подарков 1, баланс 2/3 |
