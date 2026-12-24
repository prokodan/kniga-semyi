# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51644398267
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-2-rodnya
- **Сценарий × устройство:** 3, прошло 0, не прошло 3

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| Суперадмин: деньги дважды и старый код | desktop | 2. 11-36 Двойное «Оплачено»: книги пришли один раз | locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByTestId('invoices-waiting').locator('li').filter({ hasText: 'Б3-2 Центр desktop' }).first().locator('summary')  | desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal.jpg |
| Суперадмин: деньги дважды и старый код | desktop | 3. 11-36 Двойное «Изменить баланс»: один раз | locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('details').filter({ has: getByTestId('balance-adjust') }).locator('summary').first()  | desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal.jpg |
| Суперадмин: деньги дважды и старый код | desktop | 5. 11-36 Двойное «Вернуть»: деньги вернулись один раз | expect(locator).toBeVisible() failed Locator: locator('[data-family="de4193ea…"]') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-upal.jpg |
| Суперадмин: деньги дважды и старый код | desktop | 7. 11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено | locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('details').filter({ has: getByTestId('balance-adjust') }).locator('summary').first()  | desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/07-11-53-kod-superadmina-starshe-10-minut-p-upal.jpg |
| Суперадмин: деньги дважды и старый код | ipad | 2. 11-36 Двойное «Оплачено»: книги пришли один раз | locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByTestId('invoices-waiting').locator('li').filter({ hasText: 'Б3-2 Центр ipad' }).first().locator('summary')  | ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal.jpg |
| Суперадмин: деньги дважды и старый код | ipad | 3. 11-36 Двойное «Изменить баланс»: один раз | locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('details').filter({ has: getByTestId('balance-adjust') }).locator('summary').first()  | ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal.jpg |
| Суперадмин: деньги дважды и старый код | ipad | 5. 11-36 Двойное «Вернуть»: деньги вернулись один раз | expect(locator).toBeVisible() failed Locator: locator('[data-family="3d3c1176…"]') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-upal.jpg |
| Суперадмин: деньги дважды и старый код | ipad | 7. 11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено | locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('details').filter({ has: getByTestId('balance-adjust') }).locator('summary').first()  | ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/07-11-53-kod-superadmina-starshe-10-minut-p-upal.jpg |
| Суперадмин: деньги дважды и старый код | iphone | 2. 11-36 Двойное «Оплачено»: книги пришли один раз | locator.click: Timeout 20000ms exceeded. Call log: - waiting for getByTestId('invoices-waiting').locator('li').filter({ hasText: 'Б3-2 Центр iphone' }).first().locator('summary')  | iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal.jpg |
| Суперадмин: деньги дважды и старый код | iphone | 3. 11-36 Двойное «Изменить баланс»: один раз | locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('details').filter({ has: getByTestId('balance-adjust') }).locator('summary').first()  | iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal.jpg |
| Суперадмин: деньги дважды и старый код | iphone | 5. 11-36 Двойное «Вернуть»: деньги вернулись один раз | expect(locator).toBeVisible() failed Locator: locator('[data-family="4919d0a7…"]') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-upal.jpg |
| Суперадмин: деньги дважды и старый код | iphone | 7. 11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено | locator.click: Timeout 20000ms exceeded. Call log: - waiting for locator('details').filter({ has: getByTestId('balance-adjust') }).locator('summary').first()  | iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/07-11-53-kod-superadmina-starshe-10-minut-p-upal.jpg |

## Все шаги

### ❌ Суперадмин: деньги дважды и старый код — Компьютер

