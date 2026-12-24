# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51634219844
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 3, прошло 0, не прошло 3

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Суперадмин: деньги дважды и старый код | desktop | 1. Суперадмин заведён и вошёл | expect(locator).toBeVisible() failed Locator: getByText(/Сотрудник с ролью/) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | нет |
| Суперадмин: деньги дважды и старый код | ipad | 1. Суперадмин заведён и вошёл | expect(locator).toBeVisible() failed Locator: getByText(/Сотрудник с ролью/) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | нет |
| Суперадмин: деньги дважды и старый код | iphone | 1. Суперадмин заведён и вошёл | expect(locator).toBeVisible() failed Locator: getByText(/Сотрудник с ролью/) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | нет |

## Все шаги

### ❌ Суперадмин: деньги дважды и старый код — Компьютер

Роль: суперадмин · папка `desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ✅ прошёл | 1.9 с |  |  |
| 2 | 11-36 Двойное «Оплачено»: книги пришли один раз | ❌ упал | 4.5 с | [02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Счёт № 1 уже был отмечен. Второй раз ничего не добавилось. Центры Заявки Счета Печать Обращения Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счетов в ожи |
| 3 | 11-36 Двойное «Изменить баланс»: один раз | ❌ упал | 3.7 с | [03-11-36-dvoynoe-izmenit-balans-odin-raz-upal](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Готово: прибавили 2 книги. Центры Заявки Счета Печать Обращения Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счет |
| 4 | Книга оплачена | ✅ прошёл | 0.1 с |  |  |
| 5 | 11-36 Двойное «Вернуть»: деньги вернулись один раз | ✅ прошёл | 65.2 с | [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi.jpg) [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-ves](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-ves.jpg) | заказ: refunded, возвращено 14900 из 14900; КНИГА СЕМЬИ · АДМИНКА Семьи Пульт ИИ Все Сами (/start) Центры ☐ скрыть демо Семьи — под псевдонимом (тот же «fam-…», что в боте), без имён и ссылок. Имя, ссылки; строк возврата всего: 1 |
| 6 | 11-36 Двойное «Перевести АКНЦ на баланс» | ✅ прошёл | 4.1 с | [06-11-36-dvoynoe-perevesti-aknc-na-balans](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/06-11-36-dvoynoe-perevesti-aknc-na-balans.jpg) [06-11-36-dvoynoe-perevesti-aknc-na-balans-ves](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/06-11-36-dvoynoe-perevesti-aknc-na-balans-ves.jpg) | на балансе АКНЦ: 10; КНИГА СЕМЬИ · СУПЕРАДМИНКА АКНЦ ← Пульт АКНЦ уже на балансе. Второй раз книги не прибавились. Центры Заявки Счета Печать Обращения Работает Книг 0 Передано семь |
| 7 | 11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено | ✅ прошёл | 3.6 с | [07-11-53-kod-superadmina-starshe-10-minut-p](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/07-11-53-kod-superadmina-starshe-10-minut-p.jpg) | адрес: /admin/centers/invoices; КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Подтвердите вход: войдите кодом ещё раз (/login?next=/admin/centers/invoices) — код действует 10 минут. Центры Заявки Счета Печать Обращения Ждут оплат |

### ❌ Суперадмин: деньги дважды и старый код — Компьютер, попытка 2

Роль: суперадмин · папка `desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ❌ упал | 21.1 с |  |  |

### ❌ Суперадмин: деньги дважды и старый код — iPad, вертикально

