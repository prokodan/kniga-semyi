# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51627029944
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 16, прошло 14, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 7-25, 7-26 Чужой центр и ручки без права | desktop | — | упал до первого шага или между шагами | desktop/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch-popytka-2 |
| 7-25, 7-26 Чужой центр и ручки без права | iphone | — | упал до первого шага или между шагами | iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch-popytka-2 |

## Все шаги

### ✅ 10-65, 10-71 Оператор и PIN: деньги центра — Компьютер

Роль: оператор · папка `desktop/b33-c-lyudi-10-65-10-71-operator-i-pin-den`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оператор видит счёт без кнопки оплаты | ✅ прошёл | 0.1 с | [01-operator-vidit-schet-bez-knopki-oplaty](desktop/b33-c-lyudi-10-65-10-71-operator-i-pin-den/01-operator-vidit-schet-bez-knopki-oplaty.jpg) |  |
| 2 | Оператор: карточка АКНЦ, перевод на баланс | ✅ прошёл | 1.1 с | [02-operator-kartochka-aknc-perevod-na-balan](desktop/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan.jpg) [02-operator-kartochka-aknc-perevod-na-balan-ves](desktop/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan-ves.jpg) | блок перевода у оператора: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |
| 3 | По запасному PIN: «Оплачено» не проходит | ✅ прошёл | 1.5 с | [03-po-zapasnomu-pin-oplacheno-ne-prohodit](desktop/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit.jpg) | кнопка оплаты по PIN видна: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |

### ✅ 10-65, 10-71 Оператор и PIN: деньги центра — iPhone, вертикально

Роль: оператор · папка `iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оператор видит счёт без кнопки оплаты | ✅ прошёл | 0.1 с | [01-operator-vidit-schet-bez-knopki-oplaty](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/01-operator-vidit-schet-bez-knopki-oplaty.jpg) |  |
| 2 | Оператор: карточка АКНЦ, перевод на баланс | ✅ прошёл | 1.2 с | [02-operator-kartochka-aknc-perevod-na-balan](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan.jpg) [02-operator-kartochka-aknc-perevod-na-balan-ves](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan-ves.jpg) | блок перевода у оператора: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |
| 3 | По запасному PIN: «Оплачено» не проходит | ✅ прошёл | 1.4 с | [03-po-zapasnomu-pin-oplacheno-ne-prohodit](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit.jpg) [03-po-zapasnomu-pin-oplacheno-ne-prohodit-ves](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit-ves.jpg) | кнопка оплаты по PIN видна: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |

Сайт сообщал:
- консоль: TypeError: Load failed
- консоль: [error]  Load failed
- консоль: [global-error]  Load failed

### ✅ 7-14, 7-15, 7-16 Кабинет АКНЦ по общему PIN — Компьютер

Роль: PIN-центр · папка `desktop/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес АКНЦ без входа | ✅ прошёл | 0.1 с | [01-adres-aknc-bez-vhoda](desktop/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/01-adres-aknc-bez-vhoda.jpg) |  |
| 2 | Пять неверных PIN подряд | ✅ прошёл | 6.7 с | [02-pyat-nevernyh-pin-podryad](desktop/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/02-pyat-nevernyh-pin-podryad.jpg) | ответы на неверный PIN: 401, 401, 401, 401, 429, 429; верный PIN во время паузы: 429 |
| 3 | Верный PIN с другого места | ✅ прошёл | 0.6 с | [03-vernyy-pin-s-drugogo-mesta](desktop/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta.jpg) [03-vernyy-pin-s-drugogo-mesta-ves](desktop/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta-ves.jpg) |  |
| 4 | 7-14 «Выйти» из кабинета АКНЦ | ✅ прошёл | 1.6 с | [04-7-14-vyyti-iz-kabineta-aknc](desktop/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/04-7-14-vyyti-iz-kabineta-aknc.jpg) | после выхода: /center/aknc |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 7-14, 7-15, 7-16 Кабинет АКНЦ по общему PIN — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес АКНЦ без входа | ✅ прошёл | 0.2 с | [01-adres-aknc-bez-vhoda](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/01-adres-aknc-bez-vhoda.jpg) |  |
| 2 | Пять неверных PIN подряд | ✅ прошёл | 6.7 с | [02-pyat-nevernyh-pin-podryad](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/02-pyat-nevernyh-pin-podryad.jpg) | ответы на неверный PIN: 401, 401, 401, 401, 429, 429; верный PIN во время паузы: 429 |
| 3 | Верный PIN с другого места | ✅ прошёл | 0.6 с | [03-vernyy-pin-s-drugogo-mesta](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta.jpg) [03-vernyy-pin-s-drugogo-mesta-ves](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta-ves.jpg) |  |
| 4 | 7-14 «Выйти» из кабинета АКНЦ | ✅ прошёл | 1.6 с | [04-7-14-vyyti-iz-kabineta-aknc](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/04-7-14-vyyti-iz-kabineta-aknc.jpg) | после выхода: /center/aknc |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 7-18, 7-76 Сотрудник: что открыто и что закрыто — Компьютер

