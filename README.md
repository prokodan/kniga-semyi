# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51662165266
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 2, прошло 0, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 7-44, 7-104 Освободить книгу; уборка получателей | desktop | 2. «Освободить книгу» → «Да, освободить книгу» | expect(received).toBe(expected) // Object.is equality Expected: 3 Received: 2 | desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/02-osvobodit-knigu-da-osvobodit-knigu-upal.jpg |
| 7-44, 7-104 Освободить книгу; уборка получателей | iphone | 2. «Освободить книгу» → «Да, освободить книгу» | expect(received).toBe(expected) // Object.is equality Expected: 3 Received: 2 | iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/02-osvobodit-knigu-da-osvobodit-knigu-upal.jpg |

## Все шаги

### ❌ 7-44, 7-104 Освободить книгу; уборка получателей — Компьютер

Роль: руководитель, система · папка `desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кнопка только у старой книги без первой главы | ✅ прошёл | 0.1 с | [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy.jpg) [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves.jpg) | Ждут первой главы Эти книги начали больше 30 дней назад, но первой главы так и нет. Книга № 1 начата 24 ноября Освободить книгу; книги: старая № 1, новая № 2, с главой № 3 |
| 2 | «Освободить книгу» → «Да, освободить книгу» | ❌ упал | 0.3 с | [02-osvobodit-knigu-da-osvobodit-knigu-upal](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu-upal.jpg) [02-osvobodit-knigu-da-osvobodit-knigu-upal-ves](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu-upal-ves.jpg) | баланс 2/3, ответ  |
| 3 | 7-104 Получатель подарка стёрт через 90 дней после отзыва | ✅ прошёл | 1.1 с | [03-7-104-poluchatel-podarka-stert-cherez-90](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90.jpg) [03-7-104-poluchatel-podarka-stert-cherez-90-ves](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90-ves.jpg) | {"elders":0,"phones":0,"recipients":1} |

### ❌ 7-44, 7-104 Освободить книгу; уборка получателей — Компьютер, попытка 2

Роль: руководитель, система · папка `desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кнопка только у старой книги без первой главы | ✅ прошёл | 0.1 с | [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy.jpg) [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves.jpg) | Ждут первой главы Эти книги начали больше 30 дней назад, но первой главы так и нет. Книга № 1 начата 24 ноября Освободить книгу; книги: старая № 1, новая № 2, с главой № 3 |
| 2 | «Освободить книгу» → «Да, освободить книгу» | ❌ упал | 0.3 с | [02-osvobodit-knigu-da-osvobodit-knigu-upal](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/02-osvobodit-knigu-da-osvobodit-knigu-upal.jpg) [02-osvobodit-knigu-da-osvobodit-knigu-upal-ves](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/02-osvobodit-knigu-da-osvobodit-knigu-upal-ves.jpg) | баланс 2/3, ответ  |
| 3 | 7-104 Получатель подарка стёрт через 90 дней после отзыва | ✅ прошёл | 1.0 с | [03-7-104-poluchatel-podarka-stert-cherez-90](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/03-7-104-poluchatel-podarka-stert-cherez-90.jpg) [03-7-104-poluchatel-podarka-stert-cherez-90-ves](desktop/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/03-7-104-poluchatel-podarka-stert-cherez-90-ves.jpg) | {"elders":0,"phones":0,"recipients":1} |

### ❌ 7-44, 7-104 Освободить книгу; уборка получателей — iPhone, вертикально

Роль: руководитель, система · папка `iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кнопка только у старой книги без первой главы | ✅ прошёл | 0.2 с | [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy.jpg) [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves.jpg) | Ждут первой главы Эти книги начали больше 30 дней назад, но первой главы так и нет. Книга № 1 начата 24 ноября Освободить книгу; книги: старая № 1, новая № 2, с главой № 3 |
| 2 | «Освободить книгу» → «Да, освободить книгу» | ❌ упал | 0.3 с | [02-osvobodit-knigu-da-osvobodit-knigu-upal](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu-upal.jpg) [02-osvobodit-knigu-da-osvobodit-knigu-upal-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu-upal-ves.jpg) | баланс 2/3, ответ  |
| 3 | 7-104 Получатель подарка стёрт через 90 дней после отзыва | ✅ прошёл | 1.2 с | [03-7-104-poluchatel-podarka-stert-cherez-90](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90.jpg) [03-7-104-poluchatel-podarka-stert-cherez-90-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90-ves.jpg) | {"elders":0,"phones":0,"recipients":1} |

### ❌ 7-44, 7-104 Освободить книгу; уборка получателей — iPhone, вертикально, попытка 2

Роль: руководитель, система · папка `iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кнопка только у старой книги без первой главы | ✅ прошёл | 0.2 с | [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy.jpg) [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves.jpg) | Ждут первой главы Эти книги начали больше 30 дней назад, но первой главы так и нет. Книга № 1 начата 24 ноября Освободить книгу; книги: старая № 1, новая № 2, с главой № 3 |
| 2 | «Освободить книгу» → «Да, освободить книгу» | ❌ упал | 0.2 с | [02-osvobodit-knigu-da-osvobodit-knigu-upal](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/02-osvobodit-knigu-da-osvobodit-knigu-upal.jpg) [02-osvobodit-knigu-da-osvobodit-knigu-upal-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/02-osvobodit-knigu-da-osvobodit-knigu-upal-ves.jpg) | баланс 2/3, ответ  |
| 3 | 7-104 Получатель подарка стёрт через 90 дней после отзыва | ✅ прошёл | 1.2 с | [03-7-104-poluchatel-podarka-stert-cherez-90](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/03-7-104-poluchatel-podarka-stert-cherez-90.jpg) [03-7-104-poluchatel-podarka-stert-cherez-90-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo-popytka-2/03-7-104-poluchatel-podarka-stert-cherez-90-ves.jpg) | {"elders":0,"phones":0,"recipients":1} |