Роль: суперадмин · папка `ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ✅ прошёл | 2.3 с |  |  |
| 2 | 11-36 Двойное «Оплачено»: книги пришли один раз | ❌ упал | 4.5 с | [02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Счёт № 1 уже был отмечен. Второй раз ничего не добавилось. Центры Заявки Счета Печать Обращения Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счетов в ожи |
| 3 | 11-36 Двойное «Изменить баланс»: один раз | ❌ упал | 3.6 с | [03-11-36-dvoynoe-izmenit-balans-odin-raz-upal](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Готово: прибавили 2 книги. Центры Заявки Счета Печать Обращения Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счет |
| 4 | Книга оплачена | ✅ прошёл | 0.1 с |  |  |
| 5 | 11-36 Двойное «Вернуть»: деньги вернулись один раз | ✅ прошёл | 65.3 с | [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi.jpg) [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-ves](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-ves.jpg) | заказ: refunded, возвращено 14900 из 14900; КНИГА СЕМЬИ · АДМИНКА Семьи Пульт ИИ Все Сами (/start) Центры ☐ скрыть демо Семьи — под псевдонимом (тот же «fam-…», что в боте), без имён и ссылок. Имя, ссылки; строк возврата всего: 1 |
| 6 | 11-36 Двойное «Перевести АКНЦ на баланс» | ✅ прошёл | 4.0 с | [06-11-36-dvoynoe-perevesti-aknc-na-balans](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/06-11-36-dvoynoe-perevesti-aknc-na-balans.jpg) [06-11-36-dvoynoe-perevesti-aknc-na-balans-ves](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/06-11-36-dvoynoe-perevesti-aknc-na-balans-ves.jpg) | на балансе АКНЦ: 10; КНИГА СЕМЬИ · СУПЕРАДМИНКА АКНЦ ← Пульт АКНЦ уже на балансе. Второй раз книги не прибавились. Центры Заявки Счета Печать Обращения Работает Книг 0 Передано семь |
| 7 | 11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено | ✅ прошёл | 3.6 с | [07-11-53-kod-superadmina-starshe-10-minut-p](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/07-11-53-kod-superadmina-starshe-10-minut-p.jpg) | адрес: /admin/centers/invoices; КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Подтвердите вход: войдите кодом ещё раз (/login?next=/admin/centers/invoices) — код действует 10 минут. Центры Заявки Счета Печать Обращения Ждут оплат |

### ❌ Суперадмин: деньги дважды и старый код — iPad, вертикально, попытка 2

Роль: суперадмин · папка `ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ❌ упал | 21.2 с |  |  |

### ❌ Суперадмин: деньги дважды и старый код — iPhone, вертикально

Роль: суперадмин · папка `iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ✅ прошёл | 2.0 с |  |  |
| 2 | 11-36 Двойное «Оплачено»: книги пришли один раз | ❌ упал | 4.5 с | [02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal.jpg) [02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal-ves](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal-ves.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Счёт № 1 уже был отмечен. Второй раз ничего не добавилось. Центры Заявки Счета Печать Обращения Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счетов в ожи |
| 3 | 11-36 Двойное «Изменить баланс»: один раз | ❌ упал | 3.7 с | [03-11-36-dvoynoe-izmenit-balans-odin-raz-upal](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal.jpg) [03-11-36-dvoynoe-izmenit-balans-odin-raz-upal-ves](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal-ves.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Готово: прибавили 2 книги. Центры Заявки Счета Печать Обращения Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счет |
| 4 | Книга оплачена | ✅ прошёл | 0.1 с |  |  |
| 5 | 11-36 Двойное «Вернуть»: деньги вернулись один раз | ✅ прошёл | 65.2 с | [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi.jpg) [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-ves](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-ves.jpg) | заказ: refunded, возвращено 14900 из 14900; КНИГА СЕМЬИ · АДМИНКА Семьи Пульт ИИ Все Сами (/start) Центры ☐ скрыть демо Семьи — под псевдонимом (тот же «fam-…», что в боте), без имён и ссылок. Имя, ссылки; строк возврата всего: 1 |
| 6 | 11-36 Двойное «Перевести АКНЦ на баланс» | ✅ прошёл | 4.1 с | [06-11-36-dvoynoe-perevesti-aknc-na-balans](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/06-11-36-dvoynoe-perevesti-aknc-na-balans.jpg) [06-11-36-dvoynoe-perevesti-aknc-na-balans-ves](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/06-11-36-dvoynoe-perevesti-aknc-na-balans-ves.jpg) | на балансе АКНЦ: 10; КНИГА СЕМЬИ · СУПЕРАДМИНКА АКНЦ ← Пульт АКНЦ уже на балансе. Второй раз книги не прибавились. Центры Заявки Счета Печать Обращения Работает Книг 0 Передано семь |
| 7 | 11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено | ✅ прошёл | 3.7 с | [07-11-53-kod-superadmina-starshe-10-minut-p](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/07-11-53-kod-superadmina-starshe-10-minut-p.jpg) [07-11-53-kod-superadmina-starshe-10-minut-p-ves](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/07-11-53-kod-superadmina-starshe-10-minut-p-ves.jpg) | адрес: /admin/centers/invoices; КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Подтвердите вход: войдите кодом ещё раз (/login?next=/admin/centers/invoices) — код действует 10 минут. Центры Заявки Счета Печать Обращения Ждут оплат |

### ❌ Суперадмин: деньги дважды и старый код — iPhone, вертикально, попытка 2

Роль: суперадмин · папка `iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ❌ упал | 21.2 с |  |  |
