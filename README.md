# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51778155301
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 20, прошло 19, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| П-22 Счёт: повторное нажатие и письмо «счёт готов» | iphone | 3. «Назад» к той же форме и снова «Получить счёт» | письмо только о новом счёте expect(received).toBe(expected) // Object.is equality Expected: 0 Received: 1 | iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg |

## Все шаги

### ✅ 10-65, 10-71 Оператор и PIN: деньги центра — iPhone, вертикально

Роль: оператор · папка `iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Оператор видит счёт без кнопки оплаты | ✅ прошёл | 0.3 с | [01-operator-vidit-schet-bez-knopki-oplaty](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/01-operator-vidit-schet-bez-knopki-oplaty.jpg) [01-operator-vidit-schet-bez-knopki-oplaty-ves](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/01-operator-vidit-schet-bez-knopki-oplaty-ves.jpg) |  |
| 2 | Оператор: карточка АКНЦ, перевод на баланс | ✅ прошёл | 2.3 с | [02-operator-kartochka-aknc-perevod-na-balan](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan.jpg) [02-operator-kartochka-aknc-perevod-na-balan-ves](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/02-operator-kartochka-aknc-perevod-na-balan-ves.jpg) | блок перевода у оператора: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |
| 3 | По запасному PIN: «Оплачено» не проходит | ✅ прошёл | 2.7 с | [03-po-zapasnomu-pin-oplacheno-ne-prohodit](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit.jpg) [03-po-zapasnomu-pin-oplacheno-ne-prohodit-ves](iphone/b33-c-lyudi-10-65-10-71-operator-i-pin-den/03-po-zapasnomu-pin-oplacheno-ne-prohodit-ves.jpg) | кнопка оплаты по PIN видна: 1; ответ: ?err=Нет+прав+на+это+действие+или+сессия+истекла+—+войдите+в+/admin+ещё+раз. |

### ✅ 7-14, 7-15, 7-16 Кабинет АКНЦ по общему PIN — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Адрес АКНЦ без входа | ✅ прошёл | 0.3 с | [01-adres-aknc-bez-vhoda](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/01-adres-aknc-bez-vhoda.jpg) |  |
| 2 | Пять неверных PIN подряд | ✅ прошёл | 6.8 с | [02-pyat-nevernyh-pin-podryad](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/02-pyat-nevernyh-pin-podryad.jpg) | ответы на неверный PIN: 401, 401, 401, 401, 429, 429; верный PIN во время паузы: 429 |
| 3 | Верный PIN с другого места | ✅ прошёл | 1.1 с | [03-vernyy-pin-s-drugogo-mesta](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta.jpg) [03-vernyy-pin-s-drugogo-mesta-ves](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/03-vernyy-pin-s-drugogo-mesta-ves.jpg) |  |
| 4 | 7-14 «Выйти» из кабинета АКНЦ | ✅ прошёл | 1.7 с | [04-7-14-vyyti-iz-kabineta-aknc](iphone/b33-c-lyudi-7-14-7-15-7-16-kabinet-aknc-po/04-7-14-vyyti-iz-kabineta-aknc.jpg) | после выхода: /center/aknc |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 7-18, 7-76 Сотрудник: что открыто и что закрыто — iPhone, вертикально

Роль: сотрудник · папка `iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сводка глазами сотрудника | ✅ прошёл | 0.1 с | [01-svodka-glazami-sotrudnika](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/01-svodka-glazami-sotrudnika.jpg) [01-svodka-glazami-sotrudnika-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/01-svodka-glazami-sotrudnika-ves.jpg) |  |
| 2 | Закрытые разделы по прямому адресу | ✅ прошёл | 1.7 с | [02-zakrytye-razdely-po-pryamomu-adresu](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/02-zakrytye-razdely-po-pryamomu-adresu.jpg) | /center: 200; /center/books: 200; /center/elders: 200; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 200; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/books/62dec40d…/erase: 404 |
| 3 | Сотрудник: Книги | ✅ прошёл | 0.1 с | [03-sotrudnik-knigi](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/03-sotrudnik-knigi.jpg) |  |
| 4 | Сотрудник: Старейшины | ✅ прошёл | 0.1 с | [04-sotrudnik-stareyshiny](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny.jpg) [04-sotrudnik-stareyshiny-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/04-sotrudnik-stareyshiny-ves.jpg) |  |
| 5 | Сотрудник: Архив | ✅ прошёл | 0.1 с | [05-sotrudnik-arhiv](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/05-sotrudnik-arhiv.jpg) [05-sotrudnik-arhiv-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/05-sotrudnik-arhiv-ves.jpg) |  |
| 6 | Сотрудник: Волонтёры | ✅ прошёл | 0.1 с | [06-sotrudnik-volontery](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/06-sotrudnik-volontery.jpg) [06-sotrudnik-volontery-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/06-sotrudnik-volontery-ves.jpg) |  |
| 7 | Сотрудник: Статистика | ✅ прошёл | 0.1 с | [07-sotrudnik-statistika](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika.jpg) [07-sotrudnik-statistika-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/07-sotrudnik-statistika-ves.jpg) |  |
| 8 | Сотрудник: Помощь | ✅ прошёл | 0.2 с | [08-sotrudnik-pomosch](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/08-sotrudnik-pomosch.jpg) [08-sotrudnik-pomosch-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/08-sotrudnik-pomosch-ves.jpg) |  |
| 9 | Карточка книги у сотрудника: удаления нет | ✅ прошёл | 0.2 с | [09-kartochka-knigi-u-sotrudnika-udaleniya-n](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n.jpg) [09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves](iphone/b33-c-lyudi-7-18-7-76-sotrudnik-chto-otkry/09-kartochka-knigi-u-sotrudnika-udaleniya-n-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-19 Общий PIN АКНЦ: новые разделы закрыты — iPhone, вертикально

Роль: PIN-центр · папка `iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Войти по общему PIN | ✅ прошёл | 1.0 с | [01-voyti-po-obschemu-pin](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin.jpg) [01-voyti-po-obschemu-pin-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/01-voyti-po-obschemu-pin-ves.jpg) |  |
| 2 | Прямые адреса новых разделов | ✅ прошёл | 2.0 с | [02-pryamye-adresa-novyh-razdelov](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov.jpg) [02-pryamye-adresa-novyh-razdelov-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/02-pryamye-adresa-novyh-razdelov-ves.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 200; /center/volunteers: 200; /center/tablets: 404; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 404; /center/help: 404; /center/settings: 404; /center/settings/brand: 404; /center/settings/people: 404; /center/settings/log: 404; /center/settings/leave: 404; /center/families: 200; /center/setup: 200 |
| 3 | PIN: Сводка | ✅ прошёл | 0.2 с | [03-pin-svodka](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka.jpg) [03-pin-svodka-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/03-pin-svodka-ves.jpg) |  |
| 4 | PIN: Семьи | ✅ прошёл | 0.1 с | [04-pin-sem-i](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/04-pin-sem-i.jpg) [04-pin-sem-i-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/04-pin-sem-i-ves.jpg) |  |
| 5 | PIN: Архив | ✅ прошёл | 0.3 с | [05-pin-arhiv](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv.jpg) [05-pin-arhiv-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/05-pin-arhiv-ves.jpg) |  |
| 6 | PIN: Волонтёры | ✅ прошёл | 0.1 с | [06-pin-volontery](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/06-pin-volontery.jpg) [06-pin-volontery-ves](iphone/b33-c-lyudi-7-19-obschiy-pin-aknc-novye-ra/06-pin-volontery-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-20…7-23 Команда в кабинете центра — iPhone, вертикально

Роль: админ-режим · папка `iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Суперадмин открывает центр в админке | ✅ прошёл | 0.2 с | [01-superadmin-otkryvaet-centr-v-adminke](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/01-superadmin-otkryvaet-centr-v-adminke.jpg) [01-superadmin-otkryvaet-centr-v-adminke-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/01-superadmin-otkryvaet-centr-v-adminke-ves.jpg) |  |
| 2 | «Открыть кабинет центра» | ✅ прошёл | 0.2 с | [02-otkryt-kabinet-centra](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/02-otkryt-kabinet-centra.jpg) [02-otkryt-kabinet-centra-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/02-otkryt-kabinet-centra-ves.jpg) |  |
| 3 | 7-21 Что открыто команде | ✅ прошёл | 2.8 с | [03-7-21-chto-otkryto-komande](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/03-7-21-chto-otkryto-komande.jpg) | /center: 200; /center/books: 404; /center/elders: 404; /center/archive: 404; /center/volunteers: 200; /center/tablets: 200; /center/links: 404; /center/balance: 404; /center/print: 404; /center/stats: 200; /center/help: 404; /center/settings: 200; /center/settings/brand: 200; /center/settings/people: 200; /center/settings/log: 200; /center/settings/leave: 404; /center/families: 200; /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/erase: 404; имя рассказчика или почта видны на: нигде |
| 4 | Команда: семьи | ✅ прошёл | 0.1 с | [04-komanda-sem-i](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/04-komanda-sem-i.jpg) [04-komanda-sem-i-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/04-komanda-sem-i-ves.jpg) |  |
| 5 | Команда: сотрудники | ✅ прошёл | 0.1 с | [05-komanda-sotrudniki](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/05-komanda-sotrudniki.jpg) [05-komanda-sotrudniki-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/05-komanda-sotrudniki-ves.jpg) |  |
| 6 | Команда: журнал | ✅ прошёл | 0.1 с | [06-komanda-zhurnal](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/06-komanda-zhurnal.jpg) [06-komanda-zhurnal-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/06-komanda-zhurnal-ves.jpg) |  |
| 7 | 7-23 Суперадмин приглашает руководителя: письмо прежнему | ✅ прошёл | 0.5 с | [07-7-23-superadmin-priglashaet-rukovoditely](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely.jpg) [07-7-23-superadmin-priglashaet-rukovoditely-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/07-7-23-superadmin-priglashaet-rukovoditely-ves.jpg) | ответ: sent; письма прежнему руководителю: [mail] console login_code \| [mail] console center_mail; приглашённому: [mail] console center_mail |
| 8 | 7-23 Код старше 10 минут: форма просит код | ✅ прошёл | 0.2 с | [08-7-23-kod-starshe-10-minut-forma-prosit-k](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/08-7-23-kod-starshe-10-minut-forma-prosit-k.jpg) [08-7-23-kod-starshe-10-minut-forma-prosit-k-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/08-7-23-kod-starshe-10-minut-forma-prosit-k-ves.jpg) |  |
| 9 | 7-20 «Выйти» возвращает в админку | ✅ прошёл | 0.3 с | [09-7-20-vyyti-vozvraschaet-v-adminku](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/09-7-20-vyyti-vozvraschaet-v-adminku.jpg) [09-7-20-vyyti-vozvraschaet-v-adminku-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/09-7-20-vyyti-vozvraschaet-v-adminku-ves.jpg) |  |
| 10 | 7-20 Вход и выход видны центру в журнале | ✅ прошёл | 0.2 с | [10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal.jpg) [10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal-ves](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/10-7-20-vhod-i-vyhod-vidny-centru-v-zhurnal-ves.jpg) | Команда вышла из кабинета Команда memoroots · 25 декабря в 16:38 Приглашён сотрудник Команда memoroots · 25 декабря в 16:38 Команда открыла кабинет Команда memoroots · 25 декабря в 16:38 Начата книга Волонтёр · 25 декабря в 16:38 |
| 11 | 7-22 Оператор: сотрудники и журнал закрыты | ✅ прошёл | 0.5 с | [11-7-22-operator-sotrudniki-i-zhurnal-zakry](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/11-7-22-operator-sotrudniki-i-zhurnal-zakry.jpg) | сотрудники 404, журнал 404 |
| 12 | 7-22, 10-60 Лаборатория центры не открывает | ✅ прошёл | 0.8 с | [12-7-22-10-60-laboratoriya-centry-ne-otkryv](iphone/b33-c-lyudi-7-20-7-23-komanda-v-kabinete-c/12-7-22-10-60-laboratoriya-centry-ne-otkryv.jpg) | 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin; 200 → /admin |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-25, 7-26 Чужой центр и ручки без права — iPhone, вертикально

Роль: руководитель, сотрудник · папка `iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В центре Б: вопрос, счёт и карточка | ✅ прошёл | 3.3 с | [01-v-centre-b-vopros-schet-i-kartochka](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka.jpg) [01-v-centre-b-vopros-schet-i-kartochka-ves](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka-ves.jpg) |  |
| 2 | Руководителю А чужие адреса закрыты | ✅ прошёл | 1.4 с | [02-rukovoditelyu-a-chuzhie-adresa-zakryty](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/02-rukovoditelyu-a-chuzhie-adresa-zakryty.jpg) | /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/second: 404; /center/books/<книга>/extras/audio: 404; /center/books/<книга>/erase: 404; /center/help/<id>: 404; /center/print/new?book=<книга>: 200; /api/center/invoices/<id>/pdf: 404; /api/center/handover/<книга>: 404 |
| 3 | Подставить чужой центр в cookie: остаётся свой | ✅ прошёл | 0.2 с | [03-podstavit-chuzhoy-centr-v-cookie-ostaets](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/03-podstavit-chuzhoy-centr-v-cookie-ostaets.jpg) [03-podstavit-chuzhoy-centr-v-cookie-ostaets-ves](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/03-podstavit-chuzhoy-centr-v-cookie-ostaets-ves.jpg) | cookie с центром: нет |
| 4 | Ручки: гость, сотрудник, руководитель | ✅ прошёл | 1.4 с | [04-ruchki-gost-sotrudnik-rukovoditel](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/04-ruchki-gost-sotrudnik-rukovoditel.jpg) [04-ruchki-gost-sotrudnik-rukovoditel-ves](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/04-ruchki-gost-sotrudnik-rukovoditel-ves.jpg) | /api/center/summary: гость 401, сотрудник 200, руководитель 200; /api/center/stats: гость 401, сотрудник 200, руководитель 200; /api/center/volunteers: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 200; /api/center/handover/<id>: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 404 |
| 5 | 7-24 Планшет центра кабинет не открывает | ✅ прошёл | 0.3 с | [05-7-24-planshet-centra-kabinet-ne-otkryvae](iphone/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/05-7-24-planshet-centra-kabinet-ne-otkryvae.jpg) | ручки с планшета: 401, 401, 401 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-34 Пригласить сотрудника и роль меняется — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пригласить сотрудника по почте | ✅ прошёл | 0.4 с | [01-priglasit-sotrudnika-po-pochte](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte.jpg) [01-priglasit-sotrudnika-po-pochte-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/01-priglasit-sotrudnika-po-pochte-ves.jpg) | письма: [mail] console center_mail |
| 2 | Открыть приглашение без входа | ✅ прошёл | 0.4 с | [02-otkryt-priglashenie-bez-vhoda](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/02-otkryt-priglashenie-bez-vhoda.jpg) |  |
| 3 | Войти под той же почтой | ✅ прошёл | 0.5 с | [03-voyti-pod-toy-zhe-pochtoy](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/03-voyti-pod-toy-zhe-pochtoy.jpg) |  |
| 4 | Присоединиться | ✅ прошёл | 0.1 с | [04-prisoedinit-sya](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/04-prisoedinit-sya.jpg) [04-prisoedinit-sya-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/04-prisoedinit-sya-ves.jpg) |  |
| 5 | 7-35 Приглашение второй раз | ✅ прошёл | 0.1 с | [05-7-35-priglashenie-vtoroy-raz](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/05-7-35-priglashenie-vtoroy-raz.jpg) |  |
| 6 | 7-35 Приглашение под другой почтой | ✅ прошёл | 0.7 с | [06-7-35-priglashenie-pod-drugoy-pochtoy](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/06-7-35-priglashenie-pod-drugoy-pochtoy.jpg) |  |
| 7 | 7-35 Просроченное приглашение | ✅ прошёл | 0.6 с | [07-7-35-prosrochennoe-priglashenie](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/07-7-35-prosrochennoe-priglashenie.jpg) |  |
| 8 | 7-36 Отозвать приглашение | ✅ прошёл | 1.0 с | [08-7-36-otozvat-priglashenie](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie.jpg) [08-7-36-otozvat-priglashenie-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/08-7-36-otozvat-priglashenie-ves.jpg) |  |
| 9 | 7-36 Единственного руководителя не понизить | ✅ прошёл | 0.4 с | [09-7-36-edinstvennogo-rukovoditelya-ne-poni](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni.jpg) [09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/09-7-36-edinstvennogo-rukovoditelya-ne-poni-ves.jpg) |  |
| 10 | 7-36 Единственного руководителя не убрать | ✅ прошёл | 0.6 с | [10-7-36-edinstvennogo-rukovoditelya-ne-ubra](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra.jpg) [10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/10-7-36-edinstvennogo-rukovoditelya-ne-ubra-ves.jpg) |  |
| 11 | 7-36 Сделать сотрудника руководителем и обратно | ✅ прошёл | 1.1 с | [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o.jpg) [11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/11-7-36-sdelat-sotrudnika-rukovoditelem-i-o-ves.jpg) |  |
| 12 | 7-36 Убрать сотрудника: кабинет закрылся сразу | ✅ прошёл | 0.9 с | [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya.jpg) [12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/12-7-36-ubrat-sotrudnika-kabinet-zakrylsya-ves.jpg) |  |
| 13 | Человек без центра видит, что делать | ✅ прошёл | 0.1 с | [13-chelovek-bez-centra-vidit-chto-delat](iphone/b33-c-lyudi-7-34-priglasit-sotrudnika-i-ro/13-chelovek-bez-centra-vidit-chto-delat.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-37 Код старше 10 минут: сотрудники, удаление, закрытие — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сотрудники просят код | ✅ прошёл | 0.2 с | [01-sotrudniki-prosyat-kod](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/01-sotrudniki-prosyat-kod.jpg) [01-sotrudniki-prosyat-kod-ves](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/01-sotrudniki-prosyat-kod-ves.jpg) |  |
| 2 | Удаление книги просит код | ✅ прошёл | 0.1 с | [02-udalenie-knigi-prosit-kod](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/02-udalenie-knigi-prosit-kod.jpg) [02-udalenie-knigi-prosit-kod-ves](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/02-udalenie-knigi-prosit-kod-ves.jpg) |  |
| 3 | Закрытие центра просит код | ✅ прошёл | 0.1 с | [03-zakrytie-centra-prosit-kod](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/03-zakrytie-centra-prosit-kod.jpg) [03-zakrytie-centra-prosit-kod-ves](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/03-zakrytie-centra-prosit-kod-ves.jpg) |  |
| 4 | Ввести код: открылась та же страница | ✅ прошёл | 0.5 с | [04-vvesti-kod-otkrylas-ta-zhe-stranica](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/04-vvesti-kod-otkrylas-ta-zhe-stranica.jpg) [04-vvesti-kod-otkrylas-ta-zhe-stranica-ves](iphone/b33-c-lyudi-7-37-kod-starshe-10-minut-sotr/04-vvesti-kod-otkrylas-ta-zhe-stranica-ves.jpg) |  |

### ✅ 7-38…7-41, 10-69, 10-70 Счёт, отмена, оплата, исправление — iPhone, вертикально

Роль: руководитель, суперадмин · папка `iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Пустой баланс | ✅ прошёл | 0.4 с | [01-pustoy-balans](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/01-pustoy-balans.jpg) [01-pustoy-balans-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/01-pustoy-balans-ves.jpg) |  |
| 2 | 7-38 29 и 30 книг: сумма до нажатия | ✅ прошёл | 2.2 с | [02-7-38-29-i-30-knig-summa-do-nazhatiya](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/02-7-38-29-i-30-knig-summa-do-nazhatiya.jpg) [02-7-38-29-i-30-knig-summa-do-nazhatiya-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/02-7-38-29-i-30-knig-summa-do-nazhatiya-ves.jpg) |  |
| 3 | 7-39 Все виды товаров сразу | ✅ прошёл | 0.2 с | [03-7-39-vse-vidy-tovarov-srazu](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/03-7-39-vse-vidy-tovarov-srazu.jpg) [03-7-39-vse-vidy-tovarov-srazu-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/03-7-39-vse-vidy-tovarov-srazu-ves.jpg) | товары: book, print, set, audio, tale, lang; итог на экране: 180080 |
| 4 | 7-39 Итог экрана равен счёту | ✅ прошёл | 0.3 с | [04-7-39-itog-ekrana-raven-schetu](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/04-7-39-itog-ekrana-raven-schetu.jpg) [04-7-39-itog-ekrana-raven-schetu-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/04-7-39-itog-ekrana-raven-schetu-ves.jpg) | в счёте 180080, демо true |
| 5 | 7-38 PDF счёта: пометка «Демо-счёт, не для оплаты» | ✅ прошёл | 0.1 с | [05-7-38-pdf-scheta-pometka-demo-schet-ne-dl](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-7-38-pdf-scheta-pometka-demo-schet-ne-dl.jpg) [05-7-38-pdf-scheta-pometka-demo-schet-ne-dl-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-7-38-pdf-scheta-pometka-demo-schet-ne-dl-ves.jpg) [05-pdf-str-01](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/05-pdf-str-01.jpg) | PDF: страниц 1 |
| 6 | 7-39 Количество: 0 | ✅ прошёл | 2.4 с | [06-7-39-kolichestvo-0](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/06-7-39-kolichestvo-0.jpg) [06-7-39-kolichestvo-0-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/06-7-39-kolichestvo-0-ves.jpg) | в поле «00», итог «0 ₸», кнопка неактивна; счетов стало 1 |
| 7 | 7-39 Количество: дробь | ✅ прошёл | 4.1 с | [07-7-39-kolichestvo-drob](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/07-7-39-kolichestvo-drob.jpg) [07-7-39-kolichestvo-drob-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/07-7-39-kolichestvo-drob-ves.jpg) | в поле «05», итог «59 600 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 8 | 7-39 Количество: слишком много | ✅ прошёл | 4.1 с | [08-7-39-kolichestvo-slishkom-mnogo](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/08-7-39-kolichestvo-slishkom-mnogo.jpg) [08-7-39-kolichestvo-slishkom-mnogo-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/08-7-39-kolichestvo-slishkom-mnogo-ves.jpg) | в поле «500», итог «5 215 000 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 9 | 7-39 Количество: минус | ✅ прошёл | 4.1 с | [09-7-39-kolichestvo-minus](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/09-7-39-kolichestvo-minus.jpg) [09-7-39-kolichestvo-minus-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/09-7-39-kolichestvo-minus-ves.jpg) | в поле «03», итог «35 760 ₸», кнопка активна; после нажатия: ?r=issued; счетов стало 2 |
| 10 | 7-39 Количество: буквы | ✅ прошёл | 2.6 с | [10-7-39-kolichestvo-bukvy](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/10-7-39-kolichestvo-bukvy.jpg) [10-7-39-kolichestvo-bukvy-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/10-7-39-kolichestvo-bukvy-ves.jpg) | в поле «0», итог «0 ₸», кнопка неактивна; счетов стало 1 |
| 11 | 7-40 «Отменить счёт» | ✅ прошёл | 0.7 с | [11-7-40-otmenit-schet](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/11-7-40-otmenit-schet.jpg) [11-7-40-otmenit-schet-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/11-7-40-otmenit-schet-ves.jpg) |  |
| 12 | Новый счёт на 5 книг и 1 печать | ✅ прошёл | 2.2 с | [12-novyy-schet-na-5-knig-i-1-pechat](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/12-novyy-schet-na-5-knig-i-1-pechat.jpg) [12-novyy-schet-na-5-knig-i-1-pechat-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/12-novyy-schet-na-5-knig-i-1-pechat-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 13 | 7-41 Суперадмин открывает «Отметить оплату» | ✅ прошёл | 0.2 с | [13-7-41-superadmin-otkryvaet-otmetit-oplatu](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/13-7-41-superadmin-otkryvaet-otmetit-oplatu.jpg) [13-7-41-superadmin-otkryvaet-otmetit-oplatu-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/13-7-41-superadmin-otkryvaet-otmetit-oplatu-ves.jpg) |  |
| 14 | 7-41 «Оплачено» дважды быстро: книги один раз | ✅ прошёл | 2.2 с | [14-7-41-oplacheno-dvazhdy-bystro-knigi-odin](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/14-7-41-oplacheno-dvazhdy-bystro-knigi-odin.jpg) [14-7-41-oplacheno-dvazhdy-bystro-knigi-odin-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/14-7-41-oplacheno-dvazhdy-bystro-knigi-odin-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail \| [mail] console center_mail |
| 15 | 7-41 Руководитель видит пополнение в истории | ✅ прошёл | 0.3 с | [15-7-41-rukovoditel-vidit-popolnenie-v-isto](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/15-7-41-rukovoditel-vidit-popolnenie-v-isto.jpg) [15-7-41-rukovoditel-vidit-popolnenie-v-isto-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/15-7-41-rukovoditel-vidit-popolnenie-v-isto-ves.jpg) | история: Оплачен счёт Книги · 25 декабря +5 стало 5 |
| 16 | 7-40 Отмена уже оплаченного счёта со старой вкладки | ✅ прошёл | 2.1 с | [16-7-40-otmena-uzhe-oplachennogo-scheta-so](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/16-7-40-otmena-uzhe-oplachennogo-scheta-so.jpg) [16-7-40-otmena-uzhe-oplachennogo-scheta-so-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/16-7-40-otmena-uzhe-oplachennogo-scheta-so-ves.jpg) | ответ: ?r=gone |
| 17 | 10-70 Исправление баланса: форма | ✅ прошёл | 0.4 с | [17-10-70-ispravlenie-balansa-forma](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/17-10-70-ispravlenie-balansa-forma.jpg) [17-10-70-ispravlenie-balansa-forma-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/17-10-70-ispravlenie-balansa-forma-ves.jpg) |  |
| 18 | 10-70 Подарить 2 книги: дважды быстро — один раз | ✅ прошёл | 3.1 с | [18-10-70-podarit-2-knigi-dvazhdy-bystro-odi](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/18-10-70-podarit-2-knigi-dvazhdy-bystro-odi.jpg) [18-10-70-podarit-2-knigi-dvazhdy-bystro-odi-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/18-10-70-podarit-2-knigi-dvazhdy-bystro-odi-ves.jpg) | ответ: ?ok=Готово:+прибавили+2+книги., баланс 7/0 |
| 19 | 10-70 Убавить больше, чем есть | ✅ прошёл | 2.3 с | [19-10-70-ubavit-bol-she-chem-est](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/19-10-70-ubavit-bol-she-chem-est.jpg) [19-10-70-ubavit-bol-she-chem-est-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/19-10-70-ubavit-bol-she-chem-est-ves.jpg) | ответ: ?err=Не+изменили:+у+центра+нет+столько+на+балансе+или+книги+для+него+бесплатны. |
| 20 | История баланса глазами центра | ✅ прошёл | 0.2 с | [20-istoriya-balansa-glazami-centra](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/20-istoriya-balansa-glazami-centra.jpg) [20-istoriya-balansa-glazami-centra-ves](iphone/b33-c-dengi-7-38-7-41-10-69-10-70-schet-ot/20-istoriya-balansa-glazami-centra-ves.jpg) |  |

### ✅ 7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана — iPhone, вертикально

Роль: руководитель, система · папка `iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с планшета: отложена, не списана | ✅ прошёл | 0.3 с | [01-kniga-s-plansheta-otlozhena-ne-spisana](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/01-kniga-s-plansheta-otlozhena-ne-spisana.jpg) [01-kniga-s-plansheta-otlozhena-ne-spisana-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/01-kniga-s-plansheta-otlozhena-ne-spisana-ves.jpg) |  |
| 2 | 7-103 Задание без первой главы ничего не списывает | ✅ прошёл | 0.1 с | [02-7-103-zadanie-bez-pervoy-glavy-nichego-n](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/02-7-103-zadanie-bez-pervoy-glavy-nichego-n.jpg) [02-7-103-zadanie-bez-pervoy-glavy-nichego-n-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/02-7-103-zadanie-bez-pervoy-glavy-nichego-n-ves.jpg) | {"low":0,"again":0,"mails":0,"spent":0,"failed":0,"returned":0} |
| 3 | 7-42 Первая глава готова: списана ровно одна, даже дважды | ✅ прошёл | 0.3 с | [03-7-42-pervaya-glava-gotova-spisana-rovno](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/03-7-42-pervaya-glava-gotova-spisana-rovno.jpg) [03-7-42-pervaya-glava-gotova-spisana-rovno-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/03-7-42-pervaya-glava-gotova-spisana-rovno-ves.jpg) | история: Списано Книги · 25 декабря −1 стало 4 Отложено для новой книги Книги · 25 декабря −1 стало 4 Подарила команда memoroots Книги · 25 декабря +5 стало 5 |
| 4 | 7-43 Отвязана до первой главы | ✅ прошёл | 2.9 с | [04-7-43-otvyazana-do-pervoy-glavy](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/04-7-43-otvyazana-do-pervoy-glavy.jpg) [04-7-43-otvyazana-do-pervoy-glavy-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/04-7-43-otvyazana-do-pervoy-glavy-ves.jpg) | сразу после отвязки баланс 3/1; после первой главы 3/0; история: Списано Книги · 25 декабря −1 стало 3 Отложено для новой книги Книги · 25 декабря −1 стало 3 Списано Книги · 25 декабря −1 стало 4 Отложено для новой книги Книги · 25 декабря −1 стало 4 Подарила команда memoroots Книги · 25 декабря +5 стало 5; номер книги 2 |
| 5 | 7-46 Осталось 3: предупреждение и одно письмо | ✅ прошёл | 0.2 с | [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi.jpg) [05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/05-7-46-ostalos-3-preduprezhdenie-i-odno-pi-ves.jpg) | письма руководителю: [mail] console login_code \| [mail] console center_mail |
| 6 | Сводка с малым балансом | ✅ прошёл | 0.1 с | [06-svodka-s-malym-balansom](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/06-svodka-s-malym-balansom.jpg) [06-svodka-s-malym-balansom-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/06-svodka-s-malym-balansom-ves.jpg) |  |
| 7 | 7-103 Ночная сверка: сходится | ✅ прошёл | 0.0 с | [07-7-103-nochnaya-sverka-shoditsya](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/07-7-103-nochnaya-sverka-shoditsya.jpg) [07-7-103-nochnaya-sverka-shoditsya-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/07-7-103-nochnaya-sverka-shoditsya-ves.jpg) | {"mismatches":0} |
| 8 | 7-103 Ночная сверка: баланс испорчен | ✅ прошёл | 0.0 с |  | {"mismatches":1} |
| 9 | 7-45 На балансе 0: подарок | ✅ прошёл | 0.1 с | [09-7-45-na-balanse-0-podarok](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/09-7-45-na-balanse-0-podarok.jpg) [09-7-45-na-balanse-0-podarok-ves](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/09-7-45-na-balanse-0-podarok-ves.jpg) |  |
| 10 | 7-45 На балансе 0: вторая книга | ✅ прошёл | 0.1 с | [10-7-45-na-balanse-0-vtoraya-kniga](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/10-7-45-na-balanse-0-vtoraya-kniga.jpg) | Записать ещё одного из этой семьи ← К карточке книги Книга: Пример Первоглавов Кого из древа этой книги записать следующим? Пример Братов 1938 г. р. Записать его историю |
| 11 | 7-45 На балансе 0: доп «аудиокнига» | ✅ прошёл | 0.1 с | [11-7-45-na-balanse-0-dop-audiokniga](iphone/b33-c-dengi-7-42-7-43-7-45-7-46-7-99-7-103/11-7-45-na-balanse-0-dop-audiokniga.jpg) |  |
| 12 | 7-45 На балансе 0: новая книга с планшета | ✅ прошёл | 0.0 с |  | ответ 409: {"error":"balance_empty","message":"Новые книги пока нельзя начать. Скажите сотруднику центра"} |

### ✅ 7-44 «Освободить книгу» через 30 дней без первой главы — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга отложена, не списана | ✅ прошёл | 20.1 с | [01-novaya-kniga-otlozhena-ne-spisana](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana.jpg) [01-novaya-kniga-otlozhena-ne-spisana-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/01-novaya-kniga-otlozhena-ne-spisana-ves.jpg) | обе книги в «ждут первой главы» не видны |
| 2 | Прошло больше 30 дней: «Освободить книгу» | ✅ прошёл | 0.4 с | [02-proshlo-bol-she-30-dney-osvobodit-knigu](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu.jpg) [02-proshlo-bol-she-30-dney-osvobodit-knigu-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/02-proshlo-bol-she-30-dney-osvobodit-knigu-ves.jpg) | кнопок «Освободить»: 1 |
| 3 | «Да, освободить книгу»: книга вернулась на баланс | ✅ прошёл | 0.1 с | [03-da-osvobodit-knigu-kniga-vernulas-na-bal](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal.jpg) [03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/03-da-osvobodit-knigu-kniga-vernulas-na-bal-ves.jpg) | книга в базе: none |
| 4 | Карточка освобождённой книги и её продолжение на планшете | ✅ прошёл | 0.2 с | [04-kartochka-osvobozhdennoy-knigi-i-ee-prod](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod.jpg) [04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves](iphone/b33-c-podozr-7-44-osvobodit-knigu-cherez-30/04-kartochka-osvobozhdennoy-knigi-i-ee-prod-ves.jpg) | адрес стенда свой |

### ✅ 7-44, 7-104 Освободить книгу; уборка получателей — iPhone, вертикально

Роль: руководитель, система · папка `iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кнопка только у старой книги без первой главы | ✅ прошёл | 0.2 с | [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy.jpg) [01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/01-knopka-tol-ko-u-staroy-knigi-bez-pervoy-ves.jpg) | Ждут первой главы Эти книги начали больше 30 дней назад, но первой главы так и нет. Книга № 1 начата 24 ноября Освободить книгу; книги: старая № 1, новая № 2, с главой № 3 |
| 2 | «Освободить книгу» → «Да, освободить книгу» | ✅ прошёл | 0.4 с | [02-osvobodit-knigu-da-osvobodit-knigu](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu.jpg) [02-osvobodit-knigu-da-osvobodit-knigu-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/02-osvobodit-knigu-da-osvobodit-knigu-ves.jpg) | баланс 3/2, ответ ?r=freed |
| 3 | 7-104 Получатель подарка стёрт через 90 дней после отзыва | ✅ прошёл | 1.3 с | [03-7-104-poluchatel-podarka-stert-cherez-90](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90.jpg) [03-7-104-poluchatel-podarka-stert-cherez-90-ves](iphone/b33-c-dengi-7-44-7-104-osvobodit-knigu-ubo/03-7-104-poluchatel-podarka-stert-cherez-90-ves.jpg) | {"elders":0,"phones":0,"recipients":1} |

### ✅ 7-47 Бесплатный центр: баланс и допы — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Баланс | ✅ прошёл | 0.1 с | [01-balans](iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i/01-balans.jpg) |  |
| 2 | «Купить» по прямому адресу | ✅ прошёл | 0.1 с | [02-kupit-po-pryamomu-adresu](iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i/02-kupit-po-pryamomu-adresu.jpg) | 200 → /center/balance |
| 3 | Карточка книги с допами | ✅ прошёл | 0.2 с | [03-kartochka-knigi-s-dopami](iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i/03-kartochka-knigi-s-dopami.jpg) [03-kartochka-knigi-s-dopami-ves](iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i/03-kartochka-knigi-s-dopami-ves.jpg) |  |
| 4 | Доп «аудиокнига» | ✅ прошёл | 0.1 с | [04-dop-audiokniga](iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i/04-dop-audiokniga.jpg) |  |
| 5 | Печать у бесплатного центра | ✅ прошёл | 0.1 с | [05-pechat-u-besplatnogo-centra](iphone/b33-c-dengi-7-47-besplatnyy-centr-balans-i/05-pechat-u-besplatnogo-centra.jpg) |  |

### ✅ 7-48, 7-51, 7-55 Подарок от центра до второй книги — iPhone, вертикально

Роль: руководитель, ссылка, владелец · папка `iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Подарить книгу» с контактом | ✅ прошёл | 0.7 с | [01-podarit-knigu-s-kontaktom](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/01-podarit-knigu-s-kontaktom.jpg) [01-podarit-knigu-s-kontaktom-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/01-podarit-knigu-s-kontaktom-ves.jpg) |  |
| 2 | Скопировать ссылку | ✅ прошёл | 2.8 с | [02-skopirovat-ssylku](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/02-skopirovat-ssylku.jpg) [02-skopirovat-ssylku-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/02-skopirovat-ssylku-ves.jpg) | кнопка после нажатия: «Скопировать ссылку» |
| 3 | Страница получателя | ✅ прошёл | 0.2 с | [03-stranica-poluchatelya](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/03-stranica-poluchatelya.jpg) [03-stranica-poluchatelya-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/03-stranica-poluchatelya-ves.jpg) |  |
| 4 | Получатель начинает книгу | ✅ прошёл | 3.3 с | [04-poluchatel-nachinaet-knigu](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/04-poluchatel-nachinaet-knigu.jpg) [04-poluchatel-nachinaet-knigu-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/04-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 5 | 7-51 Та же ссылка с другого телефона | ✅ прошёл | 1.1 с |  |  |
| 6 | Экран «книга уже начата» | ✅ прошёл | 0.0 с | [06-ekran-kniga-uzhe-nachata](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/06-ekran-kniga-uzhe-nachata.jpg) |  |
| 7 | Центр видит подарок «начат» | ✅ прошёл | 0.1 с | [07-centr-vidit-podarok-nachat](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/07-centr-vidit-podarok-nachat.jpg) [07-centr-vidit-podarok-nachat-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/07-centr-vidit-podarok-nachat-ves.jpg) |  |
| 8 | 7-55 До первой главы подаренной книги скидки на следующую нет | ✅ прошёл | 1.2 с | [08-7-55-do-pervoy-glavy-podarennoy-knigi-sk](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/08-7-55-do-pervoy-glavy-podarennoy-knigi-sk.jpg) [08-7-55-do-pervoy-glavy-podarennoy-knigi-sk-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/08-7-55-do-pervoy-glavy-podarennoy-knigi-sk-ves.jpg) | Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ 5 глав около 17 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Выбрать «Короткая» · 12 900 ₸ Советуем Стандарт 14 900 ₸ 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рецепт сем |
| 9 | 7-55 После первой главы: цена следующей | ✅ прошёл | 0.2 с | [09-7-55-posle-pervoy-glavy-cena-sleduyusche](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/09-7-55-posle-pervoy-glavy-cena-sleduyusche.jpg) [09-7-55-posle-pervoy-glavy-cena-sleduyusche-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/09-7-55-posle-pervoy-glavy-cena-sleduyusche-ves.jpg) | итог: 11 920 ₸ |
| 10 | Подаренная книга: оплата не нужна | ✅ прошёл | 0.2 с | [10-podarennaya-kniga-oplata-ne-nuzhna](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/10-podarennaya-kniga-oplata-ne-nuzhna.jpg) [10-podarennaya-kniga-oplata-ne-nuzhna-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/10-podarennaya-kniga-oplata-ne-nuzhna-ves.jpg) | Это демонстрация оплаты: деньги не списываются, данные карты не нужны. Выберите версию книги Короткая 12 900 ₸ Уже входит в вашу версию 5 глав около 16 вопросов до 1 ч записи Главные вопросы о жизни Семейное древо «Наказ внукам» Советуем Стандарт 14 900 ₸ Ваша версия 8 глав около 28 вопросов 1–2 ч записи Главные вопросы и лучшие дополнительные Семейное древо «Наказ внукам» «Слова нашей семьи» «Рец |
| 11 | 7-49 Отозвать неначатый подарок | ✅ прошёл | 1.7 с | [11-7-49-otozvat-nenachatyy-podarok](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/11-7-49-otozvat-nenachatyy-podarok.jpg) [11-7-49-otozvat-nenachatyy-podarok-ves](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/11-7-49-otozvat-nenachatyy-podarok-ves.jpg) | баланс 4/0 |
| 12 | Отозванная ссылка у получателя | ✅ прошёл | 0.0 с | [12-otozvannaya-ssylka-u-poluchatelya](iphone/b33-c-dengi-7-48-7-51-7-55-podarok-ot-cent/12-otozvannaya-ssylka-u-poluchatelya.jpg) |  |

### ✅ 7-52, 7-53, 7-54 Ссылка общины и цены семьи — iPhone, вертикально

Роль: руководитель, ссылка, владелец · папка `iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выпустить ссылку общины | ✅ прошёл | 0.5 с | [01-vypustit-ssylku-obschiny](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/01-vypustit-ssylku-obschiny.jpg) [01-vypustit-ssylku-obschiny-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/01-vypustit-ssylku-obschiny-ves.jpg) |  |
| 2 | 7-52 «Скопировать» и «Скачать QR-код» | ✅ прошёл | 0.1 с | [02-7-52-skopirovat-i-skachat-qr-kod](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/02-7-52-skopirovat-i-skachat-qr-kod.jpg) [02-7-52-skopirovat-i-skachat-qr-kod-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/02-7-52-skopirovat-i-skachat-qr-kod-ves.jpg) | файл QR: qr.svg; в ссылке SVG 2864 знаков, целый: true |
| 3 | Страница общины | ✅ прошёл | 0.3 с | [03-stranica-obschiny](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/03-stranica-obschiny.jpg) [03-stranica-obschiny-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/03-stranica-obschiny-ves.jpg) |  |
| 4 | Человек начинает книгу | ✅ прошёл | 2.7 с | [04-chelovek-nachinaet-knigu](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/04-chelovek-nachinaet-knigu.jpg) [04-chelovek-nachinaet-knigu-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/04-chelovek-nachinaet-knigu-ves.jpg) |  |
| 5 | 7-54 Цены по ссылке общины | ✅ прошёл | 1.2 с | [05-7-54-ceny-po-ssylke-obschiny](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/05-7-54-ceny-po-ssylke-obschiny.jpg) [05-7-54-ceny-po-ssylke-obschiny-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/05-7-54-ceny-po-ssylke-obschiny-ves.jpg) | digital-2: 12 665 ₸; print-1: 33 915 ₸; gift-1: 12 665 ₸; set-1: 12 665 ₸ |
| 6 | 7-54 Выбор плана | ✅ прошёл | 0.1 с | [06-7-54-vybor-plana](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/06-7-54-vybor-plana.jpg) [06-7-54-vybor-plana-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/06-7-54-vybor-plana-ves.jpg) |  |
| 7 | 7-52 Центр видит только число | ✅ прошёл | 0.1 с | [07-7-52-centr-vidit-tol-ko-chislo](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/07-7-52-centr-vidit-tol-ko-chislo.jpg) [07-7-52-centr-vidit-tol-ko-chislo-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/07-7-52-centr-vidit-tol-ko-chislo-ves.jpg) |  |
| 8 | 7-53 «Выпустить новую ссылку»: старая не работает | ✅ прошёл | 1.2 с | [08-7-53-vypustit-novuyu-ssylku-staraya-ne-r](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/08-7-53-vypustit-novuyu-ssylku-staraya-ne-r.jpg) [08-7-53-vypustit-novuyu-ssylku-staraya-ne-r-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/08-7-53-vypustit-novuyu-ssylku-staraya-ne-r-ves.jpg) |  |
| 9 | 7-53 «Выключить ссылку»: скидка начатой книги остаётся | ✅ прошёл | 0.9 с | [09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k.jpg) [09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/09-7-53-vyklyuchit-ssylku-skidka-nachatoy-k-ves.jpg) |  |
| 10 | 7-54 Книга, переданная центром: цены | ✅ прошёл | 2.6 с | [10-7-54-kniga-peredannaya-centrom-ceny](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/10-7-54-kniga-peredannaya-centrom-ceny.jpg) [10-7-54-kniga-peredannaya-centrom-ceny-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/10-7-54-kniga-peredannaya-centrom-ceny-ves.jpg) |  |
| 11 | 7-67 Книга теперь у семьи | ✅ прошёл | 0.0 с | [11-7-67-kniga-teper-u-sem-i](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/11-7-67-kniga-teper-u-sem-i.jpg) [11-7-67-kniga-teper-u-sem-i-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/11-7-67-kniga-teper-u-sem-i-ves.jpg) |  |
| 12 | Книга центра в «Моих книгах» | ✅ прошёл | 0.0 с | [12-kniga-centra-v-moih-knigah](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/12-kniga-centra-v-moih-knigah.jpg) [12-kniga-centra-v-moih-knigah-ves](iphone/b33-c-dengi-7-52-7-53-7-54-ssylka-obschiny/12-kniga-centra-v-moih-knigah-ves.jpg) | ссылок на оплату в кабинете: 0 |

### ✅ 7-79, 7-80, 7-81 Допы книги центра — iPhone, вертикально

Роль: руководитель, сотрудник · папка `iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга без глав: доп недоступен | ✅ прошёл | 0.2 с | [01-kniga-bez-glav-dop-nedostupen](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/01-kniga-bez-glav-dop-nedostupen.jpg) |  |
| 2 | Карточка готовой книги | ✅ прошёл | 0.2 с | [02-kartochka-gotovoy-knigi](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/02-kartochka-gotovoy-knigi.jpg) [02-kartochka-gotovoy-knigi-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/02-kartochka-gotovoy-knigi-ves.jpg) |  |
| 3 | Аудиокнига: добавить один раз | ✅ прошёл | 0.8 с | [03-audiokniga-dobavit-odin-raz](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/03-audiokniga-dobavit-odin-raz.jpg) [03-audiokniga-dobavit-odin-raz-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/03-audiokniga-dobavit-odin-raz-ves.jpg) | баланс аудио 0/0 |
| 4 | 7-81 Аудиокнига: проверки перед озвучкой | ✅ прошёл | 0.2 с | [04-7-81-audiokniga-proverki-pered-ozvuchkoy](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/04-7-81-audiokniga-proverki-pered-ozvuchkoy.jpg) [04-7-81-audiokniga-proverki-pered-ozvuchkoy-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/04-7-81-audiokniga-proverki-pered-ozvuchkoy-ves.jpg) | Записи Голос рассказчика · русский Ждём книгу: соберём, как только появятся готовые рассказы. Ничего делать не нужно. Книга вслух · русский Ждёт вашей проверки |
| 5 | Сказка: добавить | ✅ прошёл | 2.4 с | [05-skazka-dobavit](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/05-skazka-dobavit.jpg) [05-skazka-dobavit-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/05-skazka-dobavit-ves.jpg) | баланс сказок 0/0 |
| 6 | Язык: список и согласие | ✅ прошёл | 0.4 с | [06-yazyk-spisok-i-soglasie](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/06-yazyk-spisok-i-soglasie.jpg) [06-yazyk-spisok-i-soglasie-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/06-yazyk-spisok-i-soglasie-ves.jpg) |  |
| 7 | Язык: без галочки согласия | ✅ прошёл | 1.0 с | [07-yazyk-bez-galochki-soglasiya](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/07-yazyk-bez-galochki-soglasiya.jpg) [07-yazyk-bez-galochki-soglasiya-ves](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/07-yazyk-bez-galochki-soglasiya-ves.jpg) |  |
| 8 | 7-81 Сотрудник: доп без траты баланса | ✅ прошёл | 0.2 с | [08-7-81-sotrudnik-dop-bez-traty-balansa](iphone/b33-c-dengi-7-79-7-80-7-81-dopy-knigi-cent/08-7-81-sotrudnik-dop-bez-traty-balansa.jpg) | Ещё один язык книги ← К карточке книги Книга: Пример Допов Сейчас книга на языках: русский. Какой язык добавить? английский казахский корейский украинский турецкий |

### ✅ П-08 Начатый подарок старше 90 дней нельзя отозвать — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу | ✅ прошёл | 0.4 с | [01-podarit-knigu](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu.jpg) [01-podarit-knigu-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/01-podarit-knigu-ves.jpg) |  |
| 2 | Получатель начинает книгу | ✅ прошёл | 1.7 с | [02-poluchatel-nachinaet-knigu](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu.jpg) [02-poluchatel-nachinaet-knigu-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/02-poluchatel-nachinaet-knigu-ves.jpg) |  |
| 3 | Прошло 100 дней, первой главы нет | ✅ прошёл | 0.2 с | [03-proshlo-100-dney-pervoy-glavy-net](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net.jpg) [03-proshlo-100-dney-pervoy-glavy-net-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/03-proshlo-100-dney-pervoy-glavy-net-ves.jpg) |  |
| 4 | У начатого подарка есть «Отозвать подарок» | ✅ прошёл | 0.0 с | [04-u-nachatogo-podarka-est-otozvat-podarok](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok.jpg) [04-u-nachatogo-podarka-est-otozvat-podarok-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/04-u-nachatogo-podarka-est-otozvat-podarok-ves.jpg) |  |
| 5 | Отозвал подарок: книга вернулась на баланс | ✅ прошёл | 0.4 с | [05-otozval-podarok-kniga-vernulas-na-balans](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-otozval-podarok-kniga-vernulas-na-balans.jpg) [05-otozval-podarok-kniga-vernulas-na-balans-ves](iphone/b33-c-podozr-p-08-nachatyy-podarok-starshe/05-otozval-podarok-kniga-vernulas-na-balans-ves.jpg) |  |

### ✅ П-21 Старейшина: двойное нажатие «Добавить старейшину» — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Заполнить карточку старейшины | ✅ прошёл | 0.3 с | [01-zapolnit-kartochku-stareyshiny](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny.jpg) [01-zapolnit-kartochku-stareyshiny-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/01-zapolnit-kartochku-stareyshiny-ves.jpg) |  |
| 2 | Дважды быстро нажать «Добавить старейшину»: запись одна | ✅ прошёл | 3.4 с | [02-dvazhdy-bystro-nazhat-dobavit-stareyshin](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin.jpg) [02-dvazhdy-bystro-nazhat-dobavit-stareyshin-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/02-dvazhdy-bystro-nazhat-dobavit-stareyshin-ves.jpg) | записей в базе: 1 |
| 3 | Вернуться кнопкой «Назад» и нажать ещё раз | ✅ прошёл | 2.1 с | [03-vernut-sya-knopkoy-nazad-i-nazhat-esche](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche.jpg) [03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves](iphone/b33-c-podozr-p-21-stareyshina-dvoynoe-nazha/03-vernut-sya-knopkoy-nazad-i-nazhat-esche-ves.jpg) | после «Назад» имя в форме: «», записей добавилось 1 |

### ❌ П-22 Счёт: повторное нажатие и письмо «счёт готов» — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Набрать 30 книг | ✅ прошёл | 2.0 с | [01-nabrat-30-knig](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig.jpg) [01-nabrat-30-knig-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/01-nabrat-30-knig-ves.jpg) |  |
| 2 | Дважды быстро нажать «Получить счёт»: счёт один и письмо одно | ✅ прошёл | 3.3 с | [02-dvazhdy-bystro-nazhat-poluchit-schet-sch](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch.jpg) [02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/02-dvazhdy-bystro-nazhat-poluchit-schet-sch-ves.jpg) | счетов 1, писем руководителю 1 |
| 3 | «Назад» к той же форме и снова «Получить счёт» | ❌ упал | 3.2 с | [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal.jpg) [03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves](iphone/b33-c-podozr-p-22-schet-povtornoe-nazhatie/03-nazad-k-toy-zhe-forme-i-snova-poluchit-s-upal-ves.jpg) | после «Назад» в форме книг: 0; добавилось счетов 0, писем 1 |

### ✅ П-25 Подарок: «Назад» и второй подарок другому человеку — iPhone, вертикально

Роль: руководитель · папка `iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Подарить книгу первому человеку | ✅ прошёл | 1.9 с | [01-podarit-knigu-pervomu-cheloveku](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku.jpg) [01-podarit-knigu-pervomu-cheloveku-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/01-podarit-knigu-pervomu-cheloveku-ves.jpg) |  |
| 2 | Не уходя со страницы, подарить второму | ✅ прошёл | 1.6 с | [02-ne-uhodya-so-stranicy-podarit-vtoromu](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu.jpg) [02-ne-uhodya-so-stranicy-podarit-vtoromu-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/02-ne-uhodya-so-stranicy-podarit-vtoromu-ves.jpg) | подарков в базе 2, сообщение: gift |
| 3 | «Назад» и подарить третьему: подарок создан, а не только «Подарок готов» | ✅ прошёл | 2.6 с | [03-nazad-i-podarit-tret-emu-podarok-sozdan](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan.jpg) [03-nazad-i-podarit-tret-emu-podarok-sozdan-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/03-nazad-i-podarit-tret-emu-podarok-sozdan-ves.jpg) | добавилось подарков 1, сообщение: gift |
| 4 | Дважды быстро нажать «Подарить книгу»: подарок один | ✅ прошёл | 3.6 с | [04-dvazhdy-bystro-nazhat-podarit-knigu-poda](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda.jpg) [04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves](iphone/b33-c-podozr-p-25-podarok-nazad-i-vtoroy-po/04-dvazhdy-bystro-nazhat-podarit-knigu-poda-ves.jpg) | добавилось подарков 1, баланс 1/4 |