Роль: суперадмин · папка `desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ✅ прошёл | 1.9 с |  | после «Сохранить»: /admin/staff |
| 2 | 11-36 Двойное «Оплачено»: книги пришли один раз | ❌ упал | 4.5 с | [02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Счёт № 1 уже был отмечен. Второй раз ничего не добавилось. Центры Заявки Счета Печать Обращения Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счетов в ожи |
| 3 | 11-36 Двойное «Изменить баланс»: один раз | ❌ упал | 3.6 с | [03-11-36-dvoynoe-izmenit-balans-odin-raz-upal](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Готово: прибавили 2 книги. Центры Заявки Счета Печать Обращения Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счет |
| 4 | Книга оплачена | ✅ прошёл | 0.1 с |  |  |
| 5 | 11-36 Двойное «Вернуть»: деньги вернулись один раз | ✅ прошёл | 65.1 с | [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi.jpg) [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-ves](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-ves.jpg) | заказ: refunded, возвращено 14900 из 14900; КНИГА СЕМЬИ · АДМИНКА Семьи Пульт ИИ Все Сами (/start) Центры ☐ скрыть демо Семьи — под псевдонимом (тот же «fam-…», что в боте), без имён и ссылок. Имя, ссылки; строк возврата всего: 1 |
| 6 | 11-36 Двойное «Перевести АКНЦ на баланс» | ✅ прошёл | 4.1 с | [06-11-36-dvoynoe-perevesti-aknc-na-balans](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/06-11-36-dvoynoe-perevesti-aknc-na-balans.jpg) [06-11-36-dvoynoe-perevesti-aknc-na-balans-ves](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/06-11-36-dvoynoe-perevesti-aknc-na-balans-ves.jpg) | на балансе АКНЦ: 10; КНИГА СЕМЬИ · СУПЕРАДМИНКА АКНЦ ← Пульт АКНЦ уже на балансе. Второй раз книги не прибавились. Центры Заявки Счета Печать Обращения Работает Книг 0 Передано семь |
| 7 | 11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено | ✅ прошёл | 3.6 с | [07-11-53-kod-superadmina-starshe-10-minut-p](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st/07-11-53-kod-superadmina-starshe-10-minut-p.jpg) | адрес: /admin/centers/invoices; КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Подтвердите вход: войдите кодом ещё раз (/login?next=/admin/centers/invoices) — код действует 10 минут. Центры Заявки Счета Печать Обращения Ждут оплат |

### ❌ Суперадмин: деньги дважды и старый код — Компьютер, попытка 2

Роль: суперадмин · папка `desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ✅ прошёл | 1.7 с |  | после «Сохранить»: /admin/staff |
| 2 | 11-36 Двойное «Оплачено»: книги пришли один раз | ❌ упал | 20.1 с | [02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal.jpg) |  |
| 3 | 11-36 Двойное «Изменить баланс»: один раз | ❌ упал | 20.1 с | [03-11-36-dvoynoe-izmenit-balans-odin-raz-upal](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal.jpg) |  |
| 4 | Книга оплачена | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-36 Двойное «Вернуть»: деньги вернулись один раз | ❌ упал | 20.0 с | [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-upal](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-upal.jpg) |  |
| 6 | 11-36 Двойное «Перевести АКНЦ на баланс» | ✅ прошёл | 0.1 с | [06-11-36-dvoynoe-perevesti-aknc-na-balans](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/06-11-36-dvoynoe-perevesti-aknc-na-balans.jpg) | кнопки нет: АКНЦ на этом стенде уже на балансе |
| 7 | 11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено | ❌ упал | 20.1 с | [07-11-53-kod-superadmina-starshe-10-minut-p-upal](desktop/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/07-11-53-kod-superadmina-starshe-10-minut-p-upal.jpg) |  |

### ❌ Суперадмин: деньги дважды и старый код — iPad, вертикально

