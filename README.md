# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51780967775
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon-stend
- **Сценарий × устройство:** 3, прошло 2, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение | ipad-land | 3. Книга, которую забрала семья: «Книга уже у семьи…» | expect(locator).toBeVisible() failed Locator: getByText(/уже у семьи/) Expected: visible Timeout: 30000ms Error: element(s) not found Call log: | ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg |
| 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение | ipad-land | 7. Ночь: день закрыт заданием, экран очереди сам просит код (ждём минуту) | expect(locator).toBeVisible() failed Locator: getByTestId('kiosk-today') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/07-noch-den-zakryt-zadaniem-ekran-ocheredi-upal.jpg |
| 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение | ipad-land | 9. Кабинет: «Отключить» → «Да, отключить» | expect(locator).toBeVisible() failed Locator: getByTestId('kiosk-home') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/09-kabinet-otklyuchit-da-otklyuchit-upal.jpg |
| 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение | ipad-land | 10. Планшет, который никто не трогал, закрылся сам не позже минуты | expect(locator).toBeVisible() failed Locator: getByTestId('kiosk-gone') Expected: visible Timeout: 75000ms Error: element(s) not found Call log: | ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/10-planshet-kotoryy-nikto-ne-trogal-zakryls-upal.jpg |

## Все шаги

### ✅ 8-01 8-03 Код подключения: срок вышел, неверный код, нет сети — iPad, горизонтально

