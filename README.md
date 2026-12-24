# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51635230339
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-1-semya
- **Сценарий × устройство:** 21, прошло 15, не прошло 6

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| 2-14 Смена языков до первой главы, закрыто после | android | 3. Вопрос записи — с казахской строкой | строка по-казахски expect(locator).toBeVisible() failed Locator: locator('main [lang="kk"]').first() Expected: visible Timeout: 10000ms Error: element(s) not found | android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg |
| 2-14 Смена языков до первой главы, закрыто после | desktop | 3. Вопрос записи — с казахской строкой | строка по-казахски expect(locator).toBeVisible() failed Locator: locator('main [lang="kk"]').first() Expected: visible Timeout: 10000ms Error: element(s) not found | desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg |
| 2-14 Смена языков до первой главы, закрыто после | iphone | 3. Вопрос записи — с казахской строкой | строка по-казахски expect(locator).toBeVisible() failed Locator: locator('main [lang="kk"]').first() Expected: visible Timeout: 10000ms Error: element(s) not found | iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg |
| 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела | android | 9. В PDF глава с правкой | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   -1 | нет |
| 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела | desktop | 9. В PDF глава с правкой | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   -1 | нет |
| 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела | iphone | 9. В PDF глава с правкой | expect(received).toBeGreaterThan(expected) Expected: > 0 Received:   -1 | нет |

## Все шаги

### ✅ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ✅ прошёл | 1.4 с | [01-turciya-rasskaz-po-turecki-podskazka-vid](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-ves](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-ves.jpg) |  |
| 2 | Нажал подсказку: лист традиций, само ничего не выбралось | ✅ прошёл | 0.1 с | [02-nazhal-podskazku-list-tradiciy-samo-nich](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich.jpg) [02-nazhal-podskazku-list-tradiciy-samo-nich-ves](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich-ves.jpg) | сразу после нажатия выбрано: general |
| 3 | Закрыл лист без выбора: традиции общие, подсказка на месте | ✅ прошёл | 0.0 с | [03-zakryl-list-bez-vybora-tradicii-obschie](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie.jpg) [03-zakryl-list-bez-vybora-tradicii-obschie-ves](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie-ves.jpg) |  |
| 4 | Подсказка → «Турецкая»: выбрана, подсказки больше нет | ✅ прошёл | 0.5 с | [04-podskazka-tureckaya-vybrana-podskazki-bo](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo.jpg) [04-podskazka-tureckaya-vybrana-podskazki-bo-ves](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo-ves.jpg) |  |
| 5 | Передумал: вернул общие вопросы, подсказка снова видна | ✅ прошёл | 0.5 с | [05-peredumal-vernul-obschie-voprosy-podskaz](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz.jpg) [05-peredumal-vernul-obschie-voprosy-podskaz-ves](android/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz-ves.jpg) |  |

### ✅ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — Компьютер

