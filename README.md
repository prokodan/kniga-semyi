# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51789599252
- **Место:** mock
- **Версия продукта:** d6fbc4b
- **Сценарии с ветки:** z7/pr3-progon-centr
- **Сценарий × устройство:** 28, прошло 24, не прошло 4

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение | android | 3. Книга, которую забрала семья: «Книга уже у семьи…» | expect(locator).toBeVisible() failed Locator: getByText(/уже у семьи/) Expected: visible Timeout: 30000ms Error: element(s) not found Call log: | android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg |
| 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение | ipad-land | 3. Книга, которую забрала семья: «Книга уже у семьи…» | expect(locator).toBeVisible() failed Locator: getByText(/уже у семьи/) Expected: visible Timeout: 30000ms Error: element(s) not found Call log: | ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg |
| 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка | android | 5. Логотипа по адресу нет: вместо пустой картинки название | expect(locator).toBeVisible() failed Locator: getByText('ПР-Центр, киоск, админка Оформление планшета android 51789599252').first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg |
| 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка | ipad-land | 5. Логотипа по адресу нет: вместо пустой картинки название | expect(locator).toBeVisible() failed Locator: getByText('ПР-Центр, киоск, админка Оформление планшета ipad-land 51789599252').first() Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg |

## Все шаги

### ✅ 7-АКНЦ Кабинет АКНЦ по общему коду: разделы открываются — Телефон Android, вертикально

Роль: центр АКНЦ · папка `android/b33-k-pin-7-aknc-kabinet-aknc-po-obschem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Флаг centers_v1 включён: вход по коду | ✅ прошёл | 0.6 с | [01-flag-centers-v1-vklyuchen-vhod-po-kodu](android/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/01-flag-centers-v1-vklyuchen-vhod-po-kodu.jpg) [01-flag-centers-v1-vklyuchen-vhod-po-kodu-ves](android/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/01-flag-centers-v1-vklyuchen-vhod-po-kodu-ves.jpg) | разделы: /center, /center/families, /center/archive, /center/volunteers |
| 2 | Раздел /center | ✅ прошёл | 0.1 с | [02-razdel-center](android/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/02-razdel-center.jpg) [02-razdel-center-ves](android/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/02-razdel-center-ves.jpg) |  |
| 3 | Раздел /center/families | ✅ прошёл | 0.1 с | [03-razdel-center-families](android/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/03-razdel-center-families.jpg) [03-razdel-center-families-ves](android/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/03-razdel-center-families-ves.jpg) |  |
| 4 | Раздел /center/archive | ✅ прошёл | 0.2 с | [04-razdel-center-archive](android/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/04-razdel-center-archive.jpg) [04-razdel-center-archive-ves](android/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/04-razdel-center-archive-ves.jpg) |  |
| 5 | Раздел /center/volunteers | ✅ прошёл | 0.1 с | [05-razdel-center-volunteers](android/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/05-razdel-center-volunteers.jpg) |  |

### ✅ 7-АКНЦ Кабинет АКНЦ по общему коду: разделы открываются — iPad, горизонтально

Роль: центр АКНЦ · папка `ipad-land/b33-k-pin-7-aknc-kabinet-aknc-po-obschem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Флаг centers_v1 включён: вход по коду | ✅ прошёл | 0.7 с | [01-flag-centers-v1-vklyuchen-vhod-po-kodu](ipad-land/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/01-flag-centers-v1-vklyuchen-vhod-po-kodu.jpg) [01-flag-centers-v1-vklyuchen-vhod-po-kodu-ves](ipad-land/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/01-flag-centers-v1-vklyuchen-vhod-po-kodu-ves.jpg) | разделы: /center, /center/families, /center/archive, /center/volunteers |
| 2 | Раздел /center | ✅ прошёл | 0.2 с | [02-razdel-center](ipad-land/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/02-razdel-center.jpg) [02-razdel-center-ves](ipad-land/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/02-razdel-center-ves.jpg) |  |
| 3 | Раздел /center/families | ✅ прошёл | 0.2 с | [03-razdel-center-families](ipad-land/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/03-razdel-center-families.jpg) [03-razdel-center-families-ves](ipad-land/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/03-razdel-center-families-ves.jpg) |  |
| 4 | Раздел /center/archive | ✅ прошёл | 0.3 с | [04-razdel-center-archive](ipad-land/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/04-razdel-center-archive.jpg) [04-razdel-center-archive-ves](ipad-land/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/04-razdel-center-archive-ves.jpg) |  |
| 5 | Раздел /center/volunteers | ✅ прошёл | 0.1 с | [05-razdel-center-volunteers](ipad-land/b33-k-pin-7-aknc-kabinet-aknc-po-obschem/05-razdel-center-volunteers.jpg) |  |

### ✅ 8-01 8-03 Код подключения: срок вышел, неверный код, нет сети — Телефон Android, вертикально

Роль: руководитель, планшет · папка `android/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: «Добавить планшет», виден код и срок | ✅ прошёл | 0.4 с | [01-kabinet-dobavit-planshet-viden-kod-i-sro](android/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/01-kabinet-dobavit-planshet-viden-kod-i-sro.jpg) |  |
| 2 | Планшет: код, срок которого вышел, не подходит | ✅ прошёл | 1.1 с | [02-planshet-kod-srok-kotorogo-vyshel-ne-pod](android/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/02-planshet-kod-srok-kotorogo-vyshel-ne-pod.jpg) |  |
| 3 | Без интернета: «Нет связи», введённое не пропало | ✅ прошёл | 0.6 с | [03-bez-interneta-net-svyazi-vvedennoe-ne-pr](android/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/03-bez-interneta-net-svyazi-vvedennoe-ne-pr.jpg) |  |
| 4 | Неверный код много раз подряд: просят подождать 10 минут | ✅ прошёл | 6.4 с | [04-nevernyy-kod-mnogo-raz-podryad-prosyat-p](android/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/04-nevernyy-kod-mnogo-raz-podryad-prosyat-p.jpg) | пауза после 4 попыток (вместе с двумя прежними) |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 8-01 8-03 Код подключения: срок вышел, неверный код, нет сети — iPad, горизонтально

Роль: руководитель, планшет · папка `ipad-land/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: «Добавить планшет», виден код и срок | ✅ прошёл | 0.7 с | [01-kabinet-dobavit-planshet-viden-kod-i-sro](ipad-land/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/01-kabinet-dobavit-planshet-viden-kod-i-sro.jpg) |  |
| 2 | Планшет: код, срок которого вышел, не подходит | ✅ прошёл | 1.7 с | [02-planshet-kod-srok-kotorogo-vyshel-ne-pod](ipad-land/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/02-planshet-kod-srok-kotorogo-vyshel-ne-pod.jpg) |  |
| 3 | Без интернета: «Нет связи», введённое не пропало | ✅ прошёл | 0.8 с | [03-bez-interneta-net-svyazi-vvedennoe-ne-pr](ipad-land/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/03-bez-interneta-net-svyazi-vvedennoe-ne-pr.jpg) |  |
| 4 | Неверный код много раз подряд: просят подождать 10 минут | ✅ прошёл | 6.6 с | [04-nevernyy-kod-mnogo-raz-podryad-prosyat-p](ipad-land/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/04-nevernyy-kod-mnogo-raz-podryad-prosyat-p.jpg) | пауза после 4 попыток (вместе с двумя прежними) |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 8-04 8-05 8-06 8-07 8-09 8-40 Код волонтёра: пауза, смена кода, выключение, конец дня — Телефон Android, вертикально