Роль: сотрудник · папка `desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сводка глазами сотрудника | ✅ прошёл | 0.2 с | [01-svodka-glazami-sotrudnika](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/01-svodka-glazami-sotrudnika.jpg) |  |
| 2 | Закрытые разделы по прямому адресу | ✅ прошёл | 1.6 с | [02-zakrytye-razdely-po-pryamomu-adresu](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/02-zakrytye-razdely-po-pryamomu-adresu.jpg) | /center: 200; /center/books: 200; /center/elders: 200; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 200; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/books/1c3024c5…/erase: 404 |
| 3 | Сотрудник: Книги | ✅ прошёл | 0.1 с | [03-sotrudnik-knigi](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/03-sotrudnik-knigi.jpg) |  |
| 4 | Сотрудник: Старейшины | ✅ прошёл | 0.1 с | [04-sotrudnik-stareyshiny](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny.jpg) [04-sotrudnik-stareyshiny-ves](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny-ves.jpg) |  |
| 5 | Сотрудник: Архив | ✅ прошёл | 0.1 с | [05-sotrudnik-arhiv](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/05-sotrudnik-arhiv.jpg) |  |
| 6 | Сотрудник: Волонтёры | ✅ прошёл | 0.1 с | [06-sotrudnik-volontery](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/06-sotrudnik-volontery.jpg) |  |
| 7 | Сотрудник: Статистика | ✅ прошёл | 0.0 с | [07-sotrudnik-statistika](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika.jpg) [07-sotrudnik-statistika-ves](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika-ves.jpg) |  |
| 8 | Сотрудник: Помощь | ✅ прошёл | 0.1 с | [08-sotrudnik-pomosch](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/08-sotrudnik-pomosch.jpg) |  |
| 9 | Карточка книги у сотрудника: удаления нет | ✅ прошёл | 0.1 с | [09-kartochka-knigi-u-sotrudnika-udaleniya-n](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n.jpg) [09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves](desktop/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-18, 7-76 Сотрудник: что открыто и что закрыто — iPhone, вертикально

Роль: сотрудник · папка `iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сводка глазами сотрудника | ✅ прошёл | 0.1 с | [01-svodka-glazami-sotrudnika](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/01-svodka-glazami-sotrudnika.jpg) [01-svodka-glazami-sotrudnika-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/01-svodka-glazami-sotrudnika-ves.jpg) |  |
| 2 | Закрытые разделы по прямому адресу | ✅ прошёл | 1.7 с | [02-zakrytye-razdely-po-pryamomu-adresu](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/02-zakrytye-razdely-po-pryamomu-adresu.jpg) | /center: 200; /center/books: 200; /center/elders: 200; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 200; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/books/f80a9bef…/erase: 404 |
| 3 | Сотрудник: Книги | ✅ прошёл | 0.1 с | [03-sotrudnik-knigi](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/03-sotrudnik-knigi.jpg) |  |
| 4 | Сотрудник: Старейшины | ✅ прошёл | 0.1 с | [04-sotrudnik-stareyshiny](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny.jpg) [04-sotrudnik-stareyshiny-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny-ves.jpg) |  |
| 5 | Сотрудник: Архив | ✅ прошёл | 0.1 с | [05-sotrudnik-arhiv](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/05-sotrudnik-arhiv.jpg) [05-sotrudnik-arhiv-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/05-sotrudnik-arhiv-ves.jpg) |  |
| 6 | Сотрудник: Волонтёры | ✅ прошёл | 0.1 с | [06-sotrudnik-volontery](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/06-sotrudnik-volontery.jpg) [06-sotrudnik-volontery-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/06-sotrudnik-volontery-ves.jpg) |  |
| 7 | Сотрудник: Статистика | ✅ прошёл | 0.1 с | [07-sotrudnik-statistika](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika.jpg) [07-sotrudnik-statistika-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika-ves.jpg) |  |
| 8 | Сотрудник: Помощь | ✅ прошёл | 0.1 с | [08-sotrudnik-pomosch](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/08-sotrudnik-pomosch.jpg) [08-sotrudnik-pomosch-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/08-sotrudnik-pomosch-ves.jpg) |  |
| 9 | Карточка книги у сотрудника: удаления нет | ✅ прошёл | 0.2 с | [09-kartochka-knigi-u-sotrudnika-udaleniya-n](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n.jpg) [09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-19 Общий PIN АКНЦ: новые разделы закрыты — Компьютер

Роль: PIN-центр · папка `desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Войти по общему PIN | ✅ прошёл | 0.6 с | [01-voyti-po-obschemu-pin](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin.jpg) [01-voyti-po-obschemu-pin-ves](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin-ves.jpg) |  |
| 2 | Прямые адреса новых разделов | ✅ прошёл | 1.3 с | [02-pryamye-adresa-novyh-razdelov](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov.jpg) [02-pryamye-adresa-novyh-razdelov-ves](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov-ves.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 404; /center/help: 404; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/families: 200; /center/setup: 200 |
| 3 | PIN: Сводка | ✅ прошёл | 0.1 с | [03-pin-svodka](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka.jpg) [03-pin-svodka-ves](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka-ves.jpg) |  |
| 4 | PIN: Семьи | ✅ прошёл | 0.1 с | [04-pin-sem-i](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/04-pin-sem-i.jpg) |  |
| 5 | PIN: Архив | ✅ прошёл | 0.1 с | [05-pin-arhiv](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv.jpg) [05-pin-arhiv-ves](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv-ves.jpg) |  |
| 6 | PIN: Волонтёры | ✅ прошёл | 0.1 с | [06-pin-volontery](desktop/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/06-pin-volontery.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-19 Общий PIN АКНЦ: новые разделы закрыты — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Войти по общему PIN | ✅ прошёл | 0.8 с | [01-voyti-po-obschemu-pin](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin.jpg) [01-voyti-po-obschemu-pin-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin-ves.jpg) |  |
| 2 | Прямые адреса новых разделов | ✅ прошёл | 2.3 с | [02-pryamye-adresa-novyh-razdelov](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov.jpg) [02-pryamye-adresa-novyh-razdelov-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov-ves.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 404; /center/help: 404; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/families: 200; /center/setup: 200 |
| 3 | PIN: Сводка | ✅ прошёл | 0.1 с | [03-pin-svodka](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka.jpg) [03-pin-svodka-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka-ves.jpg) |  |
| 4 | PIN: Семьи | ✅ прошёл | 0.1 с | [04-pin-sem-i](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/04-pin-sem-i.jpg) [04-pin-sem-i-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/04-pin-sem-i-ves.jpg) |  |
| 5 | PIN: Архив | ✅ прошёл | 0.2 с | [05-pin-arhiv](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv.jpg) [05-pin-arhiv-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv-ves.jpg) |  |
| 6 | PIN: Волонтёры | ✅ прошёл | 0.1 с | [06-pin-volontery](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/06-pin-volontery.jpg) [06-pin-volontery-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/06-pin-volontery-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-20…7-23 Команда в кабинете центра — Компьютер

Роль: админ-режим · папка `desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин открывает центр в админке | ✅ прошёл | 0.0 с | [01-superadmin-otkryvaet-centr-v-adminke](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/01-superadmin-otkryvaet-centr-v-adminke.jpg) |  |
| 2 | «Открыть кабинет центра» | ✅ прошёл | 0.1 с | [02-otkryt-kabinet-centra](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/02-otkryt-kabinet-centra.jpg) |  |
| 3 | 7-21 Что открыто команде | ✅ прошёл | 2.3 с | [03-7-21-chto-otkryto-komande](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/03-7-21-chto-otkryto-komande.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 404; /center/volunteers: 200; /center/tablets: 200; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 404; /center/settings: 200; /center/settings/brand: 200; /center/settings/people: 200; /center/settings/log: 200; /center/settings/leave: 404; /center/families: 200; /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/erase: 404; имя рассказчика или почта видны на: нигде |
| 4 | Команда: семьи | ✅ прошёл | 0.1 с | [04-komanda-sem-i](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/04-komanda-sem-i.jpg) |  |
| 5 | Команда: сотрудники | ✅ прошёл | 0.0 с | [05-komanda-sotrudniki](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/05-komanda-sotrudniki.jpg) |  |
| 6 | Команда: журнал | ✅ прошёл | 0.0 с | [06-komanda-zhurnal](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/06-komanda-zhurnal.jpg) |  |
| 7 | 7-23 Суперадмин приглашает руководителя: письмо прежнему | ✅ прошёл | 0.4 с | [07-7-23-superadmin-priglashaet-rukovoditely](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely.jpg) [07-7-23-superadmin-priglashaet-rukovoditely-ves](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely-ves.jpg) | ответ: sent; письма прежнему руководителю: [mail] console login_code \| [mail] console center_mail; приглашённому: [mail] console center_mail |
| 8 | 7-23 Код старше 10 минут: форма просит код | ✅ прошёл | 0.1 с | [08-7-23-kod-starshe-10-minut-forma-prosit-k](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/08-7-23-kod-starshe-10-minut-forma-prosit-k.jpg) |  |
| 9 | 7-20 «Выйти» возвращает в админку | ✅ прошёл | 0.2 с | [09-7-20-vyyti-vozvraschaet-v-adminku](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/09-7-20-vyyti-vozvraschaet-v-adminku.jpg) |  |
| 10 | 7-20 Вход и выход видны центру в журнале | ✅ прошёл | 0.1 с | [10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal.jpg) | Команда вышла из кабинета Команда memoroots · 24 декабря в 22:07 Приглашён сотрудник Команда memoroots · 24 декабря в 22:07 Команда открыла кабинет Команда memoroots · 24 декабря в 22:07 Начата книга Волонтёр · 24 декабря в 22:07 |
| 11 | 7-22 Оператор: сотрудники и журнал закрыты | ✅ прошёл | 0.5 с | [11-7-22-operator-sotrudniki-i-zhurnal-zakry](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/11-7-22-operator-sotrudniki-i-zhurnal-zakry.jpg) | сотрудники 404, журнал 404 |
| 12 | 7-22, 10-60 Лаборатория центры не открывает | ✅ прошёл | 0.3 с | [12-7-22-10-60-laboratoriya-centry-ne-otkryv](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/12-7-22-10-60-laboratoriya-centry-ne-otkryv.jpg) [12-7-22-10-60-laboratoriya-centry-ne-otkryv-ves](desktop/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/12-7-22-10-60-laboratoriya-centry-ne-otkryv-ves.jpg) | 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-20…7-23 Команда в кабинете центра — iPhone, вертикально

Роль: админ-режим · папка `iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин открывает центр в админке | ✅ прошёл | 0.1 с | [01-superadmin-otkryvaet-centr-v-adminke](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/01-superadmin-otkryvaet-centr-v-adminke.jpg) [01-superadmin-otkryvaet-centr-v-adminke-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/01-superadmin-otkryvaet-centr-v-adminke-ves.jpg) |  |
| 2 | «Открыть кабинет центра» | ✅ прошёл | 0.1 с | [02-otkryt-kabinet-centra](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/02-otkryt-kabinet-centra.jpg) [02-otkryt-kabinet-centra-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/02-otkryt-kabinet-centra-ves.jpg) |  |
| 3 | 7-21 Что открыто команде | ✅ прошёл | 3.2 с | [03-7-21-chto-otkryto-komande](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/03-7-21-chto-otkryto-komande.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 404; /center/volunteers: 200; /center/tablets: 200; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 404; /center/settings: 200; /center/settings/brand: 200; /center/settings/people: 200; /center/settings/log: 200; /center/settings/leave: 404; /center/families: 200; /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/erase: 404; имя рассказчика или почта видны на: нигде |
| 4 | Команда: семьи | ✅ прошёл | 0.1 с | [04-komanda-sem-i](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/04-komanda-sem-i.jpg) [04-komanda-sem-i-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/04-komanda-sem-i-ves.jpg) |  |
| 5 | Команда: сотрудники | ✅ прошёл | 0.1 с | [05-komanda-sotrudniki](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/05-komanda-sotrudniki.jpg) [05-komanda-sotrudniki-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/05-komanda-sotrudniki-ves.jpg) |  |
| 6 | Команда: журнал | ✅ прошёл | 0.0 с | [06-komanda-zhurnal](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/06-komanda-zhurnal.jpg) [06-komanda-zhurnal-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/06-komanda-zhurnal-ves.jpg) |  |
| 7 | 7-23 Суперадмин приглашает руководителя: письмо прежнему | ✅ прошёл | 0.4 с | [07-7-23-superadmin-priglashaet-rukovoditely](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely.jpg) [07-7-23-superadmin-priglashaet-rukovoditely-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely-ves.jpg) | ответ: sent; письма прежнему руководителю: [mail] console login_code \| [mail] console center_mail; приглашённому: [mail] console center_mail |
| 8 | 7-23 Код старше 10 минут: форма просит код | ✅ прошёл | 0.1 с | [08-7-23-kod-starshe-10-minut-forma-prosit-k](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/08-7-23-kod-starshe-10-minut-forma-prosit-k.jpg) [08-7-23-kod-starshe-10-minut-forma-prosit-k-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/08-7-23-kod-starshe-10-minut-forma-prosit-k-ves.jpg) |  |
| 9 | 7-20 «Выйти» возвращает в админку | ✅ прошёл | 0.2 с | [09-7-20-vyyti-vozvraschaet-v-adminku](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/09-7-20-vyyti-vozvraschaet-v-adminku.jpg) [09-7-20-vyyti-vozvraschaet-v-adminku-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/09-7-20-vyyti-vozvraschaet-v-adminku-ves.jpg) |  |
| 10 | 7-20 Вход и выход видны центру в журнале | ✅ прошёл | 0.1 с | [10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal.jpg) [10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal-ves.jpg) | Команда вышла из кабинета Команда memoroots · 24 декабря в 22:08 Приглашён сотрудник Команда memoroots · 24 декабря в 22:08 Команда открыла кабинет Команда memoroots · 24 декабря в 22:08 Начата книга Волонтёр · 24 декабря в 22:08 |
| 11 | 7-22 Оператор: сотрудники и журнал закрыты | ✅ прошёл | 0.6 с | [11-7-22-operator-sotrudniki-i-zhurnal-zakry](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/11-7-22-operator-sotrudniki-i-zhurnal-zakry.jpg) | сотрудники 404, журнал 404 |
| 12 | 7-22, 10-60 Лаборатория центры не открывает | ✅ прошёл | 0.6 с | [12-7-22-10-60-laboratoriya-centry-ne-otkryv](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/12-7-22-10-60-laboratoriya-centry-ne-otkryv.jpg) [12-7-22-10-60-laboratoriya-centry-ne-otkryv-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/12-7-22-10-60-laboratoriya-centry-ne-otkryv-ves.jpg) | 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- консоль: TypeError: Load failed
- консоль: [error]  Load failed

### ❌ 7-25, 7-26 Чужой центр и ручки без права — Компьютер

Роль: руководитель, сотрудник · папка `desktop/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ 7-25, 7-26 Чужой центр и ручки без права — Компьютер, попытка 2

Роль: руководитель, сотрудник · папка `desktop/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ 7-25, 7-26 Чужой центр и ручки без права — iPhone, вертикально

Роль: руководитель, сотрудник · папка `iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ❌ 7-25, 7-26 Чужой центр и ручки без права — iPhone, вертикально, попытка 2

Роль: руководитель, сотрудник · папка `iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ 7-34 Пригласить сотрудника и роль меняется — Компьютер

Роль: руководитель · папка `desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласить сотрудника по почте | ✅ прошёл | 0.4 с | [01-priglasit-sotrudnika-po-pochte](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte.jpg) [01-priglasit-sotrudnika-po-pochte-ves](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte-ves.jpg) | письма: [mail] console center_mail |
| 2 | Открыть приглашение без входа | ✅ прошёл | 0.3 с | [02-otkryt-priglashenie-bez-vhoda](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/02-otkryt-priglashenie-bez-vhoda.jpg) |  |
| 3 | Войти под той же почтой | ✅ прошёл | 0.7 с | [03-voyti-pod-toy-zhe-pochtoy](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/03-voyti-pod-toy-zhe-pochtoy.jpg) |  |
| 4 | Присоединиться | ✅ прошёл | 0.1 с | [04-prisoedinit-sya](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/04-prisoedinit-sya.jpg) |  |
| 5 | 7-35 Приглашение второй раз | ✅ прошёл | 0.1 с | [05-7-35-priglashenie-vtoroy-raz](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/05-7-35-priglashenie-vtoroy-raz.jpg) |  |
| 6 | 7-35 Приглашение под другой почтой | ✅ прошёл | 0.5 с | [06-7-35-priglashenie-pod-drugoy-pochtoy](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/06-7-35-priglashenie-pod-drugoy-pochtoy.jpg) |  |
| 7 | 7-35 Просроченное приглашение | ✅ прошёл | 0.5 с | [07-7-35-prosrochennoe-priglashenie](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/07-7-35-prosrochennoe-priglashenie.jpg) |  |
| 8 | 7-36 Отозвать приглашение | ✅ прошёл | 0.8 с | [08-7-36-otozvat-priglashenie](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie.jpg) [08-7-36-otozvat-priglashenie-ves](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie-ves.jpg) |  |
| 9 | 7-36 Единственного руководителя не понизить | ✅ прошёл | 0.4 с | [09-7-36-edinstvennogo-rukovoditelya-ne-poni](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni.jpg) [09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves.jpg) |  |
| 10 | 7-36 Единственного руководителя не убрать | ✅ прошёл | 0.5 с | [10-7-36-edinstvennogo-rukovoditelya-ne-ubra](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra.jpg) [10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves.jpg) |  |
| 11 | 7-36 Сделать сотрудника руководителем и обратно | ✅ прошёл | 0.9 с | [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o.jpg) [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves.jpg) |  |
| 12 | 7-36 Убрать сотрудника: кабинет закрылся сразу | ✅ прошёл | 0.6 с | [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya.jpg) [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves.jpg) |  |
| 13 | Человек без центра видит, что делать | ✅ прошёл | 0.0 с | [13-chelovek-bez-centra-vidit-chto-delat](desktop/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/13-chelovek-bez-centra-vidit-chto-delat.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-34 Пригласить сотрудника и роль меняется — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласить сотрудника по почте | ✅ прошёл | 0.6 с | [01-priglasit-sotrudnika-po-pochte](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte.jpg) [01-priglasit-sotrudnika-po-pochte-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte-ves.jpg) | письма: [mail] console center_mail |
| 2 | Открыть приглашение без входа | ✅ прошёл | 0.2 с | [02-otkryt-priglashenie-bez-vhoda](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/02-otkryt-priglashenie-bez-vhoda.jpg) |  |
| 3 | Войти под той же почтой | ✅ прошёл | 0.6 с | [03-voyti-pod-toy-zhe-pochtoy](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/03-voyti-pod-toy-zhe-pochtoy.jpg) |  |
| 4 | Присоединиться | ✅ прошёл | 0.2 с | [04-prisoedinit-sya](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/04-prisoedinit-sya.jpg) [04-prisoedinit-sya-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/04-prisoedinit-sya-ves.jpg) |  |
| 5 | 7-35 Приглашение второй раз | ✅ прошёл | 0.2 с | [05-7-35-priglashenie-vtoroy-raz](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/05-7-35-priglashenie-vtoroy-raz.jpg) |  |
| 6 | 7-35 Приглашение под другой почтой | ✅ прошёл | 0.5 с | [06-7-35-priglashenie-pod-drugoy-pochtoy](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/06-7-35-priglashenie-pod-drugoy-pochtoy.jpg) |  |
| 7 | 7-35 Просроченное приглашение | ✅ прошёл | 0.5 с | [07-7-35-prosrochennoe-priglashenie](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/07-7-35-prosrochennoe-priglashenie.jpg) |  |
| 8 | 7-36 Отозвать приглашение | ✅ прошёл | 0.8 с | [08-7-36-otozvat-priglashenie](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie.jpg) [08-7-36-otozvat-priglashenie-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie-ves.jpg) |  |
| 9 | 7-36 Единственного руководителя не понизить | ✅ прошёл | 0.4 с | [09-7-36-edinstvennogo-rukovoditelya-ne-poni](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni.jpg) [09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves.jpg) |  |
| 10 | 7-36 Единственного руководителя не убрать | ✅ прошёл | 0.8 с | [10-7-36-edinstvennogo-rukovoditelya-ne-ubra](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra.jpg) [10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves.jpg) |  |
| 11 | 7-36 Сделать сотрудника руководителем и обратно | ✅ прошёл | 1.1 с | [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o.jpg) [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves.jpg) |  |
| 12 | 7-36 Убрать сотрудника: кабинет закрылся сразу | ✅ прошёл | 0.9 с | [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya.jpg) [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves.jpg) |  |
| 13 | Человек без центра видит, что делать | ✅ прошёл | 0.1 с | [13-chelovek-bez-centra-vidit-chto-delat](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/13-chelovek-bez-centra-vidit-chto-delat.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-37 Код старше 10 минут: сотрудники, удаление, закрытие — Компьютер

Роль: руководитель · папка `desktop/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сотрудники просят код | ✅ прошёл | 0.1 с | [01-sotrudniki-prosyat-kod](desktop/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/01-sotrudniki-prosyat-kod.jpg) |  |
| 2 | Удаление книги просит код | ✅ прошёл | 0.1 с | [02-udalenie-knigi-prosit-kod](desktop/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/02-udalenie-knigi-prosit-kod.jpg) |  |
| 3 | Закрытие центра просит код | ✅ прошёл | 0.1 с | [03-zakrytie-centra-prosit-kod](desktop/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/03-zakrytie-centra-prosit-kod.jpg) |  |
| 4 | Ввести код: открылась та же страница | ✅ прошёл | 0.7 с | [04-vvesti-kod-otkrylas-ta-zhe-stranica](desktop/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/04-vvesti-kod-otkrylas-ta-zhe-stranica.jpg) |  |

### ✅ 7-37 Код старше 10 минут: сотрудники, удаление, закрытие — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сотрудники просят код | ✅ прошёл | 0.1 с | [01-sotrudniki-prosyat-kod](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/01-sotrudniki-prosyat-kod.jpg) [01-sotrudniki-prosyat-kod-ves](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/01-sotrudniki-prosyat-kod-ves.jpg) |  |
| 2 | Удаление книги просит код | ✅ прошёл | 0.1 с | [02-udalenie-knigi-prosit-kod](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/02-udalenie-knigi-prosit-kod.jpg) [02-udalenie-knigi-prosit-kod-ves](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/02-udalenie-knigi-prosit-kod-ves.jpg) |  |
| 3 | Закрытие центра просит код | ✅ прошёл | 0.1 с | [03-zakrytie-centra-prosit-kod](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/03-zakrytie-centra-prosit-kod.jpg) [03-zakrytie-centra-prosit-kod-ves](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/03-zakrytie-centra-prosit-kod-ves.jpg) |  |
| 4 | Ввести код: открылась та же страница | ✅ прошёл | 0.5 с | [04-vvesti-kod-otkrylas-ta-zhe-stranica](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/04-vvesti-kod-otkrylas-ta-zhe-stranica.jpg) [04-vvesti-kod-otkrylas-ta-zhe-stranica-ves](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/04-vvesti-kod-otkrylas-ta-zhe-stranica-ves.jpg) |  |