Роль: гость · папка `desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ✅ прошёл | 1.1 с | [01-turciya-rasskaz-po-turecki-podskazka-vid](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-ves](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-ves.jpg) |  |
| 2 | Нажал подсказку: лист традиций, само ничего не выбралось | ✅ прошёл | 0.0 с | [02-nazhal-podskazku-list-tradiciy-samo-nich](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich.jpg) [02-nazhal-podskazku-list-tradiciy-samo-nich-ves](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich-ves.jpg) | сразу после нажатия выбрано: general |
| 3 | Закрыл лист без выбора: традиции общие, подсказка на месте | ✅ прошёл | 0.0 с | [03-zakryl-list-bez-vybora-tradicii-obschie](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie.jpg) [03-zakryl-list-bez-vybora-tradicii-obschie-ves](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie-ves.jpg) |  |
| 4 | Подсказка → «Турецкая»: выбрана, подсказки больше нет | ✅ прошёл | 0.5 с | [04-podskazka-tureckaya-vybrana-podskazki-bo](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo.jpg) [04-podskazka-tureckaya-vybrana-podskazki-bo-ves](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo-ves.jpg) |  |
| 5 | Передумал: вернул общие вопросы, подсказка снова видна | ✅ прошёл | 0.5 с | [05-peredumal-vernul-obschie-voprosy-podskaz](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz.jpg) [05-peredumal-vernul-obschie-voprosy-podskaz-ves](desktop/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz-ves.jpg) |  |

### ✅ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ✅ прошёл | 2.8 с | [01-turciya-rasskaz-po-turecki-podskazka-vid](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-ves.jpg) |  |
| 2 | Нажал подсказку: лист традиций, само ничего не выбралось | ✅ прошёл | 0.1 с | [02-nazhal-podskazku-list-tradiciy-samo-nich](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich.jpg) [02-nazhal-podskazku-list-tradiciy-samo-nich-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich-ves.jpg) | сразу после нажатия выбрано: general |
| 3 | Закрыл лист без выбора: традиции общие, подсказка на месте | ✅ прошёл | 0.0 с | [03-zakryl-list-bez-vybora-tradicii-obschie](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie.jpg) [03-zakryl-list-bez-vybora-tradicii-obschie-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie-ves.jpg) |  |
| 4 | Подсказка → «Турецкая»: выбрана, подсказки больше нет | ✅ прошёл | 0.7 с | [04-podskazka-tureckaya-vybrana-podskazki-bo](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo.jpg) [04-podskazka-tureckaya-vybrana-podskazki-bo-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo-ves.jpg) |  |
| 5 | Передумал: вернул общие вопросы, подсказка снова видна | ✅ прошёл | 0.6 с | [05-peredumal-vernul-obschie-voprosy-podskaz](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz.jpg) [05-peredumal-vernul-obschie-voprosy-podskaz-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz-ves.jpg) |  |

### ✅ 2-04 Рассказ по-турецки, традиции корё-сарам — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ✅ прошёл | 2.2 с | [01-turciya-po-turecki-koreyskie-tradicii](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii.jpg) [01-turciya-po-turecki-koreyskie-tradicii-ves](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-ves.jpg) |  |
| 2 | Книга создана | ✅ прошёл | 0.7 с | [02-kniga-sozdana](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana.jpg) [02-kniga-sozdana-ves](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana-ves.jpg) |  |
| 3 | Вопрос про праздники: по-турецки, о корейском | ✅ прошёл | 0.3 с | [03-vopros-pro-prazdniki-po-turecki-o-koreys](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys.jpg) [03-vopros-pro-prazdniki-po-turecki-o-koreys-ves](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys-ves.jpg) | вопрос: «Ailenizde hangi bayramları kutlardınız — asyandi, hvangap, Hanşik?» |
| 4 | Вопрос про еда: по-турецки, о корейском | ✅ прошёл | 0.2 с | [04-vopros-pro-eda-po-turecki-o-koreyskom](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom.jpg) [04-vopros-pro-eda-po-turecki-o-koreyskom-ves](android/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom-ves.jpg) | вопрос: «Evinizde hangi Kore yemekleri pişerdi?» |

### ✅ 2-04 Рассказ по-турецки, традиции корё-сарам — Компьютер

Роль: гость · папка `desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ✅ прошёл | 1.9 с | [01-turciya-po-turecki-koreyskie-tradicii](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii.jpg) [01-turciya-po-turecki-koreyskie-tradicii-ves](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-ves.jpg) |  |
| 2 | Книга создана | ✅ прошёл | 0.5 с | [02-kniga-sozdana](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana.jpg) [02-kniga-sozdana-ves](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana-ves.jpg) |  |
| 3 | Вопрос про праздники: по-турецки, о корейском | ✅ прошёл | 0.2 с | [03-vopros-pro-prazdniki-po-turecki-o-koreys](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys.jpg) [03-vopros-pro-prazdniki-po-turecki-o-koreys-ves](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys-ves.jpg) | вопрос: «Ailenizde hangi bayramları kutlardınız — asyandi, hvangap, Hanşik?» |
| 4 | Вопрос про еда: по-турецки, о корейском | ✅ прошёл | 0.1 с | [04-vopros-pro-eda-po-turecki-o-koreyskom](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom.jpg) [04-vopros-pro-eda-po-turecki-o-koreyskom-ves](desktop/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom-ves.jpg) | вопрос: «Evinizde hangi Kore yemekleri pişerdi?» |