Роль: суперадмин · папка `ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ✅ прошёл | 2.0 с |  | после «Сохранить»: /admin/staff |
| 2 | 11-36 Двойное «Оплачено»: книги пришли один раз | ❌ упал | 4.5 с | [02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Счёт № 1 уже был отмечен. Второй раз ничего не добавилось. Центры Заявки Счета Печать Обращения Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счетов в ожи |
| 3 | 11-36 Двойное «Изменить баланс»: один раз | ❌ упал | 3.7 с | [03-11-36-dvoynoe-izmenit-balans-odin-raz-upal](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Готово: прибавили 2 книги. Центры Заявки Счета Печать Обращения Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счет |
| 4 | Книга оплачена | ✅ прошёл | 0.1 с |  |  |
| 5 | 11-36 Двойное «Вернуть»: деньги вернулись один раз | ✅ прошёл | 65.4 с | [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi.jpg) [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-ves](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-ves.jpg) | заказ: refunded, возвращено 14900 из 14900; КНИГА СЕМЬИ · АДМИНКА Семьи Пульт ИИ Все Сами (/start) Центры ☐ скрыть демо Семьи — под псевдонимом (тот же «fam-…», что в боте), без имён и ссылок. Имя, ссылки; строк возврата всего: 1 |
| 6 | 11-36 Двойное «Перевести АКНЦ на баланс» | ✅ прошёл | 4.1 с | [06-11-36-dvoynoe-perevesti-aknc-na-balans](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/06-11-36-dvoynoe-perevesti-aknc-na-balans.jpg) [06-11-36-dvoynoe-perevesti-aknc-na-balans-ves](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/06-11-36-dvoynoe-perevesti-aknc-na-balans-ves.jpg) | на балансе АКНЦ: 10; КНИГА СЕМЬИ · СУПЕРАДМИНКА АКНЦ ← Пульт АКНЦ уже на балансе. Второй раз книги не прибавились. Центры Заявки Счета Печать Обращения Работает Книг 0 Передано семь |
| 7 | 11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено | ✅ прошёл | 3.7 с | [07-11-53-kod-superadmina-starshe-10-minut-p](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st/07-11-53-kod-superadmina-starshe-10-minut-p.jpg) | адрес: /admin/centers/invoices; КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Подтвердите вход: войдите кодом ещё раз (/login?next=/admin/centers/invoices) — код действует 10 минут. Центры Заявки Счета Печать Обращения Ждут оплат |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ❌ Суперадмин: деньги дважды и старый код — iPad, вертикально, попытка 2

Роль: суперадмин · папка `ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ✅ прошёл | 1.6 с |  | после «Сохранить»: /admin/staff |
| 2 | 11-36 Двойное «Оплачено»: книги пришли один раз | ❌ упал | 20.1 с | [02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal.jpg) |  |
| 3 | 11-36 Двойное «Изменить баланс»: один раз | ❌ упал | 20.1 с | [03-11-36-dvoynoe-izmenit-balans-odin-raz-upal](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal.jpg) |  |
| 4 | Книга оплачена | ✅ прошёл | 0.1 с |  |  |
| 5 | 11-36 Двойное «Вернуть»: деньги вернулись один раз | ❌ упал | 20.1 с | [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-upal](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-upal.jpg) |  |
| 6 | 11-36 Двойное «Перевести АКНЦ на баланс» | ✅ прошёл | 0.1 с | [06-11-36-dvoynoe-perevesti-aknc-na-balans](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/06-11-36-dvoynoe-perevesti-aknc-na-balans.jpg) | кнопки нет: АКНЦ на этом стенде уже на балансе |
| 7 | 11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено | ❌ упал | 20.1 с | [07-11-53-kod-superadmina-starshe-10-minut-p-upal](ipad/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/07-11-53-kod-superadmina-starshe-10-minut-p-upal.jpg) |  |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ❌ Суперадмин: деньги дважды и старый код — iPhone, вертикально

