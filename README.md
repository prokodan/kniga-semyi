# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51782144712
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 1, прошло 0, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение | ipad-land | 3. Книга, которую забрала семья: «Книга уже у семьи…» | expect(locator).toBeVisible() failed Locator: getByText(/уже у семьи/) Expected: visible Timeout: 30000ms Error: element(s) not found Call log: | ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg |

## Все шаги

### ❌ 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение — iPad, горизонтально

Роль: планшет · папка `ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга другого центра: «Карточка не найдена», имени нет | ✅ прошёл | 0.2 с | [01-kniga-drugogo-centra-kartochka-ne-nayden](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/01-kniga-drugogo-centra-kartochka-ne-nayden.jpg) |  |
| 2 | «В очередь дня»: чужого человека в очереди нет | ✅ прошёл | 0.2 с | [02-v-ochered-dnya-chuzhogo-cheloveka-v-oche](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/02-v-ochered-dnya-chuzhogo-cheloveka-v-oche.jpg) |  |
| 3 | Книга, которую забрала семья: «Книга уже у семьи…» | ❌ упал | 30.1 с | [03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg) |  |
| 4 | Прежний адрес /kiosk/archive ведёт на /kiosk/read | ✅ прошёл | 0.3 с | [04-prezhniy-adres-kiosk-archive-vedet-na-ki](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/04-prezhniy-adres-kiosk-archive-vedet-na-ki.jpg) |  |
| 5 | Прежний адрес /kiosk/archive/show ведёт на /kiosk/show | ✅ прошёл | 0.3 с | [05-prezhniy-adres-kiosk-archive-show-vedet](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/05-prezhniy-adres-kiosk-archive-show-vedet.jpg) |  |
| 6 | Прежний адрес /kiosk/archive/show2 ведёт на /kiosk/show | ✅ прошёл | 0.2 с | [06-prezhniy-adres-kiosk-archive-show2-vedet](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/06-prezhniy-adres-kiosk-archive-show2-vedet.jpg) |  |
| 7 | Ночь: день закрыт заданием, экран очереди сам просит код (ждём минуту) | ✅ прошёл | 20.3 с | [07-noch-den-zakryt-zadaniem-ekran-ocheredi](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/07-noch-den-zakryt-zadaniem-ekran-ocheredi.jpg) | задание ночи: {"closed":1,"recording":0} |
| 8 | Без кода волонтёра: очередь, новый человек, запись — экран кода без имён | ✅ прошёл | 0.4 с | [08-bez-koda-volontera-ochered-novyy-chelove](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/08-bez-koda-volontera-ochered-novyy-chelove.jpg) |  |
| 9 | Кабинет: «Отключить» → «Да, отключить» | ✅ прошёл | 0.8 с | [09-kabinet-otklyuchit-da-otklyuchit](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/09-kabinet-otklyuchit-da-otklyuchit.jpg) |  |
| 10 | Планшет, который никто не трогал, закрылся сам не позже минуты | ✅ прошёл | 59.3 с | [10-planshet-kotoryy-nikto-ne-trogal-zakryls](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/10-planshet-kotoryy-nikto-ne-trogal-zakryls.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