### ✅ 2-04 Рассказ по-турецки, традиции корё-сарам — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ✅ прошёл | 3.5 с | [01-turciya-po-turecki-koreyskie-tradicii](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii.jpg) [01-turciya-po-turecki-koreyskie-tradicii-ves](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-ves.jpg) |  |
| 2 | Книга создана | ✅ прошёл | 0.9 с | [02-kniga-sozdana](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana.jpg) [02-kniga-sozdana-ves](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana-ves.jpg) |  |
| 3 | Вопрос про праздники: по-турецки, о корейском | ✅ прошёл | 0.5 с | [03-vopros-pro-prazdniki-po-turecki-o-koreys](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys.jpg) [03-vopros-pro-prazdniki-po-turecki-o-koreys-ves](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys-ves.jpg) | вопрос: «Ailenizde hangi bayramları kutlardınız — asyandi, hvangap, Hanşik?» |
| 4 | Вопрос про еда: по-турецки, о корейском | ✅ прошёл | 0.4 с | [04-vopros-pro-eda-po-turecki-o-koreyskom](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom.jpg) [04-vopros-pro-eda-po-turecki-o-koreyskom-ves](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom-ves.jpg) | вопрос: «Evinizde hangi Kore yemekleri pişerdi?» |

### ✅ 2-05 Пять книг с разными традициями: праздники только свои — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 0.8 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ✅ прошёл | 0.7 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома?» · «Как в вашей семье встречали Наурыз? Какие ещё праздники и той отмечали?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ✅ прошёл | 0.8 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-ves](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие корейские блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье — асянди, хвангаб, Ханщи?» |
| 4 | украинская: вопросы о праздниках и еде | ✅ прошёл | 0.6 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — борщ, вареники, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как встречали Святвечір и Рождество, пели ли колядки?» |
| 5 | турецкая: вопросы о праздниках и еде | ✅ прошёл | 0.7 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-ves](android/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — сарму, манты, бёрек, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как проходило у вас дома утро Рамазан-байрама или Курбан-байрама?» |

### ✅ 2-05 Пять книг с разными традициями: праздники только свои — Компьютер

Роль: гость · папка `desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 0.6 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ✅ прошёл | 0.5 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома?» · «Как в вашей семье встречали Наурыз? Какие ещё праздники и той отмечали?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ✅ прошёл | 0.6 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-ves](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие корейские блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье — асянди, хвангаб, Ханщи?» |
| 4 | украинская: вопросы о праздниках и еде | ✅ прошёл | 0.5 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — борщ, вареники, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как встречали Святвечір и Рождество, пели ли колядки?» |
| 5 | турецкая: вопросы о праздниках и еде | ✅ прошёл | 0.5 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-ves](desktop/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — сарму, манты, бёрек, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как проходило у вас дома утро Рамазан-байрама или Курбан-байрама?» |

### ✅ 2-05 Пять книг с разными традициями: праздники только свои — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 1.0 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ✅ прошёл | 0.9 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома?» · «Как в вашей семье встречали Наурыз? Какие ещё праздники и той отмечали?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ✅ прошёл | 0.8 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие корейские блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье — асянди, хвангаб, Ханщи?» |
| 4 | украинская: вопросы о праздниках и еде | ✅ прошёл | 0.8 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — борщ, вареники, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как встречали Святвечір и Рождество, пели ли колядки?» |
| 5 | турецкая: вопросы о праздниках и еде | ✅ прошёл | 0.8 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — сарму, манты, бёрек, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как проходило у вас дома утро Рамазан-байрама или Курбан-байрама?» |

### ✅ 2-06 Книга на английском, на казахском и английском, на турецком — Телефон Android, вертикально

Роль: гость · папка `android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 0.8 с | [01-start-kniga-en](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 0.8 с | [02-kniga-en-sozdana-yazyki-te-zhe](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 3 | en: глава без русского | ✅ прошёл | 0.2 с | [03-en-glava-bez-russkogo](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) [03-en-glava-bez-russkogo-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.3 с | [04-en-pdf](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-en-pdf-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf-ves.jpg) [04-pdf-str-01](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 0.8 с | [06-start-kniga-kk-en](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 0.8 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.1 с | [08-kk-en-glava-bez-russkogo](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) [08-kk-en-glava-bez-russkogo-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.2 с | [09-kk-en-pdf](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-kk-en-pdf-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf-ves.jpg) [09-pdf-str-01](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 0.7 с | [11-start-kniga-tr](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 0.7 с | [12-kniga-tr-sozdana-yazyki-te-zhe](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](android/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе; дальше турецкую книгу не вести: база не принимает главу на турецком (проверяет П-16) |

### ✅ 2-06 Книга на английском, на казахском и английском, на турецком — Компьютер

Роль: гость · папка `desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 0.7 с | [01-start-kniga-en](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 0.7 с | [02-kniga-en-sozdana-yazyki-te-zhe](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 3 | en: глава без русского | ✅ прошёл | 0.1 с | [03-en-glava-bez-russkogo](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) [03-en-glava-bez-russkogo-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.2 с | [04-en-pdf](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-en-pdf-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf-ves.jpg) [04-pdf-str-01](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 0.7 с | [06-start-kniga-kk-en](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 0.6 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.1 с | [08-kk-en-glava-bez-russkogo](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) [08-kk-en-glava-bez-russkogo-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.1 с | [09-kk-en-pdf](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-kk-en-pdf-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf-ves.jpg) [09-pdf-str-01](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 0.7 с | [11-start-kniga-tr](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 0.7 с | [12-kniga-tr-sozdana-yazyki-te-zhe](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](desktop/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе; дальше турецкую книгу не вести: база не принимает главу на турецком (проверяет П-16) |

### ✅ 2-06 Книга на английском, на казахском и английском, на турецком — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 1.1 с | [01-start-kniga-en](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 1.1 с | [02-kniga-en-sozdana-yazyki-te-zhe](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 3 | en: глава без русского | ✅ прошёл | 0.2 с | [03-en-glava-bez-russkogo](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) [03-en-glava-bez-russkogo-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.3 с | [04-en-pdf](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-en-pdf-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf-ves.jpg) [04-pdf-str-01](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 0.8 с | [06-start-kniga-kk-en](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 1.0 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.2 с | [08-kk-en-glava-bez-russkogo](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) [08-kk-en-glava-bez-russkogo-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.2 с | [09-kk-en-pdf](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-kk-en-pdf-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf-ves.jpg) [09-pdf-str-01](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 0.8 с | [11-start-kniga-tr](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 1.0 с | [12-kniga-tr-sozdana-yazyki-te-zhe](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пе; дальше турецкую книгу не вести: база не принимает главу на турецком (проверяет П-16) |

### ✅ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — Телефон Android, вертикально

Роль: ссылка · папка `android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 0.3 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.3 с | [02-zapis-bez-lang-live-chipa-voprosy-net](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ✅ прошёл | 0.2 с | [03-posle-glavy-lista-dobavit-yazyk-net](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-ves](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-ves.jpg) | блок языков: Ещё один язык книги Главы останутся как есть, рядом появится ещё один перевод. Добавить казахский 4 900 ₸ Добавить корейский 4 900 ₸ |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.1 с | [04-glava-pravki-abzaca-net](android/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.0 с |  | en: ответ 400; tr: ответ 400 |

### ✅ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — Компьютер

Роль: ссылка · папка `desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 0.2 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.1 с | [02-zapis-bez-lang-live-chipa-voprosy-net](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ✅ прошёл | 0.1 с | [03-posle-glavy-lista-dobavit-yazyk-net](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-ves](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-ves.jpg) | блок языков: Ещё один язык книги Главы останутся как есть, рядом появится ещё один перевод. Добавить казахский 4 900 ₸ Добавить корейский 4 900 ₸ |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.1 с | [04-glava-pravki-abzaca-net](desktop/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.0 с |  | en: ответ 400; tr: ответ 400 |

### ✅ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 0.5 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский как сейчас: глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.3 с | [02-zapis-bez-lang-live-chipa-voprosy-net](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ✅ прошёл | 0.3 с | [03-posle-glavy-lista-dobavit-yazyk-net](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-ves](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-ves.jpg) | блок языков: Ещё один язык книги Главы останутся как есть, рядом появится ещё один перевод. Добавить казахский 4 900 ₸ Добавить корейский 4 900 ₸ |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.2 с | [04-glava-pravki-abzaca-net](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) [04-glava-pravki-abzaca-net-ves](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net-ves.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.1 с |  | en: ответ 400; tr: ответ 400 |

### ❌ 2-14 Смена языков до первой главы, закрыто после — Телефон Android, вертикально

Роль: ссылка · папка `android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 0.4 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) [01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.2 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопрос записи — с казахской строкой | ❌ упал | 10.2 с | [03-vopros-zapisi-s-kazahskoy-strokoy-upal](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg) [03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ✅ прошёл | 0.3 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d.jpg) [04-posle-pervoy-glavy-vybora-net-glava-na-d-ves](android/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-ves.jpg) | заголовок раздела: «Корни»; на странице: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни Дом у реки Мы жили в доме у реки. Утром пахло хлебом. Папа чинил лодку. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по порядку · 1 рассказ ← Оглавление |

### ❌ 2-14 Смена языков до первой главы, закрыто после — Компьютер

Роль: ссылка · папка `desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 0.4 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.2 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопрос записи — с казахской строкой | ❌ упал | 10.2 с | [03-vopros-zapisi-s-kazahskoy-strokoy-upal](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg) [03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ✅ прошёл | 0.2 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d.jpg) [04-posle-pervoy-glavy-vybora-net-glava-na-d-ves](desktop/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-ves.jpg) | заголовок раздела: «Корни»; на странице: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни Дом у реки Мы жили в доме у реки. Утром пахло хлебом. Папа чинил лодку. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по порядку · 1 рассказ ← Оглавление |

### ❌ 2-14 Смена языков до первой главы, закрыто после — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 0.6 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) [01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.2 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопрос записи — с казахской строкой | ❌ упал | 10.2 с | [03-vopros-zapisi-s-kazahskoy-strokoy-upal](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal.jpg) [03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-vopros-zapisi-s-kazahskoy-strokoy-upal-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ✅ прошёл | 0.5 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d.jpg) [04-posle-pervoy-glavy-vybora-net-glava-na-d-ves](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-ves.jpg) | заголовок раздела: «Корни»; на странице: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни Дом у реки Мы жили в доме у реки. Утром пахло хлебом. Папа чинил лодку. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по порядку · 1 рассказ ← Оглавление |

### ❌ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — Телефон Android, вертикально

Роль: соавтор · папка `android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 0.4 с | [01-pravka-abzaca](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.6 с | [02-rasskazami-vybor-prinyat](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) [02-rasskazami-vybor-prinyat-ves](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat-ves.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.1 с | [03-glava-pokazana-rasskazami](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.2 с | [04-pdf-rasskazami](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-str-01](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.6 с | [06-glavoy-vernul](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) [06-glavoy-vernul-ves](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul-ves.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.1 с | [07-glava-snova-odnim-tekstom-pravka-cela](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) [07-glava-snova-odnim-tekstom-pravka-cela-ves](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela-ves.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.2 с | [08-pdf-glavoy](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-glavoy-ves](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy-ves.jpg) [08-pdf-str-01](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](android/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ❌ упал | 0.0 с |  | вокруг правки: её нет |

### ❌ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — Компьютер

Роль: соавтор · папка `desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 0.5 с | [01-pravka-abzaca](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.5 с | [02-rasskazami-vybor-prinyat](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.1 с | [03-glava-pokazana-rasskazami](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.1 с | [04-pdf-rasskazami](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-str-01](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.5 с | [06-glavoy-vernul](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.1 с | [07-glava-snova-odnim-tekstom-pravka-cela](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) [07-glava-snova-odnim-tekstom-pravka-cela-ves](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela-ves.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.1 с | [08-pdf-glavoy](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-glavoy-ves](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy-ves.jpg) [08-pdf-str-01](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](desktop/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ❌ упал | 0.0 с |  | вокруг правки: её нет |

### ❌ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 0.8 с | [01-pravka-abzaca](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.5 с | [02-rasskazami-vybor-prinyat](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) [02-rasskazami-vybor-prinyat-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat-ves.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.1 с | [03-glava-pokazana-rasskazami](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) [03-glava-pokazana-rasskazami-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami-ves.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.2 с | [04-pdf-rasskazami](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-rasskazami-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami-ves.jpg) [04-pdf-str-01](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.5 с | [06-glavoy-vernul](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) [06-glavoy-vernul-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul-ves.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.1 с | [07-glava-snova-odnim-tekstom-pravka-cela](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) [07-glava-snova-odnim-tekstom-pravka-cela-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela-ves.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.2 с | [08-pdf-glavoy](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-glavoy-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy-ves.jpg) [08-pdf-str-01](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ❌ упал | 0.0 с |  | вокруг правки: её нет |
