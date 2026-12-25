# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51799065080
- **Место:** mock
- **Версия продукта:** d6fbc4b
- **Сценарии с ветки:** z7/pr3-progon-centr
- **Сценарий × устройство:** 6, прошло 4, не прошло 2

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение | desktop | 3. Книга, которую забрала семья: «Книга уже у семьи…» | expect(locator).toBeVisible() failed Locator: getByText(/уже у семьи/) Expected: visible Timeout: 30000ms Error: element(s) not found Call log: | desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg |
| 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение | iphone | 3. Книга, которую забрала семья: «Книга уже у семьи…» | expect(locator).toBeVisible() failed Locator: getByText(/уже у семьи/) Expected: visible Timeout: 30000ms Error: element(s) not found Call log: | iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg |

## Все шаги

### ✅ 8-01 8-03 Код подключения: срок вышел, неверный код, нет сети — Компьютер

Роль: руководитель, планшет · папка `desktop/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: «Добавить планшет», виден код и срок | ✅ прошёл | 0.4 с | [01-kabinet-dobavit-planshet-viden-kod-i-sro](desktop/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/01-kabinet-dobavit-planshet-viden-kod-i-sro.jpg) |  |
| 2 | Планшет: код, срок которого вышел, не подходит | ✅ прошёл | 1.3 с | [02-planshet-kod-srok-kotorogo-vyshel-ne-pod](desktop/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/02-planshet-kod-srok-kotorogo-vyshel-ne-pod.jpg) |  |
| 3 | Без интернета: «Нет связи», введённое не пропало | ✅ прошёл | 0.6 с | [03-bez-interneta-net-svyazi-vvedennoe-ne-pr](desktop/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/03-bez-interneta-net-svyazi-vvedennoe-ne-pr.jpg) |  |
| 4 | Неверный код много раз подряд: просят подождать 10 минут | ✅ прошёл | 6.4 с | [04-nevernyy-kod-mnogo-raz-podryad-prosyat-p](desktop/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/04-nevernyy-kod-mnogo-raz-podryad-prosyat-p.jpg) | пауза после 4 попыток (вместе с двумя прежними) |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 8-01 8-03 Код подключения: срок вышел, неверный код, нет сети — iPhone, вертикально

Роль: руководитель, планшет · папка `iphone/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: «Добавить планшет», виден код и срок | ✅ прошёл | 0.4 с | [01-kabinet-dobavit-planshet-viden-kod-i-sro](iphone/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/01-kabinet-dobavit-planshet-viden-kod-i-sro.jpg) [01-kabinet-dobavit-planshet-viden-kod-i-sro-ves](iphone/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/01-kabinet-dobavit-planshet-viden-kod-i-sro-ves.jpg) |  |
| 2 | Планшет: код, срок которого вышел, не подходит | ✅ прошёл | 1.3 с | [02-planshet-kod-srok-kotorogo-vyshel-ne-pod](iphone/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/02-planshet-kod-srok-kotorogo-vyshel-ne-pod.jpg) [02-planshet-kod-srok-kotorogo-vyshel-ne-pod-ves](iphone/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/02-planshet-kod-srok-kotorogo-vyshel-ne-pod-ves.jpg) |  |
| 3 | Без интернета: «Нет связи», введённое не пропало | ✅ прошёл | 0.9 с | [03-bez-interneta-net-svyazi-vvedennoe-ne-pr](iphone/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/03-bez-interneta-net-svyazi-vvedennoe-ne-pr.jpg) [03-bez-interneta-net-svyazi-vvedennoe-ne-pr-ves](iphone/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/03-bez-interneta-net-svyazi-vvedennoe-ne-pr-ves.jpg) |  |
| 4 | Неверный код много раз подряд: просят подождать 10 минут | ✅ прошёл | 6.3 с | [04-nevernyy-kod-mnogo-raz-podryad-prosyat-p](iphone/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/04-nevernyy-kod-mnogo-raz-podryad-prosyat-p.jpg) [04-nevernyy-kod-mnogo-raz-podryad-prosyat-p-ves](iphone/b33-k-dostup-8-01-8-03-kod-podklyucheniya-s/04-nevernyy-kod-mnogo-raz-podryad-prosyat-p-ves.jpg) | пауза после 4 попыток (вместе с двумя прежними) |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 8-04 8-05 8-06 8-07 8-09 8-40 Код волонтёра: пауза, смена кода, выключение, конец дня — Компьютер

