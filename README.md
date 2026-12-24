# Осмотр: всё прошло

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51665177229
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 2, прошло 2, не прошло 0

## Все шаги

### ✅ 7-25, 7-26 Чужой центр и ручки без права — iPad, горизонтально

Роль: руководитель, сотрудник · папка `ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В центре Б: вопрос, счёт и карточка | ✅ прошёл | 1.6 с | [01-v-centre-b-vopros-schet-i-kartochka](ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka.jpg) [01-v-centre-b-vopros-schet-i-kartochka-ves](ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka-ves.jpg) |  |
| 2 | Руководителю А чужие адреса закрыты | ✅ прошёл | 1.1 с | [02-rukovoditelyu-a-chuzhie-adresa-zakryty](ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/02-rukovoditelyu-a-chuzhie-adresa-zakryty.jpg) | /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/second: 404; /center/books/<книга>/extras/audio: 404; /center/books/<книга>/erase: 404; /center/help/<id>: 404; /center/print/new?book=<книга>: 200; /api/center/invoices/<id>/pdf: 404; /api/center/handover/<книга>: 404 |
| 3 | Подставить чужой центр в cookie: остаётся свой | ✅ прошёл | 0.2 с | [03-podstavit-chuzhoy-centr-v-cookie-ostaets](ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/03-podstavit-chuzhoy-centr-v-cookie-ostaets.jpg) | cookie с центром: нет |
| 4 | Ручки: гость, сотрудник, руководитель | ✅ прошёл | 1.1 с | [04-ruchki-gost-sotrudnik-rukovoditel](ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/04-ruchki-gost-sotrudnik-rukovoditel.jpg) | /api/center/summary: гость 401, сотрудник 200, руководитель 200; /api/center/stats: гость 401, сотрудник 200, руководитель 200; /api/center/volunteers: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 200; /api/center/handover/<id>: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 404 |
| 5 | 7-24 Планшет центра кабинет не открывает | ✅ прошёл | 0.3 с | [05-7-24-planshet-centra-kabinet-ne-otkryvae](ipad-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/05-7-24-planshet-centra-kabinet-ne-otkryvae.jpg) | ручки с планшета: 401, 401, 401 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ 7-25, 7-26 Чужой центр и ручки без права — Планшет Android, горизонтально

Роль: руководитель, сотрудник · папка `tablet-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | В центре Б: вопрос, счёт и карточка | ✅ прошёл | 1.3 с | [01-v-centre-b-vopros-schet-i-kartochka](tablet-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka.jpg) [01-v-centre-b-vopros-schet-i-kartochka-ves](tablet-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/01-v-centre-b-vopros-schet-i-kartochka-ves.jpg) |  |
| 2 | Руководителю А чужие адреса закрыты | ✅ прошёл | 1.0 с | [02-rukovoditelyu-a-chuzhie-adresa-zakryty](tablet-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/02-rukovoditelyu-a-chuzhie-adresa-zakryty.jpg) | /center/books/<книга>: 404; /center/tree/<книга>: 404; /center/books/<книга>/handover: 404; /center/books/<книга>/second: 404; /center/books/<книга>/extras/audio: 404; /center/books/<книга>/erase: 404; /center/help/<id>: 404; /center/print/new?book=<книга>: 200; /api/center/invoices/<id>/pdf: 404; /api/center/handover/<книга>: 404 |
| 3 | Подставить чужой центр в cookie: остаётся свой | ✅ прошёл | 0.1 с | [03-podstavit-chuzhoy-centr-v-cookie-ostaets](tablet-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/03-podstavit-chuzhoy-centr-v-cookie-ostaets.jpg) | cookie с центром: нет |
| 4 | Ручки: гость, сотрудник, руководитель | ✅ прошёл | 0.7 с | [04-ruchki-gost-sotrudnik-rukovoditel](tablet-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/04-ruchki-gost-sotrudnik-rukovoditel.jpg) | /api/center/summary: гость 401, сотрудник 200, руководитель 200; /api/center/stats: гость 401, сотрудник 200, руководитель 200; /api/center/volunteers: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 200; /api/center/handover/<id>: гость 401, сотрудник 200, руководитель 200; /api/center/invoices/<id>/pdf: гость 401, сотрудник 403, руководитель 404 |
| 5 | 7-24 Планшет центра кабинет не открывает | ✅ прошёл | 0.2 с | [05-7-24-planshet-centra-kabinet-ne-otkryvae](tablet-land/b33-c-lyudi-7-25-7-26-chuzhoy-centr-i-ruch/05-7-24-planshet-centra-kabinet-ne-otkryvae.jpg) | ручки с планшета: 401, 401, 401 |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