Роль: волонтёр, сотрудник · папка `android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: волонтёр добавлен, код показан один раз | ✅ прошёл | 0.5 с | [01-kabinet-volonter-dobavlen-kod-pokazan-od](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/01-kabinet-volonter-dobavlen-kod-pokazan-od.jpg) [01-kabinet-volonter-dobavlen-kod-pokazan-od-ves](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/01-kabinet-volonter-dobavlen-kod-pokazan-od-ves.jpg) |  |
| 2 | Планшет: главный экран, три плитки, дня ещё нет | ✅ прошёл | 0.2 с | [02-planshet-glavnyy-ekran-tri-plitki-dnya-e](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/02-planshet-glavnyy-ekran-tri-plitki-dnya-e.jpg) [02-planshet-glavnyy-ekran-tri-plitki-dnya-e-ves](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/02-planshet-glavnyy-ekran-tri-plitki-dnya-e-ves.jpg) |  |
| 3 | Код с экранных кнопок: неверный, «Стереть цифру», верный, день открыт | ✅ прошёл | 0.7 с | [03-kod-s-ekrannyh-knopok-nevernyy-steret-ci](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/03-kod-s-ekrannyh-knopok-nevernyy-steret-ci.jpg) |  |
| 4 | «Завершить день» → «Вернуться»: ничего не изменилось | ✅ прошёл | 0.3 с | [04-zavershit-den-vernut-sya-nichego-ne-izme](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/04-zavershit-den-vernut-sya-nichego-ne-izme.jpg) [04-zavershit-den-vernut-sya-nichego-ne-izme-ves](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/04-zavershit-den-vernut-sya-nichego-ne-izme-ves.jpg) |  |
| 5 | Без сети «Завершить» говорит о связи, окно остаётся | ✅ прошёл | 0.1 с | [05-bez-seti-zavershit-govorit-o-svyazi-okno](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/05-bez-seti-zavershit-govorit-o-svyazi-okno.jpg) [05-bez-seti-zavershit-govorit-o-svyazi-okno-ves](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/05-bez-seti-zavershit-govorit-o-svyazi-okno-ves.jpg) |  |
| 6 | «Вернуться», день открыт; потом «Завершить», код снова нужен | ✅ прошёл | 0.8 с | [06-vernut-sya-den-otkryt-potom-zavershit-ko](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/06-vernut-sya-den-otkryt-potom-zavershit-ko.jpg) [06-vernut-sya-den-otkryt-potom-zavershit-ko-ves](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/06-vernut-sya-den-otkryt-potom-zavershit-ko-ves.jpg) |  |
| 7 | Пять ошибок: пауза, перезагрузка её не снимает | ✅ прошёл | 0.5 с | [07-pyat-oshibok-pauza-perezagruzka-ee-ne-sn](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/07-pyat-oshibok-pauza-perezagruzka-ee-ne-sn.jpg) |  |
| 8 | Кабинет: у планшета видна пауза | ✅ прошёл | 0.1 с | [08-kabinet-u-plansheta-vidna-pauza](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/08-kabinet-u-plansheta-vidna-pauza.jpg) [08-kabinet-u-plansheta-vidna-pauza-ves](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/08-kabinet-u-plansheta-vidna-pauza-ves.jpg) |  |
| 9 | П-15: пауза прошла, экран сам вернул ввод кода (ждём минуту) | ✅ прошёл | 0.3 с | [09-p-15-pauza-proshla-ekran-sam-vernul-vvod](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/09-p-15-pauza-proshla-ekran-sam-vernul-vvod.jpg) [09-p-15-pauza-proshla-ekran-sam-vernul-vvod-ves](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/09-p-15-pauza-proshla-ekran-sam-vernul-vvod-ves.jpg) |  |
| 10 | После перезагрузки верный код открывает день | ✅ прошёл | 0.4 с | [10-posle-perezagruzki-vernyy-kod-otkryvaet](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/10-posle-perezagruzki-vernyy-kod-otkryvaet.jpg) |  |
| 11 | Кабинет: «Сменить код», новый код показан | ✅ прошёл | 0.3 с | [11-kabinet-smenit-kod-novyy-kod-pokazan](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/11-kabinet-smenit-kod-novyy-kod-pokazan.jpg) [11-kabinet-smenit-kod-novyy-kod-pokazan-ves](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/11-kabinet-smenit-kod-novyy-kod-pokazan-ves.jpg) |  |
| 12 | Планшет: прежний код не подходит, новый подходит | ✅ прошёл | 0.4 с | [12-planshet-prezhniy-kod-ne-podhodit-novyy](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/12-planshet-prezhniy-kod-ne-podhodit-novyy.jpg) |  |
| 13 | Кабинет: «Выключить» → «Да, выключить» | ✅ прошёл | 0.5 с | [13-kabinet-vyklyuchit-da-vyklyuchit](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/13-kabinet-vyklyuchit-da-vyklyuchit.jpg) [13-kabinet-vyklyuchit-da-vyklyuchit-ves](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/13-kabinet-vyklyuchit-da-vyklyuchit-ves.jpg) |  |
| 14 | Планшет: код выключенного волонтёра не подходит | ✅ прошёл | 0.4 с | [14-planshet-kod-vyklyuchennogo-volontera-ne](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/14-planshet-kod-vyklyuchennogo-volontera-ne.jpg) [14-planshet-kod-vyklyuchennogo-volontera-ne-ves](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/14-planshet-kod-vyklyuchennogo-volontera-ne-ves.jpg) | день выключенного волонтёра закрыт |
| 15 | Кабинет: «Включить и выдать код» | ✅ прошёл | 0.1 с | [15-kabinet-vklyuchit-i-vydat-kod](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/15-kabinet-vklyuchit-i-vydat-kod.jpg) [15-kabinet-vklyuchit-i-vydat-kod-ves](android/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/15-kabinet-vklyuchit-i-vydat-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 8-04 8-05 8-06 8-07 8-09 8-40 Код волонтёра: пауза, смена кода, выключение, конец дня — iPad, горизонтально

Роль: волонтёр, сотрудник · папка `ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: волонтёр добавлен, код показан один раз | ✅ прошёл | 0.7 с | [01-kabinet-volonter-dobavlen-kod-pokazan-od](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/01-kabinet-volonter-dobavlen-kod-pokazan-od.jpg) |  |
| 2 | Планшет: главный экран, три плитки, дня ещё нет | ✅ прошёл | 0.4 с | [02-planshet-glavnyy-ekran-tri-plitki-dnya-e](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/02-planshet-glavnyy-ekran-tri-plitki-dnya-e.jpg) |  |
| 3 | Код с экранных кнопок: неверный, «Стереть цифру», верный, день открыт | ✅ прошёл | 1.6 с | [03-kod-s-ekrannyh-knopok-nevernyy-steret-ci](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/03-kod-s-ekrannyh-knopok-nevernyy-steret-ci.jpg) |  |
| 4 | «Завершить день» → «Вернуться»: ничего не изменилось | ✅ прошёл | 0.4 с | [04-zavershit-den-vernut-sya-nichego-ne-izme](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/04-zavershit-den-vernut-sya-nichego-ne-izme.jpg) |  |
| 5 | Без сети «Завершить» говорит о связи, окно остаётся | ✅ прошёл | 0.1 с | [05-bez-seti-zavershit-govorit-o-svyazi-okno](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/05-bez-seti-zavershit-govorit-o-svyazi-okno.jpg) |  |
| 6 | «Вернуться», день открыт; потом «Завершить», код снова нужен | ✅ прошёл | 1.2 с | [06-vernut-sya-den-otkryt-potom-zavershit-ko](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/06-vernut-sya-den-otkryt-potom-zavershit-ko.jpg) |  |
| 7 | Пять ошибок: пауза, перезагрузка её не снимает | ✅ прошёл | 0.8 с | [07-pyat-oshibok-pauza-perezagruzka-ee-ne-sn](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/07-pyat-oshibok-pauza-perezagruzka-ee-ne-sn.jpg) |  |
| 8 | Кабинет: у планшета видна пауза | ✅ прошёл | 0.2 с | [08-kabinet-u-plansheta-vidna-pauza](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/08-kabinet-u-plansheta-vidna-pauza.jpg) |  |
| 9 | П-15: пауза прошла, экран сам вернул ввод кода (ждём минуту) | ✅ прошёл | 0.1 с | [09-p-15-pauza-proshla-ekran-sam-vernul-vvod](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/09-p-15-pauza-proshla-ekran-sam-vernul-vvod.jpg) |  |
| 10 | После перезагрузки верный код открывает день | ✅ прошёл | 0.5 с | [10-posle-perezagruzki-vernyy-kod-otkryvaet](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/10-posle-perezagruzki-vernyy-kod-otkryvaet.jpg) |  |
| 11 | Кабинет: «Сменить код», новый код показан | ✅ прошёл | 0.4 с | [11-kabinet-smenit-kod-novyy-kod-pokazan](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/11-kabinet-smenit-kod-novyy-kod-pokazan.jpg) [11-kabinet-smenit-kod-novyy-kod-pokazan-ves](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/11-kabinet-smenit-kod-novyy-kod-pokazan-ves.jpg) |  |
| 12 | Планшет: прежний код не подходит, новый подходит | ✅ прошёл | 0.6 с | [12-planshet-prezhniy-kod-ne-podhodit-novyy](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/12-planshet-prezhniy-kod-ne-podhodit-novyy.jpg) |  |
| 13 | Кабинет: «Выключить» → «Да, выключить» | ✅ прошёл | 0.6 с | [13-kabinet-vyklyuchit-da-vyklyuchit](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/13-kabinet-vyklyuchit-da-vyklyuchit.jpg) [13-kabinet-vyklyuchit-da-vyklyuchit-ves](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/13-kabinet-vyklyuchit-da-vyklyuchit-ves.jpg) |  |
| 14 | Планшет: код выключенного волонтёра не подходит | ✅ прошёл | 0.6 с | [14-planshet-kod-vyklyuchennogo-volontera-ne](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/14-planshet-kod-vyklyuchennogo-volontera-ne.jpg) [14-planshet-kod-vyklyuchennogo-volontera-ne-ves](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/14-planshet-kod-vyklyuchennogo-volontera-ne-ves.jpg) | день выключенного волонтёра закрыт |
| 15 | Кабинет: «Включить и выдать код» | ✅ прошёл | 0.3 с | [15-kabinet-vklyuchit-i-vydat-kod](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/15-kabinet-vklyuchit-i-vydat-kod.jpg) [15-kabinet-vklyuchit-i-vydat-kod-ves](ipad-land/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/15-kabinet-vklyuchit-i-vydat-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ❌ 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение — Телефон Android, вертикально

Роль: планшет · папка `android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга другого центра: «Карточка не найдена», имени нет | ✅ прошёл | 0.1 с | [01-kniga-drugogo-centra-kartochka-ne-nayden](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/01-kniga-drugogo-centra-kartochka-ne-nayden.jpg) |  |
| 2 | «В очередь дня»: чужого человека в очереди нет | ✅ прошёл | 0.1 с | [02-v-ochered-dnya-chuzhogo-cheloveka-v-oche](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/02-v-ochered-dnya-chuzhogo-cheloveka-v-oche.jpg) |  |
| 3 | Книга, которую забрала семья: «Книга уже у семьи…» | ❌ упал | 30.1 с | [03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg) |  |
| 4 | Прежний адрес /kiosk/archive ведёт на /kiosk/read | ✅ прошёл | 0.2 с | [04-prezhniy-adres-kiosk-archive-vedet-na-ki](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/04-prezhniy-adres-kiosk-archive-vedet-na-ki.jpg) [04-prezhniy-adres-kiosk-archive-vedet-na-ki-ves](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/04-prezhniy-adres-kiosk-archive-vedet-na-ki-ves.jpg) |  |
| 5 | Прежний адрес /kiosk/archive/show ведёт на /kiosk/show | ✅ прошёл | 0.1 с | [05-prezhniy-adres-kiosk-archive-show-vedet](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/05-prezhniy-adres-kiosk-archive-show-vedet.jpg) |  |
| 6 | Прежний адрес /kiosk/archive/show2 ведёт на /kiosk/show | ✅ прошёл | 0.1 с | [06-prezhniy-adres-kiosk-archive-show2-vedet](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/06-prezhniy-adres-kiosk-archive-show2-vedet.jpg) |  |
| 7 | Ночь: день закрыт заданием, экран очереди сам просит код (ждём минуту) | ✅ прошёл | 20.6 с | [07-noch-den-zakryt-zadaniem-ekran-ocheredi](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/07-noch-den-zakryt-zadaniem-ekran-ocheredi.jpg) [07-noch-den-zakryt-zadaniem-ekran-ocheredi-ves](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/07-noch-den-zakryt-zadaniem-ekran-ocheredi-ves.jpg) | задание ночи: {"closed":1,"recording":0} |
| 8 | Без кода волонтёра: очередь, новый человек, запись — экран кода без имён | ✅ прошёл | 0.2 с | [08-bez-koda-volontera-ochered-novyy-chelove](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/08-bez-koda-volontera-ochered-novyy-chelove.jpg) [08-bez-koda-volontera-ochered-novyy-chelove-ves](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/08-bez-koda-volontera-ochered-novyy-chelove-ves.jpg) |  |
| 9 | Кабинет: «Отключить» → «Да, отключить» | ✅ прошёл | 0.6 с | [09-kabinet-otklyuchit-da-otklyuchit](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/09-kabinet-otklyuchit-da-otklyuchit.jpg) |  |
| 10 | Планшет, который никто не трогал, закрылся сам не позже минуты | ✅ прошёл | 59.3 с | [10-planshet-kotoryy-nikto-ne-trogal-zakryls](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/10-planshet-kotoryy-nikto-ne-trogal-zakryls.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ❌ 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение — Телефон Android, вертикально, попытка 2

Роль: планшет · папка `android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга другого центра: «Карточка не найдена», имени нет | ✅ прошёл | 0.1 с | [01-kniga-drugogo-centra-kartochka-ne-nayden](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/01-kniga-drugogo-centra-kartochka-ne-nayden.jpg) |  |
| 2 | «В очередь дня»: чужого человека в очереди нет | ✅ прошёл | 0.1 с | [02-v-ochered-dnya-chuzhogo-cheloveka-v-oche](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/02-v-ochered-dnya-chuzhogo-cheloveka-v-oche.jpg) |  |
| 3 | Книга, которую забрала семья: «Книга уже у семьи…» | ❌ упал | 30.1 с | [03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg) |  |
| 4 | Прежний адрес /kiosk/archive ведёт на /kiosk/read | ✅ прошёл | 0.2 с | [04-prezhniy-adres-kiosk-archive-vedet-na-ki](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/04-prezhniy-adres-kiosk-archive-vedet-na-ki.jpg) [04-prezhniy-adres-kiosk-archive-vedet-na-ki-ves](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/04-prezhniy-adres-kiosk-archive-vedet-na-ki-ves.jpg) |  |
| 5 | Прежний адрес /kiosk/archive/show ведёт на /kiosk/show | ✅ прошёл | 0.1 с | [05-prezhniy-adres-kiosk-archive-show-vedet](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/05-prezhniy-adres-kiosk-archive-show-vedet.jpg) |  |
| 6 | Прежний адрес /kiosk/archive/show2 ведёт на /kiosk/show | ✅ прошёл | 0.1 с | [06-prezhniy-adres-kiosk-archive-show2-vedet](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/06-prezhniy-adres-kiosk-archive-show2-vedet.jpg) |  |
| 7 | Ночь: день закрыт заданием, экран очереди сам просит код (ждём минуту) | ✅ прошёл | 20.6 с | [07-noch-den-zakryt-zadaniem-ekran-ocheredi](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/07-noch-den-zakryt-zadaniem-ekran-ocheredi.jpg) [07-noch-den-zakryt-zadaniem-ekran-ocheredi-ves](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/07-noch-den-zakryt-zadaniem-ekran-ocheredi-ves.jpg) | задание ночи: {"closed":1,"recording":0} |
| 8 | Без кода волонтёра: очередь, новый человек, запись — экран кода без имён | ✅ прошёл | 0.2 с | [08-bez-koda-volontera-ochered-novyy-chelove](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/08-bez-koda-volontera-ochered-novyy-chelove.jpg) [08-bez-koda-volontera-ochered-novyy-chelove-ves](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/08-bez-koda-volontera-ochered-novyy-chelove-ves.jpg) |  |
| 9 | Кабинет: «Отключить» → «Да, отключить» | ✅ прошёл | 0.6 с | [09-kabinet-otklyuchit-da-otklyuchit](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/09-kabinet-otklyuchit-da-otklyuchit.jpg) |  |
| 10 | Планшет, который никто не трогал, закрылся сам не позже минуты | ✅ прошёл | 59.3 с | [10-planshet-kotoryy-nikto-ne-trogal-zakryls](android/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/10-planshet-kotoryy-nikto-ne-trogal-zakryls.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ❌ 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение — iPad, горизонтально

Роль: планшет · папка `ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга другого центра: «Карточка не найдена», имени нет | ✅ прошёл | 0.3 с | [01-kniga-drugogo-centra-kartochka-ne-nayden](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/01-kniga-drugogo-centra-kartochka-ne-nayden.jpg) |  |
| 2 | «В очередь дня»: чужого человека в очереди нет | ✅ прошёл | 0.3 с | [02-v-ochered-dnya-chuzhogo-cheloveka-v-oche](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/02-v-ochered-dnya-chuzhogo-cheloveka-v-oche.jpg) |  |
| 3 | Книга, которую забрала семья: «Книга уже у семьи…» | ❌ упал | 30.2 с | [03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg) |  |
| 4 | Прежний адрес /kiosk/archive ведёт на /kiosk/read | ✅ прошёл | 0.5 с | [04-prezhniy-adres-kiosk-archive-vedet-na-ki](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/04-prezhniy-adres-kiosk-archive-vedet-na-ki.jpg) |  |
| 5 | Прежний адрес /kiosk/archive/show ведёт на /kiosk/show | ✅ прошёл | 0.4 с | [05-prezhniy-adres-kiosk-archive-show-vedet](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/05-prezhniy-adres-kiosk-archive-show-vedet.jpg) |  |
| 6 | Прежний адрес /kiosk/archive/show2 ведёт на /kiosk/show | ✅ прошёл | 0.4 с | [06-prezhniy-adres-kiosk-archive-show2-vedet](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/06-prezhniy-adres-kiosk-archive-show2-vedet.jpg) |  |
| 7 | Ночь: день закрыт заданием, экран очереди сам просит код (ждём минуту) | ✅ прошёл | 20.8 с | [07-noch-den-zakryt-zadaniem-ekran-ocheredi](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/07-noch-den-zakryt-zadaniem-ekran-ocheredi.jpg) | задание ночи: {"closed":1,"recording":0} |
| 8 | Без кода волонтёра: очередь, новый человек, запись — экран кода без имён | ✅ прошёл | 0.7 с | [08-bez-koda-volontera-ochered-novyy-chelove](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/08-bez-koda-volontera-ochered-novyy-chelove.jpg) |  |
| 9 | Кабинет: «Отключить» → «Да, отключить» | ✅ прошёл | 1.0 с | [09-kabinet-otklyuchit-da-otklyuchit](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/09-kabinet-otklyuchit-da-otklyuchit.jpg) |  |
| 10 | Планшет, который никто не трогал, закрылся сам не позже минуты | ✅ прошёл | 59.0 с | [10-planshet-kotoryy-nikto-ne-trogal-zakryls](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/10-planshet-kotoryy-nikto-ne-trogal-zakryls.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ❌ 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение — iPad, горизонтально, попытка 2

Роль: планшет · папка `ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга другого центра: «Карточка не найдена», имени нет | ✅ прошёл | 0.3 с | [01-kniga-drugogo-centra-kartochka-ne-nayden](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/01-kniga-drugogo-centra-kartochka-ne-nayden.jpg) |  |
| 2 | «В очередь дня»: чужого человека в очереди нет | ✅ прошёл | 0.1 с | [02-v-ochered-dnya-chuzhogo-cheloveka-v-oche](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/02-v-ochered-dnya-chuzhogo-cheloveka-v-oche.jpg) |  |
| 3 | Книга, которую забрала семья: «Книга уже у семьи…» | ❌ упал | 30.1 с | [03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg) |  |
| 4 | Прежний адрес /kiosk/archive ведёт на /kiosk/read | ✅ прошёл | 0.3 с | [04-prezhniy-adres-kiosk-archive-vedet-na-ki](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/04-prezhniy-adres-kiosk-archive-vedet-na-ki.jpg) |  |
| 5 | Прежний адрес /kiosk/archive/show ведёт на /kiosk/show | ✅ прошёл | 0.3 с | [05-prezhniy-adres-kiosk-archive-show-vedet](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/05-prezhniy-adres-kiosk-archive-show-vedet.jpg) |  |
| 6 | Прежний адрес /kiosk/archive/show2 ведёт на /kiosk/show | ✅ прошёл | 0.3 с | [06-prezhniy-adres-kiosk-archive-show2-vedet](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/06-prezhniy-adres-kiosk-archive-show2-vedet.jpg) |  |
| 7 | Ночь: день закрыт заданием, экран очереди сам просит код (ждём минуту) | ✅ прошёл | 20.5 с | [07-noch-den-zakryt-zadaniem-ekran-ocheredi](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/07-noch-den-zakryt-zadaniem-ekran-ocheredi.jpg) | задание ночи: {"closed":1,"recording":0} |
| 8 | Без кода волонтёра: очередь, новый человек, запись — экран кода без имён | ✅ прошёл | 0.5 с | [08-bez-koda-volontera-ochered-novyy-chelove](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/08-bez-koda-volontera-ochered-novyy-chelove.jpg) |  |
| 9 | Кабинет: «Отключить» → «Да, отключить» | ✅ прошёл | 1.0 с | [09-kabinet-otklyuchit-da-otklyuchit](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/09-kabinet-otklyuchit-da-otklyuchit.jpg) |  |
| 10 | Планшет, который никто не трогал, закрылся сам не позже минуты | ✅ прошёл | 59.2 с | [10-planshet-kotoryy-nikto-ne-trogal-zakryls](ipad-land/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/10-planshet-kotoryy-nikto-ne-trogal-zakryls.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ 8-10 8-13 8-14 8-15 8-19 Новый человек: пустая очередь, страна, фото, «Назад» — Телефон Android, вертикально

Роль: волонтёр · папка `android/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр без книг: «Сегодня пока никого», одна главная кнопка | ✅ прошёл | 0.1 с | [01-centr-bez-knig-segodnya-poka-nikogo-odna](android/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/01-centr-bez-knig-segodnya-poka-nikogo-odna.jpg) |  |
| 2 | Страна, где мы пока не работаем: объяснение без полей, книги нет | ✅ прошёл | 0.4 с | [02-strana-gde-my-poka-ne-rabotaem-ob-yasnen](android/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/02-strana-gde-my-poka-ne-rabotaem-ob-yasnen.jpg) | стран в списке: 11 |
| 3 | Карточка: имя, год, место, пол; файл не картинка — «Снимок не открылся» | ✅ прошёл | 2.3 с | [03-kartochka-imya-god-mesto-pol-fayl-ne-kar](android/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/03-kartochka-imya-god-mesto-pol-fayl-ne-kar.jpg) [03-kartochka-imya-god-mesto-pol-fayl-ne-kar-ves](android/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/03-kartochka-imya-god-mesto-pol-fayl-ne-kar-ves.jpg) | испорченный png: «Снимок не открылся» 0, картинка на карточке 1 |
| 4 | Фото: снимок на карточке, «Переснять» | ✅ прошёл | 0.0 с | [04-foto-snimok-na-kartochke-peresnyat](android/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/04-foto-snimok-na-kartochke-peresnyat.jpg) [04-foto-snimok-na-kartochke-peresnyat-ves](android/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/04-foto-snimok-na-kartochke-peresnyat-ves.jpg) |  |
| 5 | «Можно записать?» → «← Назад»: имя, год и фото на месте | ✅ прошёл | 0.1 с | [05-mozhno-zapisat-nazad-imya-god-i-foto-na](android/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/05-mozhno-zapisat-nazad-imya-god-i-foto-na.jpg) [05-mozhno-zapisat-nazad-imya-god-i-foto-na-ves](android/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/05-mozhno-zapisat-nazad-imya-god-i-foto-na-ves.jpg) |  |
| 6 | Ответы даны, книга одна, фото в ней, открылся первый вопрос | ✅ прошёл | 0.4 с | [06-otvety-dany-kniga-odna-foto-v-ney-otkryl](android/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/06-otvety-dany-kniga-odna-foto-v-ney-otkryl.jpg) [06-otvety-dany-kniga-odna-foto-v-ney-otkryl-ves](android/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/06-otvety-dany-kniga-odna-foto-v-ney-otkryl-ves.jpg) |  |
| 7 | Запрос без ответов — отказ, без согласия — 403, книг не прибавилось | ✅ прошёл | 0.0 с |  | ответы: 403, 400, 400, 400 |

### ✅ 8-10 8-13 8-14 8-15 8-19 Новый человек: пустая очередь, страна, фото, «Назад» — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Центр без книг: «Сегодня пока никого», одна главная кнопка | ✅ прошёл | 0.3 с | [01-centr-bez-knig-segodnya-poka-nikogo-odna](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/01-centr-bez-knig-segodnya-poka-nikogo-odna.jpg) |  |
| 2 | Страна, где мы пока не работаем: объяснение без полей, книги нет | ✅ прошёл | 0.5 с | [02-strana-gde-my-poka-ne-rabotaem-ob-yasnen](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/02-strana-gde-my-poka-ne-rabotaem-ob-yasnen.jpg) | стран в списке: 11 |
| 3 | Карточка: имя, год, место, пол; файл не картинка — «Снимок не открылся» | ✅ прошёл | 2.7 с | [03-kartochka-imya-god-mesto-pol-fayl-ne-kar](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/03-kartochka-imya-god-mesto-pol-fayl-ne-kar.jpg) [03-kartochka-imya-god-mesto-pol-fayl-ne-kar-ves](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/03-kartochka-imya-god-mesto-pol-fayl-ne-kar-ves.jpg) | испорченный png: «Снимок не открылся» 0, картинка на карточке 1 |
| 4 | Фото: снимок на карточке, «Переснять» | ✅ прошёл | 0.0 с | [04-foto-snimok-na-kartochke-peresnyat](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/04-foto-snimok-na-kartochke-peresnyat.jpg) [04-foto-snimok-na-kartochke-peresnyat-ves](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/04-foto-snimok-na-kartochke-peresnyat-ves.jpg) |  |
| 5 | «Можно записать?» → «← Назад»: имя, год и фото на месте | ✅ прошёл | 0.2 с | [05-mozhno-zapisat-nazad-imya-god-i-foto-na](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/05-mozhno-zapisat-nazad-imya-god-i-foto-na.jpg) [05-mozhno-zapisat-nazad-imya-god-i-foto-na-ves](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/05-mozhno-zapisat-nazad-imya-god-i-foto-na-ves.jpg) |  |
| 6 | Ответы даны, книга одна, фото в ней, открылся первый вопрос | ✅ прошёл | 0.6 с | [06-otvety-dany-kniga-odna-foto-v-ney-otkryl](ipad-land/b33-k-kniga-8-10-8-13-8-14-8-15-8-19-novyy/06-otvety-dany-kniga-odna-foto-v-ney-otkryl.jpg) |  |
| 7 | Запрос без ответов — отказ, без согласия — 403, книг не прибавилось | ✅ прошёл | 0.1 с |  | ответы: 403, 400, 400, 400 |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 8-11 8-20 8-21 Кого ждут, пустой баланс, обрыв связи при создании — Телефон Android, вертикально

Роль: волонтёр · папка `android/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: сотрудник вносит человека на сегодня | ✅ прошёл | 0.5 с | [01-kabinet-sotrudnik-vnosit-cheloveka-na-se](android/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/01-kabinet-sotrudnik-vnosit-cheloveka-na-se.jpg) [01-kabinet-sotrudnik-vnosit-cheloveka-na-se-ves](android/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/01-kabinet-sotrudnik-vnosit-cheloveka-na-se-ves.jpg) |  |
| 2 | Планшет: «Ждём сегодня» — только имя, без телефона | ✅ прошёл | 0.2 с | [02-planshet-zhdem-segodnya-tol-ko-imya-bez](android/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/02-planshet-zhdem-segodnya-tol-ko-imya-bez.jpg) |  |
| 3 | «Записать»: карточка уже с именем | ✅ прошёл | 0.7 с | [03-zapisat-kartochka-uzhe-s-imenem](android/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/03-zapisat-kartochka-uzhe-s-imenem.jpg) [03-zapisat-kartochka-uzhe-s-imenem-ves](android/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/03-zapisat-kartochka-uzhe-s-imenem-ves.jpg) |  |
| 4 | Связь оборвалась на создании: понятный текст и «Попробовать ещё раз» | ✅ прошёл | 0.3 с | [04-svyaz-oborvalas-na-sozdanii-ponyatnyy-te](android/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/04-svyaz-oborvalas-na-sozdanii-ponyatnyy-te.jpg) [04-svyaz-oborvalas-na-sozdanii-ponyatnyy-te-ves](android/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/04-svyaz-oborvalas-na-sozdanii-ponyatnyy-te-ves.jpg) |  |
| 5 | Повтор: книга одна, с баланса отложена одна | ✅ прошёл | 0.2 с | [05-povtor-kniga-odna-s-balansa-otlozhena-od](android/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/05-povtor-kniga-odna-s-balansa-otlozhena-od.jpg) |  |
| 6 | Человек пропал из «Ждём сегодня» | ✅ прошёл | 0.2 с | [06-chelovek-propal-iz-zhdem-segodnya](android/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/06-chelovek-propal-iz-zhdem-segodnya.jpg) |  |
| 7 | Баланс пуст: новую книгу начать нельзя, сказано к кому идти | ✅ прошёл | 0.1 с | [07-balans-pust-novuyu-knigu-nachat-nel-zya](android/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/07-balans-pust-novuyu-knigu-nachat-nel-zya.jpg) | отказ показан через 0 с |
| 8 | Начатую книгу при пустом балансе дописать можно | ✅ прошёл | 0.4 с | [08-nachatuyu-knigu-pri-pustom-balanse-dopis](android/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/08-nachatuyu-knigu-pri-pustom-balanse-dopis.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_FAILED

### ✅ 8-11 8-20 8-21 Кого ждут, пустой баланс, обрыв связи при создании — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: сотрудник вносит человека на сегодня | ✅ прошёл | 0.9 с | [01-kabinet-sotrudnik-vnosit-cheloveka-na-se](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/01-kabinet-sotrudnik-vnosit-cheloveka-na-se.jpg) [01-kabinet-sotrudnik-vnosit-cheloveka-na-se-ves](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/01-kabinet-sotrudnik-vnosit-cheloveka-na-se-ves.jpg) |  |
| 2 | Планшет: «Ждём сегодня» — только имя, без телефона | ✅ прошёл | 0.3 с | [02-planshet-zhdem-segodnya-tol-ko-imya-bez](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/02-planshet-zhdem-segodnya-tol-ko-imya-bez.jpg) |  |
| 3 | «Записать»: карточка уже с именем | ✅ прошёл | 0.6 с | [03-zapisat-kartochka-uzhe-s-imenem](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/03-zapisat-kartochka-uzhe-s-imenem.jpg) [03-zapisat-kartochka-uzhe-s-imenem-ves](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/03-zapisat-kartochka-uzhe-s-imenem-ves.jpg) |  |
| 4 | Связь оборвалась на создании: понятный текст и «Попробовать ещё раз» | ✅ прошёл | 1.0 с | [04-svyaz-oborvalas-na-sozdanii-ponyatnyy-te](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/04-svyaz-oborvalas-na-sozdanii-ponyatnyy-te.jpg) [04-svyaz-oborvalas-na-sozdanii-ponyatnyy-te-ves](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/04-svyaz-oborvalas-na-sozdanii-ponyatnyy-te-ves.jpg) |  |
| 5 | Повтор: книга одна, с баланса отложена одна | ✅ прошёл | 0.5 с | [05-povtor-kniga-odna-s-balansa-otlozhena-od](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/05-povtor-kniga-odna-s-balansa-otlozhena-od.jpg) |  |
| 6 | Человек пропал из «Ждём сегодня» | ✅ прошёл | 0.3 с | [06-chelovek-propal-iz-zhdem-segodnya](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/06-chelovek-propal-iz-zhdem-segodnya.jpg) |  |
| 7 | Баланс пуст: новую книгу начать нельзя, сказано к кому идти | ✅ прошёл | 0.2 с | [07-balans-pust-novuyu-knigu-nachat-nel-zya](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/07-balans-pust-novuyu-knigu-nachat-nel-zya.jpg) | отказ показан через 0 с |
| 8 | Начатую книгу при пустом балансе дописать можно | ✅ прошёл | 0.6 с | [08-nachatuyu-knigu-pri-pustom-balanse-dopis](ipad-land/b33-k-kniga-8-11-8-20-8-21-kogo-zhdut-pust/08-nachatuyu-knigu-pri-pustom-balanse-dopis.jpg) |  |

### ✅ 8-12 8-18 8-23 8-24 8-26 8-27 Запись: пауза, пропуск, «Продолжить», код для семьи — Телефон Android, вертикально

Роль: рассказчик, волонтёр · папка `android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первый вопрос: «Прослушать», «Пропустить», «Вернуться позже» | ✅ прошёл | 0.5 с | [01-pervyy-vopros-proslushat-propustit-vernu](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/01-pervyy-vopros-proslushat-propustit-vernu.jpg) |  |
| 2 | «Завершить» без записи: «Спасибо, что зашли!» | ✅ прошёл | 0.1 с | [02-zavershit-bez-zapisi-spasibo-chto-zashli](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/02-zavershit-bez-zapisi-spasibo-chto-zashli.jpg) |  |
| 3 | «Пропустить» и «Вернуться позже» дают другой вопрос | ✅ прошёл | 0.7 с | [03-propustit-i-vernut-sya-pozzhe-dayut-drug](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/03-propustit-i-vernut-sya-pozzhe-dayut-drug.jpg) |  |
| 4 | Запись: «Пауза», потом «Продолжить» и «Готово» | ✅ прошёл | 1.3 с | [04-zapis-pauza-potom-prodolzhit-i-gotovo](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/04-zapis-pauza-potom-prodolzhit-i-gotovo.jpg) [04-zapis-pauza-potom-prodolzhit-i-gotovo-ves](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/04-zapis-pauza-potom-prodolzhit-i-gotovo-ves.jpg) |  |
| 5 | После паузы запись одна, рассказ сохранён | ✅ прошёл | 1.6 с | [05-posle-pauzy-zapis-odna-rasskaz-sohranen](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/05-posle-pauzy-zapis-odna-rasskaz-sohranen.jpg) |  |
| 6 | Очередь: «Продолжить книгу», рассказов 1; «Продолжить» ведёт к вопросу, счёт верный | ✅ прошёл | 0.8 с | [06-ochered-prodolzhit-knigu-rasskazov-1-pro](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/06-ochered-prodolzhit-knigu-rasskazov-1-pro.jpg) | счётчик после возвращения: Записано рассказов сегодня: 0 |
| 7 | «Семье позже»: на «Спасибо!» кода нет, есть кнопка «Показать код для семьи» | ✅ прошёл | 1.5 с | [07-sem-e-pozzhe-na-spasibo-koda-net-est-kno](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/07-sem-e-pozzhe-na-spasibo-koda-net-est-kno.jpg) |  |
| 8 | «Рассказать ещё»: следующий вопрос той же книги | ✅ прошёл | 0.1 с | [08-rasskazat-esche-sleduyuschiy-vopros-toy](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/08-rasskazat-esche-sleduyuschiy-vopros-toy.jpg) |  |
| 9 | «Пока в центре»: тоже только кнопка | ✅ прошёл | 1.8 с | [09-poka-v-centre-tozhe-tol-ko-knopka](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/09-poka-v-centre-tozhe-tol-ko-knopka.jpg) |  |
| 10 | «Семье сейчас»: код виден сразу | ✅ прошёл | 1.9 с | [10-sem-e-seychas-kod-viden-srazu](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/10-sem-e-seychas-kod-viden-srazu.jpg) [10-sem-e-seychas-kod-viden-srazu-ves](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/10-sem-e-seychas-kod-viden-srazu-ves.jpg) |  |
| 11 | Прошло 15 минут: «Код больше не действует» и «Показать новый код» | ✅ прошёл | 3.9 с | [11-proshlo-15-minut-kod-bol-she-ne-deystvue](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/11-proshlo-15-minut-kod-bol-she-ne-deystvue.jpg) |  |
| 12 | «Показать новый код», потом «Готово»: прежний код погашен | ✅ прошёл | 0.2 с | [12-pokazat-novyy-kod-potom-gotovo-prezhniy](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/12-pokazat-novyy-kod-potom-gotovo-prezhniy.jpg) [12-pokazat-novyy-kod-potom-gotovo-prezhniy-ves](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/12-pokazat-novyy-kod-potom-gotovo-prezhniy-ves.jpg) | передачи: revoked, revoked |
| 13 | Экран «Спасибо!» закрывается сам через 2 минуты | ✅ прошёл | 120.7 с | [13-ekran-spasibo-zakryvaetsya-sam-cherez-2](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/13-ekran-spasibo-zakryvaetsya-sam-cherez-2.jpg) [13-ekran-spasibo-zakryvaetsya-sam-cherez-2-ves](android/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/13-ekran-spasibo-zakryvaetsya-sam-cherez-2-ves.jpg) |  |

### ✅ 8-12 8-18 8-23 8-24 8-26 8-27 Запись: пауза, пропуск, «Продолжить», код для семьи — iPad, горизонтально

Роль: рассказчик, волонтёр · папка `ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Первый вопрос: «Прослушать», «Пропустить», «Вернуться позже» | ✅ прошёл | 1.0 с | [01-pervyy-vopros-proslushat-propustit-vernu](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/01-pervyy-vopros-proslushat-propustit-vernu.jpg) |  |
| 2 | «Завершить» без записи: «Спасибо, что зашли!» | ✅ прошёл | 1.2 с | [02-zavershit-bez-zapisi-spasibo-chto-zashli](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/02-zavershit-bez-zapisi-spasibo-chto-zashli.jpg) |  |
| 3 | «Пропустить» и «Вернуться позже» дают другой вопрос | ✅ прошёл | 1.2 с | [03-propustit-i-vernut-sya-pozzhe-dayut-drug](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/03-propustit-i-vernut-sya-pozzhe-dayut-drug.jpg) |  |
| 4 | Запись: «Пауза», потом «Продолжить» и «Готово» | ✅ прошёл | 1.4 с | [04-zapis-pauza-potom-prodolzhit-i-gotovo](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/04-zapis-pauza-potom-prodolzhit-i-gotovo.jpg) |  |
| 5 | После паузы запись одна, рассказ сохранён | ✅ прошёл | 2.3 с | [05-posle-pauzy-zapis-odna-rasskaz-sohranen](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/05-posle-pauzy-zapis-odna-rasskaz-sohranen.jpg) |  |
| 6 | Очередь: «Продолжить книгу», рассказов 1; «Продолжить» ведёт к вопросу, счёт верный | ✅ прошёл | 1.0 с | [06-ochered-prodolzhit-knigu-rasskazov-1-pro](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/06-ochered-prodolzhit-knigu-rasskazov-1-pro.jpg) | счётчик после возвращения: Записано рассказов сегодня: 0 |
| 7 | «Семье позже»: на «Спасибо!» кода нет, есть кнопка «Показать код для семьи» | ✅ прошёл | 2.0 с | [07-sem-e-pozzhe-na-spasibo-koda-net-est-kno](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/07-sem-e-pozzhe-na-spasibo-koda-net-est-kno.jpg) |  |
| 8 | «Рассказать ещё»: следующий вопрос той же книги | ✅ прошёл | 0.4 с | [08-rasskazat-esche-sleduyuschiy-vopros-toy](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/08-rasskazat-esche-sleduyuschiy-vopros-toy.jpg) |  |
| 9 | «Пока в центре»: тоже только кнопка | ✅ прошёл | 2.3 с | [09-poka-v-centre-tozhe-tol-ko-knopka](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/09-poka-v-centre-tozhe-tol-ko-knopka.jpg) |  |
| 10 | «Семье сейчас»: код виден сразу | ✅ прошёл | 2.6 с | [10-sem-e-seychas-kod-viden-srazu](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/10-sem-e-seychas-kod-viden-srazu.jpg) |  |
| 11 | Прошло 15 минут: «Код больше не действует» и «Показать новый код» | ✅ прошёл | 3.9 с | [11-proshlo-15-minut-kod-bol-she-ne-deystvue](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/11-proshlo-15-minut-kod-bol-she-ne-deystvue.jpg) |  |
| 12 | «Показать новый код», потом «Готово»: прежний код погашен | ✅ прошёл | 0.5 с | [12-pokazat-novyy-kod-potom-gotovo-prezhniy](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/12-pokazat-novyy-kod-potom-gotovo-prezhniy.jpg) | передачи: revoked, revoked |
| 13 | Экран «Спасибо!» закрывается сам через 2 минуты | ✅ прошёл | 120.9 с | [13-ekran-spasibo-zakryvaetsya-sam-cherez-2](ipad-land/b33-k-kniga-8-12-8-18-8-23-8-24-8-26-8-27/13-ekran-spasibo-zakryvaetsya-sam-cherez-2.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 8-29 8-30 Весь путь планшета на пяти языках, возврат к языку центра — Телефон Android, вертикально

Роль: рассказчик · папка `android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | en: главный экран | ✅ прошёл | 0.3 с | [01-en-glavnyy-ekran](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/01-en-glavnyy-ekran.jpg) [01-en-glavnyy-ekran-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/01-en-glavnyy-ekran-ves.jpg) |  |
| 2 | en: «Кого записываем?» | ✅ прошёл | 0.1 с | [02-en-kogo-zapisyvaem](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/02-en-kogo-zapisyvaem.jpg) |  |
| 3 | en: страна | ✅ прошёл | 0.1 с | [03-en-strana](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/03-en-strana.jpg) |  |
| 4 | en: карточка человека | ✅ прошёл | 0.1 с | [04-en-kartochka-cheloveka](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/04-en-kartochka-cheloveka.jpg) [04-en-kartochka-cheloveka-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/04-en-kartochka-cheloveka-ves.jpg) |  |
| 5 | en: вопрос о согласии «record» | ✅ прошёл | 0.0 с | [05-en-vopros-o-soglasii-record](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/05-en-vopros-o-soglasii-record.jpg) [05-en-vopros-o-soglasii-record-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/05-en-vopros-o-soglasii-record-ves.jpg) |  |
| 6 | en: вопрос о согласии «staff» | ✅ прошёл | 0.0 с | [06-en-vopros-o-soglasii-staff](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/06-en-vopros-o-soglasii-staff.jpg) [06-en-vopros-o-soglasii-staff-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/06-en-vopros-o-soglasii-staff-ves.jpg) |  |
| 7 | en: вопрос о согласии «screen» | ✅ прошёл | 0.0 с | [07-en-vopros-o-soglasii-screen](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/07-en-vopros-o-soglasii-screen.jpg) [07-en-vopros-o-soglasii-screen-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/07-en-vopros-o-soglasii-screen-ves.jpg) |  |
| 8 | en: первый вопрос | ✅ прошёл | 0.3 с | [08-en-pervyy-vopros](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/08-en-pervyy-vopros.jpg) | русский текст на экране «en»: Где вы родились? Где тогда жила ваша семья? |
| 9 | en: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 5.4 с | [09-en-spasibo-i-vozvrat-plansheta-k-yazyku](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/09-en-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 10 | en: после «Готово» снова язык центра | ✅ прошёл | 0.1 с |  |  |
| 11 | kk: главный экран | ✅ прошёл | 0.4 с | [11-kk-glavnyy-ekran](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/11-kk-glavnyy-ekran.jpg) [11-kk-glavnyy-ekran-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/11-kk-glavnyy-ekran-ves.jpg) |  |
| 12 | kk: «Кого записываем?» | ✅ прошёл | 0.1 с | [12-kk-kogo-zapisyvaem](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/12-kk-kogo-zapisyvaem.jpg) |  |
| 13 | kk: страна | ✅ прошёл | 0.1 с | [13-kk-strana](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/13-kk-strana.jpg) |  |
| 14 | kk: карточка человека | ✅ прошёл | 0.1 с | [14-kk-kartochka-cheloveka](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/14-kk-kartochka-cheloveka.jpg) [14-kk-kartochka-cheloveka-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/14-kk-kartochka-cheloveka-ves.jpg) |  |
| 15 | kk: вопрос о согласии «record» | ✅ прошёл | 0.0 с | [15-kk-vopros-o-soglasii-record](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/15-kk-vopros-o-soglasii-record.jpg) [15-kk-vopros-o-soglasii-record-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/15-kk-vopros-o-soglasii-record-ves.jpg) |  |
| 16 | kk: вопрос о согласии «staff» | ✅ прошёл | 0.0 с | [16-kk-vopros-o-soglasii-staff](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/16-kk-vopros-o-soglasii-staff.jpg) [16-kk-vopros-o-soglasii-staff-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/16-kk-vopros-o-soglasii-staff-ves.jpg) |  |
| 17 | kk: вопрос о согласии «screen» | ✅ прошёл | 0.0 с | [17-kk-vopros-o-soglasii-screen](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/17-kk-vopros-o-soglasii-screen.jpg) [17-kk-vopros-o-soglasii-screen-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/17-kk-vopros-o-soglasii-screen-ves.jpg) |  |
| 18 | kk: первый вопрос | ✅ прошёл | 0.2 с | [18-kk-pervyy-vopros](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/18-kk-pervyy-vopros.jpg) |  |
| 19 | kk: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.0 с | [19-kk-spasibo-i-vozvrat-plansheta-k-yazyku](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/19-kk-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 20 | kk: после «Готово» снова язык центра | ✅ прошёл | 0.1 с |  |  |
| 21 | ko: главный экран | ✅ прошёл | 0.4 с | [21-ko-glavnyy-ekran](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/21-ko-glavnyy-ekran.jpg) [21-ko-glavnyy-ekran-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/21-ko-glavnyy-ekran-ves.jpg) |  |
| 22 | ko: «Кого записываем?» | ✅ прошёл | 0.1 с | [22-ko-kogo-zapisyvaem](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/22-ko-kogo-zapisyvaem.jpg) [22-ko-kogo-zapisyvaem-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/22-ko-kogo-zapisyvaem-ves.jpg) |  |
| 23 | ko: страна | ✅ прошёл | 0.1 с | [23-ko-strana](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/23-ko-strana.jpg) |  |
| 24 | ko: карточка человека | ✅ прошёл | 0.1 с | [24-ko-kartochka-cheloveka](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/24-ko-kartochka-cheloveka.jpg) [24-ko-kartochka-cheloveka-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/24-ko-kartochka-cheloveka-ves.jpg) |  |
| 25 | ko: вопрос о согласии «record» | ✅ прошёл | 0.0 с | [25-ko-vopros-o-soglasii-record](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/25-ko-vopros-o-soglasii-record.jpg) [25-ko-vopros-o-soglasii-record-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/25-ko-vopros-o-soglasii-record-ves.jpg) |  |
| 26 | ko: вопрос о согласии «staff» | ✅ прошёл | 0.0 с | [26-ko-vopros-o-soglasii-staff](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/26-ko-vopros-o-soglasii-staff.jpg) [26-ko-vopros-o-soglasii-staff-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/26-ko-vopros-o-soglasii-staff-ves.jpg) |  |
| 27 | ko: вопрос о согласии «screen» | ✅ прошёл | 0.0 с | [27-ko-vopros-o-soglasii-screen](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/27-ko-vopros-o-soglasii-screen.jpg) [27-ko-vopros-o-soglasii-screen-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/27-ko-vopros-o-soglasii-screen-ves.jpg) |  |
| 28 | ko: первый вопрос | ✅ прошёл | 0.2 с | [28-ko-pervyy-vopros](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/28-ko-pervyy-vopros.jpg) | русский текст на экране «ko»: 「Корни」 파트 질문 1/6 · КОРНИ · Где вы родились? Где тогда жила ваша семья? |
| 29 | ko: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.0 с | [29-ko-spasibo-i-vozvrat-plansheta-k-yazyku](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/29-ko-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 30 | ko: после «Готово» снова язык центра | ✅ прошёл | 0.1 с |  |  |
| 31 | uk: главный экран | ✅ прошёл | 0.4 с | [31-uk-glavnyy-ekran](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/31-uk-glavnyy-ekran.jpg) [31-uk-glavnyy-ekran-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/31-uk-glavnyy-ekran-ves.jpg) |  |
| 32 | uk: «Кого записываем?» | ✅ прошёл | 0.1 с | [32-uk-kogo-zapisyvaem](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/32-uk-kogo-zapisyvaem.jpg) [32-uk-kogo-zapisyvaem-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/32-uk-kogo-zapisyvaem-ves.jpg) |  |
| 33 | uk: страна | ✅ прошёл | 0.1 с | [33-uk-strana](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/33-uk-strana.jpg) |  |
| 34 | uk: карточка человека | ✅ прошёл | 0.1 с | [34-uk-kartochka-cheloveka](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/34-uk-kartochka-cheloveka.jpg) [34-uk-kartochka-cheloveka-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/34-uk-kartochka-cheloveka-ves.jpg) |  |
| 35 | uk: вопрос о согласии «record» | ✅ прошёл | 0.0 с | [35-uk-vopros-o-soglasii-record](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/35-uk-vopros-o-soglasii-record.jpg) [35-uk-vopros-o-soglasii-record-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/35-uk-vopros-o-soglasii-record-ves.jpg) |  |
| 36 | uk: вопрос о согласии «staff» | ✅ прошёл | 0.0 с | [36-uk-vopros-o-soglasii-staff](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/36-uk-vopros-o-soglasii-staff.jpg) [36-uk-vopros-o-soglasii-staff-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/36-uk-vopros-o-soglasii-staff-ves.jpg) |  |
| 37 | uk: вопрос о согласии «screen» | ✅ прошёл | 0.0 с | [37-uk-vopros-o-soglasii-screen](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/37-uk-vopros-o-soglasii-screen.jpg) [37-uk-vopros-o-soglasii-screen-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/37-uk-vopros-o-soglasii-screen-ves.jpg) |  |
| 38 | uk: первый вопрос | ✅ прошёл | 0.3 с | [38-uk-pervyy-vopros](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/38-uk-pervyy-vopros.jpg) |  |
| 39 | uk: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.0 с | [39-uk-spasibo-i-vozvrat-plansheta-k-yazyku](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/39-uk-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 40 | uk: после «Готово» снова язык центра | ✅ прошёл | 0.1 с |  |  |
| 41 | tr: главный экран | ✅ прошёл | 0.4 с | [41-tr-glavnyy-ekran](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/41-tr-glavnyy-ekran.jpg) [41-tr-glavnyy-ekran-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/41-tr-glavnyy-ekran-ves.jpg) |  |
| 42 | tr: «Кого записываем?» | ✅ прошёл | 0.1 с | [42-tr-kogo-zapisyvaem](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/42-tr-kogo-zapisyvaem.jpg) [42-tr-kogo-zapisyvaem-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/42-tr-kogo-zapisyvaem-ves.jpg) |  |
| 43 | tr: страна | ✅ прошёл | 0.1 с | [43-tr-strana](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/43-tr-strana.jpg) |  |
| 44 | tr: карточка человека | ✅ прошёл | 0.1 с | [44-tr-kartochka-cheloveka](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/44-tr-kartochka-cheloveka.jpg) [44-tr-kartochka-cheloveka-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/44-tr-kartochka-cheloveka-ves.jpg) |  |
| 45 | tr: вопрос о согласии «record» | ✅ прошёл | 0.0 с | [45-tr-vopros-o-soglasii-record](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/45-tr-vopros-o-soglasii-record.jpg) [45-tr-vopros-o-soglasii-record-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/45-tr-vopros-o-soglasii-record-ves.jpg) |  |
| 46 | tr: вопрос о согласии «staff» | ✅ прошёл | 0.0 с | [46-tr-vopros-o-soglasii-staff](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/46-tr-vopros-o-soglasii-staff.jpg) [46-tr-vopros-o-soglasii-staff-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/46-tr-vopros-o-soglasii-staff-ves.jpg) |  |
| 47 | tr: вопрос о согласии «screen» | ✅ прошёл | 0.0 с | [47-tr-vopros-o-soglasii-screen](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/47-tr-vopros-o-soglasii-screen.jpg) [47-tr-vopros-o-soglasii-screen-ves](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/47-tr-vopros-o-soglasii-screen-ves.jpg) |  |
| 48 | tr: первый вопрос | ✅ прошёл | 0.2 с | [48-tr-pervyy-vopros](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/48-tr-pervyy-vopros.jpg) | русский текст на экране «tr»: Где вы родились? Где тогда жила ваша семья? |
| 49 | tr: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.0 с | [49-tr-spasibo-i-vozvrat-plansheta-k-yazyku](android/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/49-tr-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 50 | tr: после «Готово» снова язык центра | ✅ прошёл | 0.1 с |  |  |

### ✅ 8-29 8-30 Весь путь планшета на пяти языках, возврат к языку центра — iPad, горизонтально

Роль: рассказчик · папка `ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | en: главный экран | ✅ прошёл | 0.8 с | [01-en-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/01-en-glavnyy-ekran.jpg) |  |
| 2 | en: «Кого записываем?» | ✅ прошёл | 0.2 с | [02-en-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/02-en-kogo-zapisyvaem.jpg) |  |
| 3 | en: страна | ✅ прошёл | 0.2 с | [03-en-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/03-en-strana.jpg) |  |
| 4 | en: карточка человека | ✅ прошёл | 0.3 с | [04-en-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/04-en-kartochka-cheloveka.jpg) |  |
| 5 | en: вопрос о согласии «record» | ✅ прошёл | 0.2 с | [05-en-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/05-en-vopros-o-soglasii-record.jpg) |  |
| 6 | en: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [06-en-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/06-en-vopros-o-soglasii-staff.jpg) |  |
| 7 | en: вопрос о согласии «screen» | ✅ прошёл | 0.3 с | [07-en-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/07-en-vopros-o-soglasii-screen.jpg) |  |
| 8 | en: первый вопрос | ✅ прошёл | 1.3 с | [08-en-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/08-en-pervyy-vopros.jpg) | русский текст на экране «en»: Где вы родились? Где тогда жила ваша семья? |
| 9 | en: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 6.9 с | [09-en-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/09-en-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 10 | en: после «Готово» снова язык центра | ✅ прошёл | 0.3 с |  |  |
| 11 | kk: главный экран | ✅ прошёл | 0.6 с | [11-kk-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/11-kk-glavnyy-ekran.jpg) |  |
| 12 | kk: «Кого записываем?» | ✅ прошёл | 0.2 с | [12-kk-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/12-kk-kogo-zapisyvaem.jpg) |  |
| 13 | kk: страна | ✅ прошёл | 0.1 с | [13-kk-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/13-kk-strana.jpg) |  |
| 14 | kk: карточка человека | ✅ прошёл | 0.3 с | [14-kk-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/14-kk-kartochka-cheloveka.jpg) |  |
| 15 | kk: вопрос о согласии «record» | ✅ прошёл | 0.1 с | [15-kk-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/15-kk-vopros-o-soglasii-record.jpg) |  |
| 16 | kk: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [16-kk-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/16-kk-vopros-o-soglasii-staff.jpg) |  |
| 17 | kk: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [17-kk-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/17-kk-vopros-o-soglasii-screen.jpg) |  |
| 18 | kk: первый вопрос | ✅ прошёл | 0.6 с | [18-kk-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/18-kk-pervyy-vopros.jpg) |  |
| 19 | kk: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.1 с | [19-kk-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/19-kk-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 20 | kk: после «Готово» снова язык центра | ✅ прошёл | 0.2 с |  |  |
| 21 | ko: главный экран | ✅ прошёл | 0.5 с | [21-ko-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/21-ko-glavnyy-ekran.jpg) |  |
| 22 | ko: «Кого записываем?» | ✅ прошёл | 0.2 с | [22-ko-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/22-ko-kogo-zapisyvaem.jpg) |  |
| 23 | ko: страна | ✅ прошёл | 0.1 с | [23-ko-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/23-ko-strana.jpg) |  |
| 24 | ko: карточка человека | ✅ прошёл | 0.3 с | [24-ko-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/24-ko-kartochka-cheloveka.jpg) |  |
| 25 | ko: вопрос о согласии «record» | ✅ прошёл | 0.1 с | [25-ko-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/25-ko-vopros-o-soglasii-record.jpg) |  |
| 26 | ko: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [26-ko-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/26-ko-vopros-o-soglasii-staff.jpg) |  |
| 27 | ko: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [27-ko-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/27-ko-vopros-o-soglasii-screen.jpg) |  |
| 28 | ko: первый вопрос | ✅ прошёл | 0.4 с | [28-ko-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/28-ko-pervyy-vopros.jpg) | русский текст на экране «ko»: 「Корни」 파트 질문 1/6 · КОРНИ · Где вы родились? Где тогда жила ваша семья? |
| 29 | ko: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.1 с | [29-ko-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/29-ko-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 30 | ko: после «Готово» снова язык центра | ✅ прошёл | 0.3 с |  |  |
| 31 | uk: главный экран | ✅ прошёл | 0.5 с | [31-uk-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/31-uk-glavnyy-ekran.jpg) |  |
| 32 | uk: «Кого записываем?» | ✅ прошёл | 0.2 с | [32-uk-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/32-uk-kogo-zapisyvaem.jpg) |  |
| 33 | uk: страна | ✅ прошёл | 0.1 с | [33-uk-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/33-uk-strana.jpg) |  |
| 34 | uk: карточка человека | ✅ прошёл | 0.2 с | [34-uk-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/34-uk-kartochka-cheloveka.jpg) |  |
| 35 | uk: вопрос о согласии «record» | ✅ прошёл | 0.1 с | [35-uk-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/35-uk-vopros-o-soglasii-record.jpg) |  |
| 36 | uk: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [36-uk-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/36-uk-vopros-o-soglasii-staff.jpg) |  |
| 37 | uk: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [37-uk-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/37-uk-vopros-o-soglasii-screen.jpg) |  |
| 38 | uk: первый вопрос | ✅ прошёл | 0.4 с | [38-uk-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/38-uk-pervyy-vopros.jpg) |  |
| 39 | uk: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.1 с | [39-uk-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/39-uk-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 40 | uk: после «Готово» снова язык центра | ✅ прошёл | 0.4 с |  |  |
| 41 | tr: главный экран | ✅ прошёл | 0.6 с | [41-tr-glavnyy-ekran](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/41-tr-glavnyy-ekran.jpg) |  |
| 42 | tr: «Кого записываем?» | ✅ прошёл | 0.2 с | [42-tr-kogo-zapisyvaem](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/42-tr-kogo-zapisyvaem.jpg) [42-tr-kogo-zapisyvaem-ves](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/42-tr-kogo-zapisyvaem-ves.jpg) |  |
| 43 | tr: страна | ✅ прошёл | 0.2 с | [43-tr-strana](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/43-tr-strana.jpg) |  |
| 44 | tr: карточка человека | ✅ прошёл | 0.4 с | [44-tr-kartochka-cheloveka](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/44-tr-kartochka-cheloveka.jpg) |  |
| 45 | tr: вопрос о согласии «record» | ✅ прошёл | 0.1 с | [45-tr-vopros-o-soglasii-record](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/45-tr-vopros-o-soglasii-record.jpg) |  |
| 46 | tr: вопрос о согласии «staff» | ✅ прошёл | 0.1 с | [46-tr-vopros-o-soglasii-staff](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/46-tr-vopros-o-soglasii-staff.jpg) |  |
| 47 | tr: вопрос о согласии «screen» | ✅ прошёл | 0.1 с | [47-tr-vopros-o-soglasii-screen](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/47-tr-vopros-o-soglasii-screen.jpg) |  |
| 48 | tr: первый вопрос | ✅ прошёл | 0.7 с | [48-tr-pervyy-vopros](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/48-tr-pervyy-vopros.jpg) | русский текст на экране «tr»: Где вы родились? Где тогда жила ваша семья? |
| 49 | tr: «Спасибо!» и возврат планшета к языку центра | ✅ прошёл | 0.1 с | [49-tr-spasibo-i-vozvrat-plansheta-k-yazyku](ipad-land/b33-k-ekran-8-29-8-30-ves-put-plansheta-na/49-tr-spasibo-i-vozvrat-plansheta-k-yazyku.jpg) |  |
| 50 | tr: после «Готово» снова язык центра | ✅ прошёл | 0.3 с |  |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ❌ 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка — Телефон Android, вертикально

Роль: руководитель, планшет · папка `android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Планшет до оформления: название центра словами | ✅ прошёл | 0.2 с | [01-planshet-do-oformleniya-nazvanie-centra](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/01-planshet-do-oformleniya-nazvanie-centra.jpg) [01-planshet-do-oformleniya-nazvanie-centra-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/01-planshet-do-oformleniya-nazvanie-centra-ves.jpg) |  |
| 2 | Кабинет: «Оформление» | ✅ прошёл | 0.1 с | [02-kabinet-oformlenie](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/02-kabinet-oformlenie.jpg) [02-kabinet-oformlenie-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/02-kabinet-oformlenie-ves.jpg) |  |
| 3 | Кабинет: цвет, приветствие, «обложки книг» на свободном планшете — сохранено | ✅ прошёл | 0.1 с | [03-kabinet-cvet-privetstvie-oblozhki-knig-n](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/03-kabinet-cvet-privetstvie-oblozhki-knig-n.jpg) [03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves.jpg) |  |
| 4 | Планшет: приветствие и цвет центра, «Сделано с memoroots» | ✅ прошёл | 0.1 с | [04-planshet-privetstvie-i-cvet-centra-sdela](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/04-planshet-privetstvie-i-cvet-centra-sdela.jpg) [04-planshet-privetstvie-i-cvet-centra-sdela-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/04-planshet-privetstvie-i-cvet-centra-sdela-ves.jpg) |  |
| 5 | Логотипа по адресу нет: вместо пустой картинки название | ❌ упал | 20.1 с | [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg) [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal-ves.jpg) |  |
| 6 | Заставка центра после простоя, приветствие; касание возвращает экран | ✅ прошёл | 2.4 с | [06-zastavka-centra-posle-prostoya-privetstv](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/06-zastavka-centra-posle-prostoya-privetstv.jpg) [06-zastavka-centra-posle-prostoya-privetstv-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/06-zastavka-centra-posle-prostoya-privetstv-ves.jpg) |  |
| 7 | П-10: выбраны обложки книг — на заставке обложка | ✅ прошёл | 0.0 с | [07-p-10-vybrany-oblozhki-knig-na-zastavke-o](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/07-p-10-vybrany-oblozhki-knig-na-zastavke-o.jpg) [07-p-10-vybrany-oblozhki-knig-na-zastavke-o-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/07-p-10-vybrany-oblozhki-knig-na-zastavke-o-ves.jpg) |  |
| 8 | Касание: главный экран на месте; на записи заставки нет | ✅ прошёл | 5.1 с | [08-kasanie-glavnyy-ekran-na-meste-na-zapisi](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/08-kasanie-glavnyy-ekran-na-meste-na-zapisi.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка — Телефон Android, вертикально, попытка 2

Роль: руководитель, планшет · папка `android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Планшет до оформления: название центра словами | ✅ прошёл | 0.1 с | [01-planshet-do-oformleniya-nazvanie-centra](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/01-planshet-do-oformleniya-nazvanie-centra.jpg) [01-planshet-do-oformleniya-nazvanie-centra-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/01-planshet-do-oformleniya-nazvanie-centra-ves.jpg) |  |
| 2 | Кабинет: «Оформление» | ✅ прошёл | 0.1 с | [02-kabinet-oformlenie](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/02-kabinet-oformlenie.jpg) [02-kabinet-oformlenie-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/02-kabinet-oformlenie-ves.jpg) |  |
| 3 | Кабинет: цвет, приветствие, «обложки книг» на свободном планшете — сохранено | ✅ прошёл | 0.1 с | [03-kabinet-cvet-privetstvie-oblozhki-knig-n](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/03-kabinet-cvet-privetstvie-oblozhki-knig-n.jpg) [03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves.jpg) |  |
| 4 | Планшет: приветствие и цвет центра, «Сделано с memoroots» | ✅ прошёл | 0.1 с | [04-planshet-privetstvie-i-cvet-centra-sdela](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/04-planshet-privetstvie-i-cvet-centra-sdela.jpg) [04-planshet-privetstvie-i-cvet-centra-sdela-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/04-planshet-privetstvie-i-cvet-centra-sdela-ves.jpg) |  |
| 5 | Логотипа по адресу нет: вместо пустой картинки название | ❌ упал | 20.1 с | [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg) [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal-ves.jpg) |  |
| 6 | Заставка центра после простоя, приветствие; касание возвращает экран | ✅ прошёл | 2.4 с | [06-zastavka-centra-posle-prostoya-privetstv](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/06-zastavka-centra-posle-prostoya-privetstv.jpg) [06-zastavka-centra-posle-prostoya-privetstv-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/06-zastavka-centra-posle-prostoya-privetstv-ves.jpg) |  |
| 7 | П-10: выбраны обложки книг — на заставке обложка | ✅ прошёл | 0.0 с | [07-p-10-vybrany-oblozhki-knig-na-zastavke-o](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/07-p-10-vybrany-oblozhki-knig-na-zastavke-o.jpg) [07-p-10-vybrany-oblozhki-knig-na-zastavke-o-ves](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/07-p-10-vybrany-oblozhki-knig-na-zastavke-o-ves.jpg) |  |
| 8 | Касание: главный экран на месте; на записи заставки нет | ✅ прошёл | 5.1 с | [08-kasanie-glavnyy-ekran-na-meste-na-zapisi](android/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/08-kasanie-glavnyy-ekran-na-meste-na-zapisi.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка — iPad, горизонтально

Роль: руководитель, планшет · папка `ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Планшет до оформления: название центра словами | ✅ прошёл | 0.3 с | [01-planshet-do-oformleniya-nazvanie-centra](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/01-planshet-do-oformleniya-nazvanie-centra.jpg) |  |
| 2 | Кабинет: «Оформление» | ✅ прошёл | 0.3 с | [02-kabinet-oformlenie](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/02-kabinet-oformlenie.jpg) [02-kabinet-oformlenie-ves](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/02-kabinet-oformlenie-ves.jpg) |  |
| 3 | Кабинет: цвет, приветствие, «обложки книг» на свободном планшете — сохранено | ✅ прошёл | 0.4 с | [03-kabinet-cvet-privetstvie-oblozhki-knig-n](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/03-kabinet-cvet-privetstvie-oblozhki-knig-n.jpg) [03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves.jpg) |  |
| 4 | Планшет: приветствие и цвет центра, «Сделано с memoroots» | ✅ прошёл | 0.2 с | [04-planshet-privetstvie-i-cvet-centra-sdela](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/04-planshet-privetstvie-i-cvet-centra-sdela.jpg) |  |
| 5 | Логотипа по адресу нет: вместо пустой картинки название | ❌ упал | 20.1 с | [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg) |  |
| 6 | Заставка центра после простоя, приветствие; касание возвращает экран | ✅ прошёл | 2.6 с | [06-zastavka-centra-posle-prostoya-privetstv](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/06-zastavka-centra-posle-prostoya-privetstv.jpg) |  |
| 7 | П-10: выбраны обложки книг — на заставке обложка | ✅ прошёл | 0.0 с | [07-p-10-vybrany-oblozhki-knig-na-zastavke-o](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/07-p-10-vybrany-oblozhki-knig-na-zastavke-o.jpg) |  |
| 8 | Касание: главный экран на месте; на записи заставки нет | ✅ прошёл | 5.7 с | [08-kasanie-glavnyy-ekran-na-meste-na-zapisi](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr/08-kasanie-glavnyy-ekran-na-meste-na-zapisi.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ 8-31 8-32 8-33 Логотип, цвет, приветствие и заставка — iPad, горизонтально, попытка 2

Роль: руководитель, планшет · папка `ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Планшет до оформления: название центра словами | ✅ прошёл | 0.3 с | [01-planshet-do-oformleniya-nazvanie-centra](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/01-planshet-do-oformleniya-nazvanie-centra.jpg) |  |
| 2 | Кабинет: «Оформление» | ✅ прошёл | 0.4 с | [02-kabinet-oformlenie](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/02-kabinet-oformlenie.jpg) [02-kabinet-oformlenie-ves](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/02-kabinet-oformlenie-ves.jpg) |  |
| 3 | Кабинет: цвет, приветствие, «обложки книг» на свободном планшете — сохранено | ✅ прошёл | 0.3 с | [03-kabinet-cvet-privetstvie-oblozhki-knig-n](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/03-kabinet-cvet-privetstvie-oblozhki-knig-n.jpg) [03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/03-kabinet-cvet-privetstvie-oblozhki-knig-n-ves.jpg) |  |
| 4 | Планшет: приветствие и цвет центра, «Сделано с memoroots» | ✅ прошёл | 0.1 с | [04-planshet-privetstvie-i-cvet-centra-sdela](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/04-planshet-privetstvie-i-cvet-centra-sdela.jpg) |  |
| 5 | Логотипа по адресу нет: вместо пустой картинки название | ❌ упал | 20.1 с | [05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/05-logotipa-po-adresu-net-vmesto-pustoy-kar-upal.jpg) |  |
| 6 | Заставка центра после простоя, приветствие; касание возвращает экран | ✅ прошёл | 2.5 с | [06-zastavka-centra-posle-prostoya-privetstv](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/06-zastavka-centra-posle-prostoya-privetstv.jpg) |  |
| 7 | П-10: выбраны обложки книг — на заставке обложка | ✅ прошёл | 0.0 с | [07-p-10-vybrany-oblozhki-knig-na-zastavke-o](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/07-p-10-vybrany-oblozhki-knig-na-zastavke-o.jpg) |  |
| 8 | Касание: главный экран на месте; на записи заставки нет | ✅ прошёл | 5.4 с | [08-kasanie-glavnyy-ekran-na-meste-na-zapisi](ipad-land/b33-k-ekran-8-31-8-32-8-33-logotip-cvet-pr-popytka-2/08-kasanie-glavnyy-ekran-na-meste-na-zapisi.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 8-36 8-37 8-38 «Показ» и «Чтение»: отзыв, нет сети, выход по коду, чужих книг нет — Телефон Android, вертикально

Роль: гость, планшет · папка `android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Показ»: полка своих книг, закрытых и чужих нет | ✅ прошёл | 0.5 с | [01-pokaz-polka-svoih-knig-zakrytyh-i-chuzhi](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/01-pokaz-polka-svoih-knig-zakrytyh-i-chuzhi.jpg) |  |
| 2 | «Показ»: книга раскрыта | ✅ прошёл | 6.1 с | [02-pokaz-kniga-raskryta](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/02-pokaz-kniga-raskryta.jpg) |  |
| 3 | Разрешение отозвано: книга пропала | ✅ прошёл | 6.3 с | [03-razreshenie-otozvano-kniga-propala](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/03-razreshenie-otozvano-kniga-propala.jpg) |  |
| 4 | Нет сети больше минуты: книг на экране нет | ✅ прошёл | 67.4 с | [04-net-seti-bol-she-minuty-knig-na-ekrane-n](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/04-net-seti-bol-she-minuty-knig-na-ekrane-n.jpg) |  |
| 5 | Сеть вернулась: показ снова идёт сам | ✅ прошёл | 19.4 с | [05-set-vernulas-pokaz-snova-idet-sam](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/05-set-vernulas-pokaz-snova-idet-sam.jpg) |  |
| 6 | «Выйти» → «Вернуться к показу» | ✅ прошёл | 0.1 с | [06-vyyti-vernut-sya-k-pokazu](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/06-vyyti-vernut-sya-k-pokazu.jpg) [06-vyyti-vernut-sya-k-pokazu-ves](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/06-vyyti-vernut-sya-k-pokazu-ves.jpg) |  |
| 7 | Без кода запись закрыта; возврат ведёт к показу | ✅ прошёл | 0.7 с | [07-bez-koda-zapis-zakryta-vozvrat-vedet-k-p](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/07-bez-koda-zapis-zakryta-vozvrat-vedet-k-p.jpg) |  |
| 8 | Верный код волонтёра открывает очередь | ✅ прошёл | 0.9 с | [08-vernyy-kod-volontera-otkryvaet-ochered](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/08-vernyy-kod-volontera-otkryvaet-ochered.jpg) [08-vernyy-kod-volontera-otkryvaet-ochered-ves](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/08-vernyy-kod-volontera-otkryvaet-ochered-ves.jpg) |  |
| 9 | «Чтение»: полка, только разрешённые книги | ✅ прошёл | 0.1 с | [09-chtenie-polka-tol-ko-razreshennye-knigi](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/09-chtenie-polka-tol-ko-razreshennye-knigi.jpg) [09-chtenie-polka-tol-ko-razreshennye-knigi-ves](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/09-chtenie-polka-tol-ko-razreshennye-knigi-ves.jpg) |  |
| 10 | Книга открыта, листаем вперёд и назад | ✅ прошёл | 3.9 с | [10-kniga-otkryta-listaem-vpered-i-nazad](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/10-kniga-otkryta-listaem-vpered-i-nazad.jpg) [10-kniga-otkryta-listaem-vpered-i-nazad-ves](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/10-kniga-otkryta-listaem-vpered-i-nazad-ves.jpg) |  |
| 11 | «О рассказчике» | ✅ прошёл | 0.0 с | [11-o-rasskazchike](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/11-o-rasskazchike.jpg) [11-o-rasskazchike-ves](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/11-o-rasskazchike-ves.jpg) |  |
| 12 | Закрыть, «‹ Назад к полкам» | ✅ прошёл | 0.3 с | [12-zakryt-nazad-k-polkam](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/12-zakryt-nazad-k-polkam.jpg) [12-zakryt-nazad-k-polkam-ves](android/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/12-zakryt-nazad-k-polkam-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED

### ✅ 8-36 8-37 8-38 «Показ» и «Чтение»: отзыв, нет сети, выход по коду, чужих книг нет — iPad, горизонтально

Роль: гость, планшет · папка `ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | «Показ»: полка своих книг, закрытых и чужих нет | ✅ прошёл | 0.7 с | [01-pokaz-polka-svoih-knig-zakrytyh-i-chuzhi](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/01-pokaz-polka-svoih-knig-zakrytyh-i-chuzhi.jpg) |  |
| 2 | «Показ»: книга раскрыта | ✅ прошёл | 6.2 с | [02-pokaz-kniga-raskryta](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/02-pokaz-kniga-raskryta.jpg) |  |
| 3 | Разрешение отозвано: книга пропала | ✅ прошёл | 8.4 с | [03-razreshenie-otozvano-kniga-propala](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/03-razreshenie-otozvano-kniga-propala.jpg) |  |
| 4 | Нет сети больше минуты: книг на экране нет | ✅ прошёл | 63.4 с | [04-net-seti-bol-she-minuty-knig-na-ekrane-n](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/04-net-seti-bol-she-minuty-knig-na-ekrane-n.jpg) |  |
| 5 | Сеть вернулась: показ снова идёт сам | ✅ прошёл | 1.3 с | [05-set-vernulas-pokaz-snova-idet-sam](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/05-set-vernulas-pokaz-snova-idet-sam.jpg) |  |
| 6 | «Выйти» → «Вернуться к показу» | ✅ прошёл | 0.5 с | [06-vyyti-vernut-sya-k-pokazu](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/06-vyyti-vernut-sya-k-pokazu.jpg) |  |
| 7 | Без кода запись закрыта; возврат ведёт к показу | ✅ прошёл | 1.3 с | [07-bez-koda-zapis-zakryta-vozvrat-vedet-k-p](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/07-bez-koda-zapis-zakryta-vozvrat-vedet-k-p.jpg) |  |
| 8 | Верный код волонтёра открывает очередь | ✅ прошёл | 1.3 с | [08-vernyy-kod-volontera-otkryvaet-ochered](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/08-vernyy-kod-volontera-otkryvaet-ochered.jpg) |  |
| 9 | «Чтение»: полка, только разрешённые книги | ✅ прошёл | 0.3 с | [09-chtenie-polka-tol-ko-razreshennye-knigi](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/09-chtenie-polka-tol-ko-razreshennye-knigi.jpg) |  |
| 10 | Книга открыта, листаем вперёд и назад | ✅ прошёл | 4.8 с | [10-kniga-otkryta-listaem-vpered-i-nazad](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/10-kniga-otkryta-listaem-vpered-i-nazad.jpg) |  |
| 11 | «О рассказчике» | ✅ прошёл | 0.2 с | [11-o-rasskazchike](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/11-o-rasskazchike.jpg) |  |
| 12 | Закрыть, «‹ Назад к полкам» | ✅ прошёл | 1.1 с | [12-zakryt-nazad-k-polkam](ipad-land/b33-k-ekran-8-36-8-37-8-38-pokaz-i-chtenie/12-zakryt-nazad-k-polkam.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ 8-42 П-11 Очередь дня в Нью-Йорке: дата и начатая утром книга — Телефон Android, вертикально

Роль: волонтёр · папка `android/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Дата в очереди — местная | ✅ прошёл | 0.2 с | [01-data-v-ocheredi-mestnaya](android/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu/01-data-v-ocheredi-mestnaya.jpg) | Нью-Йорк: пятница, 25 декабря; Алматы: пятница, 25 декабря; книга начата в 2026-12-24T18:30:00.000Z |
| 2 | Книга, начатая сегодня по местным часам, есть в «Продолжить книгу» | ✅ прошёл | 0.0 с | [02-kniga-nachataya-segodnya-po-mestnym-chas](android/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu/02-kniga-nachataya-segodnya-po-mestnym-chas.jpg) | книга начата вчера по часам Нью-Йорка |

### ✅ 8-42 П-11 Очередь дня в Нью-Йорке: дата и начатая утром книга — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Дата в очереди — местная | ✅ прошёл | 0.2 с | [01-data-v-ocheredi-mestnaya](ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu/01-data-v-ocheredi-mestnaya.jpg) | Нью-Йорк: пятница, 25 декабря; Алматы: пятница, 25 декабря; книга начата в 2026-12-24T18:30:00.000Z |
| 2 | Книга, начатая сегодня по местным часам, есть в «Продолжить книгу» | ✅ прошёл | 0.0 с | [02-kniga-nachataya-segodnya-po-mestnym-chas](ipad-land/b33-k-kniga-8-42-p-11-ochered-dnya-v-n-yu/02-kniga-nachataya-segodnya-po-mestnym-chas.jpg) | книга начата вчера по часам Нью-Йорка |

### ✅ 8-44 Планшет отключили посреди рассказа: запись цела и уходит после подключения — Телефон Android, вертикально

Роль: рассказчик, планшет · папка `android/b33-k-kniga-8-44-planshet-otklyuchili-posr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Человек говорит, планшет отключают в кабинете | ✅ прошёл | 2.5 с | [01-chelovek-govorit-planshet-otklyuchayut-v](android/b33-k-kniga-8-44-planshet-otklyuchili-posr/01-chelovek-govorit-planshet-otklyuchayut-v.jpg) [01-chelovek-govorit-planshet-otklyuchayut-v-ves](android/b33-k-kniga-8-44-planshet-otklyuchili-posr/01-chelovek-govorit-planshet-otklyuchayut-v-ves.jpg) |  |
| 2 | Не позже минуты: полоса «Планшет отключили от центра. Запись останется на планшете» | ✅ прошёл | 57.8 с | [02-ne-pozzhe-minuty-polosa-planshet-otklyuc](android/b33-k-kniga-8-44-planshet-otklyuchili-posr/02-ne-pozzhe-minuty-polosa-planshet-otklyuc.jpg) [02-ne-pozzhe-minuty-polosa-planshet-otklyuc-ves](android/b33-k-kniga-8-44-planshet-otklyuchili-posr/02-ne-pozzhe-minuty-polosa-planshet-otklyuc-ves.jpg) |  |
| 3 | «Что дальше»: «Запись сохранена на планшете», названия центра нет | ✅ прошёл | 0.2 с | [03-chto-dal-she-zapis-sohranena-na-planshet](android/b33-k-kniga-8-44-planshet-otklyuchili-posr/03-chto-dal-she-zapis-sohranena-na-planshet.jpg) |  |
| 4 | Подключили к тому же центру: в той же книге ждёт запись, её можно отправить | ✅ прошёл | 0.2 с | [04-podklyuchili-k-tomu-zhe-centru-v-toy-zhe](android/b33-k-kniga-8-44-planshet-otklyuchili-posr/04-podklyuchili-k-tomu-zhe-centru-v-toy-zhe.jpg) [04-podklyuchili-k-tomu-zhe-centru-v-toy-zhe-ves](android/b33-k-kniga-8-44-planshet-otklyuchili-posr/04-podklyuchili-k-tomu-zhe-centru-v-toy-zhe-ves.jpg) |  |
| 5 | Отправили: рассказ в книге | ✅ прошёл | 0.1 с | [05-otpravili-rasskaz-v-knige](android/b33-k-kniga-8-44-planshet-otklyuchili-posr/05-otpravili-rasskaz-v-knige.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ 8-44 Планшет отключили посреди рассказа: запись цела и уходит после подключения — iPad, горизонтально

Роль: рассказчик, планшет · папка `ipad-land/b33-k-kniga-8-44-planshet-otklyuchili-posr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Человек говорит, планшет отключают в кабинете | ✅ прошёл | 3.1 с | [01-chelovek-govorit-planshet-otklyuchayut-v](ipad-land/b33-k-kniga-8-44-planshet-otklyuchili-posr/01-chelovek-govorit-planshet-otklyuchayut-v.jpg) |  |
| 2 | Не позже минуты: полоса «Планшет отключили от центра. Запись останется на планшете» | ✅ прошёл | 57.4 с | [02-ne-pozzhe-minuty-polosa-planshet-otklyuc](ipad-land/b33-k-kniga-8-44-planshet-otklyuchili-posr/02-ne-pozzhe-minuty-polosa-planshet-otklyuc.jpg) |  |
| 3 | «Что дальше»: «Запись сохранена на планшете», названия центра нет | ✅ прошёл | 0.3 с | [03-chto-dal-she-zapis-sohranena-na-planshet](ipad-land/b33-k-kniga-8-44-planshet-otklyuchili-posr/03-chto-dal-she-zapis-sohranena-na-planshet.jpg) |  |
| 4 | Подключили к тому же центру: в той же книге ждёт запись, её можно отправить | ✅ прошёл | 0.3 с | [04-podklyuchili-k-tomu-zhe-centru-v-toy-zhe](ipad-land/b33-k-kniga-8-44-planshet-otklyuchili-posr/04-podklyuchili-k-tomu-zhe-centru-v-toy-zhe.jpg) |  |
| 5 | Отправили: рассказ в книге | ✅ прошёл | 0.2 с | [05-otpravili-rasskaz-v-knige](ipad-land/b33-k-kniga-8-44-planshet-otklyuchili-posr/05-otpravili-rasskaz-v-knige.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ 8-45 8-46 8-47 8-52 Киоск АКНЦ по PIN: вход, запись, очередь, архив, выход — Телефон Android, вертикально

Роль: PIN-киоск · папка `android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Флаг centers_v1 включён: экран PIN | ✅ прошёл | 0.2 с | [01-flag-centers-v1-vklyuchen-ekran-pin](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/01-flag-centers-v1-vklyuchen-ekran-pin.jpg) |  |
| 2 | Неверный PIN: «PIN не подошёл» | ✅ прошёл | 0.8 с | [02-nevernyy-pin-pin-ne-podoshel](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/02-nevernyy-pin-pin-ne-podoshel.jpg) [02-nevernyy-pin-pin-ne-podoshel-ves](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/02-nevernyy-pin-pin-ne-podoshel-ves.jpg) |  |
| 3 | Верный PIN: «Очередь дня» | ✅ прошёл | 0.1 с | [03-vernyy-pin-ochered-dnya](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/03-vernyy-pin-ochered-dnya.jpg) |  |
| 4 | Новый старейшина: без согласия дальше нельзя | ✅ прошёл | 1.4 с | [04-novyy-stareyshina-bez-soglasiya-dal-she](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/04-novyy-stareyshina-bez-soglasiya-dal-she.jpg) [04-novyy-stareyshina-bez-soglasiya-dal-she-ves](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/04-novyy-stareyshina-bez-soglasiya-dal-she-ves.jpg) |  |
| 5 | Согласие и архив: рассказ записан | ✅ прошёл | 1.6 с | [05-soglasie-i-arhiv-rasskaz-zapisan](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/05-soglasie-i-arhiv-rasskaz-zapisan.jpg) |  |
| 6 | «Завершить»: «Спасибо», код книги для семьи | ✅ прошёл | 0.0 с | [06-zavershit-spasibo-kod-knigi-dlya-sem-i](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/06-zavershit-spasibo-kod-knigi-dlya-sem-i.jpg) |  |
| 7 | Очередь: согласие, архив, рассказ, волонтёр | ✅ прошёл | 0.1 с | [07-ochered-soglasie-arhiv-rasskaz-volonter](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/07-ochered-soglasie-arhiv-rasskaz-volonter.jpg) [07-ochered-soglasie-arhiv-rasskaz-volonter-ves](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/07-ochered-soglasie-arhiv-rasskaz-volonter-ves.jpg) |  |
| 8 | «Продолжить»: запись той же книги | ✅ прошёл | 0.1 с | [08-prodolzhit-zapis-toy-zhe-knigi](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/08-prodolzhit-zapis-toy-zhe-knigi.jpg) |  |
| 9 | Архив: книга видна | ✅ прошёл | 0.2 с | [09-arhiv-kniga-vidna](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/09-arhiv-kniga-vidna.jpg) [09-arhiv-kniga-vidna-ves](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/09-arhiv-kniga-vidna-ves.jpg) |  |
| 10 | Показ архива: «Пауза», стрелки, «1 из N», выход в архив | ✅ прошёл | 0.5 с | [10-pokaz-arhiva-pauza-strelki-1-iz-n-vyhod](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/10-pokaz-arhiva-pauza-strelki-1-iz-n-vyhod.jpg) | счётчик: 1 из 16 |
| 11 | «✕ Выйти» возвращает в архив | ✅ прошёл | 0.1 с | [11-vyyti-vozvraschaet-v-arhiv](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/11-vyyti-vozvraschaet-v-arhiv.jpg) [11-vyyti-vozvraschaet-v-arhiv-ves](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/11-vyyti-vozvraschaet-v-arhiv-ves.jpg) |  |
| 12 | «Выйти» из очереди: снова PIN | ✅ прошёл | 0.5 с | [12-vyyti-iz-ocheredi-snova-pin](android/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/12-vyyti-iz-ocheredi-snova-pin.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ 8-45 8-46 8-47 8-52 Киоск АКНЦ по PIN: вход, запись, очередь, архив, выход — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Флаг centers_v1 включён: экран PIN | ✅ прошёл | 0.3 с | [01-flag-centers-v1-vklyuchen-ekran-pin](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/01-flag-centers-v1-vklyuchen-ekran-pin.jpg) |  |
| 2 | Неверный PIN: «PIN не подошёл» | ✅ прошёл | 1.0 с | [02-nevernyy-pin-pin-ne-podoshel](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/02-nevernyy-pin-pin-ne-podoshel.jpg) [02-nevernyy-pin-pin-ne-podoshel-ves](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/02-nevernyy-pin-pin-ne-podoshel-ves.jpg) |  |
| 3 | Верный PIN: «Очередь дня» | ✅ прошёл | 0.2 с | [03-vernyy-pin-ochered-dnya](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/03-vernyy-pin-ochered-dnya.jpg) |  |
| 4 | Новый старейшина: без согласия дальше нельзя | ✅ прошёл | 1.7 с | [04-novyy-stareyshina-bez-soglasiya-dal-she](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/04-novyy-stareyshina-bez-soglasiya-dal-she.jpg) |  |
| 5 | Согласие и архив: рассказ записан | ✅ прошёл | 1.9 с | [05-soglasie-i-arhiv-rasskaz-zapisan](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/05-soglasie-i-arhiv-rasskaz-zapisan.jpg) |  |
| 6 | «Завершить»: «Спасибо», код книги для семьи | ✅ прошёл | 0.1 с | [06-zavershit-spasibo-kod-knigi-dlya-sem-i](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/06-zavershit-spasibo-kod-knigi-dlya-sem-i.jpg) |  |
| 7 | Очередь: согласие, архив, рассказ, волонтёр | ✅ прошёл | 0.2 с | [07-ochered-soglasie-arhiv-rasskaz-volonter](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/07-ochered-soglasie-arhiv-rasskaz-volonter.jpg) |  |
| 8 | «Продолжить»: запись той же книги | ✅ прошёл | 0.2 с | [08-prodolzhit-zapis-toy-zhe-knigi](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/08-prodolzhit-zapis-toy-zhe-knigi.jpg) |  |
| 9 | Архив: книга видна | ✅ прошёл | 0.2 с | [09-arhiv-kniga-vidna](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/09-arhiv-kniga-vidna.jpg) [09-arhiv-kniga-vidna-ves](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/09-arhiv-kniga-vidna-ves.jpg) |  |
| 10 | Показ архива: «Пауза», стрелки, «1 из N», выход в архив | ✅ прошёл | 1.0 с | [10-pokaz-arhiva-pauza-strelki-1-iz-n-vyhod](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/10-pokaz-arhiva-pauza-strelki-1-iz-n-vyhod.jpg) | счётчик: 1 из 16 |
| 11 | «✕ Выйти» возвращает в архив | ✅ прошёл | 0.2 с | [11-vyyti-vozvraschaet-v-arhiv](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/11-vyyti-vozvraschaet-v-arhiv.jpg) [11-vyyti-vozvraschaet-v-arhiv-ves](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/11-vyyti-vozvraschaet-v-arhiv-ves.jpg) |  |
| 12 | «Выйти» из очереди: снова PIN | ✅ прошёл | 0.6 с | [12-vyyti-iz-ocheredi-snova-pin](ipad-land/b33-k-pin-8-45-8-46-8-47-8-52-kiosk-aknc/12-vyyti-iz-ocheredi-snova-pin.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ 8-48 8-49 Флаг включён, АКНЦ по PIN: «Показ» закрывает запись; PIN выключили — Телефон Android, вертикально

Роль: PIN-киоск · папка `android/b33-k-pin-8-48-8-49-flag-vklyuchen-aknc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход по PIN | ✅ прошёл | 0.4 с | [01-vhod-po-pin](android/b33-k-pin-8-48-8-49-flag-vklyuchen-aknc/01-vhod-po-pin.jpg) [01-vhod-po-pin-ves](android/b33-k-pin-8-48-8-49-flag-vklyuchen-aknc/01-vhod-po-pin-ves.jpg) |  |
| 2 | «Показ» по прежнему входу | ✅ прошёл | 0.1 с | [02-pokaz-po-prezhnemu-vhodu](android/b33-k-pin-8-48-8-49-flag-vklyuchen-aknc/02-pokaz-po-prezhnemu-vhodu.jpg) | адрес после открытия: /kiosk/show |
| 3 | Из «Показа» к записи — только снова PIN | ✅ прошёл | 0.1 с | [03-iz-pokaza-k-zapisi-tol-ko-snova-pin](android/b33-k-pin-8-48-8-49-flag-vklyuchen-aknc/03-iz-pokaza-k-zapisi-tol-ko-snova-pin.jpg) | адрес: /kiosk/code |
| 4 | Общий PIN выключен: открытый вход закрыт, новый не принимают | ✅ прошёл | 0.7 с | [04-obschiy-pin-vyklyuchen-otkrytyy-vhod-zak](android/b33-k-pin-8-48-8-49-flag-vklyuchen-aknc/04-obschiy-pin-vyklyuchen-otkrytyy-vhod-zak.jpg) | ответ входа: 403 {"error":"disabled","message":"Общий PIN выключен. Подключите планшет в кабинете центра."} |

### ✅ 8-48 8-49 Флаг включён, АКНЦ по PIN: «Показ» закрывает запись; PIN выключили — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-k-pin-8-48-8-49-flag-vklyuchen-aknc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вход по PIN | ✅ прошёл | 0.6 с | [01-vhod-po-pin](ipad-land/b33-k-pin-8-48-8-49-flag-vklyuchen-aknc/01-vhod-po-pin.jpg) |  |
| 2 | «Показ» по прежнему входу | ✅ прошёл | 0.2 с | [02-pokaz-po-prezhnemu-vhodu](ipad-land/b33-k-pin-8-48-8-49-flag-vklyuchen-aknc/02-pokaz-po-prezhnemu-vhodu.jpg) | адрес после открытия: /kiosk/show |
| 3 | Из «Показа» к записи — только снова PIN | ✅ прошёл | 0.1 с | [03-iz-pokaza-k-zapisi-tol-ko-snova-pin](ipad-land/b33-k-pin-8-48-8-49-flag-vklyuchen-aknc/03-iz-pokaza-k-zapisi-tol-ko-snova-pin.jpg) | адрес: /kiosk/code |
| 4 | Общий PIN выключен: открытый вход закрыт, новый не принимают | ✅ прошёл | 0.7 с | [04-obschiy-pin-vyklyuchen-otkrytyy-vhod-zak](ipad-land/b33-k-pin-8-48-8-49-flag-vklyuchen-aknc/04-obschiy-pin-vyklyuchen-otkrytyy-vhod-zak.jpg) | ответ входа: 403 {"error":"disabled","message":"Общий PIN выключен. Подключите планшет в кабинете центра."} |
