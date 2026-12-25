# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51780927459
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 1, прошло 0, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Страница книги: только что сохранённое видно сразу | iphone | 2. Три правки подряд: рассказ и раздел каждый раз показывают последнюю | expect(locator).toContainText(expected) failed Locator: locator('body') Expected substring: "Это первая правка" Received string:    "Ссылка не открыласьПохоже, ссылка на книгу неполная или в ней опечатка. Откройте её ещё раз из сообщения — целиком, вместе с длинным кодом в конце.Если книги ещё нет — | iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/02-tri-pravki-podryad-rasskaz-i-razdel-kazh-upal.jpg |
| Страница книги: только что сохранённое видно сразу | iphone | 3. Новый рассказ виден на странице книги без ожидания | expect(locator).toContainText(expected) failed Locator: locator('main') Expected substring: "Записано рассказов: 1" Received string:    "Книга семьиПР0 свежее iphone 51780927459В📷Вымышленная МарияГлава «Корни» — бесплатно. Дальше — 5 или 8 глав, по версии книги.Сравнить версии книгиГотово для книги | iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/03-novyy-rasskaz-viden-na-stranice-knigi-be-upal.jpg |

## Все шаги

### ❌ Страница книги: только что сохранённое видно сразу — iPhone, вертикально

Роль: семья · папка `iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга до правки | ✅ прошёл | 0.9 с | [01-kniga-do-pravki](iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/01-kniga-do-pravki.jpg) [01-kniga-do-pravki-ves](iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/01-kniga-do-pravki-ves.jpg) | /f/ открылась за 854 мс |
| 2 | Три правки подряд: рассказ и раздел каждый раз показывают последнюю | ❌ упал | 20.4 с | [02-tri-pravki-podryad-rasskaz-i-razdel-kazh-upal](iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/02-tri-pravki-podryad-rasskaz-i-razdel-kazh-upal.jpg) |  |
| 3 | Новый рассказ виден на странице книги без ожидания | ❌ упал | 20.2 с | [03-novyy-rasskaz-viden-na-stranice-knigi-be-upal](iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/03-novyy-rasskaz-viden-na-stranice-knigi-be-upal.jpg) [03-novyy-rasskaz-viden-na-stranice-knigi-be-upal-ves](iphone/n1-novoe-stranica-knigi-tol-ko-chto-soh/03-novyy-rasskaz-viden-na-stranice-knigi-be-upal-ves.jpg) |  |