Роль: руководитель, планшет · папка `ipad-land/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: «Добавить планшет», виден код и срок | ✅ прошёл | 0.6 с | [01-kabinet-dobavit-planshet-viden-kod-i-sro](ipad-land/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/01-kabinet-dobavit-planshet-viden-kod-i-sro.jpg) |  |
| 2 | Планшет: код, срок которого вышел, не подходит | ✅ прошёл | 1.4 с | [02-planshet-kod-srok-kotorogo-vyshel-ne-pod](ipad-land/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/02-planshet-kod-srok-kotorogo-vyshel-ne-pod.jpg) |  |
| 3 | Без интернета: «Нет связи», введённое не пропало | ✅ прошёл | 0.4 с | [03-bez-interneta-net-svyazi-vvedennoe-ne-pr](ipad-land/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/03-bez-interneta-net-svyazi-vvedennoe-ne-pr.jpg) |  |
| 4 | Неверный код много раз подряд: просят подождать 10 минут | ✅ прошёл | 6.5 с | [04-nevernyy-kod-mnogo-raz-podryad-prosyat-p](ipad-land/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/04-nevernyy-kod-mnogo-raz-podryad-prosyat-p.jpg) | пауза после 4 попыток (вместе с двумя прежними) |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 8-04 8-05 8-06 8-07 8-09 8-40 Код волонтёра: пауза, смена кода, выключение, конец дня — iPad, горизонтально

Роль: волонтёр, сотрудник · папка `ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: волонтёр добавлен, код показан один раз | ✅ прошёл | 0.6 с | [01-kabinet-volonter-dobavlen-kod-pokazan-od](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/01-kabinet-volonter-dobavlen-kod-pokazan-od.jpg) |  |
| 2 | Планшет: главный экран, три плитки, дня ещё нет | ✅ прошёл | 0.3 с | [02-planshet-glavnyy-ekran-tri-plitki-dnya-e](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/02-planshet-glavnyy-ekran-tri-plitki-dnya-e.jpg) |  |
| 3 | Код с экранных кнопок: неверный, «Стереть цифру», верный, день открыт | ✅ прошёл | 1.3 с | [03-kod-s-ekrannyh-knopok-nevernyy-steret-ci](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/03-kod-s-ekrannyh-knopok-nevernyy-steret-ci.jpg) |  |
| 4 | «Завершить день» → «Вернуться»: ничего не изменилось | ✅ прошёл | 0.4 с | [04-zavershit-den-vernut-sya-nichego-ne-izme](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/04-zavershit-den-vernut-sya-nichego-ne-izme.jpg) |  |
| 5 | Без сети «Завершить» говорит о связи, окно остаётся | ✅ прошёл | 0.1 с | [05-bez-seti-zavershit-govorit-o-svyazi-okno](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/05-bez-seti-zavershit-govorit-o-svyazi-okno.jpg) |  |
| 6 | «Вернуться», день открыт; потом «Завершить», код снова нужен | ✅ прошёл | 1.2 с | [06-vernut-sya-den-otkryt-potom-zavershit-ko](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/06-vernut-sya-den-otkryt-potom-zavershit-ko.jpg) |  |
| 7 | Пять ошибок: пауза, перезагрузка её не снимает | ✅ прошёл | 0.6 с | [07-pyat-oshibok-pauza-perezagruzka-ee-ne-sn](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/07-pyat-oshibok-pauza-perezagruzka-ee-ne-sn.jpg) |  |
| 8 | Кабинет: у планшета видна пауза | ✅ прошёл | 0.1 с | [08-kabinet-u-plansheta-vidna-pauza](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/08-kabinet-u-plansheta-vidna-pauza.jpg) |  |
| 9 | П-15: пауза прошла, экран сам вернул ввод кода (ждём минуту) | ✅ прошёл | 0.2 с | [09-p-15-pauza-proshla-ekran-sam-vernul-vvod](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/09-p-15-pauza-proshla-ekran-sam-vernul-vvod.jpg) |  |
| 10 | После перезагрузки верный код открывает день | ✅ прошёл | 0.4 с | [10-posle-perezagruzki-vernyy-kod-otkryvaet](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/10-posle-perezagruzki-vernyy-kod-otkryvaet.jpg) |  |
| 11 | Кабинет: «Сменить код», новый код показан | ✅ прошёл | 0.3 с | [11-kabinet-smenit-kod-novyy-kod-pokazan](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/11-kabinet-smenit-kod-novyy-kod-pokazan.jpg) [11-kabinet-smenit-kod-novyy-kod-pokazan-ves](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/11-kabinet-smenit-kod-novyy-kod-pokazan-ves.jpg) |  |
| 12 | Планшет: прежний код не подходит, новый подходит | ✅ прошёл | 0.6 с | [12-planshet-prezhniy-kod-ne-podhodit-novyy](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/12-planshet-prezhniy-kod-ne-podhodit-novyy.jpg) |  |
| 13 | Кабинет: «Выключить» → «Да, выключить» | ✅ прошёл | 0.6 с | [13-kabinet-vyklyuchit-da-vyklyuchit](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/13-kabinet-vyklyuchit-da-vyklyuchit.jpg) [13-kabinet-vyklyuchit-da-vyklyuchit-ves](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/13-kabinet-vyklyuchit-da-vyklyuchit-ves.jpg) |  |
| 14 | Планшет: код выключенного волонтёра не подходит | ✅ прошёл | 0.6 с | [14-planshet-kod-vyklyuchennogo-volontera-ne](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/14-planshet-kod-vyklyuchennogo-volontera-ne.jpg) [14-planshet-kod-vyklyuchennogo-volontera-ne-ves](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/14-planshet-kod-vyklyuchennogo-volontera-ne-ves.jpg) | день выключенного волонтёра закрыт |
| 15 | Кабинет: «Включить и выдать код» | ✅ прошёл | 0.2 с | [15-kabinet-vklyuchit-i-vydat-kod](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/15-kabinet-vklyuchit-i-vydat-kod.jpg) [15-kabinet-vklyuchit-i-vydat-kod-ves](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/15-kabinet-vklyuchit-i-vydat-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ❌ 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение — iPad, горизонтально

Роль: планшет · папка `ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга другого центра: «Карточка не найдена», имени нет | ✅ прошёл | 0.2 с | [01-kniga-drugogo-centra-kartochka-ne-nayden](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/01-kniga-drugogo-centra-kartochka-ne-nayden.jpg) |  |
| 2 | «В очередь дня»: чужого человека в очереди нет | ✅ прошёл | 0.1 с | [02-v-ochered-dnya-chuzhogo-cheloveka-v-oche](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/02-v-ochered-dnya-chuzhogo-cheloveka-v-oche.jpg) |  |
| 3 | Книга, которую забрала семья: «Книга уже у семьи…» | ❌ упал | 30.1 с | [03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg) |  |
| 4 | Прежний адрес /kiosk/archive ведёт на /kiosk/read | ✅ прошёл | 0.2 с | [04-prezhniy-adres-kiosk-archive-vedet-na-ki](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/04-prezhniy-adres-kiosk-archive-vedet-na-ki.jpg) |  |
| 5 | Прежний адрес /kiosk/archive/show ведёт на /kiosk/show | ✅ прошёл | 0.2 с | [05-prezhniy-adres-kiosk-archive-show-vedet](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/05-prezhniy-adres-kiosk-archive-show-vedet.jpg) |  |
| 6 | Прежний адрес /kiosk/archive/show2 ведёт на /kiosk/show | ✅ прошёл | 0.2 с | [06-prezhniy-adres-kiosk-archive-show2-vedet](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/06-prezhniy-adres-kiosk-archive-show2-vedet.jpg) |  |
| 7 | Ночь: день закрыт заданием, экран очереди сам просит код (ждём минуту) | ❌ упал | 20.1 с | [07-noch-den-zakryt-zadaniem-ekran-ocheredi-upal](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/07-noch-den-zakryt-zadaniem-ekran-ocheredi-upal.jpg) |  |
| 8 | Без кода волонтёра: очередь, новый человек, запись — экран кода без имён | ✅ прошёл | 0.4 с | [08-bez-koda-volontera-ochered-novyy-chelove](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/08-bez-koda-volontera-ochered-novyy-chelove.jpg) |  |
| 9 | Кабинет: «Отключить» → «Да, отключить» | ❌ упал | 20.1 с | [09-kabinet-otklyuchit-da-otklyuchit-upal](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/09-kabinet-otklyuchit-da-otklyuchit-upal.jpg) |  |
| 10 | Планшет, который никто не трогал, закрылся сам не позже минуты | ❌ упал | 75.0 с | [10-planshet-kotoryy-nikto-ne-trogal-zakryls-upal](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/10-planshet-kotoryy-nikto-ne-trogal-zakryls-upal.jpg) |  |
