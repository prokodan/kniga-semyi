# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51662168243
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 2, прошло 0, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 8-42 П-11 Очередь дня в Нью-Йорке: дата и начатая утром книга | android | 1. Дата в очереди — местная | expect(locator).toContainText(expected) failed Locator: getByTestId('kiosk-today') Expected substring: "четверг, 24 декабря" Received string:    "· Книга семьи · Б3-3 Другой пояс android 51662168243Кого записываем?пятница, 25 декабря · волонтёр: Волонтёр 5594aГлавнаяЗавершить деньНовый человекСегодн | android/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu-popytka-2/01-data-v-ocheredi-mestnaya-upal.jpg |
| 8-42 П-11 Очередь дня в Нью-Йорке: дата и начатая утром книга | android | 2. Книга, начатая сегодня по местным часам, есть в «Продолжить книгу» | expect(locator).toHaveCount(expected) failed Locator:  getByTestId('kiosk-continue') Expected: 1 Received: 0 Timeout:  20000ms Call log: | android/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu-popytka-2/02-kniga-nachataya-segodnya-po-mestnym-chas-upal.jpg |
| 8-42 П-11 Очередь дня в Нью-Йорке: дата и начатая утром книга | ipad-land | 1. Дата в очереди — местная | expect(locator).toContainText(expected) failed Locator: getByTestId('kiosk-today') Expected substring: "четверг, 24 декабря" Received string:    "· Книга семьи · Б3-3 Другой пояс ipad-land 51662168243Кого записываем?пятница, 25 декабря · волонтёр: Волонтёр eaf78ГлавнаяЗавершить деньНовый человекСего | ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu-popytka-2/01-data-v-ocheredi-mestnaya-upal.jpg |
| 8-42 П-11 Очередь дня в Нью-Йорке: дата и начатая утром книга | ipad-land | 2. Книга, начатая сегодня по местным часам, есть в «Продолжить книгу» | expect(locator).toHaveCount(expected) failed Locator:  getByTestId('kiosk-continue') Expected: 1 Received: 0 Timeout:  20000ms Call log: | ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu-popytka-2/02-kniga-nachataya-segodnya-po-mestnym-chas-upal.jpg |

## Все шаги

### ❌ 8-42 П-11 Очередь дня в Нью-Йорке: дата и начатая утром книга — Телефон Android, вертикально

Роль: волонтёр · папка `android/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Дата в очереди — местная | ❌ упал | 20.2 с | [01-data-v-ocheredi-mestnaya-upal](android/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu/01-data-v-ocheredi-mestnaya-upal.jpg) | Нью-Йорк: четверг, 24 декабря; Алматы: пятница, 25 декабря; книга начата в 2026-12-24T18:30:00.000Z |
| 2 | Книга, начатая сегодня по местным часам, есть в «Продолжить книгу» | ❌ упал | 20.0 с | [02-kniga-nachataya-segodnya-po-mestnym-chas-upal](android/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu/02-kniga-nachataya-segodnya-po-mestnym-chas-upal.jpg) | книга начата сегодня по часам Нью-Йорка |

### ❌ 8-42 П-11 Очередь дня в Нью-Йорке: дата и начатая утром книга — Телефон Android, вертикально, попытка 2

Роль: волонтёр · папка `android/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Дата в очереди — местная | ❌ упал | 20.1 с | [01-data-v-ocheredi-mestnaya-upal](android/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu-popytka-2/01-data-v-ocheredi-mestnaya-upal.jpg) | Нью-Йорк: четверг, 24 декабря; Алматы: пятница, 25 декабря; книга начата в 2026-12-24T18:30:00.000Z |
| 2 | Книга, начатая сегодня по местным часам, есть в «Продолжить книгу» | ❌ упал | 20.0 с | [02-kniga-nachataya-segodnya-po-mestnym-chas-upal](android/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu-popytka-2/02-kniga-nachataya-segodnya-po-mestnym-chas-upal.jpg) | книга начата сегодня по часам Нью-Йорка |

### ❌ 8-42 П-11 Очередь дня в Нью-Йорке: дата и начатая утром книга — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Дата в очереди — местная | ❌ упал | 20.3 с | [01-data-v-ocheredi-mestnaya-upal](ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu/01-data-v-ocheredi-mestnaya-upal.jpg) | Нью-Йорк: четверг, 24 декабря; Алматы: пятница, 25 декабря; книга начата в 2026-12-24T18:30:00.000Z |
| 2 | Книга, начатая сегодня по местным часам, есть в «Продолжить книгу» | ❌ упал | 20.0 с | [02-kniga-nachataya-segodnya-po-mestnym-chas-upal](ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu/02-kniga-nachataya-segodnya-po-mestnym-chas-upal.jpg) | книга начата сегодня по часам Нью-Йорка |

### ❌ 8-42 П-11 Очередь дня в Нью-Йорке: дата и начатая утром книга — iPad, горизонтально, попытка 2

Роль: волонтёр · папка `ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Дата в очереди — местная | ❌ упал | 20.2 с | [01-data-v-ocheredi-mestnaya-upal](ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu-popytka-2/01-data-v-ocheredi-mestnaya-upal.jpg) | Нью-Йорк: четверг, 24 декабря; Алматы: пятница, 25 декабря; книга начата в 2026-12-24T18:30:00.000Z |
| 2 | Книга, начатая сегодня по местным часам, есть в «Продолжить книгу» | ❌ упал | 20.0 с | [02-kniga-nachataya-segodnya-po-mestnym-chas-upal](ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu-popytka-2/02-kniga-nachataya-segodnya-po-mestnym-chas-upal.jpg) | книга начата сегодня по часам Нью-Йорка |