Роль: суперадмин · папка `iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ✅ прошёл | 2.1 с |  | после «Сохранить»: /admin/staff |
| 2 | 11-36 Двойное «Оплачено»: книги пришли один раз | ❌ упал | 4.6 с | [02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal.jpg) [02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal-ves](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal-ves.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Счёт № 1 уже был отмечен. Второй раз ничего не добавилось. Центры Заявки Счета Печать Обращения Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счетов в ожи |
| 3 | 11-36 Двойное «Изменить баланс»: один раз | ❌ упал | 3.6 с | [03-11-36-dvoynoe-izmenit-balans-odin-raz-upal](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal.jpg) [03-11-36-dvoynoe-izmenit-balans-odin-raz-upal-ves](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal-ves.jpg) | КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Готово: прибавили 2 книги. Центры Заявки Счета Печать Обращения Ждут оплаты Отмечайте, когда деньги пришли на счёт. Понадобится свежий вход кодом. Счет |
| 4 | Книга оплачена | ✅ прошёл | 0.1 с |  |  |
| 5 | 11-36 Двойное «Вернуть»: деньги вернулись один раз | ✅ прошёл | 65.4 с | [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi.jpg) [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-ves](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-ves.jpg) | заказ: refunded, возвращено 14900 из 14900; КНИГА СЕМЬИ · АДМИНКА Семьи Пульт ИИ Все Сами (/start) Центры ☐ скрыть демо Семьи — под псевдонимом (тот же «fam-…», что в боте), без имён и ссылок. Имя, ссылки; строк возврата всего: 1 |
| 6 | 11-36 Двойное «Перевести АКНЦ на баланс» | ✅ прошёл | 4.1 с | [06-11-36-dvoynoe-perevesti-aknc-na-balans](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/06-11-36-dvoynoe-perevesti-aknc-na-balans.jpg) [06-11-36-dvoynoe-perevesti-aknc-na-balans-ves](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/06-11-36-dvoynoe-perevesti-aknc-na-balans-ves.jpg) | на балансе АКНЦ: 10; КНИГА СЕМЬИ · СУПЕРАДМИНКА АКНЦ ← Пульт АКНЦ уже на балансе. Второй раз книги не прибавились. Центры Заявки Счета Печать Обращения Работает Книг 0 Передано семь |
| 7 | 11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено | ✅ прошёл | 3.6 с | [07-11-53-kod-superadmina-starshe-10-minut-p](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/07-11-53-kod-superadmina-starshe-10-minut-p.jpg) [07-11-53-kod-superadmina-starshe-10-minut-p-ves](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st/07-11-53-kod-superadmina-starshe-10-minut-p-ves.jpg) | адрес: /admin/centers/invoices; КНИГА СЕМЬИ · СУПЕРАДМИНКА Счета центров ← Пульт Подтвердите вход: войдите кодом ещё раз (/login?next=/admin/centers/invoices) — код действует 10 минут. Центры Заявки Счета Печать Обращения Ждут оплат |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ❌ Суперадмин: деньги дважды и старый код — iPhone, вертикально, попытка 2

Роль: суперадмин · папка `iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин заведён и вошёл | ✅ прошёл | 1.8 с |  | после «Сохранить»: /admin/staff |
| 2 | 11-36 Двойное «Оплачено»: книги пришли один раз | ❌ упал | 20.2 с | [02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/02-11-36-dvoynoe-oplacheno-knigi-prishli-od-upal.jpg) |  |
| 3 | 11-36 Двойное «Изменить баланс»: один раз | ❌ упал | 20.1 с | [03-11-36-dvoynoe-izmenit-balans-odin-raz-upal](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/03-11-36-dvoynoe-izmenit-balans-odin-raz-upal.jpg) |  |
| 4 | Книга оплачена | ✅ прошёл | 0.0 с |  |  |
| 5 | 11-36 Двойное «Вернуть»: деньги вернулись один раз | ❌ упал | 20.1 с | [05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-upal](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/05-11-36-dvoynoe-vernut-den-gi-vernulis-odi-upal.jpg) |  |
| 6 | 11-36 Двойное «Перевести АКНЦ на баланс» | ✅ прошёл | 0.1 с | [06-11-36-dvoynoe-perevesti-aknc-na-balans](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/06-11-36-dvoynoe-perevesti-aknc-na-balans.jpg) | кнопки нет: АКНЦ на этом стенде уже на балансе |
| 7 | 11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено | ❌ упал | 20.1 с | [07-11-53-kod-superadmina-starshe-10-minut-p-upal](iphone/b32-admin-superadmin-den-gi-dvazhdy-i-st-popytka-2/07-11-53-kod-superadmina-starshe-10-minut-p-upal.jpg) |  |
