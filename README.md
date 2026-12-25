# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51862936639
- **Место:** mock
- **Версия продукта:** 0f2409d
- **Сценарии с ветки:** z6/fk2-progon-3
- **Сценарий × устройство:** 34, прошло 32, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | android | 5. 7-82 Верная запись | expect(received).toBe(expected) // Object.is equality Expected: "added" Received: "bad_day" | android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-upal.jpg |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | android | 6. 7-82 Планшет видит только имя | expect(locator).toContainText(expected) failed Locator: getByTestId('kiosk-expected') Expected substring: "Гостев" Timeout: 20000ms Error: element(s) not found Call log: | android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/06-7-82-planshet-vidit-tol-ko-imya-upal.jpg |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | android | 7. 7-83 «Перенести» на другой день | locator.click: Test ended. Call log: - waiting for getByTestId('elder-row').locator('details').first().locator('summary')  | нет |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | android | 8. 7-83 «Не пришёл» и «Записан» | page.goto: Target page, context or browser has been closed | нет |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | android | 9. 7-83 «Удалить» → «Да, удалить» | locator.click: Target page, context or browser has been closed | нет |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | ipad-land | 5. 7-82 Верная запись | expect(received).toBe(expected) // Object.is equality Expected: "added" Received: "bad_day" | ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-upal.jpg |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | ipad-land | 6. 7-82 Планшет видит только имя | expect(locator).toContainText(expected) failed Locator: getByTestId('kiosk-expected') Expected substring: "Гостев" Timeout: 20000ms Error: element(s) not found Call log: | ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/06-7-82-planshet-vidit-tol-ko-imya-upal.jpg |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | ipad-land | 7. 7-83 «Перенести» на другой день | locator.click: Test ended. Call log: - waiting for getByTestId('elder-row').locator('details').first().locator('summary')  | нет |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | ipad-land | 8. 7-83 «Не пришёл» и «Записан» | page.goto: Target page, context or browser has been closed | нет |
| 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы | ipad-land | 9. 7-83 «Удалить» → «Да, удалить» | locator.click: Target page, context or browser has been closed | нет |

## Все шаги

### ✅ 10-65, 10-71 Оператор и PIN: деньги центра — Телефон Android, вертикально

Роль: оператор · папка `android/b33-c-lyudi-10-65-10-71-operator-i-pin-den`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оператор видит счёт без кнопки оплаты | ✅ прошёл | 0.1 с | [01-operator-vidit-schet-bez-knopki-oplaty](android/b33-c-lyudi-10-65-10-71-operator-i-pin-den/01-operator-vidit-schet-bez-knopki-oplaty.jpg) |  |
| 2 | Оператор: карточка АКНЦ, перевод на баланс | ✅ прошёл | 2.4 с | [02-operator-kartochka-aknc-perevod-na-balan](android/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan.jpg) [02-operator-kartochka-aknc-perevod-na-balan-ves](android/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan-ves.jpg) | блок перевода у оператора: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |
| 3 | По запасному PIN: «Оплачено» не проходит | ✅ прошёл | 2.7 с | [03-po-zapasnomu-pin-oplacheno-ne-prohodit](android/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit.jpg) [03-po-zapasnomu-pin-oplacheno-ne-prohodit-ves](android/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit-ves.jpg) | кнопка оплаты по PIN видна: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |

### ✅ 10-65, 10-71 Оператор и PIN: деньги центра — iPad, горизонтально

Роль: оператор · папка `ipad-land/b33-c-lyudi-10-65-10-71-operator-i-pin-den`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оператор видит счёт без кнопки оплаты | ✅ прошёл | 0.2 с | [01-operator-vidit-schet-bez-knopki-oplaty](ipad-land/b33-c-lyudi-10-65-10-71-operator-i-pin-den/01-operator-vidit-schet-bez-knopki-oplaty.jpg) |  |
| 2 | Оператор: карточка АКНЦ, перевод на баланс | ✅ прошёл | 2.2 с | [02-operator-kartochka-aknc-perevod-na-balan](ipad-land/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan.jpg) [02-operator-kartochka-aknc-perevod-na-balan-ves](ipad-land/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan-ves.jpg) | блок перевода у оператора: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |
| 3 | По запасному PIN: «Оплачено» не проходит | ✅ прошёл | 2.7 с | [03-po-zapasnomu-pin-oplacheno-ne-prohodit](ipad-land/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit.jpg) [03-po-zapasnomu-pin-oplacheno-ne-prohodit-ves](ipad-land/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit-ves.jpg) | кнопка оплаты по PIN видна: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |

### ✅ 7-14, 7-15, 7-16 Кабинет АКНЦ по общему PIN — Телефон Android, вертикально

Роль: PIN-центр · папка `android/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес АКНЦ без входа | ✅ прошёл | 0.3 с | [01-adres-aknc-bez-vhoda](android/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/01-adres-aknc-bez-vhoda.jpg) |  |
| 2 | Пять неверных PIN подряд | ✅ прошёл | 6.7 с | [02-pyat-nevernyh-pin-podryad](android/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/02-pyat-nevernyh-pin-podryad.jpg) | ответы на неверный PIN: 401, 401, 401, 401, 429, 429; верный PIN во время паузы: 429 |
| 3 | Верный PIN с другого места | ✅ прошёл | 0.6 с | [03-vernyy-pin-s-drugogo-mesta](android/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta.jpg) [03-vernyy-pin-s-drugogo-mesta-ves](android/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta-ves.jpg) |  |
| 4 | 7-14 «Выйти» из кабинета АКНЦ | ✅ прошёл | 1.6 с | [04-7-14-vyyti-iz-kabineta-aknc](android/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/04-7-14-vyyti-iz-kabineta-aknc.jpg) | после выхода: /center/aknc |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 7-14, 7-15, 7-16 Кабинет АКНЦ по общему PIN — iPad, горизонтально

Роль: PIN-центр · папка `ipad-land/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес АКНЦ без входа | ✅ прошёл | 0.1 с | [01-adres-aknc-bez-vhoda](ipad-land/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/01-adres-aknc-bez-vhoda.jpg) |  |
| 2 | Пять неверных PIN подряд | ✅ прошёл | 6.7 с | [02-pyat-nevernyh-pin-podryad](ipad-land/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/02-pyat-nevernyh-pin-podryad.jpg) | ответы на неверный PIN: 401, 401, 401, 401, 429, 429; верный PIN во время паузы: 429 |
| 3 | Верный PIN с другого места | ✅ прошёл | 0.8 с | [03-vernyy-pin-s-drugogo-mesta](ipad-land/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta.jpg) [03-vernyy-pin-s-drugogo-mesta-ves](ipad-land/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta-ves.jpg) |  |
| 4 | 7-14 «Выйти» из кабинета АКНЦ | ✅ прошёл | 1.6 с | [04-7-14-vyyti-iz-kabineta-aknc](ipad-land/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/04-7-14-vyyti-iz-kabineta-aknc.jpg) | после выхода: /center/aknc |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 7-18, 7-76 Сотрудник: что открыто и что закрыто — Телефон Android, вертикально