Роль: волонтёр, сотрудник · папка `desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: волонтёр добавлен, код показан один раз | ✅ прошёл | 0.3 с | [01-kabinet-volonter-dobavlen-kod-pokazan-od](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/01-kabinet-volonter-dobavlen-kod-pokazan-od.jpg) |  |
| 2 | Планшет: главный экран, три плитки, дня ещё нет | ✅ прошёл | 0.3 с | [02-planshet-glavnyy-ekran-tri-plitki-dnya-e](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/02-planshet-glavnyy-ekran-tri-plitki-dnya-e.jpg) |  |
| 3 | Код с экранных кнопок: неверный, «Стереть цифру», верный, день открыт | ✅ прошёл | 0.7 с | [03-kod-s-ekrannyh-knopok-nevernyy-steret-ci](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/03-kod-s-ekrannyh-knopok-nevernyy-steret-ci.jpg) |  |
| 4 | «Завершить день» → «Вернуться»: ничего не изменилось | ✅ прошёл | 0.3 с | [04-zavershit-den-vernut-sya-nichego-ne-izme](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/04-zavershit-den-vernut-sya-nichego-ne-izme.jpg) |  |
| 5 | Без сети «Завершить» говорит о связи, окно остаётся | ✅ прошёл | 0.1 с | [05-bez-seti-zavershit-govorit-o-svyazi-okno](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/05-bez-seti-zavershit-govorit-o-svyazi-okno.jpg) |  |
| 6 | «Вернуться», день открыт; потом «Завершить», код снова нужен | ✅ прошёл | 0.9 с | [06-vernut-sya-den-otkryt-potom-zavershit-ko](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/06-vernut-sya-den-otkryt-potom-zavershit-ko.jpg) |  |
| 7 | Пять ошибок: пауза, перезагрузка её не снимает | ✅ прошёл | 0.4 с | [07-pyat-oshibok-pauza-perezagruzka-ee-ne-sn](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/07-pyat-oshibok-pauza-perezagruzka-ee-ne-sn.jpg) |  |
| 8 | Кабинет: у планшета видна пауза | ✅ прошёл | 0.1 с | [08-kabinet-u-plansheta-vidna-pauza](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/08-kabinet-u-plansheta-vidna-pauza.jpg) |  |
| 9 | П-15: пауза прошла, экран сам вернул ввод кода (ждём минуту) | ✅ прошёл | 0.3 с | [09-p-15-pauza-proshla-ekran-sam-vernul-vvod](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/09-p-15-pauza-proshla-ekran-sam-vernul-vvod.jpg) |  |
| 10 | После перезагрузки верный код открывает день | ✅ прошёл | 0.4 с | [10-posle-perezagruzki-vernyy-kod-otkryvaet](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/10-posle-perezagruzki-vernyy-kod-otkryvaet.jpg) |  |
| 11 | Кабинет: «Сменить код», новый код показан | ✅ прошёл | 0.3 с | [11-kabinet-smenit-kod-novyy-kod-pokazan](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/11-kabinet-smenit-kod-novyy-kod-pokazan.jpg) [11-kabinet-smenit-kod-novyy-kod-pokazan-ves](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/11-kabinet-smenit-kod-novyy-kod-pokazan-ves.jpg) |  |
| 12 | Планшет: прежний код не подходит, новый подходит | ✅ прошёл | 0.4 с | [12-planshet-prezhniy-kod-ne-podhodit-novyy](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/12-planshet-prezhniy-kod-ne-podhodit-novyy.jpg) |  |
| 13 | Кабинет: «Выключить» → «Да, выключить» | ✅ прошёл | 0.5 с | [13-kabinet-vyklyuchit-da-vyklyuchit](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/13-kabinet-vyklyuchit-da-vyklyuchit.jpg) |  |
| 14 | Планшет: код выключенного волонтёра не подходит | ✅ прошёл | 0.4 с | [14-planshet-kod-vyklyuchennogo-volontera-ne](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/14-planshet-kod-vyklyuchennogo-volontera-ne.jpg) | день выключенного волонтёра закрыт |
| 15 | Кабинет: «Включить и выдать код» | ✅ прошёл | 0.1 с | [15-kabinet-vklyuchit-i-vydat-kod](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/15-kabinet-vklyuchit-i-vydat-kod.jpg) [15-kabinet-vklyuchit-i-vydat-kod-ves](desktop/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/15-kabinet-vklyuchit-i-vydat-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
- консоль: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ 8-04 8-05 8-06 8-07 8-09 8-40 Код волонтёра: пауза, смена кода, выключение, конец дня — iPhone, вертикально

Роль: волонтёр, сотрудник · папка `iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Кабинет: волонтёр добавлен, код показан один раз | ✅ прошёл | 0.4 с | [01-kabinet-volonter-dobavlen-kod-pokazan-od](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/01-kabinet-volonter-dobavlen-kod-pokazan-od.jpg) [01-kabinet-volonter-dobavlen-kod-pokazan-od-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/01-kabinet-volonter-dobavlen-kod-pokazan-od-ves.jpg) |  |
| 2 | Планшет: главный экран, три плитки, дня ещё нет | ✅ прошёл | 0.3 с | [02-planshet-glavnyy-ekran-tri-plitki-dnya-e](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/02-planshet-glavnyy-ekran-tri-plitki-dnya-e.jpg) [02-planshet-glavnyy-ekran-tri-plitki-dnya-e-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/02-planshet-glavnyy-ekran-tri-plitki-dnya-e-ves.jpg) |  |
| 3 | Код с экранных кнопок: неверный, «Стереть цифру», верный, день открыт | ✅ прошёл | 1.7 с | [03-kod-s-ekrannyh-knopok-nevernyy-steret-ci](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/03-kod-s-ekrannyh-knopok-nevernyy-steret-ci.jpg) [03-kod-s-ekrannyh-knopok-nevernyy-steret-ci-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/03-kod-s-ekrannyh-knopok-nevernyy-steret-ci-ves.jpg) |  |
| 4 | «Завершить день» → «Вернуться»: ничего не изменилось | ✅ прошёл | 0.3 с | [04-zavershit-den-vernut-sya-nichego-ne-izme](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/04-zavershit-den-vernut-sya-nichego-ne-izme.jpg) [04-zavershit-den-vernut-sya-nichego-ne-izme-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/04-zavershit-den-vernut-sya-nichego-ne-izme-ves.jpg) |  |
| 5 | Без сети «Завершить» говорит о связи, окно остаётся | ✅ прошёл | 0.1 с | [05-bez-seti-zavershit-govorit-o-svyazi-okno](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/05-bez-seti-zavershit-govorit-o-svyazi-okno.jpg) [05-bez-seti-zavershit-govorit-o-svyazi-okno-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/05-bez-seti-zavershit-govorit-o-svyazi-okno-ves.jpg) |  |
| 6 | «Вернуться», день открыт; потом «Завершить», код снова нужен | ✅ прошёл | 1.1 с | [06-vernut-sya-den-otkryt-potom-zavershit-ko](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/06-vernut-sya-den-otkryt-potom-zavershit-ko.jpg) [06-vernut-sya-den-otkryt-potom-zavershit-ko-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/06-vernut-sya-den-otkryt-potom-zavershit-ko-ves.jpg) |  |
| 7 | Пять ошибок: пауза, перезагрузка её не снимает | ✅ прошёл | 0.6 с | [07-pyat-oshibok-pauza-perezagruzka-ee-ne-sn](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/07-pyat-oshibok-pauza-perezagruzka-ee-ne-sn.jpg) |  |
| 8 | Кабинет: у планшета видна пауза | ✅ прошёл | 0.1 с | [08-kabinet-u-plansheta-vidna-pauza](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/08-kabinet-u-plansheta-vidna-pauza.jpg) [08-kabinet-u-plansheta-vidna-pauza-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/08-kabinet-u-plansheta-vidna-pauza-ves.jpg) |  |
| 9 | П-15: пауза прошла, экран сам вернул ввод кода (ждём минуту) | ✅ прошёл | 0.2 с | [09-p-15-pauza-proshla-ekran-sam-vernul-vvod](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/09-p-15-pauza-proshla-ekran-sam-vernul-vvod.jpg) [09-p-15-pauza-proshla-ekran-sam-vernul-vvod-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/09-p-15-pauza-proshla-ekran-sam-vernul-vvod-ves.jpg) |  |
| 10 | После перезагрузки верный код открывает день | ✅ прошёл | 0.4 с | [10-posle-perezagruzki-vernyy-kod-otkryvaet](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/10-posle-perezagruzki-vernyy-kod-otkryvaet.jpg) [10-posle-perezagruzki-vernyy-kod-otkryvaet-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/10-posle-perezagruzki-vernyy-kod-otkryvaet-ves.jpg) |  |
| 11 | Кабинет: «Сменить код», новый код показан | ✅ прошёл | 0.4 с | [11-kabinet-smenit-kod-novyy-kod-pokazan](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/11-kabinet-smenit-kod-novyy-kod-pokazan.jpg) [11-kabinet-smenit-kod-novyy-kod-pokazan-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/11-kabinet-smenit-kod-novyy-kod-pokazan-ves.jpg) |  |
| 12 | Планшет: прежний код не подходит, новый подходит | ✅ прошёл | 0.5 с | [12-planshet-prezhniy-kod-ne-podhodit-novyy](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/12-planshet-prezhniy-kod-ne-podhodit-novyy.jpg) [12-planshet-prezhniy-kod-ne-podhodit-novyy-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/12-planshet-prezhniy-kod-ne-podhodit-novyy-ves.jpg) |  |
| 13 | Кабинет: «Выключить» → «Да, выключить» | ✅ прошёл | 0.6 с | [13-kabinet-vyklyuchit-da-vyklyuchit](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/13-kabinet-vyklyuchit-da-vyklyuchit.jpg) [13-kabinet-vyklyuchit-da-vyklyuchit-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/13-kabinet-vyklyuchit-da-vyklyuchit-ves.jpg) |  |
| 14 | Планшет: код выключенного волонтёра не подходит | ✅ прошёл | 0.7 с | [14-planshet-kod-vyklyuchennogo-volontera-ne](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/14-planshet-kod-vyklyuchennogo-volontera-ne.jpg) [14-planshet-kod-vyklyuchennogo-volontera-ne-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/14-planshet-kod-vyklyuchennogo-volontera-ne-ves.jpg) | день выключенного волонтёра закрыт |
| 15 | Кабинет: «Включить и выдать код» | ✅ прошёл | 0.1 с | [15-kabinet-vklyuchit-i-vydat-kod](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/15-kabinet-vklyuchit-i-vydat-kod.jpg) [15-kabinet-vklyuchit-i-vydat-kod-ves](iphone/b33-k-dostup-8-04-8-05-8-06-8-07-8-09-8-40/15-kabinet-vklyuchit-i-vydat-kod-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
- консоль: Failed to load resource: WebKit encountered an internal error
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ❌ 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение — Компьютер

Роль: планшет · папка `desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга другого центра: «Карточка не найдена», имени нет | ✅ прошёл | 0.1 с | [01-kniga-drugogo-centra-kartochka-ne-nayden](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/01-kniga-drugogo-centra-kartochka-ne-nayden.jpg) |  |
| 2 | «В очередь дня»: чужого человека в очереди нет | ✅ прошёл | 0.1 с | [02-v-ochered-dnya-chuzhogo-cheloveka-v-oche](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/02-v-ochered-dnya-chuzhogo-cheloveka-v-oche.jpg) |  |
| 3 | Книга, которую забрала семья: «Книга уже у семьи…» | ❌ упал | 30.0 с | [03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg) |  |
| 4 | Прежний адрес /kiosk/archive ведёт на /kiosk/read | ✅ прошёл | 0.2 с | [04-prezhniy-adres-kiosk-archive-vedet-na-ki](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/04-prezhniy-adres-kiosk-archive-vedet-na-ki.jpg) |  |
| 5 | Прежний адрес /kiosk/archive/show ведёт на /kiosk/show | ✅ прошёл | 0.1 с | [05-prezhniy-adres-kiosk-archive-show-vedet](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/05-prezhniy-adres-kiosk-archive-show-vedet.jpg) |  |
| 6 | Прежний адрес /kiosk/archive/show2 ведёт на /kiosk/show | ✅ прошёл | 0.1 с | [06-prezhniy-adres-kiosk-archive-show2-vedet](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/06-prezhniy-adres-kiosk-archive-show2-vedet.jpg) |  |
| 7 | Ночь: день закрыт заданием, экран очереди сам просит код (ждём минуту) | ✅ прошёл | 20.6 с | [07-noch-den-zakryt-zadaniem-ekran-ocheredi](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/07-noch-den-zakryt-zadaniem-ekran-ocheredi.jpg) | задание ночи: {"closed":1,"recording":0} |
| 8 | Без кода волонтёра: очередь, новый человек, запись — экран кода без имён | ✅ прошёл | 0.2 с | [08-bez-koda-volontera-ochered-novyy-chelove](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/08-bez-koda-volontera-ochered-novyy-chelove.jpg) |  |
| 9 | Кабинет: «Отключить» → «Да, отключить» | ✅ прошёл | 0.5 с | [09-kabinet-otklyuchit-da-otklyuchit](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/09-kabinet-otklyuchit-da-otklyuchit.jpg) |  |
| 10 | Планшет, который никто не трогал, закрылся сам не позже минуты | ✅ прошёл | 59.6 с | [10-planshet-kotoryy-nikto-ne-trogal-zakryls](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/10-planshet-kotoryy-nikto-ne-trogal-zakryls.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ❌ 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение — Компьютер, попытка 2

Роль: планшет · папка `desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга другого центра: «Карточка не найдена», имени нет | ✅ прошёл | 0.1 с | [01-kniga-drugogo-centra-kartochka-ne-nayden](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/01-kniga-drugogo-centra-kartochka-ne-nayden.jpg) |  |
| 2 | «В очередь дня»: чужого человека в очереди нет | ✅ прошёл | 0.1 с | [02-v-ochered-dnya-chuzhogo-cheloveka-v-oche](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/02-v-ochered-dnya-chuzhogo-cheloveka-v-oche.jpg) |  |
| 3 | Книга, которую забрала семья: «Книга уже у семьи…» | ❌ упал | 30.1 с | [03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg) |  |
| 4 | Прежний адрес /kiosk/archive ведёт на /kiosk/read | ✅ прошёл | 0.2 с | [04-prezhniy-adres-kiosk-archive-vedet-na-ki](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/04-prezhniy-adres-kiosk-archive-vedet-na-ki.jpg) |  |
| 5 | Прежний адрес /kiosk/archive/show ведёт на /kiosk/show | ✅ прошёл | 0.1 с | [05-prezhniy-adres-kiosk-archive-show-vedet](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/05-prezhniy-adres-kiosk-archive-show-vedet.jpg) |  |
| 6 | Прежний адрес /kiosk/archive/show2 ведёт на /kiosk/show | ✅ прошёл | 0.1 с | [06-prezhniy-adres-kiosk-archive-show2-vedet](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/06-prezhniy-adres-kiosk-archive-show2-vedet.jpg) |  |
| 7 | Ночь: день закрыт заданием, экран очереди сам просит код (ждём минуту) | ✅ прошёл | 20.5 с | [07-noch-den-zakryt-zadaniem-ekran-ocheredi](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/07-noch-den-zakryt-zadaniem-ekran-ocheredi.jpg) | задание ночи: {"closed":1,"recording":0} |
| 8 | Без кода волонтёра: очередь, новый человек, запись — экран кода без имён | ✅ прошёл | 0.2 с | [08-bez-koda-volontera-ochered-novyy-chelove](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/08-bez-koda-volontera-ochered-novyy-chelove.jpg) |  |
| 9 | Кабинет: «Отключить» → «Да, отключить» | ✅ прошёл | 0.5 с | [09-kabinet-otklyuchit-da-otklyuchit](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/09-kabinet-otklyuchit-da-otklyuchit.jpg) |  |
| 10 | Планшет, который никто не трогал, закрылся сам не позже минуты | ✅ прошёл | 59.7 с | [10-planshet-kotoryy-nikto-ne-trogal-zakryls](desktop/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/10-planshet-kotoryy-nikto-ne-trogal-zakryls.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ❌ 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение — iPhone, вертикально

Роль: планшет · папка `iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга другого центра: «Карточка не найдена», имени нет | ✅ прошёл | 0.2 с | [01-kniga-drugogo-centra-kartochka-ne-nayden](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/01-kniga-drugogo-centra-kartochka-ne-nayden.jpg) |  |
| 2 | «В очередь дня»: чужого человека в очереди нет | ✅ прошёл | 0.2 с | [02-v-ochered-dnya-chuzhogo-cheloveka-v-oche](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/02-v-ochered-dnya-chuzhogo-cheloveka-v-oche.jpg) [02-v-ochered-dnya-chuzhogo-cheloveka-v-oche-ves](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/02-v-ochered-dnya-chuzhogo-cheloveka-v-oche-ves.jpg) |  |
| 3 | Книга, которую забрала семья: «Книга уже у семьи…» | ❌ упал | 30.1 с | [03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg) |  |
| 4 | Прежний адрес /kiosk/archive ведёт на /kiosk/read | ✅ прошёл | 0.3 с | [04-prezhniy-adres-kiosk-archive-vedet-na-ki](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/04-prezhniy-adres-kiosk-archive-vedet-na-ki.jpg) [04-prezhniy-adres-kiosk-archive-vedet-na-ki-ves](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/04-prezhniy-adres-kiosk-archive-vedet-na-ki-ves.jpg) |  |
| 5 | Прежний адрес /kiosk/archive/show ведёт на /kiosk/show | ✅ прошёл | 0.3 с | [05-prezhniy-adres-kiosk-archive-show-vedet](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/05-prezhniy-adres-kiosk-archive-show-vedet.jpg) |  |
| 6 | Прежний адрес /kiosk/archive/show2 ведёт на /kiosk/show | ✅ прошёл | 0.3 с | [06-prezhniy-adres-kiosk-archive-show2-vedet](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/06-prezhniy-adres-kiosk-archive-show2-vedet.jpg) |  |
| 7 | Ночь: день закрыт заданием, экран очереди сам просит код (ждём минуту) | ✅ прошёл | 20.2 с | [07-noch-den-zakryt-zadaniem-ekran-ocheredi](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/07-noch-den-zakryt-zadaniem-ekran-ocheredi.jpg) [07-noch-den-zakryt-zadaniem-ekran-ocheredi-ves](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/07-noch-den-zakryt-zadaniem-ekran-ocheredi-ves.jpg) | задание ночи: {"closed":1,"recording":0} |
| 8 | Без кода волонтёра: очередь, новый человек, запись — экран кода без имён | ✅ прошёл | 0.4 с | [08-bez-koda-volontera-ochered-novyy-chelove](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/08-bez-koda-volontera-ochered-novyy-chelove.jpg) [08-bez-koda-volontera-ochered-novyy-chelove-ves](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/08-bez-koda-volontera-ochered-novyy-chelove-ves.jpg) |  |
| 9 | Кабинет: «Отключить» → «Да, отключить» | ✅ прошёл | 0.6 с | [09-kabinet-otklyuchit-da-otklyuchit](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/09-kabinet-otklyuchit-da-otklyuchit.jpg) [09-kabinet-otklyuchit-da-otklyuchit-ves](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/09-kabinet-otklyuchit-da-otklyuchit-ves.jpg) |  |
| 10 | Планшет, который никто не трогал, закрылся сам не позже минуты | ✅ прошёл | 59.3 с | [10-planshet-kotoryy-nikto-ne-trogal-zakryls](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam/10-planshet-kotoryy-nikto-ne-trogal-zakryls.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ❌ 8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение — iPhone, вертикально, попытка 2

Роль: планшет · папка `iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга другого центра: «Карточка не найдена», имени нет | ✅ прошёл | 0.2 с | [01-kniga-drugogo-centra-kartochka-ne-nayden](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/01-kniga-drugogo-centra-kartochka-ne-nayden.jpg) |  |
| 2 | «В очередь дня»: чужого человека в очереди нет | ✅ прошёл | 0.1 с | [02-v-ochered-dnya-chuzhogo-cheloveka-v-oche](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/02-v-ochered-dnya-chuzhogo-cheloveka-v-oche.jpg) [02-v-ochered-dnya-chuzhogo-cheloveka-v-oche-ves](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/02-v-ochered-dnya-chuzhogo-cheloveka-v-oche-ves.jpg) |  |
| 3 | Книга, которую забрала семья: «Книга уже у семьи…» | ❌ упал | 30.1 с | [03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/03-kniga-kotoruyu-zabrala-sem-ya-kniga-uzhe-upal.jpg) |  |
| 4 | Прежний адрес /kiosk/archive ведёт на /kiosk/read | ✅ прошёл | 0.2 с | [04-prezhniy-adres-kiosk-archive-vedet-na-ki](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/04-prezhniy-adres-kiosk-archive-vedet-na-ki.jpg) [04-prezhniy-adres-kiosk-archive-vedet-na-ki-ves](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/04-prezhniy-adres-kiosk-archive-vedet-na-ki-ves.jpg) |  |
| 5 | Прежний адрес /kiosk/archive/show ведёт на /kiosk/show | ✅ прошёл | 0.2 с | [05-prezhniy-adres-kiosk-archive-show-vedet](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/05-prezhniy-adres-kiosk-archive-show-vedet.jpg) |  |
| 6 | Прежний адрес /kiosk/archive/show2 ведёт на /kiosk/show | ✅ прошёл | 0.1 с | [06-prezhniy-adres-kiosk-archive-show2-vedet](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/06-prezhniy-adres-kiosk-archive-show2-vedet.jpg) |  |
| 7 | Ночь: день закрыт заданием, экран очереди сам просит код (ждём минуту) | ✅ прошёл | 20.2 с | [07-noch-den-zakryt-zadaniem-ekran-ocheredi](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/07-noch-den-zakryt-zadaniem-ekran-ocheredi.jpg) [07-noch-den-zakryt-zadaniem-ekran-ocheredi-ves](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/07-noch-den-zakryt-zadaniem-ekran-ocheredi-ves.jpg) | задание ночи: {"closed":1,"recording":0} |
| 8 | Без кода волонтёра: очередь, новый человек, запись — экран кода без имён | ✅ прошёл | 0.4 с | [08-bez-koda-volontera-ochered-novyy-chelove](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/08-bez-koda-volontera-ochered-novyy-chelove.jpg) [08-bez-koda-volontera-ochered-novyy-chelove-ves](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/08-bez-koda-volontera-ochered-novyy-chelove-ves.jpg) |  |
| 9 | Кабинет: «Отключить» → «Да, отключить» | ✅ прошёл | 0.6 с | [09-kabinet-otklyuchit-da-otklyuchit](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/09-kabinet-otklyuchit-da-otklyuchit.jpg) [09-kabinet-otklyuchit-da-otklyuchit-ves](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/09-kabinet-otklyuchit-da-otklyuchit-ves.jpg) |  |
| 10 | Планшет, который никто не трогал, закрылся сам не позже минуты | ✅ прошёл | 59.3 с | [10-planshet-kotoryy-nikto-ne-trogal-zakryls](iphone/b33-k-dostup-8-08-8-28-8-41-8-43-8-54-pryam-popytka-2/10-planshet-kotoryy-nikto-ne-trogal-zakryls.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)