Роль: сотрудник · папка `android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сводка глазами сотрудника | ✅ прошёл | 0.1 с | [01-svodka-glazami-sotrudnika](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/01-svodka-glazami-sotrudnika.jpg) |  |
| 2 | Закрытые разделы по прямому адресу | ✅ прошёл | 1.5 с | [02-zakrytye-razdely-po-pryamomu-adresu](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/02-zakrytye-razdely-po-pryamomu-adresu.jpg) | /center: 200; /center/books: 200; /center/elders: 200; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 200; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/books/9146516b…/erase: 404 |
| 3 | Сотрудник: Книги | ✅ прошёл | 0.1 с | [03-sotrudnik-knigi](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/03-sotrudnik-knigi.jpg) |  |
| 4 | Сотрудник: Старейшины | ✅ прошёл | 0.1 с | [04-sotrudnik-stareyshiny](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny.jpg) [04-sotrudnik-stareyshiny-ves](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny-ves.jpg) |  |
| 5 | Сотрудник: Архив | ✅ прошёл | 0.1 с | [05-sotrudnik-arhiv](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/05-sotrudnik-arhiv.jpg) [05-sotrudnik-arhiv-ves](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/05-sotrudnik-arhiv-ves.jpg) |  |
| 6 | Сотрудник: Волонтёры | ✅ прошёл | 0.0 с | [06-sotrudnik-volontery](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/06-sotrudnik-volontery.jpg) |  |
| 7 | Сотрудник: Статистика | ✅ прошёл | 0.1 с | [07-sotrudnik-statistika](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika.jpg) [07-sotrudnik-statistika-ves](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika-ves.jpg) |  |
| 8 | Сотрудник: Помощь | ✅ прошёл | 0.1 с | [08-sotrudnik-pomosch](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/08-sotrudnik-pomosch.jpg) [08-sotrudnik-pomosch-ves](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/08-sotrudnik-pomosch-ves.jpg) |  |
| 9 | Карточка книги у сотрудника: удаления нет | ✅ прошёл | 0.1 с | [09-kartochka-knigi-u-sotrudnika-udaleniya-n](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n.jpg) [09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves](android/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-18, 7-76 Сотрудник: что открыто и что закрыто — iPad, горизонтально

Роль: сотрудник · папка `ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сводка глазами сотрудника | ✅ прошёл | 0.1 с | [01-svodka-glazami-sotrudnika](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/01-svodka-glazami-sotrudnika.jpg) |  |
| 2 | Закрытые разделы по прямому адресу | ✅ прошёл | 2.1 с | [02-zakrytye-razdely-po-pryamomu-adresu](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/02-zakrytye-razdely-po-pryamomu-adresu.jpg) | /center: 200; /center/books: 200; /center/elders: 200; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 200; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/books/fcba25b2…/erase: 404 |
| 3 | Сотрудник: Книги | ✅ прошёл | 0.1 с | [03-sotrudnik-knigi](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/03-sotrudnik-knigi.jpg) |  |
| 4 | Сотрудник: Старейшины | ✅ прошёл | 0.1 с | [04-sotrudnik-stareyshiny](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny.jpg) [04-sotrudnik-stareyshiny-ves](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny-ves.jpg) |  |
| 5 | Сотрудник: Архив | ✅ прошёл | 0.1 с | [05-sotrudnik-arhiv](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/05-sotrudnik-arhiv.jpg) |  |
| 6 | Сотрудник: Волонтёры | ✅ прошёл | 0.2 с | [06-sotrudnik-volontery](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/06-sotrudnik-volontery.jpg) |  |
| 7 | Сотрудник: Статистика | ✅ прошёл | 0.1 с | [07-sotrudnik-statistika](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika.jpg) [07-sotrudnik-statistika-ves](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika-ves.jpg) |  |
| 8 | Сотрудник: Помощь | ✅ прошёл | 0.1 с | [08-sotrudnik-pomosch](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/08-sotrudnik-pomosch.jpg) [08-sotrudnik-pomosch-ves](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/08-sotrudnik-pomosch-ves.jpg) |  |
| 9 | Карточка книги у сотрудника: удаления нет | ✅ прошёл | 0.2 с | [09-kartochka-knigi-u-sotrudnika-udaleniya-n](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n.jpg) [09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves](ipad-land/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-19 Общий PIN АКНЦ: новые разделы закрыты — Телефон Android, вертикально

Роль: PIN-центр · папка `android/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Войти по общему PIN | ✅ прошёл | 0.7 с | [01-voyti-po-obschemu-pin](android/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin.jpg) [01-voyti-po-obschemu-pin-ves](android/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin-ves.jpg) |  |
| 2 | Прямые адреса новых разделов | ✅ прошёл | 1.6 с | [02-pryamye-adresa-novyh-razdelov](android/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov.jpg) [02-pryamye-adresa-novyh-razdelov-ves](android/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov-ves.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 404; /center/help: 404; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/families: 200; /center/setup: 200 |
| 3 | PIN: Сводка | ✅ прошёл | 0.1 с | [03-pin-svodka](android/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka.jpg) [03-pin-svodka-ves](android/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka-ves.jpg) |  |
| 4 | PIN: Семьи | ✅ прошёл | 0.1 с | [04-pin-sem-i](android/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/04-pin-sem-i.jpg) |  |
| 5 | PIN: Архив | ✅ прошёл | 0.1 с | [05-pin-arhiv](android/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv.jpg) [05-pin-arhiv-ves](android/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv-ves.jpg) |  |
| 6 | PIN: Волонтёры | ✅ прошёл | 0.1 с | [06-pin-volontery](android/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/06-pin-volontery.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-19 Общий PIN АКНЦ: новые разделы закрыты — iPad, горизонтально

Роль: PIN-центр · папка `ipad-land/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Войти по общему PIN | ✅ прошёл | 1.0 с | [01-voyti-po-obschemu-pin](ipad-land/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin.jpg) [01-voyti-po-obschemu-pin-ves](ipad-land/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin-ves.jpg) |  |
| 2 | Прямые адреса новых разделов | ✅ прошёл | 2.1 с | [02-pryamye-adresa-novyh-razdelov](ipad-land/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov.jpg) [02-pryamye-adresa-novyh-razdelov-ves](ipad-land/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov-ves.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 404; /center/help: 404; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/families: 200; /center/setup: 200 |
| 3 | PIN: Сводка | ✅ прошёл | 0.1 с | [03-pin-svodka](ipad-land/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka.jpg) [03-pin-svodka-ves](ipad-land/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka-ves.jpg) |  |
| 4 | PIN: Семьи | ✅ прошёл | 0.1 с | [04-pin-sem-i](ipad-land/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/04-pin-sem-i.jpg) |  |
| 5 | PIN: Архив | ✅ прошёл | 0.1 с | [05-pin-arhiv](ipad-land/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv.jpg) [05-pin-arhiv-ves](ipad-land/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv-ves.jpg) |  |
| 6 | PIN: Волонтёры | ✅ прошёл | 0.1 с | [06-pin-volontery](ipad-land/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/06-pin-volontery.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-20…7-23 Команда в кабинете центра — Телефон Android, вертикально

Роль: админ-режим · папка `android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин открывает центр в админке | ✅ прошёл | 0.1 с | [01-superadmin-otkryvaet-centr-v-adminke](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/01-superadmin-otkryvaet-centr-v-adminke.jpg) [01-superadmin-otkryvaet-centr-v-adminke-ves](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/01-superadmin-otkryvaet-centr-v-adminke-ves.jpg) |  |
| 2 | «Открыть кабинет центра» | ✅ прошёл | 0.2 с | [02-otkryt-kabinet-centra](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/02-otkryt-kabinet-centra.jpg) [02-otkryt-kabinet-centra-ves](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/02-otkryt-kabinet-centra-ves.jpg) |  |
| 3 | 7-21 Что открыто команде | ✅ прошёл | 2.5 с | [03-7-21-chto-otkryto-komande](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/03-7-21-chto-otkryto-komande.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 404; /center/volunteers: 200; /center/tablets: 200; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 404; /center/settings: 200; /center/settings/brand: 200; /center/settings/people: 200; /center/settings/log: 200; /center/settings/leave: 404; /center/families: 200; /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/erase: 404; имя рассказчика или почта видны на: нигде |
| 4 | Команда: семьи | ✅ прошёл | 0.1 с | [04-komanda-sem-i](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/04-komanda-sem-i.jpg) |  |
| 5 | Команда: сотрудники | ✅ прошёл | 0.1 с | [05-komanda-sotrudniki](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/05-komanda-sotrudniki.jpg) [05-komanda-sotrudniki-ves](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/05-komanda-sotrudniki-ves.jpg) |  |
| 6 | Команда: журнал | ✅ прошёл | 0.1 с | [06-komanda-zhurnal](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/06-komanda-zhurnal.jpg) |  |
| 7 | 7-23 Суперадмин приглашает руководителя: письмо прежнему | ✅ прошёл | 0.3 с | [07-7-23-superadmin-priglashaet-rukovoditely](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely.jpg) [07-7-23-superadmin-priglashaet-rukovoditely-ves](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely-ves.jpg) | ответ: sent; письма прежнему руководителю: [mail] console login_code \| [mail] console center_mail; приглашённому: [mail] console center_mail |
| 8 | 7-23 Код старше 10 минут: форма просит код | ✅ прошёл | 0.1 с | [08-7-23-kod-starshe-10-minut-forma-prosit-k](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/08-7-23-kod-starshe-10-minut-forma-prosit-k.jpg) [08-7-23-kod-starshe-10-minut-forma-prosit-k-ves](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/08-7-23-kod-starshe-10-minut-forma-prosit-k-ves.jpg) |  |
| 9 | 7-20 «Выйти» возвращает в админку | ✅ прошёл | 0.3 с | [09-7-20-vyyti-vozvraschaet-v-adminku](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/09-7-20-vyyti-vozvraschaet-v-adminku.jpg) [09-7-20-vyyti-vozvraschaet-v-adminku-ves](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/09-7-20-vyyti-vozvraschaet-v-adminku-ves.jpg) |  |
| 10 | 7-20 Вход и выход видны центру в журнале | ✅ прошёл | 0.2 с | [10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal.jpg) | Команда вышла из кабинета Команда memoroots · 26 декабря в 04:20 Приглашён сотрудник Команда memoroots · 26 декабря в 04:20 Команда открыла кабинет Команда memoroots · 26 декабря в 04:20 Начата книга Волонтёр · 26 декабря в 04:20 |
| 11 | 7-22 Оператор: сотрудники и журнал закрыты | ✅ прошёл | 0.5 с | [11-7-22-operator-sotrudniki-i-zhurnal-zakry](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/11-7-22-operator-sotrudniki-i-zhurnal-zakry.jpg) | сотрудники 404, журнал 404 |
| 12 | 7-22, 10-60 Лаборатория центры не открывает | ✅ прошёл | 0.4 с | [12-7-22-10-60-laboratoriya-centry-ne-otkryv](android/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/12-7-22-10-60-laboratoriya-centry-ne-otkryv.jpg) | 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-20…7-23 Команда в кабинете центра — iPad, горизонтально

Роль: админ-режим · папка `ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин открывает центр в админке | ✅ прошёл | 0.2 с | [01-superadmin-otkryvaet-centr-v-adminke](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/01-superadmin-otkryvaet-centr-v-adminke.jpg) [01-superadmin-otkryvaet-centr-v-adminke-ves](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/01-superadmin-otkryvaet-centr-v-adminke-ves.jpg) |  |
| 2 | «Открыть кабинет центра» | ✅ прошёл | 0.2 с | [02-otkryt-kabinet-centra](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/02-otkryt-kabinet-centra.jpg) |  |
| 3 | 7-21 Что открыто команде | ✅ прошёл | 3.6 с | [03-7-21-chto-otkryto-komande](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/03-7-21-chto-otkryto-komande.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 404; /center/volunteers: 200; /center/tablets: 200; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 404; /center/settings: 200; /center/settings/brand: 200; /center/settings/people: 200; /center/settings/log: 200; /center/settings/leave: 404; /center/families: 200; /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/erase: 404; имя рассказчика или почта видны на: нигде |
| 4 | Команда: семьи | ✅ прошёл | 0.1 с | [04-komanda-sem-i](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/04-komanda-sem-i.jpg) |  |
| 5 | Команда: сотрудники | ✅ прошёл | 0.1 с | [05-komanda-sotrudniki](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/05-komanda-sotrudniki.jpg) [05-komanda-sotrudniki-ves](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/05-komanda-sotrudniki-ves.jpg) |  |
| 6 | Команда: журнал | ✅ прошёл | 0.1 с | [06-komanda-zhurnal](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/06-komanda-zhurnal.jpg) |  |
| 7 | 7-23 Суперадмин приглашает руководителя: письмо прежнему | ✅ прошёл | 0.3 с | [07-7-23-superadmin-priglashaet-rukovoditely](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely.jpg) [07-7-23-superadmin-priglashaet-rukovoditely-ves](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely-ves.jpg) | ответ: sent; письма прежнему руководителю: [mail] console login_code \| [mail] console center_mail; приглашённому: [mail] console center_mail |
| 8 | 7-23 Код старше 10 минут: форма просит код | ✅ прошёл | 0.1 с | [08-7-23-kod-starshe-10-minut-forma-prosit-k](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/08-7-23-kod-starshe-10-minut-forma-prosit-k.jpg) [08-7-23-kod-starshe-10-minut-forma-prosit-k-ves](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/08-7-23-kod-starshe-10-minut-forma-prosit-k-ves.jpg) |  |
| 9 | 7-20 «Выйти» возвращает в админку | ✅ прошёл | 0.3 с | [09-7-20-vyyti-vozvraschaet-v-adminku](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/09-7-20-vyyti-vozvraschaet-v-adminku.jpg) [09-7-20-vyyti-vozvraschaet-v-adminku-ves](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/09-7-20-vyyti-vozvraschaet-v-adminku-ves.jpg) |  |
| 10 | 7-20 Вход и выход видны центру в журнале | ✅ прошёл | 0.3 с | [10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal.jpg) | Команда вышла из кабинета Команда memoroots · 26 декабря в 04:20 Приглашён сотрудник Команда memoroots · 26 декабря в 04:19 Команда открыла кабинет Команда memoroots · 26 декабря в 04:19 Начата книга Волонтёр · 26 декабря в 04:19 |
| 11 | 7-22 Оператор: сотрудники и журнал закрыты | ✅ прошёл | 0.7 с | [11-7-22-operator-sotrudniki-i-zhurnal-zakry](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/11-7-22-operator-sotrudniki-i-zhurnal-zakry.jpg) | сотрудники 404, журнал 404 |
| 12 | 7-22, 10-60 Лаборатория центры не открывает | ✅ прошёл | 0.6 с | [12-7-22-10-60-laboratoriya-centry-ne-otkryv](ipad-land/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/12-7-22-10-60-laboratoriya-centry-ne-otkryv.jpg) | 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-25, 7-26 Чужой центр и ручки без права — Телефон Android, вертикально

Роль: руководитель, сотрудник · папка `android/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В центре Б: вопрос, счёт и карточка | ✅ прошёл | 2.9 с | [01-v-centre-b-vopros-schet-i-kartochka](android/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka.jpg) [01-v-centre-b-vopros-schet-i-kartochka-ves](android/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka-ves.jpg) |  |
| 2 | Руководителю А чужие адреса закрыты | ✅ прошёл | 1.2 с | [02-rukovoditelyu-a-chuzhie-adresa-zakryty](android/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/02-rukovoditelyu-a-chuzhie-adresa-zakryty.jpg) | /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/second: 404; /center/books/<книга>/extras/audio: 404; /center/books/<книга>/erase: 404; /center/help/<id>: 404; /center/print/new?book=<книга>: 200; /api/center/invoices/<id>/pdf: 404; /api/center/handover/<книга>: 404 |
| 3 | Подставить чужой центр в cookie: остаётся свой | ✅ прошёл | 0.1 с | [03-podstavit-chuzhoy-centr-v-cookie-ostaets](android/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/03-podstavit-chuzhoy-centr-v-cookie-ostaets.jpg) | cookie с центром: нет |
| 4 | Ручки: гость, сотрудник, руководитель | ✅ прошёл | 0.9 с | [04-ruchki-gost-sotrudnik-rukovoditel](android/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/04-ruchki-gost-sotrudnik-rukovoditel.jpg) | /api/center/summary: гость 401, сотрудник 200, руководитель 200; /api/center/stats: гость 401, сотрудник 200, руководитель 200; /api/center/volunteers: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 200; /api/center/handover/<id>: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 404 |
| 5 | 7-24 Планшет центра кабинет не открывает | ✅ прошёл | 0.3 с | [05-7-24-planshet-centra-kabinet-ne-otkryvae](android/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/05-7-24-planshet-centra-kabinet-ne-otkryvae.jpg) | ручки с планшета: 401, 401, 401 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-25, 7-26 Чужой центр и ручки без права — iPad, горизонтально

Роль: руководитель, сотрудник · папка `ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В центре Б: вопрос, счёт и карточка | ✅ прошёл | 3.1 с | [01-v-centre-b-vopros-schet-i-kartochka](ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka.jpg) [01-v-centre-b-vopros-schet-i-kartochka-ves](ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka-ves.jpg) |  |
| 2 | Руководителю А чужие адреса закрыты | ✅ прошёл | 1.4 с | [02-rukovoditelyu-a-chuzhie-adresa-zakryty](ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/02-rukovoditelyu-a-chuzhie-adresa-zakryty.jpg) | /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/second: 404; /center/books/<книга>/extras/audio: 404; /center/books/<книга>/erase: 404; /center/help/<id>: 404; /center/print/new?book=<книга>: 200; /api/center/invoices/<id>/pdf: 404; /api/center/handover/<книга>: 404 |
| 3 | Подставить чужой центр в cookie: остаётся свой | ✅ прошёл | 0.2 с | [03-podstavit-chuzhoy-centr-v-cookie-ostaets](ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/03-podstavit-chuzhoy-centr-v-cookie-ostaets.jpg) | cookie с центром: нет |
| 4 | Ручки: гость, сотрудник, руководитель | ✅ прошёл | 1.3 с | [04-ruchki-gost-sotrudnik-rukovoditel](ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/04-ruchki-gost-sotrudnik-rukovoditel.jpg) | /api/center/summary: гость 401, сотрудник 200, руководитель 200; /api/center/stats: гость 401, сотрудник 200, руководитель 200; /api/center/volunteers: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 200; /api/center/handover/<id>: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 404 |
| 5 | 7-24 Планшет центра кабинет не открывает | ✅ прошёл | 0.3 с | [05-7-24-planshet-centra-kabinet-ne-otkryvae](ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/05-7-24-planshet-centra-kabinet-ne-otkryvae.jpg) | ручки с планшета: 401, 401, 401 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-31, 7-32 Оформление и логотип — Телефон Android, вертикально

Роль: руководитель · папка `android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-31 Экран оформления | ✅ прошёл | 0.1 с | [01-7-31-ekran-oformleniya](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/01-7-31-ekran-oformleniya.jpg) [01-7-31-ekran-oformleniya-ves](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/01-7-31-ekran-oformleniya-ves.jpg) |  |
| 2 | 7-31 Цвет, языки, наборы, приветствие: предпросмотр | ✅ прошёл | 0.2 с | [02-7-31-cvet-yazyki-nabory-privetstvie-pred](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/02-7-31-cvet-yazyki-nabory-privetstvie-pred.jpg) [02-7-31-cvet-yazyki-nabory-privetstvie-pred-ves](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/02-7-31-cvet-yazyki-nabory-privetstvie-pred-ves.jpg) | наборы: Корё-сарам, Казахские, Украинские, Турецкие |
| 3 | 7-31 «Сохранить» и вид на планшете | ✅ прошёл | 0.7 с | [03-7-31-sohranit-i-vid-na-planshete](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/03-7-31-sohranit-i-vid-na-planshete.jpg) [03-7-31-sohranit-i-vid-na-planshete-ves](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/03-7-31-sohranit-i-vid-na-planshete-ves.jpg) | ответ ?r=saved |
| 4 | Планшет в новом оформлении | ✅ прошёл | 0.0 с | [04-planshet-v-novom-oformlenii](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/04-planshet-v-novom-oformlenii.jpg) [04-planshet-v-novom-oformlenii-ves](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/04-planshet-v-novom-oformlenii-ves.jpg) |  |
| 5 | 7-31 Без единого языка сохранить нельзя | ✅ прошёл | 0.4 с | [05-7-31-bez-edinogo-yazyka-sohranit-nel-zya](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/05-7-31-bez-edinogo-yazyka-sohranit-nel-zya.jpg) [05-7-31-bez-edinogo-yazyka-sohranit-nel-zya-ves](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/05-7-31-bez-edinogo-yazyka-sohranit-nel-zya-ves.jpg) | ошибка: «Отметьте хотя бы один язык.»; приветствие в поле: «Здравствуйте! Рады вам в нашем центре» |
| 6 | 7-32 PNG принят | ✅ прошёл | 4.0 с | [06-7-32-png-prinyat](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/06-7-32-png-prinyat.jpg) [06-7-32-png-prinyat-ves](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/06-7-32-png-prinyat-ves.jpg) | logo.png, 2 КБ: без ошибки; логотип в предпросмотре: 1 |
| 7 | 8-31 Логотип на планшете | ✅ прошёл | 0.0 с | [07-8-31-logotip-na-planshete](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/07-8-31-logotip-na-planshete.jpg) [07-8-31-logotip-na-planshete-ves](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/07-8-31-logotip-na-planshete-ves.jpg) |  |
| 8 | 7-32 JPEG принят | ✅ прошёл | 3.5 с | [08-7-32-jpeg-prinyat](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/08-7-32-jpeg-prinyat.jpg) [08-7-32-jpeg-prinyat-ves](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/08-7-32-jpeg-prinyat-ves.jpg) | logo.jpg, 1 КБ: без ошибки; логотип в предпросмотре: 1 |
| 9 | 7-32 SVG отклонён | ✅ прошёл | 3.4 с | [09-7-32-svg-otklonen](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/09-7-32-svg-otklonen.jpg) [09-7-32-svg-otklonen-ves](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/09-7-32-svg-otklonen-ves.jpg) | logo.svg, 0 КБ: ошибка «Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем.»; логотип в предпросмотре: 1 |
| 10 | 7-32 Файл больше 1 МБ отклонён | ✅ прошёл | 0.7 с | [10-7-32-fayl-bol-she-1-mb-otklonen](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/10-7-32-fayl-bol-she-1-mb-otklonen.jpg) [10-7-32-fayl-bol-she-1-mb-otklonen-ves](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/10-7-32-fayl-bol-she-1-mb-otklonen-ves.jpg) | кнопка неактивна; big.png, 1439 КБ: ошибка «Файл больше 1 МБ. Уменьшите картинку и загрузите ещё раз.»; логотип в предпросмотре: 1 |
| 11 | 7-32 «Убрать» логотип | ✅ прошёл | 2.4 с | [11-7-32-ubrat-logotip](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/11-7-32-ubrat-logotip.jpg) [11-7-32-ubrat-logotip-ves](android/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/11-7-32-ubrat-logotip-ves.jpg) |  |

### ✅ 7-31, 7-32 Оформление и логотип — iPad, горизонтально

Роль: руководитель · папка `ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-31 Экран оформления | ✅ прошёл | 0.2 с | [01-7-31-ekran-oformleniya](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/01-7-31-ekran-oformleniya.jpg) [01-7-31-ekran-oformleniya-ves](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/01-7-31-ekran-oformleniya-ves.jpg) |  |
| 2 | 7-31 Цвет, языки, наборы, приветствие: предпросмотр | ✅ прошёл | 0.2 с | [02-7-31-cvet-yazyki-nabory-privetstvie-pred](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/02-7-31-cvet-yazyki-nabory-privetstvie-pred.jpg) [02-7-31-cvet-yazyki-nabory-privetstvie-pred-ves](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/02-7-31-cvet-yazyki-nabory-privetstvie-pred-ves.jpg) | наборы: Корё-сарам, Казахские, Украинские, Турецкие |
| 3 | 7-31 «Сохранить» и вид на планшете | ✅ прошёл | 0.7 с | [03-7-31-sohranit-i-vid-na-planshete](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/03-7-31-sohranit-i-vid-na-planshete.jpg) [03-7-31-sohranit-i-vid-na-planshete-ves](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/03-7-31-sohranit-i-vid-na-planshete-ves.jpg) | ответ ?r=saved |
| 4 | Планшет в новом оформлении | ✅ прошёл | 0.0 с | [04-planshet-v-novom-oformlenii](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/04-planshet-v-novom-oformlenii.jpg) |  |
| 5 | 7-31 Без единого языка сохранить нельзя | ✅ прошёл | 0.5 с | [05-7-31-bez-edinogo-yazyka-sohranit-nel-zya](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/05-7-31-bez-edinogo-yazyka-sohranit-nel-zya.jpg) [05-7-31-bez-edinogo-yazyka-sohranit-nel-zya-ves](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/05-7-31-bez-edinogo-yazyka-sohranit-nel-zya-ves.jpg) | ошибка: «Отметьте хотя бы один язык.»; приветствие в поле: «Здравствуйте! Рады вам в нашем центре» |
| 6 | 7-32 PNG принят | ✅ прошёл | 3.9 с | [06-7-32-png-prinyat](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/06-7-32-png-prinyat.jpg) [06-7-32-png-prinyat-ves](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/06-7-32-png-prinyat-ves.jpg) | logo.png, 2 КБ: без ошибки; логотип в предпросмотре: 1 |
| 7 | 8-31 Логотип на планшете | ✅ прошёл | 0.0 с | [07-8-31-logotip-na-planshete](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/07-8-31-logotip-na-planshete.jpg) |  |
| 8 | 7-32 JPEG принят | ✅ прошёл | 3.6 с | [08-7-32-jpeg-prinyat](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/08-7-32-jpeg-prinyat.jpg) [08-7-32-jpeg-prinyat-ves](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/08-7-32-jpeg-prinyat-ves.jpg) | logo.jpg, 1 КБ: без ошибки; логотип в предпросмотре: 1 |
| 9 | 7-32 SVG отклонён | ✅ прошёл | 3.5 с | [09-7-32-svg-otklonen](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/09-7-32-svg-otklonen.jpg) [09-7-32-svg-otklonen-ves](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/09-7-32-svg-otklonen-ves.jpg) | logo.svg, 0 КБ: ошибка «Подойдёт только картинка PNG или JPEG. Другие файлы, в том числе SVG, не принимаем.»; логотип в предпросмотре: 1 |
| 10 | 7-32 Файл больше 1 МБ отклонён | ✅ прошёл | 0.6 с | [10-7-32-fayl-bol-she-1-mb-otklonen](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/10-7-32-fayl-bol-she-1-mb-otklonen.jpg) [10-7-32-fayl-bol-she-1-mb-otklonen-ves](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/10-7-32-fayl-bol-she-1-mb-otklonen-ves.jpg) | кнопка неактивна; big.png, 1439 КБ: ошибка «Файл больше 1 МБ. Уменьшите картинку и загрузите ещё раз.»; логотип в предпросмотре: 1 |
| 11 | 7-32 «Убрать» логотип | ✅ прошёл | 2.2 с | [11-7-32-ubrat-logotip](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/11-7-32-ubrat-logotip.jpg) [11-7-32-ubrat-logotip-ves](ipad-land/b33-c-prochee-7-31-7-32-oformlenie-i-logotip/11-7-32-ubrat-logotip-ves.jpg) |  |

### ✅ 7-34 Пригласить сотрудника и роль меняется — Телефон Android, вертикально

Роль: руководитель · папка `android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласить сотрудника по почте | ✅ прошёл | 0.5 с | [01-priglasit-sotrudnika-po-pochte](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte.jpg) [01-priglasit-sotrudnika-po-pochte-ves](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte-ves.jpg) | письма: [mail] console center_mail |
| 2 | Открыть приглашение без входа | ✅ прошёл | 0.1 с | [02-otkryt-priglashenie-bez-vhoda](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/02-otkryt-priglashenie-bez-vhoda.jpg) |  |
| 3 | Войти под той же почтой | ✅ прошёл | 0.5 с | [03-voyti-pod-toy-zhe-pochtoy](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/03-voyti-pod-toy-zhe-pochtoy.jpg) |  |
| 4 | Присоединиться | ✅ прошёл | 0.2 с | [04-prisoedinit-sya](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/04-prisoedinit-sya.jpg) |  |
| 5 | 7-35 Приглашение второй раз | ✅ прошёл | 0.1 с | [05-7-35-priglashenie-vtoroy-raz](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/05-7-35-priglashenie-vtoroy-raz.jpg) |  |
| 6 | 7-35 Приглашение под другой почтой | ✅ прошёл | 0.6 с | [06-7-35-priglashenie-pod-drugoy-pochtoy](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/06-7-35-priglashenie-pod-drugoy-pochtoy.jpg) |  |
| 7 | 7-35 Просроченное приглашение | ✅ прошёл | 0.5 с | [07-7-35-prosrochennoe-priglashenie](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/07-7-35-prosrochennoe-priglashenie.jpg) |  |
| 8 | 7-36 Отозвать приглашение | ✅ прошёл | 0.8 с | [08-7-36-otozvat-priglashenie](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie.jpg) [08-7-36-otozvat-priglashenie-ves](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie-ves.jpg) |  |
| 9 | 7-36 Единственного руководителя не понизить | ✅ прошёл | 0.4 с | [09-7-36-edinstvennogo-rukovoditelya-ne-poni](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni.jpg) [09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves.jpg) |  |
| 10 | 7-36 Единственного руководителя не убрать | ✅ прошёл | 0.7 с | [10-7-36-edinstvennogo-rukovoditelya-ne-ubra](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra.jpg) [10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves.jpg) |  |
| 11 | 7-36 Сделать сотрудника руководителем и обратно | ✅ прошёл | 0.9 с | [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o.jpg) [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves.jpg) |  |
| 12 | 7-36 Убрать сотрудника: кабинет закрылся сразу | ✅ прошёл | 0.7 с | [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya.jpg) [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves.jpg) |  |
| 13 | Человек без центра видит, что делать | ✅ прошёл | 0.1 с | [13-chelovek-bez-centra-vidit-chto-delat](android/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/13-chelovek-bez-centra-vidit-chto-delat.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-34 Пригласить сотрудника и роль меняется — iPad, горизонтально

Роль: руководитель · папка `ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласить сотрудника по почте | ✅ прошёл | 0.8 с | [01-priglasit-sotrudnika-po-pochte](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte.jpg) [01-priglasit-sotrudnika-po-pochte-ves](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte-ves.jpg) | письма: [mail] console center_mail |
| 2 | Открыть приглашение без входа | ✅ прошёл | 0.2 с | [02-otkryt-priglashenie-bez-vhoda](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/02-otkryt-priglashenie-bez-vhoda.jpg) |  |
| 3 | Войти под той же почтой | ✅ прошёл | 0.6 с | [03-voyti-pod-toy-zhe-pochtoy](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/03-voyti-pod-toy-zhe-pochtoy.jpg) |  |
| 4 | Присоединиться | ✅ прошёл | 0.2 с | [04-prisoedinit-sya](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/04-prisoedinit-sya.jpg) |  |
| 5 | 7-35 Приглашение второй раз | ✅ прошёл | 0.3 с | [05-7-35-priglashenie-vtoroy-raz](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/05-7-35-priglashenie-vtoroy-raz.jpg) |  |
| 6 | 7-35 Приглашение под другой почтой | ✅ прошёл | 1.0 с | [06-7-35-priglashenie-pod-drugoy-pochtoy](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/06-7-35-priglashenie-pod-drugoy-pochtoy.jpg) |  |
| 7 | 7-35 Просроченное приглашение | ✅ прошёл | 1.0 с | [07-7-35-prosrochennoe-priglashenie](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/07-7-35-prosrochennoe-priglashenie.jpg) |  |
| 8 | 7-36 Отозвать приглашение | ✅ прошёл | 1.0 с | [08-7-36-otozvat-priglashenie](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie.jpg) [08-7-36-otozvat-priglashenie-ves](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie-ves.jpg) |  |
| 9 | 7-36 Единственного руководителя не понизить | ✅ прошёл | 0.6 с | [09-7-36-edinstvennogo-rukovoditelya-ne-poni](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni.jpg) [09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves.jpg) |  |
| 10 | 7-36 Единственного руководителя не убрать | ✅ прошёл | 0.6 с | [10-7-36-edinstvennogo-rukovoditelya-ne-ubra](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra.jpg) [10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves.jpg) |  |
| 11 | 7-36 Сделать сотрудника руководителем и обратно | ✅ прошёл | 1.3 с | [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o.jpg) [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves.jpg) |  |
| 12 | 7-36 Убрать сотрудника: кабинет закрылся сразу | ✅ прошёл | 0.8 с | [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya.jpg) [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves.jpg) |  |
| 13 | Человек без центра видит, что делать | ✅ прошёл | 0.1 с | [13-chelovek-bez-centra-vidit-chto-delat](ipad-land/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/13-chelovek-bez-centra-vidit-chto-delat.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-37 Код старше 10 минут: сотрудники, удаление, закрытие — Телефон Android, вертикально

Роль: руководитель · папка `android/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сотрудники просят код | ✅ прошёл | 0.1 с | [01-sotrudniki-prosyat-kod](android/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/01-sotrudniki-prosyat-kod.jpg) |  |
| 2 | Удаление книги просит код | ✅ прошёл | 0.1 с | [02-udalenie-knigi-prosit-kod](android/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/02-udalenie-knigi-prosit-kod.jpg) |  |
| 3 | Закрытие центра просит код | ✅ прошёл | 0.1 с | [03-zakrytie-centra-prosit-kod](android/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/03-zakrytie-centra-prosit-kod.jpg) [03-zakrytie-centra-prosit-kod-ves](android/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/03-zakrytie-centra-prosit-kod-ves.jpg) |  |
| 4 | Ввести код: открылась та же страница | ✅ прошёл | 0.4 с | [04-vvesti-kod-otkrylas-ta-zhe-stranica](android/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/04-vvesti-kod-otkrylas-ta-zhe-stranica.jpg) [04-vvesti-kod-otkrylas-ta-zhe-stranica-ves](android/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/04-vvesti-kod-otkrylas-ta-zhe-stranica-ves.jpg) |  |

### ✅ 7-37 Код старше 10 минут: сотрудники, удаление, закрытие — iPad, горизонтально

Роль: руководитель · папка `ipad-land/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сотрудники просят код | ✅ прошёл | 0.2 с | [01-sotrudniki-prosyat-kod](ipad-land/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/01-sotrudniki-prosyat-kod.jpg) |  |
| 2 | Удаление книги просит код | ✅ прошёл | 0.2 с | [02-udalenie-knigi-prosit-kod](ipad-land/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/02-udalenie-knigi-prosit-kod.jpg) |  |
| 3 | Закрытие центра просит код | ✅ прошёл | 0.2 с | [03-zakrytie-centra-prosit-kod](ipad-land/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/03-zakrytie-centra-prosit-kod.jpg) |  |
| 4 | Ввести код: открылась та же страница | ✅ прошёл | 0.6 с | [04-vvesti-kod-otkrylas-ta-zhe-stranica](ipad-land/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/04-vvesti-kod-otkrylas-ta-zhe-stranica.jpg) [04-vvesti-kod-otkrylas-ta-zhe-stranica-ves](ipad-land/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/04-vvesti-kod-otkrylas-ta-zhe-stranica-ves.jpg) |  |

### ✅ 7-78 Вторая книга: причины отказа — Телефон Android, вертикально

Роль: руководитель · папка `android/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В книге ещё нет людей | ✅ прошёл | 0.1 с | [01-v-knige-esche-net-lyudey](android/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/01-v-knige-esche-net-lyudey.jpg) |  |
| 2 | Без отметки о согласии не идёт | ✅ прошёл | 1.2 с | [02-bez-otmetki-o-soglasii-ne-idet](android/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/02-bez-otmetki-o-soglasii-ne-idet.jpg) [02-bez-otmetki-o-soglasii-ne-idet-ves](android/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/02-bez-otmetki-o-soglasii-ne-idet-ves.jpg) |  |
| 3 | С отметкой: человек ждёт | ✅ прошёл | 0.2 с | [03-s-otmetkoy-chelovek-zhdet](android/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/03-s-otmetkoy-chelovek-zhdet.jpg) |  |
| 4 | Человек уже ждёт: второй записи нет | ✅ прошёл | 0.1 с | [04-chelovek-uzhe-zhdet-vtoroy-zapisi-net](android/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/04-chelovek-uzhe-zhdet-vtoroy-zapisi-net.jpg) | состояние человека: waiting; Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Уже в списке на запись |
| 5 | Человек уже с книгой | ✅ прошёл | 0.2 с | [05-chelovek-uzhe-s-knigoy](android/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/05-chelovek-uzhe-s-knigoy.jpg) | состояние человека: book; Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Уже есть книга № 4 |
| 6 | Первая книга закрыта для сотрудников | ✅ прошёл | 0.1 с | [06-pervaya-kniga-zakryta-dlya-sotrudnikov](android/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/06-pervaya-kniga-zakryta-dlya-sotrudnikov.jpg) | 200; Центр: ФК2-Центр, киоск, админка Вторая android 51862936639 · Руководитель O Разделы: Книги ▾ Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Запертый Рассказчик не разрешил сотрудникам читать книгу, поэтому древо закрыто. Человека можно записать обычным способом, на планшете. |
| 7 | Первая книга уже у семьи | ✅ прошёл | 0.1 с | [07-pervaya-kniga-uzhe-u-sem-i](android/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/07-pervaya-kniga-uzhe-u-sem-i.jpg) | 200; Центр: ФК2-Центр, киоск, админка Вторая android 51862936639 · Руководитель O Разделы: Книги ▾ Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Отданный Книга уже у семьи, поэтому её древо центру закрыто. Новые книги семья начинает сама. |

### ✅ 7-78 Вторая книга: причины отказа — iPad, горизонтально

Роль: руководитель · папка `ipad-land/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В книге ещё нет людей | ✅ прошёл | 0.1 с | [01-v-knige-esche-net-lyudey](ipad-land/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/01-v-knige-esche-net-lyudey.jpg) |  |
| 2 | Без отметки о согласии не идёт | ✅ прошёл | 1.3 с | [02-bez-otmetki-o-soglasii-ne-idet](ipad-land/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/02-bez-otmetki-o-soglasii-ne-idet.jpg) [02-bez-otmetki-o-soglasii-ne-idet-ves](ipad-land/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/02-bez-otmetki-o-soglasii-ne-idet-ves.jpg) |  |
| 3 | С отметкой: человек ждёт | ✅ прошёл | 0.3 с | [03-s-otmetkoy-chelovek-zhdet](ipad-land/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/03-s-otmetkoy-chelovek-zhdet.jpg) |  |
| 4 | Человек уже ждёт: второй записи нет | ✅ прошёл | 0.2 с | [04-chelovek-uzhe-zhdet-vtoroy-zapisi-net](ipad-land/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/04-chelovek-uzhe-zhdet-vtoroy-zapisi-net.jpg) | состояние человека: waiting; Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Уже в списке на запись |
| 5 | Человек уже с книгой | ✅ прошёл | 0.1 с | [05-chelovek-uzhe-s-knigoy](ipad-land/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/05-chelovek-uzhe-s-knigoy.jpg) | состояние человека: book; Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Уже есть книга № 4 |
| 6 | Первая книга закрыта для сотрудников | ✅ прошёл | 0.2 с | [06-pervaya-kniga-zakryta-dlya-sotrudnikov](ipad-land/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/06-pervaya-kniga-zakryta-dlya-sotrudnikov.jpg) | 200; Центр: ФК2-Центр, киоск, админка Вторая ipad-land 51862936639 · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Запертый Рассказчик не разрешил сотрудникам читать книгу, поэтому древо закрыто. Человека можно записать о |
| 7 | Первая книга уже у семьи | ✅ прошёл | 0.1 с | [07-pervaya-kniga-uzhe-u-sem-i](ipad-land/b33-c-prochee-7-78-vtoraya-kniga-prichiny-ot/07-pervaya-kniga-uzhe-u-sem-i.jpg) | 200; Центр: ФК2-Центр, киоск, админка Вторая ipad-land 51862936639 · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Отданный Книга уже у семьи, поэтому её древо центру закрыто. Новые книги семья начинает сама. |

### ❌ 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы — Телефон Android, вертикально

Роль: руководитель, сотрудник, система · папка `android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/01-pustoy-spisok.jpg) [01-pustoy-spisok-ves](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/01-pustoy-spisok-ves.jpg) |  |
| 2 | 7-82 Без отметки о согласии | ✅ прошёл | 0.4 с | [02-7-82-bez-otmetki-o-soglasii](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/02-7-82-bez-otmetki-o-soglasii.jpg) [02-7-82-bez-otmetki-o-soglasii-ves](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/02-7-82-bez-otmetki-o-soglasii-ves.jpg) | заметка need_yes: «Спросите человека и поставьте галочку: без неё имя и телефон не записываем.»; имя осталось в поле: true |
| 3 | 7-82 Неверный телефон | ✅ прошёл | 0.4 с | [03-7-82-nevernyy-telefon](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/03-7-82-nevernyy-telefon.jpg) [03-7-82-nevernyy-telefon-ves](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/03-7-82-nevernyy-telefon-ves.jpg) | заметка bad_phone: «Проверьте телефон: в нём должно быть от 5 до 15 цифр.»; имя осталось в поле: true |
| 4 | 7-82 Прошедший день | ✅ прошёл | 0.3 с | [04-7-82-proshedshiy-den](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/04-7-82-proshedshiy-den.jpg) [04-7-82-proshedshiy-den-ves](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/04-7-82-proshedshiy-den-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 5 | 7-82 Верная запись | ❌ упал | 0.4 с | [05-7-82-vernaya-zapis-upal](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/05-7-82-vernaya-zapis-upal.jpg) [05-7-82-vernaya-zapis-upal-ves](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/05-7-82-vernaya-zapis-upal-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 6 | 7-82 Планшет видит только имя | ❌ упал | 20.1 с | [06-7-82-planshet-vidit-tol-ko-imya-upal](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/06-7-82-planshet-vidit-tol-ko-imya-upal.jpg) |  |
| 7 | 7-83 «Перенести» на другой день | ❌ упал | 454.8 с |  |  |
| 8 | 7-83 «Не пришёл» и «Записан» | ❌ упал | 0.0 с |  |  |
| 9 | 7-83 «Удалить» → «Да, удалить» | ❌ упал | 0.0 с |  |  |

### ❌ 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы — Телефон Android, вертикально, попытка 2

Роль: руководитель, сотрудник, система · папка `android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/01-pustoy-spisok.jpg) [01-pustoy-spisok-ves](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/01-pustoy-spisok-ves.jpg) |  |
| 2 | 7-82 Без отметки о согласии | ✅ прошёл | 0.3 с | [02-7-82-bez-otmetki-o-soglasii](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/02-7-82-bez-otmetki-o-soglasii.jpg) [02-7-82-bez-otmetki-o-soglasii-ves](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/02-7-82-bez-otmetki-o-soglasii-ves.jpg) | заметка need_yes: «Спросите человека и поставьте галочку: без неё имя и телефон не записываем.»; имя осталось в поле: true |
| 3 | 7-82 Неверный телефон | ✅ прошёл | 0.4 с | [03-7-82-nevernyy-telefon](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/03-7-82-nevernyy-telefon.jpg) [03-7-82-nevernyy-telefon-ves](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/03-7-82-nevernyy-telefon-ves.jpg) | заметка bad_phone: «Проверьте телефон: в нём должно быть от 5 до 15 цифр.»; имя осталось в поле: true |
| 4 | 7-82 Прошедший день | ✅ прошёл | 0.3 с | [04-7-82-proshedshiy-den](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/04-7-82-proshedshiy-den.jpg) [04-7-82-proshedshiy-den-ves](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/04-7-82-proshedshiy-den-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 5 | 7-82 Верная запись | ❌ упал | 0.3 с | [05-7-82-vernaya-zapis-upal](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-upal.jpg) [05-7-82-vernaya-zapis-upal-ves](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-upal-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 6 | 7-82 Планшет видит только имя | ❌ упал | 20.1 с | [06-7-82-planshet-vidit-tol-ko-imya-upal](android/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/06-7-82-planshet-vidit-tol-ko-imya-upal.jpg) |  |
| 7 | 7-83 «Перенести» на другой день | ❌ упал | 454.9 с |  |  |
| 8 | 7-83 «Не пришёл» и «Записан» | ❌ упал | 0.0 с |  |  |
| 9 | 7-83 «Удалить» → «Да, удалить» | ❌ упал | 0.0 с |  |  |

### ❌ 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы — iPad, горизонтально

Роль: руководитель, сотрудник, система · папка `ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/01-pustoy-spisok.jpg) [01-pustoy-spisok-ves](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/01-pustoy-spisok-ves.jpg) |  |
| 2 | 7-82 Без отметки о согласии | ✅ прошёл | 0.5 с | [02-7-82-bez-otmetki-o-soglasii](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/02-7-82-bez-otmetki-o-soglasii.jpg) [02-7-82-bez-otmetki-o-soglasii-ves](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/02-7-82-bez-otmetki-o-soglasii-ves.jpg) | заметка need_yes: «Спросите человека и поставьте галочку: без неё имя и телефон не записываем.»; имя осталось в поле: true |
| 3 | 7-82 Неверный телефон | ✅ прошёл | 0.4 с | [03-7-82-nevernyy-telefon](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/03-7-82-nevernyy-telefon.jpg) [03-7-82-nevernyy-telefon-ves](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/03-7-82-nevernyy-telefon-ves.jpg) | заметка bad_phone: «Проверьте телефон: в нём должно быть от 5 до 15 цифр.»; имя осталось в поле: true |
| 4 | 7-82 Прошедший день | ✅ прошёл | 0.5 с | [04-7-82-proshedshiy-den](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/04-7-82-proshedshiy-den.jpg) [04-7-82-proshedshiy-den-ves](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/04-7-82-proshedshiy-den-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 5 | 7-82 Верная запись | ❌ упал | 0.5 с | [05-7-82-vernaya-zapis-upal](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/05-7-82-vernaya-zapis-upal.jpg) [05-7-82-vernaya-zapis-upal-ves](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/05-7-82-vernaya-zapis-upal-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 6 | 7-82 Планшет видит только имя | ❌ упал | 20.2 с | [06-7-82-planshet-vidit-tol-ko-imya-upal](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki/06-7-82-planshet-vidit-tol-ko-imya-upal.jpg) |  |
| 7 | 7-83 «Перенести» на другой день | ❌ упал | 453.6 с |  |  |
| 8 | 7-83 «Не пришёл» и «Записан» | ❌ упал | 0.0 с |  |  |
| 9 | 7-83 «Удалить» → «Да, удалить» | ❌ упал | 0.0 с |  |  |

### ❌ 7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы — iPad, горизонтально, попытка 2

Роль: руководитель, сотрудник, система · папка `ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой список | ✅ прошёл | 0.1 с | [01-pustoy-spisok](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/01-pustoy-spisok.jpg) [01-pustoy-spisok-ves](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/01-pustoy-spisok-ves.jpg) |  |
| 2 | 7-82 Без отметки о согласии | ✅ прошёл | 0.3 с | [02-7-82-bez-otmetki-o-soglasii](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/02-7-82-bez-otmetki-o-soglasii.jpg) [02-7-82-bez-otmetki-o-soglasii-ves](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/02-7-82-bez-otmetki-o-soglasii-ves.jpg) | заметка need_yes: «Спросите человека и поставьте галочку: без неё имя и телефон не записываем.»; имя осталось в поле: true |
| 3 | 7-82 Неверный телефон | ✅ прошёл | 0.3 с | [03-7-82-nevernyy-telefon](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/03-7-82-nevernyy-telefon.jpg) [03-7-82-nevernyy-telefon-ves](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/03-7-82-nevernyy-telefon-ves.jpg) | заметка bad_phone: «Проверьте телефон: в нём должно быть от 5 до 15 цифр.»; имя осталось в поле: true |
| 4 | 7-82 Прошедший день | ✅ прошёл | 0.4 с | [04-7-82-proshedshiy-den](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/04-7-82-proshedshiy-den.jpg) [04-7-82-proshedshiy-den-ves](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/04-7-82-proshedshiy-den-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 5 | 7-82 Верная запись | ❌ упал | 0.3 с | [05-7-82-vernaya-zapis-upal](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-upal.jpg) [05-7-82-vernaya-zapis-upal-ves](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/05-7-82-vernaya-zapis-upal-ves.jpg) | заметка bad_day: «Выберите день: сегодня или позже, не дальше года.»; имя осталось в поле: true |
| 6 | 7-82 Планшет видит только имя | ❌ упал | 20.2 с | [06-7-82-planshet-vidit-tol-ko-imya-upal](ipad-land/b33-c-prochee-7-82-7-83-stareyshiny-oshibki-popytka-2/06-7-82-planshet-vidit-tol-ko-imya-upal.jpg) |  |
| 7 | 7-83 «Перенести» на другой день | ❌ упал | 454.5 с |  |  |
| 8 | 7-83 «Не пришёл» и «Записан» | ❌ упал | 0.0 с |  |  |
| 9 | 7-83 «Удалить» → «Да, удалить» | ❌ упал | 0.0 с |  |  |

### ✅ 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра — Телефон Android, вертикально

Роль: руководитель, оператор · папка `android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заявок ещё нет | ✅ прошёл | 0.1 с | [01-zayavok-esche-net](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/01-zayavok-esche-net.jpg) |  |
| 2 | Готовых книг нет | ✅ прошёл | 0.1 с | [02-gotovyh-knig-net](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/02-gotovyh-knig-net.jpg) |  |
| 3 | Печати на балансе нет | ✅ прошёл | 0.1 с | [03-pechati-na-balanse-net](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/03-pechati-na-balanse-net.jpg) |  |
| 4 | 7-84 0 экземпляров: не принимают | ✅ прошёл | 0.4 с | [04-7-84-0-ekzemplyarov-ne-prinimayut](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/04-7-84-0-ekzemplyarov-ne-prinimayut.jpg) [04-7-84-0-ekzemplyarov-ne-prinimayut-ves](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/04-7-84-0-ekzemplyarov-ne-prinimayut-ves.jpg) | ответ bad_copies |
| 5 | 7-84 21 экземпляр: не принимают | ✅ прошёл | 0.3 с | [05-7-84-21-ekzemplyar-ne-prinimayut](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/05-7-84-21-ekzemplyar-ne-prinimayut.jpg) [05-7-84-21-ekzemplyar-ne-prinimayut-ves](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/05-7-84-21-ekzemplyar-ne-prinimayut-ves.jpg) | ответ bad_copies |
| 6 | 7-84 без адреса: не принимают | ✅ прошёл | 0.3 с | [06-7-84-bez-adresa-ne-prinimayut](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/06-7-84-bez-adresa-ne-prinimayut.jpg) [06-7-84-bez-adresa-ne-prinimayut-ves](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/06-7-84-bez-adresa-ne-prinimayut-ves.jpg) | ответ need_address |
| 7 | 7-84 Заявка на 2 экземпляра | ✅ прошёл | 0.3 с | [07-7-84-zayavka-na-2-ekzemplyara](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/07-7-84-zayavka-na-2-ekzemplyara.jpg) |  |
| 8 | 7-86 «Отменить заявку», пока «Новая» | ✅ прошёл | 0.5 с | [08-7-86-otmenit-zayavku-poka-novaya](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/08-7-86-otmenit-zayavku-poka-novaya.jpg) |  |
| 9 | Вопрос перед отменой | ✅ прошёл | 0.0 с | [09-vopros-pered-otmenoy](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/09-vopros-pered-otmenoy.jpg) |  |
| 10 | 10-72 «Отдать в печать»: старая вкладка центра отменить не может | ✅ прошёл | 1.6 с | [10-10-72-otdat-v-pechat-staraya-vkladka-cen](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/10-10-72-otdat-v-pechat-staraya-vkladka-cen.jpg) [10-10-72-otdat-v-pechat-staraya-vkladka-cen-ves](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/10-10-72-otdat-v-pechat-staraya-vkladka-cen-ves.jpg) |  |
| 11 | Заявка у оператора | ✅ прошёл | 0.0 с | [11-zayavka-u-operatora](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/11-zayavka-u-operatora.jpg) [11-zayavka-u-operatora-ves](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/11-zayavka-u-operatora-ves.jpg) | поздняя отмена: ?r=late |
| 12 | Центр видит «В печати» | ✅ прошёл | 0.0 с | [12-centr-vidit-v-pechati](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/12-centr-vidit-v-pechati.jpg) |  |
| 13 | 10-72 Отметить «Отправлена» | ✅ прошёл | 0.2 с | [13-10-72-otmetit-otpravlena](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/13-10-72-otmetit-otpravlena.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 14 | 10-72 Отметить «Вручена» | ✅ прошёл | 0.1 с | [14-10-72-otmetit-vruchena](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/14-10-72-otmetit-vruchena.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 15 | 10-72 После «Вручена» адрес стёрт | ✅ прошёл | 0.0 с | [15-10-72-posle-vruchena-adres-stert](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/15-10-72-posle-vruchena-adres-stert.jpg) [15-10-72-posle-vruchena-adres-stert-ves](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/15-10-72-posle-vruchena-adres-stert-ves.jpg) |  |
| 16 | 10-73 «Отменить заявку» оператором | ✅ прошёл | 2.9 с | [16-10-73-otmenit-zayavku-operatorom](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/16-10-73-otmenit-zayavku-operatorom.jpg) [16-10-73-otmenit-zayavku-operatorom-ves](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/16-10-73-otmenit-zayavku-operatorom-ves.jpg) |  |
| 17 | Вопрос оператору | ✅ прошёл | 0.0 с | [17-vopros-operatoru](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/17-vopros-operatoru.jpg) [17-vopros-operatoru-ves](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/17-vopros-operatoru-ves.jpg) | баланс печати было 26/3, стало 29/0; письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail |
| 18 | 10-73 Заявка, у которой книгу забрали: только отмена | ✅ прошёл | 0.4 с | [18-10-73-zayavka-u-kotoroy-knigu-zabrali-to](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/18-10-73-zayavka-u-kotoroy-knigu-zabrali-to.jpg) [18-10-73-zayavka-u-kotoroy-knigu-zabrali-to-ves](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/18-10-73-zayavka-u-kotoroy-knigu-zabrali-to-ves.jpg) |  |
| 19 | 10-73, А-5 «Печать для семей (не центры)» | ✅ прошёл | 0.0 с | [19-10-73-a-5-pechat-dlya-semey-ne-centry](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/19-10-73-a-5-pechat-dlya-semey-ne-centry.jpg) [19-10-73-a-5-pechat-dlya-semey-ne-centry-ves](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/19-10-73-a-5-pechat-dlya-semey-ne-centry-ves.jpg) | ссылки: ; КНИГА СЕМЬИ · АДМИНКА Печать Заказы семей (0) Отметьте, когда книга ушла в типографию: после этого семья не сможет вернуть деньги за печать (кроме брака) и удалить книгу, пока она печатается. Когда отправите — «Отправлено семье», когда книга дойдёт — «Вручена»: адрес доставки сотрётся. Не отметили — сотрётся сам через 30 дней после отправки. Вернули часть денег и не отправили книгу — через 60 дней. Оплаченной печати, которую нужно отметить, нет. Печать для центров: в работе Новая → в печати → отправлена → вручена. Назад вернуть нельзя. ФК2-Центр, киоск, админка Печать android 51862936639 · книга № 2 1 печатная книга · от 26 декабря Новая Пример Адресат Алматы, улица Примерная, 1 Книги у цент |
| 20 | 7-85 Доплата за печать: книга без печати | ✅ прошёл | 0.1 с | [20-7-85-doplata-za-pechat-kniga-bez-pechati](android/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/20-7-85-doplata-za-pechat-kniga-bez-pechati.jpg) | Книга № 1 На балансе нет печатных книг. Купите их, и эту книгу можно будет напечатать. Купить печатные книги Выберете количество и получите счёт. Платит центр. |

### ✅ 7-84…7-86, 7-102, 10-72, 10-73 Печать для центра — iPad, горизонтально

Роль: руководитель, оператор · папка `ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заявок ещё нет | ✅ прошёл | 0.1 с | [01-zayavok-esche-net](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/01-zayavok-esche-net.jpg) |  |
| 2 | Готовых книг нет | ✅ прошёл | 0.1 с | [02-gotovyh-knig-net](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/02-gotovyh-knig-net.jpg) |  |
| 3 | Печати на балансе нет | ✅ прошёл | 0.1 с | [03-pechati-na-balanse-net](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/03-pechati-na-balanse-net.jpg) |  |
| 4 | 7-84 0 экземпляров: не принимают | ✅ прошёл | 0.4 с | [04-7-84-0-ekzemplyarov-ne-prinimayut](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/04-7-84-0-ekzemplyarov-ne-prinimayut.jpg) [04-7-84-0-ekzemplyarov-ne-prinimayut-ves](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/04-7-84-0-ekzemplyarov-ne-prinimayut-ves.jpg) | ответ bad_copies |
| 5 | 7-84 21 экземпляр: не принимают | ✅ прошёл | 0.5 с | [05-7-84-21-ekzemplyar-ne-prinimayut](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/05-7-84-21-ekzemplyar-ne-prinimayut.jpg) [05-7-84-21-ekzemplyar-ne-prinimayut-ves](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/05-7-84-21-ekzemplyar-ne-prinimayut-ves.jpg) | ответ bad_copies |
| 6 | 7-84 без адреса: не принимают | ✅ прошёл | 0.4 с | [06-7-84-bez-adresa-ne-prinimayut](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/06-7-84-bez-adresa-ne-prinimayut.jpg) [06-7-84-bez-adresa-ne-prinimayut-ves](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/06-7-84-bez-adresa-ne-prinimayut-ves.jpg) | ответ need_address |
| 7 | 7-84 Заявка на 2 экземпляра | ✅ прошёл | 0.4 с | [07-7-84-zayavka-na-2-ekzemplyara](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/07-7-84-zayavka-na-2-ekzemplyara.jpg) |  |
| 8 | 7-86 «Отменить заявку», пока «Новая» | ✅ прошёл | 0.5 с | [08-7-86-otmenit-zayavku-poka-novaya](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/08-7-86-otmenit-zayavku-poka-novaya.jpg) |  |
| 9 | Вопрос перед отменой | ✅ прошёл | 0.0 с | [09-vopros-pered-otmenoy](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/09-vopros-pered-otmenoy.jpg) |  |
| 10 | 10-72 «Отдать в печать»: старая вкладка центра отменить не может | ✅ прошёл | 2.3 с | [10-10-72-otdat-v-pechat-staraya-vkladka-cen](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/10-10-72-otdat-v-pechat-staraya-vkladka-cen.jpg) [10-10-72-otdat-v-pechat-staraya-vkladka-cen-ves](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/10-10-72-otdat-v-pechat-staraya-vkladka-cen-ves.jpg) |  |
| 11 | Заявка у оператора | ✅ прошёл | 0.0 с | [11-zayavka-u-operatora](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/11-zayavka-u-operatora.jpg) [11-zayavka-u-operatora-ves](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/11-zayavka-u-operatora-ves.jpg) | поздняя отмена: ?r=late |
| 12 | Центр видит «В печати» | ✅ прошёл | 0.0 с | [12-centr-vidit-v-pechati](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/12-centr-vidit-v-pechati.jpg) |  |
| 13 | 10-72 Отметить «Отправлена» | ✅ прошёл | 0.3 с | [13-10-72-otmetit-otpravlena](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/13-10-72-otmetit-otpravlena.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 14 | 10-72 Отметить «Вручена» | ✅ прошёл | 0.3 с | [14-10-72-otmetit-vruchena](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/14-10-72-otmetit-vruchena.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 15 | 10-72 После «Вручена» адрес стёрт | ✅ прошёл | 0.0 с | [15-10-72-posle-vruchena-adres-stert](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/15-10-72-posle-vruchena-adres-stert.jpg) [15-10-72-posle-vruchena-adres-stert-ves](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/15-10-72-posle-vruchena-adres-stert-ves.jpg) |  |
| 16 | 10-73 «Отменить заявку» оператором | ✅ прошёл | 3.1 с | [16-10-73-otmenit-zayavku-operatorom](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/16-10-73-otmenit-zayavku-operatorom.jpg) [16-10-73-otmenit-zayavku-operatorom-ves](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/16-10-73-otmenit-zayavku-operatorom-ves.jpg) |  |
| 17 | Вопрос оператору | ✅ прошёл | 0.0 с | [17-vopros-operatoru](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/17-vopros-operatoru.jpg) [17-vopros-operatoru-ves](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/17-vopros-operatoru-ves.jpg) | баланс печати было 26/3, стало 29/0; письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail |
| 18 | 10-73 Заявка, у которой книгу забрали: только отмена | ✅ прошёл | 0.7 с | [18-10-73-zayavka-u-kotoroy-knigu-zabrali-to](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/18-10-73-zayavka-u-kotoroy-knigu-zabrali-to.jpg) [18-10-73-zayavka-u-kotoroy-knigu-zabrali-to-ves](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/18-10-73-zayavka-u-kotoroy-knigu-zabrali-to-ves.jpg) |  |
| 19 | 10-73, А-5 «Печать для семей (не центры)» | ✅ прошёл | 0.0 с | [19-10-73-a-5-pechat-dlya-semey-ne-centry](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/19-10-73-a-5-pechat-dlya-semey-ne-centry.jpg) [19-10-73-a-5-pechat-dlya-semey-ne-centry-ves](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/19-10-73-a-5-pechat-dlya-semey-ne-centry-ves.jpg) | ссылки: Семьи→/admin/families; КНИГА СЕМЬИ · АДМИНКА Печать Заказы семей (0) Отметьте, когда книга ушла в типографию: после этого семья не сможет вернуть деньги за печать (кроме брака) и удалить книгу, пока она печатается. Когда отправите — «Отправлено семье», когда книга дойдёт — «Вручена»: адрес доставки сотрётся. Не отметили — сотрётся сам через 30 дней после отправки. Вернули часть денег и не отправили книгу — через 60 дней. Оплаченной печати, которую нужно отметить, нет. Печать для центров: в работе Новая → в печати → отправлена → вручена. Назад вернуть нельзя. ФК2-Центр, киоск, админка Печать ipad-land 51862936639 · книга № 2 1 печатная книга · от 26 декабря Новая Пример Адресат Алматы, улица Примерная, 1 Книги у це |
| 20 | 7-85 Доплата за печать: книга без печати | ✅ прошёл | 0.2 с | [20-7-85-doplata-za-pechat-kniga-bez-pechati](ipad-land/b33-c-prochee-7-84-7-86-7-102-10-72-10-73-pe/20-7-85-doplata-za-pechat-kniga-bez-pechati.jpg) | Книга № 1 На балансе нет печатных книг. Купите их, и эту книгу можно будет напечатать. Купить печатные книги Выберете количество и получите счёт. Платит центр. |

### ✅ 7-85 Доплата за печать: купленная книга без печати — Телефон Android, вертикально

Роль: руководитель · папка `android/b33-c-prochee-7-85-doplata-za-pechat-kuplenn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-85 Доплата 15 980 ₸ и откуда она | ✅ прошёл | 0.1 с | [01-7-85-doplata-15-980-i-otkuda-ona](android/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/01-7-85-doplata-15-980-i-otkuda-ona.jpg) | Напечатать эту книгу — 15 980 ₸. Печатная книга стоит 27 900 ₸. За эту книгу вы уже заплатили 11 920 ₸, поэтому доплатите только разницу. Получить счёт Платит центр, по счёту. Семья не платит. После оплаты на балансе появится одна печатная книга, и здесь можно будет заказать печать. |
| 2 | 7-85 «Получить счёт» дважды быстро: счёт один | ✅ прошёл | 3.3 с | [02-7-85-poluchit-schet-dvazhdy-bystro-schet](android/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/02-7-85-poluchit-schet-dvazhdy-bystro-schet.jpg) [02-7-85-poluchit-schet-dvazhdy-bystro-schet-ves](android/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/02-7-85-poluchit-schet-dvazhdy-bystro-schet-ves.jpg) | адрес: /center/balance?r=issued; счета: [{"total_kzt":15980,"status":"issued"}] |
| 3 | 7-85 Повторно: счёт уже ждёт оплаты | ✅ прошёл | 0.1 с | [03-7-85-povtorno-schet-uzhe-zhdet-oplaty](android/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/03-7-85-povtorno-schet-uzhe-zhdet-oplaty.jpg) | Книга № 1 Счёт № 4 на печать этой книги, 15 980 ₸, ждёт оплаты. После оплаты здесь можно будет заказать печать. Открыть счета |

### ✅ 7-85 Доплата за печать: купленная книга без печати — iPad, горизонтально

Роль: руководитель · папка `ipad-land/b33-c-prochee-7-85-doplata-za-pechat-kuplenn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-85 Доплата 15 980 ₸ и откуда она | ✅ прошёл | 0.1 с | [01-7-85-doplata-15-980-i-otkuda-ona](ipad-land/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/01-7-85-doplata-15-980-i-otkuda-ona.jpg) | Напечатать эту книгу — 15 980 ₸. Печатная книга стоит 27 900 ₸. За эту книгу вы уже заплатили 11 920 ₸, поэтому доплатите только разницу. Получить счёт Платит центр, по счёту. Семья не платит. После оплаты на балансе появится одна печатная книга, и здесь можно будет заказать печать. |
| 2 | 7-85 «Получить счёт» дважды быстро: счёт один | ✅ прошёл | 3.3 с | [02-7-85-poluchit-schet-dvazhdy-bystro-schet](ipad-land/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/02-7-85-poluchit-schet-dvazhdy-bystro-schet.jpg) [02-7-85-poluchit-schet-dvazhdy-bystro-schet-ves](ipad-land/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/02-7-85-poluchit-schet-dvazhdy-bystro-schet-ves.jpg) | адрес: /center/balance?r=issued; счета: [{"total_kzt":15980,"status":"issued"}] |
| 3 | 7-85 Повторно: счёт уже ждёт оплаты | ✅ прошёл | 0.1 с | [03-7-85-povtorno-schet-uzhe-zhdet-oplaty](ipad-land/b33-c-prochee-7-85-doplata-za-pechat-kuplenn/03-7-85-povtorno-schet-uzhe-zhdet-oplaty.jpg) | Книга № 1 Счёт № 4 на печать этой книги, 15 980 ₸, ждёт оплаты. После оплаты здесь можно будет заказать печать. Открыть счета |

### ✅ 7-87, 7-102, 10-74 Помощь — Телефон Android, вертикально

Роль: руководитель, сотрудник, оператор · папка `android/b33-c-prochee-7-87-7-102-10-74-pomosch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Помощь: пустой список | ✅ прошёл | 0.1 с | [01-pomosch-pustoy-spisok](android/b33-c-prochee-7-87-7-102-10-74-pomosch/01-pomosch-pustoy-spisok.jpg) [01-pomosch-pustoy-spisok-ves](android/b33-c-prochee-7-87-7-102-10-74-pomosch/01-pomosch-pustoy-spisok-ves.jpg) |  |
| 2 | 7-87 Вопрос отправлен | ✅ прошёл | 0.4 с | [02-7-87-vopros-otpravlen](android/b33-c-prochee-7-87-7-102-10-74-pomosch/02-7-87-vopros-otpravlen.jpg) [02-7-87-vopros-otpravlen-ves](android/b33-c-prochee-7-87-7-102-10-74-pomosch/02-7-87-vopros-otpravlen-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 3 | 10-74 Список обращений | ✅ прошёл | 0.1 с | [03-10-74-spisok-obrascheniy](android/b33-c-prochee-7-87-7-102-10-74-pomosch/03-10-74-spisok-obrascheniy.jpg) |  |
| 4 | 10-74 «Отправить ответ» | ✅ прошёл | 0.4 с | [04-10-74-otpravit-otvet](android/b33-c-prochee-7-87-7-102-10-74-pomosch/04-10-74-otpravit-otvet.jpg) | письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail |
| 5 | 7-87 Ответ виден, «Дописать» | ✅ прошёл | 2.3 с | [05-7-87-otvet-viden-dopisat](android/b33-c-prochee-7-87-7-102-10-74-pomosch/05-7-87-otvet-viden-dopisat.jpg) [05-7-87-otvet-viden-dopisat-ves](android/b33-c-prochee-7-87-7-102-10-74-pomosch/05-7-87-otvet-viden-dopisat-ves.jpg) |  |
| 6 | Ответ команды | ✅ прошёл | 0.0 с | [06-otvet-komandy](android/b33-c-prochee-7-87-7-102-10-74-pomosch/06-otvet-komandy.jpg) [06-otvet-komandy-ves](android/b33-c-prochee-7-87-7-102-10-74-pomosch/06-otvet-komandy-ves.jpg) | статус после «Дописать»: new |
| 7 | 7-87 «Вопрос решён, закрыть» | ✅ прошёл | 1.9 с | [07-7-87-vopros-reshen-zakryt](android/b33-c-prochee-7-87-7-102-10-74-pomosch/07-7-87-vopros-reshen-zakryt.jpg) [07-7-87-vopros-reshen-zakryt-ves](android/b33-c-prochee-7-87-7-102-10-74-pomosch/07-7-87-vopros-reshen-zakryt-ves.jpg) | статус: closed |
| 8 | 10-74 Просрочено и «Закрыть без ответа» | ✅ прошёл | 3.2 с | [08-10-74-prosrocheno-i-zakryt-bez-otveta](android/b33-c-prochee-7-87-7-102-10-74-pomosch/08-10-74-prosrocheno-i-zakryt-bez-otveta.jpg) | КНИГА СЕМЬИ · АДМИНКА Обращения центров Ждут ответа Центру обещан ответ за один рабочий день, пн–пт. № 1 · ФК2-Центр, киоск, админка Центр Б android 51862936639 Оплата Ждёт ответа ответить до пн, 28 декабря № 3 · ФК2-Центр, киоск, админка Помощь android 51862936639 Киоск Ждёт ответа ответить до пн, 28 декабря Отвеченные и закрытые № 2 · ФК2-Центр,  |
| 9 | Просроченное обращение | ✅ прошёл | 0.0 с | [09-prosrochennoe-obraschenie](android/b33-c-prochee-7-87-7-102-10-74-pomosch/09-prosrochennoe-obraschenie.jpg) [09-prosrochennoe-obraschenie-ves](android/b33-c-prochee-7-87-7-102-10-74-pomosch/09-prosrochennoe-obraschenie-ves.jpg) |  |
| 10 | Обращение: «Закрыть без ответа» | ✅ прошёл | 0.0 с | [10-obraschenie-zakryt-bez-otveta](android/b33-c-prochee-7-87-7-102-10-74-pomosch/10-obraschenie-zakryt-bez-otveta.jpg) |  |

### ✅ 7-87, 7-102, 10-74 Помощь — iPad, горизонтально

Роль: руководитель, сотрудник, оператор · папка `ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Помощь: пустой список | ✅ прошёл | 0.2 с | [01-pomosch-pustoy-spisok](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/01-pomosch-pustoy-spisok.jpg) [01-pomosch-pustoy-spisok-ves](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/01-pomosch-pustoy-spisok-ves.jpg) |  |
| 2 | 7-87 Вопрос отправлен | ✅ прошёл | 0.5 с | [02-7-87-vopros-otpravlen](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/02-7-87-vopros-otpravlen.jpg) [02-7-87-vopros-otpravlen-ves](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/02-7-87-vopros-otpravlen-ves.jpg) | письма: [mail] console login_code \| [mail] console center_mail |
| 3 | 10-74 Список обращений | ✅ прошёл | 0.0 с | [03-10-74-spisok-obrascheniy](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/03-10-74-spisok-obrascheniy.jpg) |  |
| 4 | 10-74 «Отправить ответ» | ✅ прошёл | 0.4 с | [04-10-74-otpravit-otvet](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/04-10-74-otpravit-otvet.jpg) | письма: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail |
| 5 | 7-87 Ответ виден, «Дописать» | ✅ прошёл | 2.3 с | [05-7-87-otvet-viden-dopisat](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/05-7-87-otvet-viden-dopisat.jpg) [05-7-87-otvet-viden-dopisat-ves](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/05-7-87-otvet-viden-dopisat-ves.jpg) |  |
| 6 | Ответ команды | ✅ прошёл | 0.0 с | [06-otvet-komandy](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/06-otvet-komandy.jpg) [06-otvet-komandy-ves](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/06-otvet-komandy-ves.jpg) | статус после «Дописать»: new |
| 7 | 7-87 «Вопрос решён, закрыть» | ✅ прошёл | 2.0 с | [07-7-87-vopros-reshen-zakryt](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/07-7-87-vopros-reshen-zakryt.jpg) [07-7-87-vopros-reshen-zakryt-ves](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/07-7-87-vopros-reshen-zakryt-ves.jpg) | статус: closed |
| 8 | 10-74 Просрочено и «Закрыть без ответа» | ✅ прошёл | 3.1 с | [08-10-74-prosrocheno-i-zakryt-bez-otveta](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/08-10-74-prosrocheno-i-zakryt-bez-otveta.jpg) | КНИГА СЕМЬИ · АДМИНКА Обращения центров Ждут ответа Центру обещан ответ за один рабочий день, пн–пт. № 1 · ФК2-Центр, киоск, админка Центр Б ipad-land 51862936639 Оплата Ждёт ответа ответить до пн, 28 декабря № 3 · ФК2-Центр, киоск, админка Помощь ipad-land 51862936639 Киоск Ждёт ответа ответить до пн, 28 декабря Отвеченные и закрытые № 2 · ФК2-Цен |
| 9 | Просроченное обращение | ✅ прошёл | 0.0 с | [09-prosrochennoe-obraschenie](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/09-prosrochennoe-obraschenie.jpg) [09-prosrochennoe-obraschenie-ves](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/09-prosrochennoe-obraschenie-ves.jpg) |  |
| 10 | Обращение: «Закрыть без ответа» | ✅ прошёл | 0.0 с | [10-obraschenie-zakryt-bez-otveta](ipad-land/b33-c-prochee-7-87-7-102-10-74-pomosch/10-obraschenie-zakryt-bez-otveta.jpg) |  |

### ✅ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — Телефон Android, вертикально

Роль: руководитель, сотрудник, система · папка `android/b33-c-prochee-7-88-7-89-7-106-planshety-volo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ✅ прошёл | 2.8 с | [03-7-88-kod-starshe-10-minut-ne-podhodit](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/03-7-88-kod-starshe-10-minut-ne-podhodit.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 4 | 7-88 Планшет подключён | ✅ прошёл | 0.1 с | [04-7-88-planshet-podklyuchen](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/04-7-88-planshet-podklyuchen.jpg) [04-7-88-planshet-podklyuchen-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/04-7-88-planshet-podklyuchen-ves.jpg) | Зал Давно не выходил на связь Был на связи: 26 декабря в 04:21 · Волонтёр: Волонтёр b33e9 Отключить |
| 5 | 7-88 Планшеты сотруднику | ✅ прошёл | 0.1 с | [05-7-88-planshety-sotrudniku](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/05-7-88-planshety-sotrudniku.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | 7-89 «Добавить волонтёра»: код один раз | ✅ прошёл | 0.4 с | [06-7-89-dobavit-volontera-kod-odin-raz](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz.jpg) [06-7-89-dobavit-volontera-kod-odin-raz-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz-ves.jpg) |  |
| 7 | 7-89 После обновления кода не видно | ✅ прошёл | 0.1 с | [07-7-89-posle-obnovleniya-koda-ne-vidno](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno.jpg) [07-7-89-posle-obnovleniya-koda-ne-vidno-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno-ves.jpg) | четыре цифры подряд в списке: нет; Волонтёр b33e9 Код ещё не выдан Выдать код Выключить Пример Помощник Код выдан 26 декабря Сменить код Выключить |
| 8 | 7-89 Код волонтёра на планшете | ✅ прошёл | 3.2 с | [08-7-89-kod-volontera-na-planshete](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/08-7-89-kod-volontera-na-planshete.jpg) | код: пустил |
| 9 | 7-89 «Сменить код»: старый не подходит | ✅ прошёл | 7.9 с | [09-7-89-smenit-kod-staryy-ne-podhodit](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit.jpg) [09-7-89-smenit-kod-staryy-ne-podhodit-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit-ves.jpg) | старый код: не пустил; новый: пустил |
| 10 | 7-89 «Выключить»: код не подходит | ✅ прошёл | 4.0 с | [10-7-89-vyklyuchit-kod-ne-podhodit](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit.jpg) [10-7-89-vyklyuchit-kod-ne-podhodit-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit-ves.jpg) |  |
| 11 | Вопрос перед выключением | ✅ прошёл | 0.0 с | [11-vopros-pered-vyklyucheniem](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem.jpg) [11-vopros-pered-vyklyucheniem-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem-ves.jpg) |  |
| 12 | 7-89 «Включить и выдать код» | ✅ прошёл | 0.4 с | [12-7-89-vklyuchit-i-vydat-kod](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod.jpg) [12-7-89-vklyuchit-i-vydat-kod-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod-ves.jpg) |  |
| 13 | 7-106 Ночь: забытый день закрыт | ✅ прошёл | 0.1 с |  | {"closed":1,"recording":0}; закрыл: night |
| 14 | 7-106 Ночью идёт запись: день не прерван | ✅ прошёл | 0.0 с |  | {"closed":0,"recording":1}; день закрыт: false |
| 15 | 7-88 «Отключить» → «Да, отключить» | ✅ прошёл | 1.2 с | [15-7-88-otklyuchit-da-otklyuchit](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/15-7-88-otklyuchit-da-otklyuchit.jpg) |  |
| 16 | Вопрос перед отключением | ✅ прошёл | 0.0 с | [16-vopros-pered-otklyucheniem](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/16-vopros-pered-otklyucheniem.jpg) [16-vopros-pered-otklyucheniem-ves](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/16-vopros-pered-otklyucheniem-ves.jpg) |  |
| 17 | Отключённый планшет | ✅ прошёл | 0.0 с | [17-otklyuchennyy-planshet](android/b33-c-prochee-7-88-7-89-7-106-planshety-volo/17-otklyuchennyy-planshet.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)

### ✅ 7-88, 7-89, 7-106 Планшеты, волонтёры, ночь — iPad, горизонтально

Роль: руководитель, сотрудник, система · папка `ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-88 Планшетов нет | ✅ прошёл | 0.1 с | [01-7-88-planshetov-net](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/01-7-88-planshetov-net.jpg) |  |
| 2 | 7-88 «Добавить планшет»: код | ✅ прошёл | 0.1 с | [02-7-88-dobavit-planshet-kod](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/02-7-88-dobavit-planshet-kod.jpg) |  |
| 3 | 7-88 Код старше 10 минут не подходит | ✅ прошёл | 2.8 с | [03-7-88-kod-starshe-10-minut-ne-podhodit](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/03-7-88-kod-starshe-10-minut-ne-podhodit.jpg) | · Планшет центра Введите код из кабинета центра Код показывает сотрудник центра в кабинете: «Планшеты» → «Добавить планшет» Код не подошёл. Проверьте цифры или попросите новый Подключить Назад |
| 4 | 7-88 Планшет подключён | ✅ прошёл | 0.1 с | [04-7-88-planshet-podklyuchen](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/04-7-88-planshet-podklyuchen.jpg) | Зал Давно не выходил на связь Был на связи: 26 декабря в 04:20 · Волонтёр: Волонтёр f3a21 Отключить |
| 5 | 7-88 Планшеты сотруднику | ✅ прошёл | 0.1 с | [05-7-88-planshety-sotrudniku](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/05-7-88-planshety-sotrudniku.jpg) | 404: КНИГА СЕМЬИ Такой страницы нет Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте. Откройте книгу или вернитесь на главную. На главную |
| 6 | 7-89 «Добавить волонтёра»: код один раз | ✅ прошёл | 0.3 с | [06-7-89-dobavit-volontera-kod-odin-raz](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz.jpg) [06-7-89-dobavit-volontera-kod-odin-raz-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/06-7-89-dobavit-volontera-kod-odin-raz-ves.jpg) |  |
| 7 | 7-89 После обновления кода не видно | ✅ прошёл | 0.1 с | [07-7-89-posle-obnovleniya-koda-ne-vidno](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno.jpg) [07-7-89-posle-obnovleniya-koda-ne-vidno-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/07-7-89-posle-obnovleniya-koda-ne-vidno-ves.jpg) | четыре цифры подряд в списке: нет; Волонтёр f3a21 Код ещё не выдан Выдать код Выключить Пример Помощник Код выдан 26 декабря Сменить код Выключить |
| 8 | 7-89 Код волонтёра на планшете | ✅ прошёл | 3.1 с | [08-7-89-kod-volontera-na-planshete](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/08-7-89-kod-volontera-na-planshete.jpg) | код: пустил |
| 9 | 7-89 «Сменить код»: старый не подходит | ✅ прошёл | 8.1 с | [09-7-89-smenit-kod-staryy-ne-podhodit](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit.jpg) [09-7-89-smenit-kod-staryy-ne-podhodit-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/09-7-89-smenit-kod-staryy-ne-podhodit-ves.jpg) | старый код: не пустил; новый: пустил |
| 10 | 7-89 «Выключить»: код не подходит | ✅ прошёл | 4.1 с | [10-7-89-vyklyuchit-kod-ne-podhodit](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit.jpg) [10-7-89-vyklyuchit-kod-ne-podhodit-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/10-7-89-vyklyuchit-kod-ne-podhodit-ves.jpg) |  |
| 11 | Вопрос перед выключением | ✅ прошёл | 0.0 с | [11-vopros-pered-vyklyucheniem](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem.jpg) [11-vopros-pered-vyklyucheniem-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/11-vopros-pered-vyklyucheniem-ves.jpg) |  |
| 12 | 7-89 «Включить и выдать код» | ✅ прошёл | 0.3 с | [12-7-89-vklyuchit-i-vydat-kod](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod.jpg) [12-7-89-vklyuchit-i-vydat-kod-ves](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/12-7-89-vklyuchit-i-vydat-kod-ves.jpg) |  |
| 13 | 7-106 Ночь: забытый день закрыт | ✅ прошёл | 0.1 с |  | {"closed":1,"recording":0}; закрыл: night |
| 14 | 7-106 Ночью идёт запись: день не прерван | ✅ прошёл | 0.1 с |  | {"closed":0,"recording":1}; день закрыт: false |
| 15 | 7-88 «Отключить» → «Да, отключить» | ✅ прошёл | 1.2 с | [15-7-88-otklyuchit-da-otklyuchit](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/15-7-88-otklyuchit-da-otklyuchit.jpg) |  |
| 16 | Вопрос перед отключением | ✅ прошёл | 0.0 с | [16-vopros-pered-otklyucheniem](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/16-vopros-pered-otklyucheniem.jpg) |  |
| 17 | Отключённый планшет | ✅ прошёл | 0.0 с | [17-otklyuchennyy-planshet](ipad-land/b33-c-prochee-7-88-7-89-7-106-planshety-volo/17-otklyuchennyy-planshet.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)

### ✅ 7-90, 10-64, 10-66, 7-15 АКНЦ: общий код, волонтёры, перевод на баланс — Телефон Android, вертикально

Роль: PIN-центр, суперадмин · папка `android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-90 АКНЦ по PIN: «Волонтёры киоска» | ✅ прошёл | 0.6 с | [01-7-90-aknc-po-pin-volontery-kioska](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/01-7-90-aknc-po-pin-volontery-kioska.jpg) |  |
| 2 | 7-90 Добавить имя сразу, не дожидаясь загрузки | ✅ прошёл | 0.4 с | [02-7-90-dobavit-imya-srazu-ne-dozhidayas-za](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/02-7-90-dobavit-imya-srazu-ne-dozhidayas-za.jpg) |  |
| 3 | 7-90 Имя на киоске, выключенного нет | ✅ прошёл | 9.0 с | [03-7-90-imya-na-kioske-vyklyuchennogo-net](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/03-7-90-imya-na-kioske-vyklyuchennogo-net.jpg) |  |
| 4 | Киоск АКНЦ: список волонтёров | ✅ прошёл | 0.0 с | [04-kiosk-aknc-spisok-volonterov](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/04-kiosk-aknc-spisok-volonterov.jpg) | есть имя: false; после выключения имя на киоске: false |
| 5 | 10-65 Карточка АКНЦ в админке | ✅ прошёл | 0.0 с | [05-10-65-kartochka-aknc-v-adminke](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/05-10-65-kartochka-aknc-v-adminke.jpg) [05-10-65-kartochka-aknc-v-adminke-ves](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/05-10-65-kartochka-aknc-v-adminke-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА АКНЦ Работает Книг 0 Передано семьям 0 Баланс Без баланса Руководителей 0 Сотрудников 0 Планшетов 0 Кабинет центра Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале. Зачем Выберите причину обращение центра сбой или инцидент запрос по закону настройка центра Номер обращения, если есть Открыть кабинет центра Руководителя ещё нет. Первого приглашает суперадмин со свежим кодом: в кабинете «Настройки» → «Сотрудники». Баланс Сейчас книги для АКНЦ бесплатны. Перевести на баланс может суперадмин со свежим кодом, один раз. Перевести АКНЦ на баланс Общий PIN Прежний вход АКНЦ по общему коду — в кабинет и на планшет. Ссылки, QR и книги от него не зависят. Сейчас включён. Выключить можно, когда есть чем войти: хотя бы один руководитель с почтой и один подключённый планшет. Закрытие центра Книги семей не пропадут: сначала их пере |
| 6 | 10-66 Без руководителя и планшета общий PIN не выключить | ✅ прошёл | 0.0 с | [06-10-66-bez-rukovoditelya-i-plansheta-obsc](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/06-10-66-bez-rukovoditelya-i-plansheta-obsc.jpg) [06-10-66-bez-rukovoditelya-i-plansheta-obsc-ves](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/06-10-66-bez-rukovoditelya-i-plansheta-obsc-ves.jpg) | кнопка есть: 0; КНИГА СЕМЬИ · АДМИНКА АКНЦ Работает Книг 0 Передано семьям 0 Баланс Без баланса Руководителей 0 Сотрудников 0 Планшетов 0 Кабинет центра Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале. Зачем Выберите причину обращение центра сбой или инцидент запр |
| 7 | 10-66 С руководителем и планшетом: выключить | ✅ прошёл | 3.3 с | [07-10-66-s-rukovoditelem-i-planshetom-vykly](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/07-10-66-s-rukovoditelem-i-planshetom-vykly.jpg) [07-10-66-s-rukovoditelem-i-planshetom-vykly-ves](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/07-10-66-s-rukovoditelem-i-planshetom-vykly-ves.jpg) | ответ: ?ok=Общий+PIN+выключен.+Вход+—+почтой+и+подключённым+планшетом.; pin_login=false |
| 8 | Личный вход руководителя АКНЦ работает | ✅ прошёл | 0.0 с | [08-lichnyy-vhod-rukovoditelya-aknc-rabotaet](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/08-lichnyy-vhod-rukovoditelya-aknc-rabotaet.jpg) [08-lichnyy-vhod-rukovoditelya-aknc-rabotaet-ves](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/08-lichnyy-vhod-rukovoditelya-aknc-rabotaet-ves.jpg) | Центр: АКНЦ · Руководитель O Разделы: Сводка ▾ Сводка Записать новую книгу Запись идёт на планшете. Платить не нужно. Книги центра Записано 0 Готово 0 Передано 0 На балансе Без баланса Что ждёт вас Се |
| 9 | 7-15 Общий код отключён: адрес АКНЦ | ✅ прошёл | 1.5 с | [09-7-15-obschiy-kod-otklyuchen-adres-aknc](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/09-7-15-obschiy-kod-otklyuchen-adres-aknc.jpg) [09-7-15-obschiy-kod-otklyuchen-adres-aknc-ves](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/09-7-15-obschiy-kod-otklyuchen-adres-aknc-ves.jpg) | адрес /center; форма PIN: 0 |
| 10 | Адрес АКНЦ без общего кода | ✅ прошёл | 0.0 с | [10-adres-aknc-bez-obschego-koda](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/10-adres-aknc-bez-obschego-koda.jpg) |  |
| 11 | Старая вкладка по PIN после отключения | ✅ прошёл | 0.0 с | [11-staraya-vkladka-po-pin-posle-otklyucheni](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/11-staraya-vkladka-po-pin-posle-otklyucheni.jpg) | /center: Кабинет центра Войдите по почте, на которую пришло приглашение центра. Ваша почта Получить код; киоск: поле PIN волонтёра 0 |
| 12 | Киоск без общего кода | ✅ прошёл | 0.0 с | [12-kiosk-bez-obschego-koda](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/12-kiosk-bez-obschego-koda.jpg) |  |
| 13 | 10-66 «Включить общий PIN» | ✅ прошёл | 2.4 с | [13-10-66-vklyuchit-obschiy-pin](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/13-10-66-vklyuchit-obschiy-pin.jpg) [13-10-66-vklyuchit-obschiy-pin-ves](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/13-10-66-vklyuchit-obschiy-pin-ves.jpg) |  |
| 14 | 10-64 «Перевести АКНЦ на баланс» | ✅ прошёл | 4.8 с | [14-10-64-perevesti-aknc-na-balans](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/14-10-64-perevesti-aknc-na-balans.jpg) [14-10-64-perevesti-aknc-na-balans-ves](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/14-10-64-perevesti-aknc-na-balans-ves.jpg) |  |
| 15 | Вопрос «Да, перевести и добавить 10 книг» | ✅ прошёл | 0.0 с | [15-vopros-da-perevesti-i-dobavit-10-knig](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/15-vopros-da-perevesti-i-dobavit-10-knig.jpg) [15-vopros-da-perevesti-i-dobavit-10-knig-ves](android/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/15-vopros-da-perevesti-i-dobavit-10-knig-ves.jpg) | баланс: 10/0, billing=balance; повтор со старой вкладки: 10/0; ?ok=АКНЦ+уже+на+балансе.+Второй+раз+книги+не+прибавились. |

### ✅ 7-90, 10-64, 10-66, 7-15 АКНЦ: общий код, волонтёры, перевод на баланс — iPad, горизонтально

Роль: PIN-центр, суперадмин · папка `ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-90 АКНЦ по PIN: «Волонтёры киоска» | ✅ прошёл | 0.6 с | [01-7-90-aknc-po-pin-volontery-kioska](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/01-7-90-aknc-po-pin-volontery-kioska.jpg) |  |
| 2 | 7-90 Добавить имя сразу, не дожидаясь загрузки | ✅ прошёл | 0.3 с | [02-7-90-dobavit-imya-srazu-ne-dozhidayas-za](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/02-7-90-dobavit-imya-srazu-ne-dozhidayas-za.jpg) |  |
| 3 | 7-90 Имя на киоске, выключенного нет | ✅ прошёл | 9.2 с | [03-7-90-imya-na-kioske-vyklyuchennogo-net](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/03-7-90-imya-na-kioske-vyklyuchennogo-net.jpg) |  |
| 4 | Киоск АКНЦ: список волонтёров | ✅ прошёл | 0.0 с | [04-kiosk-aknc-spisok-volonterov](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/04-kiosk-aknc-spisok-volonterov.jpg) | есть имя: false; после выключения имя на киоске: false |
| 5 | 10-65 Карточка АКНЦ в админке | ✅ прошёл | 0.0 с | [05-10-65-kartochka-aknc-v-adminke](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/05-10-65-kartochka-aknc-v-adminke.jpg) [05-10-65-kartochka-aknc-v-adminke-ves](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/05-10-65-kartochka-aknc-v-adminke-ves.jpg) | КНИГА СЕМЬИ · АДМИНКА АКНЦ Работает Книг 0 Передано семьям 0 Баланс Без баланса Руководителей 0 Сотрудников 0 Планшетов 0 Кабинет центра Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале. Зачем Номер обращения, если есть Открыть кабинет центра Руководителя ещё нет. Первого приглашает суперадмин со свежим кодом: в кабинете «Настройки» → «Сотрудники». Баланс Сейчас книги для АКНЦ бесплатны. Перевести на баланс может суперадмин со свежим кодом, один раз. Перевести АКНЦ на баланс Общий PIN Прежний вход АКНЦ по общему коду — в кабинет и на планшет. Ссылки, QR и книги от него не зависят. Сейчас включён. Выключить можно, когда есть чем войти: хотя бы один руководитель с почтой и один подключённый планшет. Закрытие центра Книги семей не пропадут: сначала их передают семьям. Последствия — на следующем экране. Начать закрытие |
| 6 | 10-66 Без руководителя и планшета общий PIN не выключить | ✅ прошёл | 0.0 с | [06-10-66-bez-rukovoditelya-i-plansheta-obsc](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/06-10-66-bez-rukovoditelya-i-plansheta-obsc.jpg) [06-10-66-bez-rukovoditelya-i-plansheta-obsc-ves](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/06-10-66-bez-rukovoditelya-i-plansheta-obsc-ves.jpg) | кнопка есть: 0; КНИГА СЕМЬИ · АДМИНКА АКНЦ Работает Книг 0 Передано семьям 0 Баланс Без баланса Руководителей 0 Сотрудников 0 Планшетов 0 Кабинет центра Откроется на час. Имена, рассказы и счета скрыты. Вход и каждое действие видны центру в его журнале. Зачем Номер обращения, если есть Открыть кабинет центра Руково |
| 7 | 10-66 С руководителем и планшетом: выключить | ✅ прошёл | 3.8 с | [07-10-66-s-rukovoditelem-i-planshetom-vykly](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/07-10-66-s-rukovoditelem-i-planshetom-vykly.jpg) [07-10-66-s-rukovoditelem-i-planshetom-vykly-ves](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/07-10-66-s-rukovoditelem-i-planshetom-vykly-ves.jpg) | ответ: ?ok=Общий+PIN+выключен.+Вход+—+почтой+и+подключённым+планшетом.; pin_login=false |
| 8 | Личный вход руководителя АКНЦ работает | ✅ прошёл | 0.0 с | [08-lichnyy-vhod-rukovoditelya-aknc-rabotaet](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/08-lichnyy-vhod-rukovoditelya-aknc-rabotaet.jpg) | Центр: АКНЦ · Руководитель O Сводка Книги Старейшины Архив Волонтёры Планшеты Ссылки Баланс Печать Статистика Помощь Настройки Сводка Записать новую книгу Запись идёт на планшете. Платить не нужно. Кн |
| 9 | 7-15 Общий код отключён: адрес АКНЦ | ✅ прошёл | 2.1 с | [09-7-15-obschiy-kod-otklyuchen-adres-aknc](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/09-7-15-obschiy-kod-otklyuchen-adres-aknc.jpg) [09-7-15-obschiy-kod-otklyuchen-adres-aknc-ves](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/09-7-15-obschiy-kod-otklyuchen-adres-aknc-ves.jpg) | адрес /center; форма PIN: 0 |
| 10 | Адрес АКНЦ без общего кода | ✅ прошёл | 0.0 с | [10-adres-aknc-bez-obschego-koda](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/10-adres-aknc-bez-obschego-koda.jpg) |  |
| 11 | Старая вкладка по PIN после отключения | ✅ прошёл | 0.1 с | [11-staraya-vkladka-po-pin-posle-otklyucheni](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/11-staraya-vkladka-po-pin-posle-otklyucheni.jpg) | /center: Кабинет центра Войдите по почте, на которую пришло приглашение центра. Ваша почта Получить код; киоск: поле PIN волонтёра 0 |
| 12 | Киоск без общего кода | ✅ прошёл | 0.0 с | [12-kiosk-bez-obschego-koda](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/12-kiosk-bez-obschego-koda.jpg) |  |
| 13 | 10-66 «Включить общий PIN» | ✅ прошёл | 2.3 с | [13-10-66-vklyuchit-obschiy-pin](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/13-10-66-vklyuchit-obschiy-pin.jpg) [13-10-66-vklyuchit-obschiy-pin-ves](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/13-10-66-vklyuchit-obschiy-pin-ves.jpg) |  |
| 14 | 10-64 «Перевести АКНЦ на баланс» | ✅ прошёл | 5.2 с | [14-10-64-perevesti-aknc-na-balans](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/14-10-64-perevesti-aknc-na-balans.jpg) [14-10-64-perevesti-aknc-na-balans-ves](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/14-10-64-perevesti-aknc-na-balans-ves.jpg) |  |
| 15 | Вопрос «Да, перевести и добавить 10 книг» | ✅ прошёл | 0.0 с | [15-vopros-da-perevesti-i-dobavit-10-knig](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/15-vopros-da-perevesti-i-dobavit-10-knig.jpg) [15-vopros-da-perevesti-i-dobavit-10-knig-ves](ipad-land/b33-c-prochee-7-90-10-64-10-66-7-15-aknc-obs/15-vopros-da-perevesti-i-dobavit-10-knig-ves.jpg) | баланс: 10/0, billing=balance; повтор со старой вкладки: 10/0; ?ok=АКНЦ+уже+на+балансе.+Второй+раз+книги+не+прибавились. |

### ✅ 7-91, 7-92, 7-93, 7-94, 7-33 Статистика, пример, архив, журнал — Телефон Android, вертикально

Роль: руководитель, сотрудник · папка `android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-91 Статистика | ✅ прошёл | 0.1 с | [01-7-91-statistika](android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/01-7-91-statistika.jpg) [01-7-91-statistika-ves](android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/01-7-91-statistika-ves.jpg) | recorded=3, ready=3, handed=1, gifts=0 |
| 2 | 7-91 Другой год | ✅ прошёл | 0.0 с | [02-7-91-drugoy-god](android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/02-7-91-drugoy-god.jpg) [02-7-91-drugoy-god-ves](android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/02-7-91-drugoy-god-ves.jpg) | годы: 2026 год, 2025 год; Весь 2026 год Записано 2 Готово 3 Передано 1 Подарки 0 Декабрь Записано 2 Готово 3 Передано 1 Подарки 0 Ноябрь В этом месяце ничего не было Октябрь В этом месяце ничего не было Сентябрь В этом месяце ничего не было Август В этом месяце ничего не было Июль В этом месяце ничего не было Июнь В этом месяце ничего не было Май В этом месяце ничего не был |
| 3 | 7-91 «Скачать таблицу»: без имён, кириллица | ✅ прошёл | 0.0 с |  | тип text/csv; charset=utf-8, первые байты efbbbf, начало:  Месяц;Записано;Готово;Передано;Подарки;Начато по подаркам январь 2025 г.;0;0;0;0;0 февраль 2025 г.;0;0;0;0;0 март 2025 г.;0;0;0;0;0 апрель 2025 г.;0;0;0;0;0 май 2025 г.;0;0;0;0;0 июнь 2025 г.;0 |
| 4 | 7-92 Пример после подтверждения | ✅ прошёл | 0.1 с | [04-7-92-primer-posle-podtverzhdeniya](android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/04-7-92-primer-posle-podtverzhdeniya.jpg) [04-7-92-primer-posle-podtverzhdeniya-ves](android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/04-7-92-primer-posle-podtverzhdeniya-ves.jpg) |  |
| 5 | 7-93 Архив руководителя | ✅ прошёл | 0.4 с | [05-7-93-arhiv-rukovoditelya](android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/05-7-93-arhiv-rukovoditelya.jpg) [05-7-93-arhiv-rukovoditelya-ves](android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/05-7-93-arhiv-rukovoditelya-ves.jpg) | Архив центра «ФК2-Центр, киоск, админка Числа android 51862936639» Книги и главы рассказчиков, записанных в центре, которые дали согласие на хранение в архиве: текст RU · KR и живой голос. АРХИВ ЦЕНТРА «ФК2-ЦЕНТР, КИОСК, АДМИНКА ЧИСЛА ANDROID 51862936639» · 기록 보관소 Пример Архивный Книга семьи · Пример Архивный Открыть книгу книга ещё не собрана · книга 2.0: 8 связных глав ГЛАВА 1. КОРНИ Дом у реки глава ГЛАВА 2. ДЕТСТВО Дом у реки глава ГЛАВА 3. ЮНОСТЬ И УЧЁБА Дом у реки глава ГЛАВА 4. РАБОТА И Д |
| 6 | 7-94 «Семьи» по старому адресу: руководитель | ✅ прошёл | 0.1 с |  | 200 → /center/books |
| 7 | 7-94 «Семьи» по старому адресу: сотрудник | ✅ прошёл | 0.1 с |  | 200 → /center/books |
| 8 | 7-33 Журнал: 50 записей и «Показать раньше» | ✅ прошёл | 0.1 с | [08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh](android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh.jpg) [08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-ves](android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-ves.jpg) | строк: 50; Изменено решение, кому книга Руководитель · 23 декабря в 06:21 Изменено решение, кому книга Руководитель · 23 декабря в 07:21 Изменено решение, кому книга Руководитель · 23 декабря в 08:21 Изменено решение, кому книга Руководитель · 23 декабря в 09:21 Изменено решение, кому книга Руководитель · 23 декабря в 10:21 Изменено решение, кому книга Руководитель · 23 декабря в 11:21 Изменено решение, кому книга Руководитель · 23 декабря в 12:21 Изменено решение, кому книга Руководитель · 23 декабря в 13 |
| 9 | 7-33 «Показать раньше» | ✅ прошёл | 0.1 с | [09-7-33-pokazat-ran-she](android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/09-7-33-pokazat-ran-she.jpg) [09-7-33-pokazat-ran-she-ves](android/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/09-7-33-pokazat-ran-she-ves.jpg) | строк: 23 |

### ✅ 7-91, 7-92, 7-93, 7-94, 7-33 Статистика, пример, архив, журнал — iPad, горизонтально

Роль: руководитель, сотрудник · папка `ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | 7-91 Статистика | ✅ прошёл | 0.1 с | [01-7-91-statistika](ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/01-7-91-statistika.jpg) [01-7-91-statistika-ves](ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/01-7-91-statistika-ves.jpg) | recorded=3, ready=3, handed=1, gifts=0 |
| 2 | 7-91 Другой год | ✅ прошёл | 0.1 с | [02-7-91-drugoy-god](ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/02-7-91-drugoy-god.jpg) [02-7-91-drugoy-god-ves](ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/02-7-91-drugoy-god-ves.jpg) | годы: 2026 год, 2025 год; Весь 2026 год Записано 2 Готово 3 Передано 1 Подарки 0 Декабрь Записано 2 Готово 3 Передано 1 Подарки 0 Ноябрь В этом месяце ничего не было Октябрь В этом месяце ничего не было Сентябрь В этом месяце ничего не было Август В этом месяце ничего не было Июль В этом месяце ничего не было Июнь В этом месяце ничего не было Май В этом месяце ничего не был |
| 3 | 7-91 «Скачать таблицу»: без имён, кириллица | ✅ прошёл | 0.0 с |  | тип text/csv; charset=utf-8, первые байты efbbbf, начало:  Месяц;Записано;Готово;Передано;Подарки;Начато по подаркам январь 2025 г.;0;0;0;0;0 февраль 2025 г.;0;0;0;0;0 март 2025 г.;0;0;0;0;0 апрель 2025 г.;0;0;0;0;0 май 2025 г.;0;0;0;0;0 июнь 2025 г.;0 |
| 4 | 7-92 Пример после подтверждения | ✅ прошёл | 0.1 с | [04-7-92-primer-posle-podtverzhdeniya](ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/04-7-92-primer-posle-podtverzhdeniya.jpg) [04-7-92-primer-posle-podtverzhdeniya-ves](ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/04-7-92-primer-posle-podtverzhdeniya-ves.jpg) |  |
| 5 | 7-93 Архив руководителя | ✅ прошёл | 0.3 с | [05-7-93-arhiv-rukovoditelya](ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/05-7-93-arhiv-rukovoditelya.jpg) [05-7-93-arhiv-rukovoditelya-ves](ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/05-7-93-arhiv-rukovoditelya-ves.jpg) | Архив центра «ФК2-Центр, киоск, админка Числа ipad-land 51862936639» Книги и главы рассказчиков, записанных в центре, которые дали согласие на хранение в архиве: текст RU · KR и живой голос. АРХИВ ЦЕНТРА «ФК2-ЦЕНТР, КИОСК, АДМИНКА ЧИСЛА IPAD-LAND 51862936639» · 기록 보관소 Пример Архивный Книга семьи · Пример Архивный Открыть книгу книга ещё не собрана · книга 2.0: 8 связных глав ГЛАВА 1. КОРНИ Дом у реки глава ГЛАВА 2. ДЕТСТВО Дом у реки глава ГЛАВА 3. ЮНОСТЬ И УЧЁБА Дом у реки глава ГЛАВА 4. РАБОТА |
| 6 | 7-94 «Семьи» по старому адресу: руководитель | ✅ прошёл | 0.1 с |  | 200 → /center/books |
| 7 | 7-94 «Семьи» по старому адресу: сотрудник | ✅ прошёл | 0.1 с |  | 200 → /center/books |
| 8 | 7-33 Журнал: 50 записей и «Показать раньше» | ✅ прошёл | 0.2 с | [08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh](ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh.jpg) [08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-ves](ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/08-7-33-zhurnal-50-zapisey-i-pokazat-ran-sh-ves.jpg) | строк: 50; Изменено решение, кому книга Руководитель · 23 декабря в 06:21 Изменено решение, кому книга Руководитель · 23 декабря в 07:21 Изменено решение, кому книга Руководитель · 23 декабря в 08:21 Изменено решение, кому книга Руководитель · 23 декабря в 09:21 Изменено решение, кому книга Руководитель · 23 декабря в 10:21 Изменено решение, кому книга Руководитель · 23 декабря в 11:21 Изменено решение, кому книга Руководитель · 23 декабря в 12:21 Изменено решение, кому книга Руководитель · 23 декабря в 13 |
| 9 | 7-33 «Показать раньше» | ✅ прошёл | 0.1 с | [09-7-33-pokazat-ran-she](ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/09-7-33-pokazat-ran-she.jpg) [09-7-33-pokazat-ran-she-ves](ipad-land/b33-c-prochee-7-91-7-92-7-93-7-94-7-33-stati/09-7-33-pokazat-ran-she-ves.jpg) | строк: 23 |
