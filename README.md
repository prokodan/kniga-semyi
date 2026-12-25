# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51775972155
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon
- **Сценарий × устройство:** 177, прошло 157, не прошло 20

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| /admin/families: режимов версий нет; флаг «всем» выключается семье записью «!имя», «снять запрет» — снова включён | iphone | 1. Готовый тест упал | Test timeout of 480000ms exceeded. | iphone/b3-1-g10-admin-families-rezhimov-versiy/01-gotovyy-test-upal-upal.jpg |
| /start на en проходит до книги | iphone | 1. Готовый тест упал | Error: expect(locator).toBeVisible() failed Locator: getByRole('group', { name: '2. Languages and traditions' }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-g10-start-na-en-prohodit-do-knigi/01-gotovyy-test-upal-upal.jpg |
| /start v2: имя, название и год, набранные до гидрации, остаются; книга создаётся с ними | iphone | — | упал до первого шага или между шагами | iphone/b3-1-g6-start-v2-imya-nazvanie-i-god-n |
| /start: политика в той же вкладке → «Назад» → поля на месте; после создания книги — чисто | iphone | 1. Готовый тест упал | Test timeout of 480000ms exceeded. | iphone/b3-1-g6-start-politika-v-toy-zhe-vklad/01-gotovyy-test-upal-upal.jpg |
| #572: вопрос звучит хорошим голосом; без жеста — «▶ Прослушать вопрос»; старт записи глушит звук | iphone | 6. Готовый тест упал | Error: expect(received).toBe(expected) // Object.is equality Expected: true Received: false | iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/06-gotovyy-test-upal-upal.jpg |
| #593: Slow 3G, iPhone 390×844 — мостик + вопрос из библиотеки звучат синтезом; следующий вопрос — синтезом, браузер молчит | iphone | — | упал до первого шага или между шагами | iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos |
| #614 сказки в «Проверке глав и сказок»: план «Сказки 2.0» и результат проверки кода — только команде | iphone | 3. Готовый тест упал | Error: expect(locator).toBeVisible() failed Locator: getByText(/Планов прошло проверку кода: \d+ из \d+/) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-g14-614-skazki-v-proverke-glav-i-s/03-gotovyy-test-upal-upal.jpg |
| запись (только RU): закрыли вкладку посреди записи → запись цела; «Пропустить» не сбрасывает запись | iphone | 2. Готовый тест упал | Test timeout of 480000ms exceeded. | iphone/b3-1-g1-zapis-tol-ko-ru-zakryli-vkladk/02-gotovyy-test-upal-upal.jpg |
| запись (RU + KZ): закрыли вкладку посреди записи → запись цела; «Пропустить» не сбрасывает запись | iphone | 2. Готовый тест упал | Test timeout of 480000ms exceeded. | iphone/b3-1-g1-zapis-ru-kz-zakryli-vkladku-po/02-gotovyy-test-upal-upal.jpg |
| интервью «дедушки» от /start до «Слов внукам»: стена после «Корней» → демо-оплата → «Продолжить запись» | iphone | 2. Готовый тест упал | Test timeout of 720000ms exceeded. | iphone/b3-1-g2-interv-yu-dedushki-ot-start-do/02-gotovyy-test-upal-upal.jpg |
| книга только RU: без корейского в интерфейсе | iphone | 2. Готовый тест упал | Test timeout of 480000ms exceeded. | iphone/b3-1-g10-kniga-tol-ko-ru-bez-koreyskogo/02-gotovyy-test-upal-upal.jpg |
| книга RU + KZ: без корейского в интерфейсе | iphone | 2. Готовый тест упал | Test timeout of 480000ms exceeded. | iphone/b3-1-g10-kniga-ru-kz-bez-koreyskogo-v-i/02-gotovyy-test-upal-upal.jpg |
| книга RU + KZ: глава RU \| KZ из story_texts, без корейского | iphone | 2. Готовый тест упал | Test timeout of 480000ms exceeded. | iphone/b3-1-g9-kniga-ru-kz-glava-ru-kz-iz-sto/02-gotovyy-test-upal-upal.jpg |
| новая семья: старт → согласие → ответ → уточнение → глава RU \| KR → голос по QR | iphone | 1. Готовый тест упал | Test timeout of 480000ms exceeded. | iphone/b3-1-g1-novaya-sem-ya-start-soglasie-o/01-gotovyy-test-upal-upal.jpg |
| новый /start по ссылке АКНЦ: корё-сарам и RU + KR, имя по-корейски | iphone | 1. Готовый тест упал | Error: expect(locator).toHaveText(expected) failed Locator: getByTestId('start-summary') Expected: "Рассказ: по-русски, иногда на корё мар · Книга: русский и корейский" Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-g6-novyy-start-po-ssylke-aknc-kor/01-gotovyy-test-upal-upal.jpg |
| новый /start: три блока, строка-итог, название из имени | iphone | 1. Готовый тест упал | Error: expect(locator).toBeVisible() failed Locator: getByRole('group', { name: '2. Языки и традиции' }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-g6-novyy-start-tri-bloka-stroka-i/01-gotovyy-test-upal-upal.jpg |
| общая ссылка /start: ничего не отмечено → книга RU, страница семьи без корейского | iphone | 1. Готовый тест упал | Error: expect(locator).toHaveText(expected) failed Locator: getByTestId('start-summary') Expected: "Рассказ: по-русски · Книга: только русский" Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-g10-obschaya-ssylka-start-nichego/01-gotovyy-test-upal-upal.jpg |
| приглашение команды: билет вместо секрета; неверное — обычная форма без ошибки | iphone | 3. Готовый тест упал | Test timeout of 480000ms exceeded. | iphone/b3-1-g6-priglashenie-komandy-bilet-vme/03-gotovyy-test-upal-upal.jpg |
| ссылка центра АКНЦ: книга в центре, RU \| KR, баннер, код −15 %, первый ответ записан | iphone | 3. Готовый тест упал | Error: expect(locator).toHaveText(expected) failed Locator: getByTestId('start-summary') Expected: "Рассказ: по-русски, иногда на корё мар · Книга: русский и корейский" Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-g7-ssylka-centra-aknc-kniga-v-cen/03-gotovyy-test-upal-upal.jpg |
| RU + KR по ссылке АКНЦ: как было — снимки /start, /f, согласие | iphone | 1. Готовый тест упал | Error: expect(locator).toBeChecked() failed Locator: getByRole('checkbox', { name: 'Корё-сарам' }) Expected: checked Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-g10-ru-kr-po-ssylke-aknc-kak-bylo/01-gotovyy-test-upal-upal.jpg |

## Все шаги

### ✅ «Добавить язык»: галочка, поставленная до гидрации, включает оплату — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-dobavit-yazyk-galochka-postavl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: 'Согласен' }) | ✅ прошёл | 0.0 с |  | снимок не вышел: page.waitForLoadState: Timeout 10000ms exceeded. |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g11-dobavit-yazyk-galochka-postavl/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g11-dobavit-yazyk-galochka-postavl/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ «Живой диалог» и «Нас понимают?»: оценки реплик; запись — только с согласием — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/languages/en/phrases | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-languages-en-phra](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/02-ekran-pered-goto-admin-languages-en-phra.jpg) [02-ekran-pered-goto-admin-languages-en-phra-ves](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/02-ekran-pered-goto-admin-languages-en-phra-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('new-task-dialog-en') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-new-task-d](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/03-ekran-pered-click-getbytestid-new-task-d.jpg) [03-ekran-pered-click-getbytestid-new-task-d-ves](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/03-ekran-pered-click-getbytestid-new-task-d-ves.jpg) |  |
| 4 | Экран перед «goto» /admin/languages/en/asr | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-admin-languages-en-asr](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/04-ekran-pered-goto-admin-languages-en-asr.jpg) [04-ekran-pered-goto-admin-languages-en-asr-ves](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/04-ekran-pered-goto-admin-languages-en-asr-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('new-task-asr-en') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-new-task-a](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/05-ekran-pered-click-getbytestid-new-task-a.jpg) [05-ekran-pered-click-getbytestid-new-task-a-ves](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/05-ekran-pered-click-getbytestid-new-task-a-ves.jpg) |  |
| 6 | Экран перед «goto» /review/<ссылка> | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-review-ssylka](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/06-ekran-pered-goto-review-ssylka.jpg) [06-ekran-pered-goto-review-ssylka-ves](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/06-ekran-pered-goto-review-ssylka-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('n2-start') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-n2-start](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/07-ekran-pered-click-getbytestid-n2-start.jpg) |  |
| 8 | Экран перед «click» getByTestId('n2-natural-yes') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-n2-natural](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/08-ekran-pered-click-getbytestid-n2-natural.jpg) |  |
| 9 | Экран перед «click» getByTestId('n2-natural-yes') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-n2-natural](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/09-ekran-pered-click-getbytestid-n2-natural.jpg) [09-ekran-pered-click-getbytestid-n2-natural-ves](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/09-ekran-pered-click-getbytestid-n2-natural-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('n2-natural-yes') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-n2-natural](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/10-ekran-pered-click-getbytestid-n2-natural.jpg) [10-ekran-pered-click-getbytestid-n2-natural-ves](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/10-ekran-pered-click-getbytestid-n2-natural-ves.jpg) |  |
| 11 | Экран перед «click» getByTestId('n2-natural-yes') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-n2-natural](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/11-ekran-pered-click-getbytestid-n2-natural.jpg) [11-ekran-pered-click-getbytestid-n2-natural-ves](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/11-ekran-pered-click-getbytestid-n2-natural-ves.jpg) |  |
| 12 | Экран перед «click» getByTestId('n2-natural-yes') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-n2-natural](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/12-ekran-pered-click-getbytestid-n2-natural.jpg) [12-ekran-pered-click-getbytestid-n2-natural-ves](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/12-ekran-pered-click-getbytestid-n2-natural-ves.jpg) |  |
| 13 | Экран перед «goto» /review/<ссылка> | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-review-ssylka](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/13-ekran-pered-goto-review-ssylka.jpg) |  |
| 14 | Экран перед «click» getByTestId('n2-start') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-n2-start](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/14-ekran-pered-click-getbytestid-n2-start.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g13-zhivoy-dialog-i-nas-ponimayut/15-konec-gotovogo-testa.jpg) |  |

### ✅ «Книга: сравнение»: песочница → носитель с телефона выбирает версию → итог — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-g13-kniga-sravnenie-pesochnica-nos`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g13-kniga-sravnenie-pesochnica-nos/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/languages/sandbox?lang=en | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-languages-sandbox](iphone/b3-1-g13-kniga-sravnenie-pesochnica-nos/02-ekran-pered-goto-admin-languages-sandbox.jpg) [02-ekran-pered-goto-admin-languages-sandbox-ves](iphone/b3-1-g13-kniga-sravnenie-pesochnica-nos/02-ekran-pered-goto-admin-languages-sandbox-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('sandbox-send') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-sandbox-se](iphone/b3-1-g13-kniga-sravnenie-pesochnica-nos/03-ekran-pered-click-getbytestid-sandbox-se.jpg) [03-ekran-pered-click-getbytestid-sandbox-se-ves](iphone/b3-1-g13-kniga-sravnenie-pesochnica-nos/03-ekran-pered-click-getbytestid-sandbox-se-ves.jpg) |  |
| 4 | Экран перед «goto» /review/<ссылка> | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-review-ssylka](iphone/b3-1-g13-kniga-sravnenie-pesochnica-nos/04-ekran-pered-goto-review-ssylka.jpg) [04-ekran-pered-goto-review-ssylka-ves](iphone/b3-1-g13-kniga-sravnenie-pesochnica-nos/04-ekran-pered-goto-review-ssylka-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('n2-start') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-n2-start](iphone/b3-1-g13-kniga-sravnenie-pesochnica-nos/05-ekran-pered-click-getbytestid-n2-start.jpg) |  |
| 6 | Экран перед «click» getByTestId('n2-pick-a') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-n2-pick-a](iphone/b3-1-g13-kniga-sravnenie-pesochnica-nos/06-ekran-pered-click-getbytestid-n2-pick-a.jpg) [06-ekran-pered-click-getbytestid-n2-pick-a-ves](iphone/b3-1-g13-kniga-sravnenie-pesochnica-nos/06-ekran-pered-click-getbytestid-n2-pick-a-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g13-kniga-sravnenie-pesochnica-nos/07-konec-gotovogo-testa.jpg) |  |

### ✅ «Оставить как есть» закрывает вопрос, «Вернуть вопрос» — возвращает — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('facts').getByTestId('fact-conflict').locator('s | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-facts-getb](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/01-ekran-pered-click-getbytestid-facts-getb.jpg) [01-ekran-pered-click-getbytestid-facts-getb-ves](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/01-ekran-pered-click-getbytestid-facts-getb-ves.jpg) |  |
| 2 | Экран перед «goto» /book/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-book](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/02-ekran-pered-goto-book.jpg) [02-ekran-pered-goto-book-ves](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/02-ekran-pered-goto-book-ves.jpg) |  |
| 3 | Экран перед «goto» /f/…/decisions | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-f-decisions](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/03-ekran-pered-goto-f-decisions.jpg) [03-ekran-pered-goto-f-decisions-ves](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/03-ekran-pered-goto-f-decisions-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('decisions-page').locator('details').filter({ ha | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-decisions](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/04-ekran-pered-click-getbytestid-decisions.jpg) [04-ekran-pered-click-getbytestid-decisions-ves](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/04-ekran-pered-click-getbytestid-decisions-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('decisions-page').locator('details').filter({ ha | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-decisions](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/05-ekran-pered-click-getbytestid-decisions.jpg) [05-ekran-pered-click-getbytestid-decisions-ves](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/05-ekran-pered-click-getbytestid-decisions-ves.jpg) |  |
| 6 | Экран перед «goto» /book/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-book](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/06-ekran-pered-goto-book.jpg) [06-ekran-pered-goto-book-ves](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/06-ekran-pered-goto-book-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g9-ostavit-kak-est-zakryvaet-vopr/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ «Позже» на /start → на странице книги «Сделать меня владельцем» → кабинет — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('owner-banner-claim').getByRole('link', { name:  | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-owner-bann](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/04-ekran-pered-click-getbytestid-owner-bann.jpg) [04-ekran-pered-click-getbytestid-owner-bann-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/04-ekran-pered-click-getbytestid-owner-bann-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/05-ekran-pered-click-getbytestid-auth-send.jpg) [05-ekran-pered-click-getbytestid-auth-send-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/05-ekran-pered-click-getbytestid-auth-send-ves.jpg) |  |
| 6 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/06-ekran-pered-goto-f.jpg) [06-ekran-pered-goto-f-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/06-ekran-pered-goto-f-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g7-pozzhe-na-start-na-stranice-kn/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ «Покупки»: чек отправлен; повтор сразу — «Чек уже отправлен, проверьте почту и папку «Спам»» — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-pokupki-chek-otpravlen-povtor`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account/orders | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account-orders](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/03-ekran-pered-goto-account-orders.jpg) [03-ekran-pered-goto-account-orders-ves](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/03-ekran-pered-goto-account-orders-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('orders-row').filter({ hasText: 'Чек дважды ipho | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-orders-row](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/04-ekran-pered-click-getbytestid-orders-row.jpg) [04-ekran-pered-click-getbytestid-orders-row-ves](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/04-ekran-pered-click-getbytestid-orders-row-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('orders-row').filter({ hasText: 'Чек дважды ipho | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-orders-row](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/05-ekran-pered-click-getbytestid-orders-row.jpg) [05-ekran-pered-click-getbytestid-orders-row-ves](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/05-ekran-pered-click-getbytestid-orders-row-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/b3-1-g7-pokupki-chek-otpravlen-povtor/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ «Рецепт семьи»: приглашение → вопросы голосом → карточка → пункт оглавления (390 / 768) — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g5-recept-sem-i-priglashenie-vopr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('recipe-begin') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-recipe-beg](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/01-ekran-pered-click-getbytestid-recipe-beg.jpg) |  |
| 2 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [02-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/02-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 3 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/03-ekran-pered-setinputfiles-locator-input.jpg) [03-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/03-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 4 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [04-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/04-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/05-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 6 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [06-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/06-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 7 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [07-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/07-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 8 | Экран перед «click» getByTestId('recipe-to-book') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-recipe-to](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/08-ekran-pered-click-getbytestid-recipe-to.jpg) [08-ekran-pered-click-getbytestid-recipe-to-ves](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/08-ekran-pered-click-getbytestid-recipe-to-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('toc-recipes') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-toc-recipe](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/09-ekran-pered-click-getbytestid-toc-recipe.jpg) [09-ekran-pered-click-getbytestid-toc-recipe-ves](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/09-ekran-pered-click-getbytestid-toc-recipe-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('recipe-hide') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-recipe-hid](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/10-ekran-pered-click-getbytestid-recipe-hid.jpg) [10-ekran-pered-click-getbytestid-recipe-hid-ves](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/10-ekran-pered-click-getbytestid-recipe-hid-ves.jpg) |  |
| 11 | Экран перед «goto» /f/…/recipes | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-f-recipes](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/11-ekran-pered-goto-f-recipes.jpg) [11-ekran-pered-goto-f-recipes-ves](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/11-ekran-pered-goto-f-recipes-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g5-recept-sem-i-priglashenie-vopr/12-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ «Решения»: расхождение года 1940 → 1941, «Как в рассказе» — анкета по рассказу; «Как показывать главы» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-resheniya-rashozhdenie-goda-19`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('tile-decisions') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-tile-decis](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/01-ekran-pered-click-getbytestid-tile-decis.jpg) [01-ekran-pered-click-getbytestid-tile-decis-ves](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/01-ekran-pered-click-getbytestid-tile-decis-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('fact-profile').locator('summary') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-fact-profi](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/02-ekran-pered-click-getbytestid-fact-profi.jpg) |  |
| 3 | Экран перед «click» locator('[data-testid="view-choice"][data-block="roots"]').l | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-testid-vi](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/03-ekran-pered-click-locator-data-testid-vi.jpg) [03-ekran-pered-click-locator-data-testid-vi-ves](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/03-ekran-pered-click-locator-data-testid-vi-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('fact-profile').getByRole('button', { name: 'Как | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-fact-profi](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/04-ekran-pered-click-getbytestid-fact-profi.jpg) [04-ekran-pered-click-getbytestid-fact-profi-ves](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/04-ekran-pered-click-getbytestid-fact-profi-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ «Решения»: три вопроса со счётчиком, рецепт словами рассказчика, «Как показывать главы» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-resheniya-tri-voprosa-so-schet`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('tile-decisions') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-tile-decis](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/01-ekran-pered-click-getbytestid-tile-decis.jpg) [01-ekran-pered-click-getbytestid-tile-decis-ves](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/01-ekran-pered-click-getbytestid-tile-decis-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('decisions-page').getByTestId('fact-conflict').l | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-decisions](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/02-ekran-pered-click-getbytestid-decisions.jpg) [02-ekran-pered-click-getbytestid-decisions-ves](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/02-ekran-pered-click-getbytestid-decisions-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('decisions-page').getByTestId('fact-unclear').lo | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-decisions](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/03-ekran-pered-click-getbytestid-decisions.jpg) [03-ekran-pered-click-getbytestid-decisions-ves](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/03-ekran-pered-click-getbytestid-decisions-ves.jpg) |  |
| 4 | Экран перед «click» locator('[data-testid="view-choice"][data-block="roots"]').l | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-data-testid-vi](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/04-ekran-pered-click-locator-data-testid-vi.jpg) [04-ekran-pered-click-locator-data-testid-vi-ves](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/04-ekran-pered-click-locator-data-testid-vi-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ «Сегодня» → «Тестовые инструменты»: «Собрать заново» спрашивает и пересобирает тестовую семью — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-g14-segodnya-testovye-instrumenty`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-segodnya-testovye-instrumenty/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByTestId('admin-menu').locator('summary') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-admin-menu](iphone/b3-1-g14-segodnya-testovye-instrumenty/02-ekran-pered-click-getbytestid-admin-menu.jpg) [02-ekran-pered-click-getbytestid-admin-menu-ves](iphone/b3-1-g14-segodnya-testovye-instrumenty/02-ekran-pered-click-getbytestid-admin-menu-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('tools-reset').locator('summary') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-tools-rese](iphone/b3-1-g14-segodnya-testovye-instrumenty/03-ekran-pered-click-getbytestid-tools-rese.jpg) [03-ekran-pered-click-getbytestid-tools-rese-ves](iphone/b3-1-g14-segodnya-testovye-instrumenty/03-ekran-pered-click-getbytestid-tools-rese-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g14-segodnya-testovye-instrumenty/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b3-1-g14-segodnya-testovye-instrumenty/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ «Сообщить о проблеме»: строка в feedback (админка «Операции») и событие, без текста в боте — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-soobschit-o-probleme-stroka-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('feedback-open') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-feedback-o](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/01-ekran-pered-click-getbytestid-feedback-o.jpg) [01-ekran-pered-click-getbytestid-feedback-o-ves](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/01-ekran-pered-click-getbytestid-feedback-o-ves.jpg) |  |
| 2 | Экран перед «check» getByRole('radio', { name: 'Не открывается или зависает' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbyrole-radio-name-n](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/02-ekran-pered-check-getbyrole-radio-name-n.jpg) [02-ekran-pered-check-getbyrole-radio-name-n-ves](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/02-ekran-pered-check-getbyrole-radio-name-n-ves.jpg) |  |
| 3 | Экран перед «goto» /admin/feedback | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin-feedback](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/03-ekran-pered-goto-admin-feedback.jpg) [03-ekran-pered-goto-admin-feedback-ves](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/03-ekran-pered-goto-admin-feedback-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «goto» /admin/feedback | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-admin-feedback](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/05-ekran-pered-goto-admin-feedback.jpg) [05-ekran-pered-goto-admin-feedback-ves](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/05-ekran-pered-goto-admin-feedback-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b3-1-g7-soobschit-o-probleme-stroka-v/06-konec-gotovogo-testa.jpg) |  |

### ✅ «Языки»: матрица, слой с воротами, «Решения» — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-g13-yazyki-matrica-sloy-s-vorotami`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g13-yazyki-matrica-sloy-s-vorotami/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/languages | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-languages](iphone/b3-1-g13-yazyki-matrica-sloy-s-vorotami/02-ekran-pered-goto-admin-languages.jpg) [02-ekran-pered-goto-admin-languages-ves](iphone/b3-1-g13-yazyki-matrica-sloy-s-vorotami/02-ekran-pered-goto-admin-languages-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-cell="ko-story_book"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-cell-ko-s](iphone/b3-1-g13-yazyki-matrica-sloy-s-vorotami/03-ekran-pered-click-locator-data-cell-ko-s.jpg) [03-ekran-pered-click-locator-data-cell-ko-s-ves](iphone/b3-1-g13-yazyki-matrica-sloy-s-vorotami/03-ekran-pered-click-locator-data-cell-ko-s-ves.jpg) |  |
| 4 | Экран перед «goto» /admin/languages/decisions | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-admin-languages-decisio](iphone/b3-1-g13-yazyki-matrica-sloy-s-vorotami/04-ekran-pered-goto-admin-languages-decisio.jpg) [04-ekran-pered-goto-admin-languages-decisio-ves](iphone/b3-1-g13-yazyki-matrica-sloy-s-vorotami/04-ekran-pered-goto-admin-languages-decisio-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g13-yazyki-matrica-sloy-s-vorotami/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g13-yazyki-matrica-sloy-s-vorotami/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ /admin/ai: расход и провайдеры в mock — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-g14-admin-ai-rashod-i-provaydery-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /admin | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-admin](iphone/b3-1-g14-admin-ai-rashod-i-provaydery-v/01-ekran-pered-goto-admin.jpg) |  |
| 2 | Экран перед «goto» /admin/ai | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-ai](iphone/b3-1-g14-admin-ai-rashod-i-provaydery-v/02-ekran-pered-goto-admin-ai.jpg) [02-ekran-pered-goto-admin-ai-ves](iphone/b3-1-g14-admin-ai-rashod-i-provaydery-v/02-ekran-pered-goto-admin-ai-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g14-admin-ai-rashod-i-provaydery-v/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g14-admin-ai-rashod-i-provaydery-v/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ /admin/families: все семьи, главы, книга, цена; демо — по имени и со ссылками (#201, А1е) — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-g14-admin-families-vse-sem-i-glavy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-admin-families-vse-sem-i-glavy/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByTestId('admin-menu').locator('summary') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-admin-menu](iphone/b3-1-g14-admin-families-vse-sem-i-glavy/02-ekran-pered-click-getbytestid-admin-menu.jpg) [02-ekran-pered-click-getbytestid-admin-menu-ves](iphone/b3-1-g14-admin-families-vse-sem-i-glavy/02-ekran-pered-click-getbytestid-admin-menu-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('navigation', { name: 'Источник семьи' }).getByRol | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-navigation-n](iphone/b3-1-g14-admin-families-vse-sem-i-glavy/03-ekran-pered-click-getbyrole-navigation-n.jpg) [03-ekran-pered-click-getbyrole-navigation-n-ves](iphone/b3-1-g14-admin-families-vse-sem-i-glavy/03-ekran-pered-click-getbyrole-navigation-n-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g14-admin-families-vse-sem-i-glavy/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b3-1-g14-admin-families-vse-sem-i-glavy/04-konec-gotovogo-testa-ves.jpg) |  |

### ❌ /admin/families: режимов версий нет; флаг «всем» выключается семье записью «!имя», «снять запрет» — снова включён — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-admin-families-rezhimov-versiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g10-admin-families-rezhimov-versiy/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g10-admin-families-rezhimov-versiy/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ /admin/voice: без выбора моделей — основная база и диктор аудиокниги; путь синтеза, библиотека, произношение — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-admin-voice-bez-vybora-modeley`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-admin-voice-bez-vybora-modeley/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice](iphone/b3-1-g12-admin-voice-bez-vybora-modeley/02-ekran-pered-goto-admin-voice.jpg) [02-ekran-pered-goto-admin-voice-ves](iphone/b3-1-g12-admin-voice-bez-vybora-modeley/02-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g12-admin-voice-bez-vybora-modeley/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g12-admin-voice-bez-vybora-modeley/03-konec-gotovogo-testa-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |

### ✅ /book и PDF: рецепт на двух языках; «Не печатать в книге» убирает его, «Печатать в книге» — возвращает — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/…/decisions | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f-decisions](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/01-ekran-pered-goto-f-decisions.jpg) [01-ekran-pered-goto-f-decisions-ves](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/01-ekran-pered-goto-f-decisions-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('decision-recipe').getByRole('button', { name: ' | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-decision-r](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/02-ekran-pered-click-getbytestid-decision-r.jpg) [02-ekran-pered-click-getbytestid-decision-r-ves](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/02-ekran-pered-click-getbytestid-decision-r-ves.jpg) |  |
| 3 | Экран перед «goto» /book/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-book](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/03-ekran-pered-goto-book.jpg) [03-ekran-pered-goto-book-ves](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/03-ekran-pered-goto-book-ves.jpg) |  |
| 4 | Экран перед «goto» /f/…/decisions | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f-decisions](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/04-ekran-pered-goto-f-decisions.jpg) [04-ekran-pered-goto-f-decisions-ves](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/04-ekran-pered-goto-f-decisions-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('decision-recipe').getByRole('button', { name: ' | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-decision-r](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/05-ekran-pered-click-getbytestid-decision-r.jpg) [05-ekran-pered-click-getbytestid-decision-r-ves](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/05-ekran-pered-click-getbytestid-decision-r-ves.jpg) |  |
| 6 | Экран перед «goto» /book/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-book](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/06-ekran-pered-goto-book.jpg) [06-ekran-pered-goto-book-ves](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/06-ekran-pered-goto-book-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g9-book-i-pdf-recept-na-dvuh-yazy/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ /design-v3: компоненты на тёмном и светлом, медная кнопка, свои шрифты, ≥ 48 px, без прокрутки вбок — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-design-v3-komponenty-na-temnom`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-design-v3-komponenty-na-temnom/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-design-v3-komponenty-na-temnom/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ /legal/consent: короткий текст, версия и «Назад» на страницу, откуда пришли — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-legal-consent-korotkiy-tekst-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /legal/consent?from=%2Fstart | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-legal-consent-from-2fst](iphone/b3-1-g6-legal-consent-korotkiy-tekst-v/01-ekran-pered-goto-legal-consent-from-2fst.jpg) [01-ekran-pered-goto-legal-consent-from-2fst-ves](iphone/b3-1-g6-legal-consent-korotkiy-tekst-v/01-ekran-pered-goto-legal-consent-from-2fst-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: '← Назад' }).first() | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-legal-consent-korotkiy-tekst-v/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-legal-consent-korotkiy-tekst-v/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-legal-consent-korotkiy-tekst-v/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-legal-consent-korotkiy-tekst-v/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ /listen v3: тёмный экран, кнопка голоса ≥ 72 px, без шрифта интерфейса — 390 / 768 / 1440 — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-record](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/04-ekran-pered-goto-record.jpg) [04-ekran-pered-goto-record-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/04-ekran-pered-goto-record-ves.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/05-ekran-pered-setinputfiles-locator-input.jpg) [05-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/05-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «goto» /f/…/chapter/roots | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-f-chapter-roots](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/07-ekran-pered-goto-f-chapter-roots.jpg) [07-ekran-pered-goto-f-chapter-roots-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/07-ekran-pered-goto-f-chapter-roots-ves.jpg) |  |
| 8 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [08-ekran-pered-reload-object-object](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/08-ekran-pered-reload-object-object.jpg) |  |
| 9 | Экран перед «click» locator('main a[href^="/chapter/"]').first() | ✅ прошёл | 0.0 с | [09-ekran-pered-click-locator-main-a-href-ch](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/09-ekran-pered-click-locator-main-a-href-ch.jpg) [09-ekran-pered-click-locator-main-a-href-ch-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/09-ekran-pered-click-locator-main-a-href-ch-ves.jpg) |  |
| 10 | Экран перед «goto» http://localhost:3000/listen/<ссылка> | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-http-localhost-3000-lis](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/10-ekran-pered-goto-http-localhost-3000-lis.jpg) [10-ekran-pered-goto-http-localhost-3000-lis-ves](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/10-ekran-pered-goto-http-localhost-3000-lis-ves.jpg) |  |
| 11 | Экран перед «goto» http://localhost:3000/listen/<ссылка> | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-http-localhost-3000-lis](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/11-ekran-pered-goto-http-localhost-3000-lis.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g3-listen-v3-temnyy-ekran-knopka/12-konec-gotovogo-testa.jpg) |  |

### ❌ /start на en проходит до книги — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-start-na-en-prohodit-do-knigi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g10-start-na-en-prohodit-do-knigi/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g10-start-na-en-prohodit-do-knigi/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ /start с почтой: код сразу после создания → владелец; гостевая ссылка работает и видит «появился владелец» — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/03-ekran-pered-goto-account.jpg) [03-ekran-pered-goto-account-ves](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/03-ekran-pered-goto-account-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('account-books').getByRole('link', { name: 'Откр | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-account-bo](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/04-ekran-pered-click-getbytestid-account-bo.jpg) [04-ekran-pered-click-getbytestid-account-bo-ves](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/04-ekran-pered-click-getbytestid-account-bo-ves.jpg) |  |
| 5 | Экран перед «goto» /account/claim/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-account-claim](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/05-ekran-pered-goto-account-claim.jpg) [05-ekran-pered-goto-account-claim-ves](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/05-ekran-pered-goto-account-claim-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/b3-1-g7-start-s-pochtoy-kod-srazu-posl/06-konec-gotovogo-testa-ves.jpg) |  |

### ⏱ /start v2: имя, название и год, набранные до гидрации, остаются; книга создаётся с ними — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-start-v2-imya-nazvanie-i-god-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ /start: без галочки нельзя, политика поверх формы, с галочкой — книга и запись без голосового согласия — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-start-bez-galochki-nel-zya-pol`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('link', { name: 'Политикой конфиденциальности' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-link-name-po](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/01-ekran-pered-click-getbyrole-link-name-po.jpg) [01-ekran-pered-click-getbyrole-link-name-po-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/01-ekran-pered-click-getbyrole-link-name-po-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: '← Назад' }).first() | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [03-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/03-ekran-pered-check-getbyrole-checkbox-nam.jpg) [03-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/03-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/04-ekran-pered-click-getbytestid-start-emai.jpg) [04-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/04-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [06-ekran-pered-reload-object-object](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/06-ekran-pered-reload-object-object.jpg) [06-ekran-pered-reload-object-object-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/06-ekran-pered-reload-object-object-ves.jpg) |  |
| 7 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [07-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/07-ekran-pered-setinputfiles-locator-input.jpg) [07-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/07-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/08-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ❌ /start: политика в той же вкладке → «Назад» → поля на месте; после создания книги — чисто — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-start-politika-v-toy-zhe-vklad`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g6-start-politika-v-toy-zhe-vklad/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-start-politika-v-toy-zhe-vklad/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ #1709 книга готова: «Кого запишем следующим?», «Позже»; скидку обещаем только тому, кто её получит — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-f](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/03-ekran-pered-goto-f.jpg) [03-ekran-pered-goto-f-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/03-ekran-pered-goto-f-ves.jpg) |  |
| 4 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/04-ekran-pered-goto-f.jpg) [04-ekran-pered-goto-f-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/04-ekran-pered-goto-f-ves.jpg) |  |
| 5 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/05-ekran-pered-goto-f.jpg) [05-ekran-pered-goto-f-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/05-ekran-pered-goto-f-ves.jpg) |  |
| 6 | Экран перед «goto» /start?country=KZ&from=… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-start-country-kz-from](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/06-ekran-pered-goto-start-country-kz-from.jpg) [06-ekran-pered-goto-start-country-kz-from-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/06-ekran-pered-goto-start-country-kz-from-ves.jpg) |  |
| 7 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-f](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/07-ekran-pered-goto-f.jpg) [07-ekran-pered-goto-f-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/07-ekran-pered-goto-f-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('next-book-later') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-next-book](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/08-ekran-pered-click-getbytestid-next-book.jpg) [08-ekran-pered-click-getbytestid-next-book-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/08-ekran-pered-click-getbytestid-next-book-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g12-1709-kniga-gotova-kogo-zapishe/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #2004: сервер отвечает 3 секунды — полоска сверху видна сразу, на новой странице её нет — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-2004-server-otvechaet-3-sekund`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('continue-record') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-continue-r](iphone/b3-1-g9-2004-server-otvechaet-3-sekund/01-ekran-pered-click-getbytestid-continue-r.jpg) [01-ekran-pered-click-getbytestid-continue-r-ves](iphone/b3-1-g9-2004-server-otvechaet-3-sekund/01-ekran-pered-click-getbytestid-continue-r-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g9-2004-server-otvechaet-3-sekund/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g9-2004-server-otvechaet-3-sekund/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #329 п. 2 по шагам: «Собрать без ответа» → правка главы → ответ на висящее уточнение → плашка «Есть новое дополнение» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [06-ekran-pered-reload-object-object](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/06-ekran-pered-reload-object-object.jpg) [06-ekran-pered-reload-object-object-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/06-ekran-pered-reload-object-object-ves.jpg) |  |
| 7 | Экран перед «goto» /chapter/<ссылка>?token=… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-chapter-ssylka-token](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/07-ekran-pered-goto-chapter-ssylka-token.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Собрать без ответа' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('link', { name: /Исправить имена и даты/ }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-link-name-is](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/09-ekran-pered-click-getbyrole-link-name-is.jpg) [09-ekran-pered-click-getbyrole-link-name-is-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/09-ekran-pered-click-getbyrole-link-name-is-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Сохранить', exact: true }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: 'Да, сохранить' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [12-ekran-pered-reload-object-object](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/12-ekran-pered-reload-object-object.jpg) [12-ekran-pered-reload-object-object-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/12-ekran-pered-reload-object-object-ves.jpg) |  |
| 13 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [13-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/13-ekran-pered-setinputfiles-locator-input.jpg) [13-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/13-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 14 | Экран перед «goto» /chapter/<ссылка>?token=… | ✅ прошёл | 0.0 с | [14-ekran-pered-goto-chapter-ssylka-token](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/14-ekran-pered-goto-chapter-ssylka-token.jpg) [14-ekran-pered-goto-chapter-ssylka-token-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/14-ekran-pered-goto-chapter-ssylka-token-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/b3-1-g2-329-p-2-po-shagam-sobrat-bez-o/15-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ #413: глава ждёт уточнения — объяснение и «Ответить»; другое устройство продолжает с уточнения; дальше — следующий вопрос — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [06-ekran-pered-reload-object-object](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/06-ekran-pered-reload-object-object.jpg) [06-ekran-pered-reload-object-object-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/06-ekran-pered-reload-object-object-ves.jpg) |  |
| 7 | Экран перед «goto» /chapter/<ссылка>?token=… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-chapter-ssylka-token](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/07-ekran-pered-goto-chapter-ssylka-token.jpg) |  |
| 8 | Экран перед «click» getByRole('link', { name: 'Ответить' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-link-name-ot](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/08-ekran-pered-click-getbyrole-link-name-ot.jpg) [08-ekran-pered-click-getbyrole-link-name-ot-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/08-ekran-pered-click-getbyrole-link-name-ot-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: '▶ Прослушать вопрос' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('note', { name: 'Подсказка про микрофон' }).getByR | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-note-name-po](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/10-ekran-pered-click-getbyrole-note-name-po.jpg) [10-ekran-pered-click-getbyrole-note-name-po-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/10-ekran-pered-click-getbyrole-note-name-po-ves.jpg) |  |
| 11 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [11-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/11-ekran-pered-setinputfiles-locator-input.jpg) [11-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/11-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 12 | Экран перед «goto» /chapter/<ссылка>?token=… | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-chapter-ssylka-token](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/12-ekran-pered-goto-chapter-ssylka-token.jpg) [12-ekran-pered-goto-chapter-ssylka-token-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/12-ekran-pered-goto-chapter-ssylka-token-ves.jpg) |  |
| 13 | Конец готового теста | ✅ прошёл | 0.0 с | [13-konec-gotovogo-testa](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/13-konec-gotovogo-testa.jpg) [13-konec-gotovogo-testa-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/13-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ #436: раздел пройден → «Посмотреть главу «Корни»» → страница раздела «Корни» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-436-razdel-proyden-posmotret-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('link', { name: 'Посмотреть главу «Корни»' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-link-name-po](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/11-ekran-pered-click-getbyrole-link-name-po.jpg) [11-ekran-pered-click-getbyrole-link-name-po-ves](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/11-ekran-pered-click-getbyrole-link-name-po-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](iphone/b3-1-g9-436-razdel-proyden-posmotret-g/12-konec-gotovogo-testa-ves.jpg) | кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |

### ✅ #447 сборщик глав: шаги /api/cron/assemble пишут book_chapters, /admin/chapters показывает итог — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-g14-447-sborschik-glav-shagi-api-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-447-sborschik-glav-shagi-api-c/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByTestId('admin-menu').locator('summary') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-admin-menu](iphone/b3-1-g14-447-sborschik-glav-shagi-api-c/02-ekran-pered-click-getbytestid-admin-menu.jpg) [02-ekran-pered-click-getbytestid-admin-menu-ves](iphone/b3-1-g14-447-sborschik-glav-shagi-api-c/02-ekran-pered-click-getbytestid-admin-menu-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g14-447-sborschik-glav-shagi-api-c/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g14-447-sborschik-glav-shagi-api-c/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #464 / #497 «Собрать главы семьи сейчас»: кнопка /admin/chapters запускает все разделы семьи тем же путём, что таймер — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-g14-464-497-sobrat-glavy-sem-i-sey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-464-497-sobrat-glavy-sem-i-sey/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/chapters | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-chapters](iphone/b3-1-g14-464-497-sobrat-glavy-sem-i-sey/02-ekran-pered-goto-admin-chapters.jpg) [02-ekran-pered-goto-admin-chapters-ves](iphone/b3-1-g14-464-497-sobrat-glavy-sem-i-sey/02-ekran-pered-goto-admin-chapters-ves.jpg) |  |
| 3 | Экран перед «selectOption» 0de30000… | ✅ прошёл | 0.0 с | [03-ekran-pered-selectoption-0de30000](iphone/b3-1-g14-464-497-sobrat-glavy-sem-i-sey/03-ekran-pered-selectoption-0de30000.jpg) [03-ekran-pered-selectoption-0de30000-ves](iphone/b3-1-g14-464-497-sobrat-glavy-sem-i-sey/03-ekran-pered-selectoption-0de30000-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g14-464-497-sobrat-glavy-sem-i-sey/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g14-464-497-sobrat-glavy-sem-i-sey/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g14-464-497-sobrat-glavy-sem-i-sey/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g14-464-497-sobrat-glavy-sem-i-sey/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #556: «Продолжить запись» после оплаты — нажатие разблокирует звук, первый вопрос звучит сам, без «▶» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «goto» /checkout/…?from=record | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-checkout-from-record](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/05-ekran-pered-goto-checkout-from-record.jpg) [05-ekran-pered-goto-checkout-from-record-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/05-ekran-pered-goto-checkout-from-record-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('link', { name: 'Продолжить запись' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-link-name-pr](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/07-ekran-pered-click-getbyrole-link-name-pr.jpg) |  |
| 8 | Экран перед «goto» /checkout/…?from=record | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-checkout-from-record](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/08-ekran-pered-goto-checkout-from-record.jpg) [08-ekran-pered-goto-checkout-from-record-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/08-ekran-pered-goto-checkout-from-record-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('link', { name: 'Продолжить запись' }).first() | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-link-name-pr](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/09-ekran-pered-click-getbyrole-link-name-pr.jpg) [09-ekran-pered-click-getbyrole-link-name-pr-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/09-ekran-pered-click-getbyrole-link-name-pr-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/10-konec-gotovogo-testa.jpg) [10-konec-gotovogo-testa-ves](iphone/b3-1-g12-556-prodolzhit-zapis-posle-opl/10-konec-gotovogo-testa-ves.jpg) |  |

### ❌ #572: вопрос звучит хорошим голосом; без жеста — «▶ Прослушать вопрос»; старт записи глушит звук — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: '▶ Прослушать вопрос' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Готовый тест упал | ❌ упал | 0.0 с | [06-gotovyy-test-upal-upal](iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/06-gotovyy-test-upal-upal.jpg) [06-gotovyy-test-upal-upal-ves](iphone/b3-1-g12-572-vopros-zvuchit-horoshim-go/06-gotovyy-test-upal-upal-ves.jpg) |  |

### ⏱ #593: Slow 3G, iPhone 390×844 — мостик + вопрос из библиотеки звучат синтезом; следующий вопрос — синтезом, браузер молчит — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/voice | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-voice](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/02-ekran-pered-goto-admin-voice.jpg) [02-ekran-pered-goto-admin-voice-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/02-ekran-pered-goto-admin-voice-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: /Запустить на сервере\|Продолжить | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-593-slow-3g-iphone-390-844-mos/03-ekran-pered-click-getbyrole-button-name-ves.jpg) | прокрутка вбок на 19 px: «Голос вопросов», «3 — полная библиотека1 — чтобы зазвучали» |

### ❌ #614 сказки в «Проверке глав и сказок»: план «Сказки 2.0» и результат проверки кода — только команде — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-g14-614-skazki-v-proverke-glav-i-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-614-skazki-v-proverke-glav-i-s/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/tales | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-tales](iphone/b3-1-g14-614-skazki-v-proverke-glav-i-s/02-ekran-pered-goto-admin-tales.jpg) [02-ekran-pered-goto-admin-tales-ves](iphone/b3-1-g14-614-skazki-v-proverke-glav-i-s/02-ekran-pered-goto-admin-tales-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](iphone/b3-1-g14-614-skazki-v-proverke-glav-i-s/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](iphone/b3-1-g14-614-skazki-v-proverke-glav-i-s/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ А1б: ссылка семьи только хэшем; «Перевыпустить ссылку» → новая один раз, старая «устарела», access_log — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-g14-a1b-ssylka-sem-i-tol-ko-heshem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /admin | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-admin](iphone/b3-1-g14-a1b-ssylka-sem-i-tol-ko-heshem/01-ekran-pered-goto-admin.jpg) [01-ekran-pered-goto-admin-ves](iphone/b3-1-g14-a1b-ssylka-sem-i-tol-ko-heshem/01-ekran-pered-goto-admin-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-a1b-ssylka-sem-i-tol-ko-heshem/02-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 3 | Экран перед «goto» /admin/families?source=family | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin-families-source-f](iphone/b3-1-g14-a1b-ssylka-sem-i-tol-ko-heshem/03-ekran-pered-goto-admin-families-source-f.jpg) [03-ekran-pered-goto-admin-families-source-f-ves](iphone/b3-1-g14-a1b-ssylka-sem-i-tol-ko-heshem/03-ekran-pered-goto-admin-families-source-f-ves.jpg) |  |
| 4 | Экран перед «click» locator('[data-family="b7e69c7b…" | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-data-family-b7](iphone/b3-1-g14-a1b-ssylka-sem-i-tol-ko-heshem/04-ekran-pered-click-locator-data-family-b7.jpg) [04-ekran-pered-click-locator-data-family-b7-ves](iphone/b3-1-g14-a1b-ssylka-sem-i-tol-ko-heshem/04-ekran-pered-click-locator-data-family-b7-ves.jpg) |  |
| 5 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-record](iphone/b3-1-g14-a1b-ssylka-sem-i-tol-ko-heshem/05-ekran-pered-goto-record.jpg) |  |
| 6 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f](iphone/b3-1-g14-a1b-ssylka-sem-i-tol-ko-heshem/06-ekran-pered-goto-f.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g14-a1b-ssylka-sem-i-tol-ko-heshem/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g14-a1b-ssylka-sem-i-tol-ko-heshem/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ А1е: /admin без имён и ссылок — псевдоним; «Показать данные семьи» с причиной → access_log, имя и ссылки на 15 мин — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-g14-a1e-admin-bez-imen-i-ssylok-ps`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-a1e-admin-bez-imen-i-ssylok-ps/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/families?source=family | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-families-source-f](iphone/b3-1-g14-a1e-admin-bez-imen-i-ssylok-ps/02-ekran-pered-goto-admin-families-source-f.jpg) [02-ekran-pered-goto-admin-families-source-f-ves](iphone/b3-1-g14-a1e-admin-bez-imen-i-ssylok-ps/02-ekran-pered-goto-admin-families-source-f-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-family="3415a151…" | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-family-34](iphone/b3-1-g14-a1e-admin-bez-imen-i-ssylok-ps/03-ekran-pered-click-locator-data-family-34.jpg) [03-ekran-pered-click-locator-data-family-34-ves](iphone/b3-1-g14-a1e-admin-bez-imen-i-ssylok-ps/03-ekran-pered-click-locator-data-family-34-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Скрыть сейчас' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-a1e-admin-bez-imen-i-ssylok-ps/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g14-a1e-admin-bez-imen-i-ssylok-ps/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g14-a1e-admin-bez-imen-i-ssylok-ps/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g14-a1e-admin-bez-imen-i-ssylok-ps/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ А5: традиции предлагаем по языку рассказа и стране, но не включаем сами · 820 — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «goto» /start?country=KZ&spoken=tr | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-start-country-kz-spoken](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/02-ekran-pered-goto-start-country-kz-spoken.jpg) [02-ekran-pered-goto-start-country-kz-spoken-ves](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/02-ekran-pered-goto-start-country-kz-spoken-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/03-ekran-pered-click-getbytestid-start-fit.jpg) [03-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/03-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 4 | Экран перед «goto» /start?country=KZ&spoken=uk | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-start-country-kz-spoken](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/04-ekran-pered-goto-start-country-kz-spoken.jpg) [04-ekran-pered-goto-start-country-kz-spoken-ves](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/04-ekran-pered-goto-start-country-kz-spoken-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/05-ekran-pered-click-getbytestid-start-fit.jpg) [05-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/05-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 6 | Экран перед «goto» /start?country=TR | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-start-country-tr](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/06-ekran-pered-goto-start-country-tr.jpg) [06-ekran-pered-goto-start-country-tr-ves](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/06-ekran-pered-goto-start-country-tr-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/07-ekran-pered-click-getbytestid-start-fit.jpg) [07-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/07-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('start-row-packs-change') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-start-row](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/08-ekran-pered-click-getbytestid-start-row.jpg) [08-ekran-pered-click-getbytestid-start-row-ves](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/08-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 9 | Экран перед «check» getByTestId('sheet-packs').getByRole('radio', { name: 'Турец | ✅ прошёл | 0.0 с | [09-ekran-pered-check-getbytestid-sheet-pack](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/09-ekran-pered-check-getbytestid-sheet-pack.jpg) [09-ekran-pered-check-getbytestid-sheet-pack-ves](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/09-ekran-pered-check-getbytestid-sheet-pack-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('sheet-packs-done') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-sheet-pack](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/10-ekran-pered-click-getbytestid-sheet-pack.jpg) [10-ekran-pered-click-getbytestid-sheet-pack-ves](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/10-ekran-pered-click-getbytestid-sheet-pack-ves.jpg) |  |
| 11 | Конец готового теста | ✅ прошёл | 0.0 с | [11-konec-gotovogo-testa](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/11-konec-gotovogo-testa.jpg) [11-konec-gotovogo-testa-ves](iphone/b3-1-g8a-a5-tradicii-predlagaem-po-yazy/11-konec-gotovogo-testa-ves.jpg) |  |

### ✅ аудиокнига до покупки: пустой экран, ручки без файлов, чужая подпись — 404 — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g5-audiokniga-do-pokupki-pustoy-e`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /listen/audiobook/00000000…?s=AAA | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-listen-audiobook-000000](iphone/b3-1-g5-audiokniga-do-pokupki-pustoy-e/01-ekran-pered-goto-listen-audiobook-000000.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g5-audiokniga-do-pokupki-pustoy-e/02-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ версии книги: «Корни» → стена с тремя версиями → Короткая → «Глава N из 5» → апгрейд — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-versii-knigi-korni-stena-s-tre`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-record](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/01-ekran-pered-goto-record.jpg) [01-ekran-pered-goto-record-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/01-ekran-pered-goto-record-ves.jpg) |  |
| 2 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [02-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/02-ekran-pered-setinputfiles-locator-input.jpg) [02-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/02-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [04-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/04-ekran-pered-setinputfiles-locator-input.jpg) [04-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/04-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [06-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/06-ekran-pered-setinputfiles-locator-input.jpg) [06-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/06-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [08-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/08-ekran-pered-setinputfiles-locator-input.jpg) [08-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/08-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [10-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/10-ekran-pered-setinputfiles-locator-input.jpg) [10-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/10-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [12-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/12-ekran-pered-setinputfiles-locator-input.jpg) [12-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/12-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 13 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/13-ekran-pered-click-getbyrole-button-name.jpg) [13-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/13-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 14 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [14-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/14-ekran-pered-setinputfiles-locator-input.jpg) [14-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/14-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/b3-1-g3-versii-knigi-korni-stena-s-tre/15-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ внуки спрашивают: форма родных, «Убрать», вопрос в интервью с подписью — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» locator('[data-kin-form]').locator('button[type="submit"]') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-locator-data-kin-form](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/01-ekran-pered-click-locator-data-kin-form.jpg) |  |
| 2 | Экран перед «goto» /f/…/kin | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-f-kin](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/02-ekran-pered-goto-f-kin.jpg) |  |
| 3 | Экран перед «click» locator('[data-kin-row]').filter({ hasText: 'Какой у вас был | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-kin-row-f](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/03-ekran-pered-click-locator-data-kin-row-f.jpg) [03-ekran-pered-click-locator-data-kin-row-f-ves](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/03-ekran-pered-click-locator-data-kin-row-f-ves.jpg) |  |
| 4 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-record](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/04-ekran-pered-goto-record.jpg) [04-ekran-pered-goto-record-ves](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/04-ekran-pered-goto-record-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g5-vnuki-sprashivayut-forma-rodny/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ вопрос виден целиком во всех состояниях записи: телефон и планшет, обе ориентации — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-vopros-viden-celikom-vo-vseh-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g11-vopros-viden-celikom-vo-vseh-s/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g11-vopros-viden-celikom-vo-vseh-s/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-pau](iphone/b3-1-g11-vopros-viden-celikom-vo-vseh-s/02-ekran-pered-click-getbytestid-record-pau.jpg) [02-ekran-pered-click-getbytestid-record-pau-ves](iphone/b3-1-g11-vopros-viden-celikom-vo-vseh-s/02-ekran-pered-click-getbytestid-record-pau-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-record-don](iphone/b3-1-g11-vopros-viden-celikom-vo-vseh-s/03-ekran-pered-click-getbytestid-record-don.jpg) [03-ekran-pered-click-getbytestid-record-don-ves](iphone/b3-1-g11-vopros-viden-celikom-vo-vseh-s/03-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g11-vopros-viden-celikom-vo-vseh-s/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b3-1-g11-vopros-viden-celikom-vo-vseh-s/04-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ вошедший → кружок → меню → «Покупки» → чек на почту; «Настройки» → имя → буква в кружке — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-f](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/03-ekran-pered-goto-f.jpg) [03-ekran-pered-goto-f-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/03-ekran-pered-goto-f-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('site-header-v3').getByTestId('account-nav-avata | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-site-heade](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/04-ekran-pered-click-getbytestid-site-heade.jpg) [04-ekran-pered-click-getbytestid-site-heade-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/04-ekran-pered-click-getbytestid-site-heade-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('site-header-v3').getByTestId('account-nav-menu' | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-site-heade](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/05-ekran-pered-click-getbytestid-site-heade.jpg) [05-ekran-pered-click-getbytestid-site-heade-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/05-ekran-pered-click-getbytestid-site-heade-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('orders-row').filter({ hasText: 'Шапка владельца | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-orders-row](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/06-ekran-pered-click-getbytestid-orders-row.jpg) [06-ekran-pered-click-getbytestid-orders-row-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/06-ekran-pered-click-getbytestid-orders-row-ves.jpg) |  |
| 7 | Экран перед «goto» /account/settings | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-account-settings](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/07-ekran-pered-goto-account-settings.jpg) [07-ekran-pered-goto-account-settings-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/07-ekran-pered-goto-account-settings-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('settings-name-save') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-settings-n](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/08-ekran-pered-click-getbytestid-settings-n.jpg) [08-ekran-pered-click-getbytestid-settings-n-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/08-ekran-pered-click-getbytestid-settings-n-ves.jpg) |  |
| 9 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-f](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/09-ekran-pered-goto-f.jpg) [09-ekran-pered-goto-f-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/09-ekran-pered-goto-f-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('account-nav-avatar') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-account-na](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/10-ekran-pered-click-getbytestid-account-na.jpg) [10-ekran-pered-click-getbytestid-account-na-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/10-ekran-pered-click-getbytestid-account-na-ves.jpg) |  |
| 11 | Экран перед «click» getByTestId('account-nav-logout') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-account-na](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/11-ekran-pered-click-getbytestid-account-na.jpg) [11-ekran-pered-click-getbytestid-account-na-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/11-ekran-pered-click-getbytestid-account-na-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](iphone/b3-1-g7-voshedshiy-kruzhok-menyu-pokup/12-konec-gotovogo-testa-ves.jpg) |  |

### ✅ вход от АКНЦ (?pack=koryo) остаётся прежним первым экраном — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-vhod-ot-aknc-pack-koryo-ostaet`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-vhod-ot-aknc-pack-koryo-ostaet/01-konec-gotovogo-testa.jpg) |  |

### ✅ вход по коду: /login → код → кабинет → выход — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «click» getByTestId('account-logout') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-account-lo](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/02-ekran-pered-click-getbytestid-account-lo.jpg) [02-ekran-pered-click-getbytestid-account-lo-ves](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/02-ekran-pered-click-getbytestid-account-lo-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('account-logout') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-account-lo](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/03-ekran-pered-click-getbytestid-account-lo.jpg) [03-ekran-pered-click-getbytestid-account-lo-ves](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/03-ekran-pered-click-getbytestid-account-lo-ves.jpg) |  |
| 4 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-account](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/04-ekran-pered-goto-account.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g7-vhod-po-kodu-login-kod-kabinet/05-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ выбор главы v3: пропущенное и книга записана; сказки v3 — 390 / 768 — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g2-vybor-glavy-v3-propuschennoe-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /extras/…/tale2 | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-extras-tale2](iphone/b3-1-g2-vybor-glavy-v3-propuschennoe-i/01-ekran-pered-goto-extras-tale2.jpg) |  |
| 2 | Экран перед «goto» /extras/…/little-story | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-extras-little-story](iphone/b3-1-g2-vybor-glavy-v3-propuschennoe-i/02-ekran-pered-goto-extras-little-story.jpg) |  |
| 3 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-record](iphone/b3-1-g2-vybor-glavy-v3-propuschennoe-i/03-ekran-pered-goto-record.jpg) [03-ekran-pered-goto-record-ves](iphone/b3-1-g2-vybor-glavy-v3-propuschennoe-i/03-ekran-pered-goto-record-ves.jpg) |  |
| 4 | Экран перед «goto» /extras/…/little-story | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-extras-little-story](iphone/b3-1-g2-vybor-glavy-v3-propuschennoe-i/04-ekran-pered-goto-extras-little-story.jpg) [04-ekran-pered-goto-extras-little-story-ves](iphone/b3-1-g2-vybor-glavy-v3-propuschennoe-i/04-ekran-pered-goto-extras-little-story-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Написать сказку' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g2-vybor-glavy-v3-propuschennoe-i/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b3-1-g2-vybor-glavy-v3-propuschennoe-i/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/b3-1-g2-vybor-glavy-v3-propuschennoe-i/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ глава: текст, языки, эпиграф, «Послушать главу», рассказы; «← Оглавление» — к прежнему месту; «Следующая глава →» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» locator('#toc-roots a') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-locator-toc-roots-a](iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos/01-ekran-pered-click-locator-toc-roots-a.jpg) [01-ekran-pered-click-locator-toc-roots-a-ves](iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos/01-ekran-pered-click-locator-toc-roots-a-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('chapter-langs').getByRole('tab', { name: '한국어'  | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-chapter-la](iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos/02-ekran-pered-click-getbytestid-chapter-la.jpg) [02-ekran-pered-click-getbytestid-chapter-la-ves](iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos/02-ekran-pered-click-getbytestid-chapter-la-ves.jpg) | кнопки ниже 48 px (2): «Аппади» 26, «омани» 26 |
| 3 | Экран перед «click» getByTestId('stories-list').first().locator('a[href^="/chapt | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-stories-li](iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos/03-ekran-pered-click-getbytestid-stories-li.jpg) [03-ekran-pered-click-getbytestid-stories-li-ves](iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos/03-ekran-pered-click-getbytestid-stories-li-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('back-to-section') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-back-to-se](iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos/04-ekran-pered-click-getbytestid-back-to-se.jpg) [04-ekran-pered-click-getbytestid-back-to-se-ves](iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos/04-ekran-pered-click-getbytestid-back-to-se-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('back-to-toc') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-back-to-to](iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos/05-ekran-pered-click-getbytestid-back-to-to.jpg) [05-ekran-pered-click-getbytestid-back-to-to-ves](iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos/05-ekran-pered-click-getbytestid-back-to-to-ves.jpg) | кнопки ниже 48 px (2): «Аппади» 26, «омани» 26 |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/b3-1-g9-glava-tekst-yazyki-epigraf-pos/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная v3 @1440: не шире экрана, текст ≥ 17 px на телефоне, кнопки ≥ 48 px — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-1440-ne-shire-ekra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-v3-1440-ne-shire-ekra/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-v3-1440-ne-shire-ekra/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная v3 @390: не шире экрана, текст ≥ 17 px на телефоне, кнопки ≥ 48 px — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-390-ne-shire-ekran`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-v3-390-ne-shire-ekran/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-v3-390-ne-shire-ekran/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная v3 @768: не шире экрана, текст ≥ 17 px на телефоне, кнопки ≥ 48 px — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-768-ne-shire-ekran`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-v3-768-ne-shire-ekran/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-v3-768-ne-shire-ekran/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная v3: при prefers-reduced-motion ничего не движется, без него — волна и цикл идут — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная v3: разделы, «Языки и культуры» — из реестра, цена — одна строка из каталога — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('site-menu-button') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-site-menu](iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k/01-ekran-pered-click-getbytestid-site-menu.jpg) [01-ekran-pered-click-getbytestid-site-menu-ves](iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k/01-ekran-pered-click-getbytestid-site-menu-ves.jpg) |  |
| 2 | Экран перед «click» getByText('Нужно ли регистрироваться?') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytext-nuzhno-li-re](iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k/02-ekran-pered-click-getbytext-nuzhno-li-re.jpg) [02-ekran-pered-click-getbytext-nuzhno-li-re-ves](iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k/02-ekran-pered-click-getbytext-nuzhno-li-re-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-v3-razdely-yazyki-i-k/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная: голос по QR — ссылка на публичную страницу /listen без токена семьи (если задан пример) — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-golos-po-qr-ssylka-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-golos-po-qr-ssylka-na/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-golos-po-qr-ssylka-na/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная: нейтральная на общей ссылке, корейская — от АКНЦ — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-neytral-naya-na-obsch`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /?pack=koryo | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-pack-koryo](iphone/b3-1-g6-glavnaya-neytral-naya-na-obsch/01-ekran-pered-goto-pack-koryo.jpg) [01-ekran-pered-goto-pack-koryo-ves](iphone/b3-1-g6-glavnaya-neytral-naya-na-obsch/01-ekran-pered-goto-pack-koryo-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-neytral-naya-na-obsch/02-konec-gotovogo-testa.jpg) |  |

### ✅ главная: что это, три шага, цены, вопросы; кнопки ведут на /start и /login — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('site-menu-button') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-site-menu](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/01-ekran-pered-click-getbytestid-site-menu.jpg) [01-ekran-pered-click-getbytestid-site-menu-ves](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/01-ekran-pered-click-getbytestid-site-menu-ves.jpg) |  |
| 2 | Экран перед «click» getByText('Нужно ли регистрироваться?') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytext-nuzhno-li-re](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/02-ekran-pered-click-getbytext-nuzhno-li-re.jpg) [02-ekran-pered-click-getbytext-nuzhno-li-re-ves](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/02-ekran-pered-click-getbytext-nuzhno-li-re-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ главная: data-design="v3", favicon / apple-touch-icon / manifest из public/brand — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-data-design-v3-favico`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-data-design-v3-favico/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-data-design-v3-favico/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ голоса семьи: ссылка, согласие, запись, удаление своей записи, права ссылки — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g5-golosa-sem-i-ssylka-soglasie-z`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/…/voices | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f-voices](iphone/b3-1-g5-golosa-sem-i-ssylka-soglasie-z/01-ekran-pered-goto-f-voices.jpg) [01-ekran-pered-goto-f-voices-ves](iphone/b3-1-g5-golosa-sem-i-ssylka-soglasie-z/01-ekran-pered-goto-f-voices-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g5-golosa-sem-i-ssylka-soglasie-z/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g5-golosa-sem-i-ssylka-soglasie-z/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ гость → «Сохранить книгу» → почта и код → книга в «Мои книги»; на экране записи двери нет — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-record](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/04-ekran-pered-goto-record.jpg) [04-ekran-pered-goto-record-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/04-ekran-pered-goto-record-ves.jpg) |  |
| 5 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/05-ekran-pered-goto-f.jpg) [05-ekran-pered-goto-f-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/05-ekran-pered-goto-f-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('account-nav-save') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-account-na](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/06-ekran-pered-click-getbytestid-account-na.jpg) [06-ekran-pered-click-getbytestid-account-na-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/06-ekran-pered-click-getbytestid-account-na-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/07-ekran-pered-click-getbytestid-auth-send.jpg) [07-ekran-pered-click-getbytestid-auth-send-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/07-ekran-pered-click-getbytestid-auth-send-ves.jpg) |  |
| 8 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-f](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/08-ekran-pered-goto-f.jpg) [08-ekran-pered-goto-f-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/08-ekran-pered-goto-f-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g7-gost-sohranit-knigu-pochta-i-k/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ две вкладки с разными книгами пишут одновременно — каждая в свою — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/02-ekran-pered-click-getbytestid-record-sta.jpg) [02-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/02-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-record-don](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/03-ekran-pered-click-getbytestid-record-don.jpg) [03-ekran-pered-click-getbytestid-record-don-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/03-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-record-don](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/04-ekran-pered-click-getbytestid-record-don.jpg) [04-ekran-pered-click-getbytestid-record-don-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/04-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-record-sen](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/05-ekran-pered-click-getbytestid-record-sen.jpg) [05-ekran-pered-click-getbytestid-record-sen-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/05-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-sen](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/06-ekran-pered-click-getbytestid-record-sen.jpg) [06-ekran-pered-click-getbytestid-record-sen-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/06-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g12-dve-vkladki-s-raznymi-knigami/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ две книги: карточки, полоска на каждом экране, переключение; рассказ — в ту книгу, что на экране — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-dve-knigi-kartochki-poloska-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/03-ekran-pered-goto-account.jpg) [03-ekran-pered-goto-account-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/03-ekran-pered-goto-account-ves.jpg) |  |
| 4 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/04-ekran-pered-goto-f.jpg) [04-ekran-pered-goto-f-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/04-ekran-pered-goto-f-ves.jpg) |  |
| 5 | Экран перед «goto» /f/…/tree | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f-tree](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/05-ekran-pered-goto-f-tree.jpg) [05-ekran-pered-goto-f-tree-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/05-ekran-pered-goto-f-tree-ves.jpg) |  |
| 6 | Экран перед «goto» /f/…/names | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f-names](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/06-ekran-pered-goto-f-names.jpg) [06-ekran-pered-goto-f-names-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/06-ekran-pered-goto-f-names-ves.jpg) |  |
| 7 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-checkout](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/07-ekran-pered-goto-checkout.jpg) [07-ekran-pered-goto-checkout-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/07-ekran-pered-goto-checkout-ves.jpg) |  |
| 8 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-checkout-plan](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/08-ekran-pered-goto-checkout-plan.jpg) [08-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/08-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 9 | Экран перед «goto» /extras/… | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-extras](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/09-ekran-pered-goto-extras.jpg) [09-ekran-pered-goto-extras-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/09-ekran-pered-goto-extras-ves.jpg) |  |
| 10 | Экран перед «goto» /book/… | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-book](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/10-ekran-pered-goto-book.jpg) [10-ekran-pered-goto-book-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/10-ekran-pered-goto-book-ves.jpg) |  |
| 11 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-record](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/11-ekran-pered-goto-record.jpg) [11-ekran-pered-goto-record-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/11-ekran-pered-goto-record-ves.jpg) |  |
| 12 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-f](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/12-ekran-pered-goto-f.jpg) [12-ekran-pered-goto-f-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/12-ekran-pered-goto-f-ves.jpg) |  |
| 13 | Экран перед «click» getByTestId('book-bar-open') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-book-bar-o](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/13-ekran-pered-click-getbytestid-book-bar-o.jpg) [13-ekran-pered-click-getbytestid-book-bar-o-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/13-ekran-pered-click-getbytestid-book-bar-o-ves.jpg) |  |
| 14 | Экран перед «click» getByTestId('book-sheet').getByTestId('book-sheet-go') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-book-sheet](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/14-ekran-pered-click-getbytestid-book-sheet.jpg) [14-ekran-pered-click-getbytestid-book-sheet-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/14-ekran-pered-click-getbytestid-book-sheet-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/b3-1-g12-dve-knigi-kartochki-poloska-na/15-konec-gotovogo-testa-ves.jpg) |  |

### ✅ две сказки — две страницы: подарок за книгу целиком, «Сказка» после покупки в допах, одна перегенерация, языки, PDF RU / KZ / KO — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/01-ekran-pered-goto-f.jpg) [01-ekran-pered-goto-f-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/01-ekran-pered-goto-f-ves.jpg) |  |
| 2 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-f](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/02-ekran-pered-goto-f.jpg) [02-ekran-pered-goto-f-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/02-ekran-pered-goto-f-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('card-tale2').getByRole('button', { name: 'Что в | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-card-tale2](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/03-ekran-pered-click-getbytestid-card-tale2.jpg) [03-ekran-pered-click-getbytestid-card-tale2-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/03-ekran-pered-click-getbytestid-card-tale2-ves.jpg) |  |
| 4 | Экран перед «goto» /extras/…/tale?kind=tale2 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-extras-tale-kind-tale2](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/04-ekran-pered-goto-extras-tale-kind-tale2.jpg) [04-ekran-pered-goto-extras-tale-kind-tale2-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/04-ekran-pered-goto-extras-tale-kind-tale2-ves.jpg) |  |
| 5 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-checkout-plan](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/05-ekran-pered-goto-checkout-plan.jpg) [05-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/05-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 6 | Экран перед «goto» /extras/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-extras](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/06-ekran-pered-goto-extras.jpg) [06-ekran-pered-goto-extras-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/06-ekran-pered-goto-extras-ves.jpg) |  |
| 7 | Экран перед «goto» /extras/…/tale2 | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-extras-tale2](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/07-ekran-pered-goto-extras-tale2.jpg) [07-ekran-pered-goto-extras-tale2-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/07-ekran-pered-goto-extras-tale2-ves.jpg) |  |
| 8 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-f](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/08-ekran-pered-goto-f.jpg) [08-ekran-pered-goto-f-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/08-ekran-pered-goto-f-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('tile-tales') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-tile-tales](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/09-ekran-pered-click-getbytestid-tile-tales.jpg) [09-ekran-pered-click-getbytestid-tile-tales-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/09-ekran-pered-click-getbytestid-tile-tales-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('card-tale2').getByRole('link', { name: 'Оформит | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-card-tale2](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/10-ekran-pered-click-getbytestid-card-tale2.jpg) [10-ekran-pered-click-getbytestid-card-tale2-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/10-ekran-pered-click-getbytestid-card-tale2-ves.jpg) |  |
| 11 | Экран перед «click» locator('#tale').getByRole('button', { name: 'Оформить сказк | ✅ прошёл | 0.0 с | [11-ekran-pered-click-locator-tale-getbyrole](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/11-ekran-pered-click-locator-tale-getbyrole.jpg) [11-ekran-pered-click-locator-tale-getbyrole-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/11-ekran-pered-click-locator-tale-getbyrole-ves.jpg) |  |
| 12 | Экран перед «click» getByRole('link', { name: 'К сказке →' }) | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbyrole-link-name-k](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/12-ekran-pered-click-getbyrole-link-name-k.jpg) [12-ekran-pered-click-getbyrole-link-name-k-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/12-ekran-pered-click-getbyrole-link-name-k-ves.jpg) |  |
| 13 | Экран перед «click» getByRole('button', { name: 'Написать сказку' }) | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/13-ekran-pered-click-getbyrole-button-name.jpg) [13-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/13-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 14 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/14-ekran-pered-click-getbyrole-button-name.jpg) [14-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/14-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 15 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [15-ekran-pered-goto-f](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/15-ekran-pered-goto-f.jpg) [15-ekran-pered-goto-f-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/15-ekran-pered-goto-f-ves.jpg) |  |
| 16 | Экран перед «click» getByRole('link', { name: /Подарок: история для самых малень | ✅ прошёл | 0.0 с | [16-ekran-pered-click-getbyrole-link-name-po](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/16-ekran-pered-click-getbyrole-link-name-po.jpg) [16-ekran-pered-click-getbyrole-link-name-po-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/16-ekran-pered-click-getbyrole-link-name-po-ves.jpg) |  |
| 17 | Экран перед «uncheck» getByRole('checkbox', { name: 'Тимур' }) | ✅ прошёл | 0.0 с | [17-ekran-pered-uncheck-getbyrole-checkbox-n](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/17-ekran-pered-uncheck-getbyrole-checkbox-n.jpg) [17-ekran-pered-uncheck-getbyrole-checkbox-n-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/17-ekran-pered-uncheck-getbyrole-checkbox-n-ves.jpg) |  |
| 18 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [18-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/18-ekran-pered-click-getbyrole-button-name.jpg) [18-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/18-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 19 | Экран перед «click» getByRole('button', { name: 'Написать заново' }) | ✅ прошёл | 0.0 с | [19-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/19-ekran-pered-click-getbyrole-button-name.jpg) [19-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/19-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 20 | Экран перед «click» getByRole('button', { name: 'Да, написать заново' }) | ✅ прошёл | 0.0 с | [20-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/20-ekran-pered-click-getbyrole-button-name.jpg) [20-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/20-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 21 | Конец готового теста | ✅ прошёл | 0.0 с | [21-konec-gotovogo-testa](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/21-konec-gotovogo-testa.jpg) [21-konec-gotovogo-testa-ves](iphone/b3-1-g4-dve-skazki-dve-stranicy-podaro/21-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо RU + KR: корейские подписи на месте — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-demo-ru-kr-koreyskie-podpisi-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» http://localhost:3000/listen/<ссылка> | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-http-localhost-3000-lis](iphone/b3-1-g10-demo-ru-kr-koreyskie-podpisi-n/01-ekran-pered-goto-http-localhost-3000-lis.jpg) [01-ekran-pered-goto-http-localhost-3000-lis-ves](iphone/b3-1-g10-demo-ru-kr-koreyskie-podpisi-n/01-ekran-pered-goto-http-localhost-3000-lis-ves.jpg) |  |
| 2 | Экран перед «goto» /draft/<ссылка>?token=… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-draft-ssylka-token](iphone/b3-1-g10-demo-ru-kr-koreyskie-podpisi-n/02-ekran-pered-goto-draft-ssylka-token.jpg) |  |
| 3 | Экран перед «goto» /f/…/names | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-f-names](iphone/b3-1-g10-demo-ru-kr-koreyskie-podpisi-n/03-ekran-pered-goto-f-names.jpg) [03-ekran-pered-goto-f-names-ves](iphone/b3-1-g10-demo-ru-kr-koreyskie-podpisi-n/03-ekran-pered-goto-f-names-ves.jpg) |  |
| 4 | Экран перед «goto» /book/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-book](iphone/b3-1-g10-demo-ru-kr-koreyskie-podpisi-n/04-ekran-pered-goto-book.jpg) [04-ekran-pered-goto-book-ves](iphone/b3-1-g10-demo-ru-kr-koreyskie-podpisi-n/04-ekran-pered-goto-book-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g10-demo-ru-kr-koreyskie-podpisi-n/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g10-demo-ru-kr-koreyskie-podpisi-n/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо RU + KR: разворот RU | KR как раньше — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('tab', { name: 'Русский' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-tab-name-rus](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/01-ekran-pered-click-getbyrole-tab-name-rus.jpg) [01-ekran-pered-click-getbyrole-tab-name-rus-ves](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/01-ekran-pered-click-getbyrole-tab-name-rus-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('tab', { name: '한국어' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-tab-name](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/02-ekran-pered-click-getbyrole-tab-name.jpg) [02-ekran-pered-click-getbyrole-tab-name-ves](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/02-ekran-pered-click-getbyrole-tab-name-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('tab', { name: 'Русский' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-tab-name-rus](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/03-ekran-pered-click-getbyrole-tab-name-rus.jpg) [03-ekran-pered-click-getbyrole-tab-name-rus-ves](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/03-ekran-pered-click-getbyrole-tab-name-rus-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('tab', { name: '한국어' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-tab-name](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/04-ekran-pered-click-getbyrole-tab-name.jpg) [04-ekran-pered-click-getbyrole-tab-name-ves](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/04-ekran-pered-click-getbyrole-tab-name-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо: книга PDF — открыть, скачать, пересобрать — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-demo-kniga-pdf-otkryt-skachat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Пересобрать с новыми главами' } | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-demo-kniga-pdf-otkryt-skachat/01-ekran-pered-click-getbyrole-button-name.jpg) [01-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-demo-kniga-pdf-otkryt-skachat/01-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g1-demo-kniga-pdf-otkryt-skachat/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g1-demo-kniga-pdf-otkryt-skachat/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо: оплата (демо) → допы → сказка — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-demo-oplata-demo-dopy-skazka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('radio').first() | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-radio-first](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/01-ekran-pered-check-getbyrole-radio-first.jpg) [01-ekran-pered-check-getbyrole-radio-first-ves](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/01-ekran-pered-check-getbyrole-radio-first-ves.jpg) |  |
| 2 | Экран перед «check» getByRole('radio').nth(1) | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbyrole-radio-nth-1](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/02-ekran-pered-check-getbyrole-radio-nth-1.jpg) [02-ekran-pered-check-getbyrole-radio-nth-1-ves](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/02-ekran-pered-check-getbyrole-radio-nth-1-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('checkout-fold-codes').locator('summary') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-checkout-f](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/03-ekran-pered-click-getbytestid-checkout-f.jpg) [03-ekran-pered-click-getbytestid-checkout-f-ves](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/03-ekran-pered-click-getbytestid-checkout-f-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «goto» /extras/…?paid=1 | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-extras-paid-1](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/05-ekran-pered-goto-extras-paid-1.jpg) [05-ekran-pered-goto-extras-paid-1-ves](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/05-ekran-pered-goto-extras-paid-1-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('link', { name: 'Открыть подарок' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-link-name-ot](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/06-ekran-pered-click-getbyrole-link-name-ot.jpg) [06-ekran-pered-click-getbyrole-link-name-ot-ves](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/06-ekran-pered-click-getbyrole-link-name-ot-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/08-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо: правка черновика → глава с новым заголовком — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-demo-pravka-chernovika-glava-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('link', { name: /Исправить имена и даты/ }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-link-name-is](iphone/b3-1-g1-demo-pravka-chernovika-glava-s/01-ekran-pered-click-getbyrole-link-name-is.jpg) [01-ekran-pered-click-getbyrole-link-name-is-ves](iphone/b3-1-g1-demo-pravka-chernovika-glava-s/01-ekran-pered-click-getbyrole-link-name-is-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Сохранить', exact: true }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-demo-pravka-chernovika-glava-s/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-demo-pravka-chernovika-glava-s/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Да, сохранить' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-demo-pravka-chernovika-glava-s/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-demo-pravka-chernovika-glava-s/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g1-demo-pravka-chernovika-glava-s/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g1-demo-pravka-chernovika-glava-s/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g1-demo-pravka-chernovika-glava-s/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g1-demo-pravka-chernovika-glava-s/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ демо: словарь имён заполнен (seed-fixture, #125) — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-demo-slovar-imen-zapolnen-seed`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g1-demo-slovar-imen-zapolnen-seed/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g1-demo-slovar-imen-zapolnen-seed/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ длинная запись: после 5:00 запись продолжается — два куска, расшифровка склеена, плашка и цвет таймера — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('record-auto-cancel') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-record-aut](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/07-ekran-pered-click-getbytestid-record-aut.jpg) [07-ekran-pered-click-getbytestid-record-aut-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/07-ekran-pered-click-getbytestid-record-aut-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [10-ekran-pered-reload-object-object](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/10-ekran-pered-reload-object-object.jpg) [10-ekran-pered-reload-object-object-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/10-ekran-pered-reload-object-object-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](iphone/b3-1-g12-dlinnaya-zapis-posle-5-00-zapi/12-konec-gotovogo-testa-ves.jpg) |  |

### ✅ древо: имя, «кем приходится» и «для кого», выбранные до гидрации, включают «Добавить» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-drevo-imya-kem-prihoditsya-i-d`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «selectOption» locator('section').filter({ has: getByRole('heading', { name | ✅ прошёл | 0.0 с |  | снимок не вышел: page.waitForLoadState: Timeout 10000ms exceeded. |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g11-drevo-imya-kem-prihoditsya-i-d/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g11-drevo-imya-kem-prihoditsya-i-d/02-konec-gotovogo-testa-ves.jpg) |  |

### ❌ запись (только RU): закрыли вкладку посреди записи → запись цела; «Пропустить» не сбрасывает запись — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-zapis-tol-ko-ru-zakryli-vkladk`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «uncheck» getByRole('checkbox', { name: 'Корё-сарам' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-uncheck-getbyrole-checkbox-n](iphone/b3-1-g1-zapis-tol-ko-ru-zakryli-vkladk/01-ekran-pered-uncheck-getbyrole-checkbox-n.jpg) [01-ekran-pered-uncheck-getbyrole-checkbox-n-ves](iphone/b3-1-g1-zapis-tol-ko-ru-zakryli-vkladk/01-ekran-pered-uncheck-getbyrole-checkbox-n-ves.jpg) |  |
| 2 | Готовый тест упал | ❌ упал | 0.0 с | [02-gotovyy-test-upal-upal](iphone/b3-1-g1-zapis-tol-ko-ru-zakryli-vkladk/02-gotovyy-test-upal-upal.jpg) [02-gotovyy-test-upal-upal-ves](iphone/b3-1-g1-zapis-tol-ko-ru-zakryli-vkladk/02-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ запись (RU + KR): закрыли вкладку посреди записи → запись цела; «Пропустить» не сбрасывает запись — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-link-name-za](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/05-ekran-pered-click-getbyrole-link-name-za.jpg) [05-ekran-pered-click-getbyrole-link-name-za-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/05-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [07-ekran-pered-reload-object-object](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/07-ekran-pered-reload-object-object.jpg) [07-ekran-pered-reload-object-object-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/07-ekran-pered-reload-object-object-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [09-ekran-pered-reload-object-object](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/09-ekran-pered-reload-object-object.jpg) [09-ekran-pered-reload-object-object-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/09-ekran-pered-reload-object-object-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Экран перед «click» getByRole('button', { name: 'Пропустить' }) | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/12-ekran-pered-click-getbyrole-button-name.jpg) [12-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/12-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 13 | Экран перед «click» getByRole('alertdialog', { name: 'Запись не отправлена' }).g | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbyrole-alertdialog](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/13-ekran-pered-click-getbyrole-alertdialog.jpg) [13-ekran-pered-click-getbyrole-alertdialog-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/13-ekran-pered-click-getbyrole-alertdialog-ves.jpg) |  |
| 14 | Экран перед «click» getByRole('button', { name: 'Пропустить' }) | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/14-ekran-pered-click-getbyrole-button-name.jpg) [14-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/14-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/15-konec-gotovogo-testa-ves.jpg) |  |

### ❌ запись (RU + KZ): закрыли вкладку посреди записи → запись цела; «Пропустить» не сбрасывает запись — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-zapis-ru-kz-zakryli-vkladku-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «uncheck» getByRole('checkbox', { name: 'Корё-сарам' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-uncheck-getbyrole-checkbox-n](iphone/b3-1-g1-zapis-ru-kz-zakryli-vkladku-po/01-ekran-pered-uncheck-getbyrole-checkbox-n.jpg) [01-ekran-pered-uncheck-getbyrole-checkbox-n-ves](iphone/b3-1-g1-zapis-ru-kz-zakryli-vkladku-po/01-ekran-pered-uncheck-getbyrole-checkbox-n-ves.jpg) |  |
| 2 | Готовый тест упал | ❌ упал | 0.0 с | [02-gotovyy-test-upal-upal](iphone/b3-1-g1-zapis-ru-kz-zakryli-vkladku-po/02-gotovyy-test-upal-upal.jpg) [02-gotovyy-test-upal-upal-ves](iphone/b3-1-g1-zapis-ru-kz-zakryli-vkladku-po/02-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ запись v3: тёмный экран, вопрос крупно, круглая кнопка внизу, пульс и волна — 390 / 768 — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Пауза' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Продолжить' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/09-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ заплатили раньше подтверждения: разница вернулась зачётом на дополнение — один раз — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-zaplatili-ran-she-podtverzhden`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-checkout-plan-digital-2](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/03-ekran-pered-goto-checkout-plan-digital-2.jpg) [03-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/03-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-checkout-p](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/04-ekran-pered-click-getbytestid-checkout-p.jpg) [04-ekran-pered-click-getbytestid-checkout-p-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/04-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 5 | Экран перед «goto» /account/rod | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-account-rod](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/05-ekran-pered-goto-account-rod.jpg) [05-ekran-pered-goto-account-rod-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/05-ekran-pered-goto-account-rod-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('rod-new') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-rod-new](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/06-ekran-pered-click-getbytestid-rod-new.jpg) |  |
| 7 | Экран перед «click» getByTestId('rod-next') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-rod-next](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/07-ekran-pered-click-getbytestid-rod-next.jpg) |  |
| 8 | Экран перед «check» getByTestId('rod-ok') | ✅ прошёл | 0.0 с | [08-ekran-pered-check-getbytestid-rod-ok](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/08-ekran-pered-check-getbytestid-rod-ok.jpg) [08-ekran-pered-check-getbytestid-rod-ok-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/08-ekran-pered-check-getbytestid-rod-ok-ves.jpg) |  |
| 9 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [09-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/09-ekran-pered-check-getbyrole-checkbox-nam.jpg) [09-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/09-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «goto» http://localhost:3000/rod/… | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-http-localhost-3000-rod](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/11-ekran-pered-goto-http-localhost-3000-rod.jpg) [11-ekran-pered-goto-http-localhost-3000-rod-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/11-ekran-pered-goto-http-localhost-3000-rod-ves.jpg) |  |
| 12 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-checkout-plan-digital-2](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/12-ekran-pered-goto-checkout-plan-digital-2.jpg) [12-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/12-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 13 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-checkout-p](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/13-ekran-pered-click-getbytestid-checkout-p.jpg) [13-ekran-pered-click-getbytestid-checkout-p-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/13-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 14 | Экран перед «goto» /account/rod | ✅ прошёл | 0.0 с | [14-ekran-pered-goto-account-rod](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/14-ekran-pered-goto-account-rod.jpg) [14-ekran-pered-goto-account-rod-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/14-ekran-pered-goto-account-rod-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/b3-1-g3-zaplatili-ran-she-podtverzhden/15-konec-gotovogo-testa-ves.jpg) |  |

### ❌ интервью «дедушки» от /start до «Слов внукам»: стена после «Корней» → демо-оплата → «Продолжить запись» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g2-interv-yu-dedushki-ot-start-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» locator('label').filter({ hasText: 'Мужчина' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-locator-label-filter-h](iphone/b3-1-g2-interv-yu-dedushki-ot-start-do/01-ekran-pered-click-locator-label-filter-h.jpg) [01-ekran-pered-click-locator-label-filter-h-ves](iphone/b3-1-g2-interv-yu-dedushki-ot-start-do/01-ekran-pered-click-locator-label-filter-h-ves.jpg) |  |
| 2 | Готовый тест упал | ❌ упал | 0.0 с | [02-gotovyy-test-upal-upal](iphone/b3-1-g2-interv-yu-dedushki-ot-start-do/02-gotovyy-test-upal-upal.jpg) [02-gotovyy-test-upal-upal-ves](iphone/b3-1-g2-interv-yu-dedushki-ot-start-do/02-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ кабинет книги: гость без входа — на /login; не участник — 404 — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-kabinet-knigi-gost-bez-vhoda-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g7-kabinet-knigi-gost-bez-vhoda-n/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [02-ekran-pered-reload-object-object](iphone/b3-1-g7-kabinet-knigi-gost-bez-vhoda-n/02-ekran-pered-reload-object-object.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g7-kabinet-knigi-gost-bez-vhoda-n/03-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ кабинет книги: оплата и заявка на возврат, экспорт, удаление с отменой, журнал — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-checkout](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/03-ekran-pered-goto-checkout.jpg) [03-ekran-pered-goto-checkout-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/03-ekran-pered-goto-checkout-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: /Оплатить.*\(демо\)/ }).first() | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-account](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/05-ekran-pered-goto-account.jpg) [05-ekran-pered-goto-account-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/05-ekran-pered-goto-account-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('account-books').locator('li').filter({ hasText: | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-account-bo](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/06-ekran-pered-click-getbytestid-account-bo.jpg) [06-ekran-pered-click-getbytestid-account-bo-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/06-ekran-pered-click-getbytestid-account-bo-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('order').first().getByTestId('receipt').locator( | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-order-firs](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/07-ekran-pered-click-getbytestid-order-firs.jpg) [07-ekran-pered-click-getbytestid-order-firs-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/07-ekran-pered-click-getbytestid-order-firs-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('refund-open').first() | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-refund-ope](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/08-ekran-pered-click-getbytestid-refund-ope.jpg) [08-ekran-pered-click-getbytestid-refund-ope-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/08-ekran-pered-click-getbytestid-refund-ope-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('refund-send').first() | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-refund-sen](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/09-ekran-pered-click-getbytestid-refund-sen.jpg) [09-ekran-pered-click-getbytestid-refund-sen-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/09-ekran-pered-click-getbytestid-refund-sen-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('export-request') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-export-req](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/10-ekran-pered-click-getbytestid-export-req.jpg) [10-ekran-pered-click-getbytestid-export-req-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/10-ekran-pered-click-getbytestid-export-req-ves.jpg) |  |
| 11 | Экран перед «check» getByTestId('deletion-confirm') | ✅ прошёл | 0.0 с | [11-ekran-pered-check-getbytestid-deletion-c](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/11-ekran-pered-check-getbytestid-deletion-c.jpg) [11-ekran-pered-check-getbytestid-deletion-c-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/11-ekran-pered-check-getbytestid-deletion-c-ves.jpg) |  |
| 12 | Экран перед «click» getByTestId('deletion-cancel') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-deletion-c](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/12-ekran-pered-click-getbytestid-deletion-c.jpg) [12-ekran-pered-click-getbytestid-deletion-c-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/12-ekran-pered-click-getbytestid-deletion-c-ves.jpg) |  |
| 13 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-f](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/13-ekran-pered-goto-f.jpg) [13-ekran-pered-goto-f-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/13-ekran-pered-goto-f-ves.jpg) |  |
| 14 | Конец готового теста | ✅ прошёл | 0.0 с | [14-konec-gotovogo-testa](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/14-konec-gotovogo-testa.jpg) [14-konec-gotovogo-testa-ves](iphone/b3-1-g7-kabinet-knigi-oplata-i-zayavka/14-konec-gotovogo-testa-ves.jpg) |  |

### ✅ карточка → вариант: слово в тексте рассказа и в словаре, карточка ушла — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-kartochka-variant-slovo-v-teks`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('word-checks').getByTestId('word-check').first() | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-word-check](iphone/b3-1-g11-kartochka-variant-slovo-v-teks/01-ekran-pered-click-getbytestid-word-check.jpg) [01-ekran-pered-click-getbytestid-word-check-ves](iphone/b3-1-g11-kartochka-variant-slovo-v-teks/01-ekran-pered-click-getbytestid-word-check-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g11-kartochka-variant-slovo-v-teks/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g11-kartochka-variant-slovo-v-teks/02-konec-gotovogo-testa-ves.jpg) |  |

### ❌ книга только RU: без корейского в интерфейсе — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-kniga-tol-ko-ru-bez-koreyskogo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «uncheck» getByRole('checkbox', { name: 'Корё-сарам' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-uncheck-getbyrole-checkbox-n](iphone/b3-1-g10-kniga-tol-ko-ru-bez-koreyskogo/01-ekran-pered-uncheck-getbyrole-checkbox-n.jpg) [01-ekran-pered-uncheck-getbyrole-checkbox-n-ves](iphone/b3-1-g10-kniga-tol-ko-ru-bez-koreyskogo/01-ekran-pered-uncheck-getbyrole-checkbox-n-ves.jpg) |  |
| 2 | Готовый тест упал | ❌ упал | 0.0 с | [02-gotovyy-test-upal-upal](iphone/b3-1-g10-kniga-tol-ko-ru-bez-koreyskogo/02-gotovyy-test-upal-upal.jpg) [02-gotovyy-test-upal-upal-ves](iphone/b3-1-g10-kniga-tol-ko-ru-bez-koreyskogo/02-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ книга en,kk: лист → «Создать книгу» → хаб — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-row-book-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-row](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/02-ekran-pered-click-getbytestid-start-row.jpg) [02-ekran-pered-click-getbytestid-start-row-ves](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/02-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/03-ekran-pered-click-getbytestid-sheet-book.jpg) [03-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/03-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-en') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/04-ekran-pered-click-getbytestid-sheet-book.jpg) [04-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/04-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-kk') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/05-ekran-pered-click-getbytestid-sheet-book.jpg) [05-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/05-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('sheet-book-done') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/06-ekran-pered-click-getbytestid-sheet-book.jpg) [06-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/06-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 7 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [07-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/07-ekran-pered-check-getbyrole-checkbox-nam.jpg) [07-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/07-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/08-ekran-pered-click-getbytestid-start-emai.jpg) [08-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/08-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/10-konec-gotovogo-testa.jpg) [10-konec-gotovogo-testa-ves](iphone/b3-1-g8a-kniga-en-kk-list-sozdat-knigu/10-konec-gotovogo-testa-ves.jpg) |  |

### ✅ книга en: лист → «Создать книгу» → хаб — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-row-book-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-row](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/02-ekran-pered-click-getbytestid-start-row.jpg) [02-ekran-pered-click-getbytestid-start-row-ves](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/02-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/03-ekran-pered-click-getbytestid-sheet-book.jpg) [03-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/03-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-en') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/04-ekran-pered-click-getbytestid-sheet-book.jpg) [04-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/04-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('sheet-book-done') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/05-ekran-pered-click-getbytestid-sheet-book.jpg) [05-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/05-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 6 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [06-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/06-ekran-pered-check-getbyrole-checkbox-nam.jpg) [06-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/06-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/07-ekran-pered-click-getbytestid-start-emai.jpg) [07-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/07-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g8a-kniga-en-list-sozdat-knigu-hab/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ книга kk,ru: лист → «Создать книгу» → хаб — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-row-book-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-row](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/02-ekran-pered-click-getbytestid-start-row.jpg) [02-ekran-pered-click-getbytestid-start-row-ves](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/02-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/03-ekran-pered-click-getbytestid-sheet-book.jpg) [03-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/03-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-kk') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/04-ekran-pered-click-getbytestid-sheet-book.jpg) [04-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/04-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/05-ekran-pered-click-getbytestid-sheet-book.jpg) [05-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/05-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('sheet-book-done') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/06-ekran-pered-click-getbytestid-sheet-book.jpg) [06-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/06-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 7 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [07-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/07-ekran-pered-check-getbyrole-checkbox-nam.jpg) [07-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/07-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/08-ekran-pered-click-getbytestid-start-emai.jpg) [08-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/08-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/10-konec-gotovogo-testa.jpg) [10-konec-gotovogo-testa-ves](iphone/b3-1-g8a-kniga-kk-ru-list-sozdat-knigu/10-konec-gotovogo-testa-ves.jpg) |  |

### ✅ книга kk: лист → «Создать книгу» → хаб — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-row-book-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-row](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/02-ekran-pered-click-getbytestid-start-row.jpg) [02-ekran-pered-click-getbytestid-start-row-ves](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/02-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/03-ekran-pered-click-getbytestid-sheet-book.jpg) [03-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/03-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-kk') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/04-ekran-pered-click-getbytestid-sheet-book.jpg) [04-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/04-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('sheet-book-done') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/05-ekran-pered-click-getbytestid-sheet-book.jpg) [05-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/05-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 6 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [06-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/06-ekran-pered-check-getbyrole-checkbox-nam.jpg) [06-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/06-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/07-ekran-pered-click-getbytestid-start-emai.jpg) [07-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/07-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g8a-kniga-kk-list-sozdat-knigu-hab/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ книга ko: лист → «Создать книгу» → хаб — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-row-book-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-row](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/02-ekran-pered-click-getbytestid-start-row.jpg) [02-ekran-pered-click-getbytestid-start-row-ves](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/02-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/03-ekran-pered-click-getbytestid-sheet-book.jpg) [03-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/03-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ko') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/04-ekran-pered-click-getbytestid-sheet-book.jpg) [04-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/04-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('sheet-book-done') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/05-ekran-pered-click-getbytestid-sheet-book.jpg) [05-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/05-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 6 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [06-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/06-ekran-pered-check-getbyrole-checkbox-nam.jpg) [06-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/06-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/07-ekran-pered-click-getbytestid-start-emai.jpg) [07-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/07-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g8a-kniga-ko-list-sozdat-knigu-hab/09-konec-gotovogo-testa-ves.jpg) |  |

### ❌ книга RU + KZ: без корейского в интерфейсе — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-kniga-ru-kz-bez-koreyskogo-v-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «uncheck» getByRole('checkbox', { name: 'Корё-сарам' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-uncheck-getbyrole-checkbox-n](iphone/b3-1-g10-kniga-ru-kz-bez-koreyskogo-v-i/01-ekran-pered-uncheck-getbyrole-checkbox-n.jpg) [01-ekran-pered-uncheck-getbyrole-checkbox-n-ves](iphone/b3-1-g10-kniga-ru-kz-bez-koreyskogo-v-i/01-ekran-pered-uncheck-getbyrole-checkbox-n-ves.jpg) |  |
| 2 | Готовый тест упал | ❌ упал | 0.0 с | [02-gotovyy-test-upal-upal](iphone/b3-1-g10-kniga-ru-kz-bez-koreyskogo-v-i/02-gotovyy-test-upal-upal.jpg) [02-gotovyy-test-upal-upal-ves](iphone/b3-1-g10-kniga-ru-kz-bez-koreyskogo-v-i/02-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ книга RU + KZ: глава RU | KZ из story_texts, без корейского — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-kniga-ru-kz-glava-ru-kz-iz-sto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «uncheck» getByRole('checkbox', { name: 'Корё-сарам' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-uncheck-getbyrole-checkbox-n](iphone/b3-1-g9-kniga-ru-kz-glava-ru-kz-iz-sto/01-ekran-pered-uncheck-getbyrole-checkbox-n.jpg) [01-ekran-pered-uncheck-getbyrole-checkbox-n-ves](iphone/b3-1-g9-kniga-ru-kz-glava-ru-kz-iz-sto/01-ekran-pered-uncheck-getbyrole-checkbox-n-ves.jpg) |  |
| 2 | Готовый тест упал | ❌ упал | 0.0 с | [02-gotovyy-test-upal-upal](iphone/b3-1-g9-kniga-ru-kz-glava-ru-kz-iz-sto/02-gotovyy-test-upal-upal.jpg) [02-gotovyy-test-upal-upal-ves](iphone/b3-1-g9-kniga-ru-kz-glava-ru-kz-iz-sto/02-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ книга ru,ko: лист → «Создать книгу» → хаб — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-row-book-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-row](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/02-ekran-pered-click-getbytestid-start-row.jpg) [02-ekran-pered-click-getbytestid-start-row-ves](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/02-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/03-ekran-pered-click-getbytestid-sheet-book.jpg) [03-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/03-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/04-ekran-pered-click-getbytestid-sheet-book.jpg) [04-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/04-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ko') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/05-ekran-pered-click-getbytestid-sheet-book.jpg) [05-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/05-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('sheet-book-done') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/06-ekran-pered-click-getbytestid-sheet-book.jpg) [06-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/06-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 7 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [07-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/07-ekran-pered-check-getbyrole-checkbox-nam.jpg) [07-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/07-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/08-ekran-pered-click-getbytestid-start-emai.jpg) [08-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/08-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/10-konec-gotovogo-testa.jpg) [10-konec-gotovogo-testa-ves](iphone/b3-1-g8a-kniga-ru-ko-list-sozdat-knigu/10-konec-gotovogo-testa-ves.jpg) |  |

### ✅ книга uk,ru: лист → «Создать книгу» → хаб — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-row-book-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-row](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/02-ekran-pered-click-getbytestid-start-row.jpg) [02-ekran-pered-click-getbytestid-start-row-ves](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/02-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/03-ekran-pered-click-getbytestid-sheet-book.jpg) [03-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/03-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-uk') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/04-ekran-pered-click-getbytestid-sheet-book.jpg) [04-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/04-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/05-ekran-pered-click-getbytestid-sheet-book.jpg) [05-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/05-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('sheet-book-done') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/06-ekran-pered-click-getbytestid-sheet-book.jpg) [06-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/06-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 7 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [07-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/07-ekran-pered-check-getbyrole-checkbox-nam.jpg) [07-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/07-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/08-ekran-pered-click-getbytestid-start-emai.jpg) [08-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/08-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/10-konec-gotovogo-testa.jpg) [10-konec-gotovogo-testa-ves](iphone/b3-1-g8a-kniga-uk-ru-list-sozdat-knigu/10-konec-gotovogo-testa-ves.jpg) |  |

### ✅ контакты: почта поддержки и реквизиты — пометка «ждут» — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-kontakty-pochta-podderzhki-i-r`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-kontakty-pochta-podderzhki-i-r/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-kontakty-pochta-podderzhki-i-r/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Л1c: общая ссылка — карточка, листы, контракт формы, книга создаётся — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-row-spoken-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-row](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/02-ekran-pered-click-getbytestid-start-row.jpg) [02-ekran-pered-click-getbytestid-start-row-ves](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/02-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 3 | Экран перед «check» getByTestId('sheet-spoken').getByRole('radio', { name: 'По-р | ✅ прошёл | 0.0 с | [03-ekran-pered-check-getbytestid-sheet-spok](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/03-ekran-pered-check-getbytestid-sheet-spok.jpg) [03-ekran-pered-check-getbytestid-sheet-spok-ves](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/03-ekran-pered-check-getbytestid-sheet-spok-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('sheet-spoken-done') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-sheet-spok](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/04-ekran-pered-click-getbytestid-sheet-spok.jpg) [04-ekran-pered-click-getbytestid-sheet-spok-ves](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/04-ekran-pered-click-getbytestid-sheet-spok-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('sheet-book').getByTestId('book-lang-kk') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-sheet-book](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/05-ekran-pered-click-getbytestid-sheet-book.jpg) [05-ekran-pered-click-getbytestid-sheet-book-ves](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/05-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('start-kz-hint') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-start-kz-h](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/06-ekran-pered-click-getbytestid-start-kz-h.jpg) [06-ekran-pered-click-getbytestid-start-kz-h-ves](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/06-ekran-pered-click-getbytestid-start-kz-h-ves.jpg) |  |
| 7 | Экран перед «check» getByTestId('sheet-packs').getByRole('radio', { name: 'Казах | ✅ прошёл | 0.0 с | [07-ekran-pered-check-getbytestid-sheet-pack](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/07-ekran-pered-check-getbytestid-sheet-pack.jpg) [07-ekran-pered-check-getbytestid-sheet-pack-ves](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/07-ekran-pered-check-getbytestid-sheet-pack-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('sheet-packs-done') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-sheet-pack](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/08-ekran-pered-click-getbytestid-sheet-pack.jpg) [08-ekran-pered-click-getbytestid-sheet-pack-ves](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/08-ekran-pered-click-getbytestid-sheet-pack-ves.jpg) |  |
| 9 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [09-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/09-ekran-pered-check-getbyrole-checkbox-nam.jpg) [09-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/09-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/10-ekran-pered-click-getbytestid-start-emai.jpg) [10-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/10-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](iphone/b3-1-g8a-l1c-obschaya-ssylka-kartochka/12-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Л1c: ссылка АКНЦ — корё-сарам, рассказ по-русски, книга RU + KR, имя по-корейски — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g8a-l1c-ssylka-aknc-kore-saram-ras`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-l1c-ssylka-aknc-kore-saram-ras/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-l1c-ssylka-aknc-kore-saram-ras/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g8a-l1c-ssylka-aknc-kore-saram-ras/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g8a-l1c-ssylka-aknc-kore-saram-ras/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Л1c: prefers-reduced-motion — лист без анимации — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g8a-l1c-prefers-reduced-motion-lis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/b3-1-g8a-l1c-prefers-reduced-motion-lis/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/b3-1-g8a-l1c-prefers-reduced-motion-lis/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-row-book-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-row](iphone/b3-1-g8a-l1c-prefers-reduced-motion-lis/02-ekran-pered-click-getbytestid-start-row.jpg) [02-ekran-pered-click-getbytestid-start-row-ves](iphone/b3-1-g8a-l1c-prefers-reduced-motion-lis/02-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g8a-l1c-prefers-reduced-motion-lis/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g8a-l1c-prefers-reduced-motion-lis/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Л4c: смена языка на лету — следующий вопрос и его голос на новом языке — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [01-ekran-pered-reload-object-object](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/01-ekran-pered-reload-object-object.jpg) [01-ekran-pered-reload-object-object-ves](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/01-ekran-pered-reload-object-object-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-lang-chip') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-lan](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/02-ekran-pered-click-getbytestid-record-lan.jpg) [02-ekran-pered-click-getbytestid-record-lan-ves](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/02-ekran-pered-click-getbytestid-record-lan-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-testid="sheet-question-lang"][data-open="true | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-testid-sh](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/03-ekran-pered-click-locator-data-testid-sh.jpg) [03-ekran-pered-click-locator-data-testid-sh-ves](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/03-ekran-pered-click-locator-data-testid-sh-ves.jpg) |  |
| 4 | Экран перед «click» locator('[data-testid="sheet-question-lang"][data-open="true | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-data-testid-sh](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/04-ekran-pered-click-locator-data-testid-sh.jpg) [04-ekran-pered-click-locator-data-testid-sh-ves](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/04-ekran-pered-click-locator-data-testid-sh-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('record-skip') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-record-ski](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/05-ekran-pered-click-getbytestid-record-ski.jpg) [05-ekran-pered-click-getbytestid-record-ski-ves](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/05-ekran-pered-click-getbytestid-record-ski-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-listen') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-lis](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/06-ekran-pered-click-getbytestid-record-lis.jpg) [06-ekran-pered-click-getbytestid-record-lis-ves](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/06-ekran-pered-click-getbytestid-record-lis-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g10-l4c-smena-yazyka-na-letu-sledu/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Л4c: экран записи по-английски — вопрос голосом на языке рассказа — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-l4c-ekran-zapisi-po-angliyski`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [01-ekran-pered-reload-object-object](iphone/b3-1-g10-l4c-ekran-zapisi-po-angliyski/01-ekran-pered-reload-object-object.jpg) [01-ekran-pered-reload-object-object-ves](iphone/b3-1-g10-l4c-ekran-zapisi-po-angliyski/01-ekran-pered-reload-object-object-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-listen') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-lis](iphone/b3-1-g10-l4c-ekran-zapisi-po-angliyski/02-ekran-pered-click-getbytestid-record-lis.jpg) [02-ekran-pered-click-getbytestid-record-lis-ves](iphone/b3-1-g10-l4c-ekran-zapisi-po-angliyski/02-ekran-pered-click-getbytestid-record-lis-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g10-l4c-ekran-zapisi-po-angliyski/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g10-l4c-ekran-zapisi-po-angliyski/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Л4c: экран записи по-корейски (корё мар целиком) — вопрос банка по-корейски и голосом на корейском — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-l4c-ekran-zapisi-po-koreyski-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [01-ekran-pered-reload-object-object](iphone/b3-1-g10-l4c-ekran-zapisi-po-koreyski-k/01-ekran-pered-reload-object-object.jpg) [01-ekran-pered-reload-object-object-ves](iphone/b3-1-g10-l4c-ekran-zapisi-po-koreyski-k/01-ekran-pered-reload-object-object-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-listen') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-lis](iphone/b3-1-g10-l4c-ekran-zapisi-po-koreyski-k/02-ekran-pered-click-getbytestid-record-lis.jpg) [02-ekran-pered-click-getbytestid-record-lis-ves](iphone/b3-1-g10-l4c-ekran-zapisi-po-koreyski-k/02-ekran-pered-click-getbytestid-record-lis-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g10-l4c-ekran-zapisi-po-koreyski-k/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g10-l4c-ekran-zapisi-po-koreyski-k/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Л4c: экран записи по-турецки — вопрос голосом на языке рассказа — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-l4c-ekran-zapisi-po-turecki-vo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [01-ekran-pered-reload-object-object](iphone/b3-1-g10-l4c-ekran-zapisi-po-turecki-vo/01-ekran-pered-reload-object-object.jpg) [01-ekran-pered-reload-object-object-ves](iphone/b3-1-g10-l4c-ekran-zapisi-po-turecki-vo/01-ekran-pered-reload-object-object-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-listen') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-lis](iphone/b3-1-g10-l4c-ekran-zapisi-po-turecki-vo/02-ekran-pered-click-getbytestid-record-lis.jpg) [02-ekran-pered-click-getbytestid-record-lis-ves](iphone/b3-1-g10-l4c-ekran-zapisi-po-turecki-vo/02-ekran-pered-click-getbytestid-record-lis-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g10-l4c-ekran-zapisi-po-turecki-vo/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g10-l4c-ekran-zapisi-po-turecki-vo/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Л4c: экран записи по-украински — вопрос голосом на языке рассказа — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-l4c-ekran-zapisi-po-ukrainski`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [01-ekran-pered-reload-object-object](iphone/b3-1-g10-l4c-ekran-zapisi-po-ukrainski/01-ekran-pered-reload-object-object.jpg) [01-ekran-pered-reload-object-object-ves](iphone/b3-1-g10-l4c-ekran-zapisi-po-ukrainski/01-ekran-pered-reload-object-object-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-listen') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-lis](iphone/b3-1-g10-l4c-ekran-zapisi-po-ukrainski/02-ekran-pered-click-getbytestid-record-lis.jpg) [02-ekran-pered-click-getbytestid-record-lis-ves](iphone/b3-1-g10-l4c-ekran-zapisi-po-ukrainski/02-ekran-pered-click-getbytestid-record-lis-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g10-l4c-ekran-zapisi-po-ukrainski/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g10-l4c-ekran-zapisi-po-ukrainski/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Л9b: экран записи «По-корейски» (spoken_ko) — вопрос по-корейски и голосом на корейском — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-l9b-ekran-zapisi-po-koreyski-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [01-ekran-pered-reload-object-object](iphone/b3-1-g10-l9b-ekran-zapisi-po-koreyski-s/01-ekran-pered-reload-object-object.jpg) [01-ekran-pered-reload-object-object-ves](iphone/b3-1-g10-l9b-ekran-zapisi-po-koreyski-s/01-ekran-pered-reload-object-object-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-listen') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-lis](iphone/b3-1-g10-l9b-ekran-zapisi-po-koreyski-s/02-ekran-pered-click-getbytestid-record-lis.jpg) [02-ekran-pered-click-getbytestid-record-lis-ves](iphone/b3-1-g10-l9b-ekran-zapisi-po-koreyski-s/02-ekran-pered-click-getbytestid-record-lis-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g10-l9b-ekran-zapisi-po-koreyski-s/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g10-l9b-ekran-zapisi-po-koreyski-s/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ метаданные: canonical и Open Graph на главной и на ценах — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-metadannye-canonical-i-open-gr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /pricing | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-pricing](iphone/b3-1-g6-metadannye-canonical-i-open-gr/01-ekran-pered-goto-pricing.jpg) [01-ekran-pered-goto-pricing-ves](iphone/b3-1-g6-metadannye-canonical-i-open-gr/01-ekran-pered-goto-pricing-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g6-metadannye-canonical-i-open-gr/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g6-metadannye-canonical-i-open-gr/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ несуществующая глава семьи → «Такой страницы нет» и «К книге» — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-nesuschestvuyuschaya-glava-sem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-nesuschestvuyuschaya-glava-sem/01-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ❌ новая семья: старт → согласие → ответ → уточнение → глава RU | KR → голос по QR — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-novaya-sem-ya-start-soglasie-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g1-novaya-sem-ya-start-soglasie-o/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g1-novaya-sem-ya-start-soglasie-o/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ новый /start по ссылке АКНЦ: корё-сарам и RU + KR, имя по-корейски — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-novyy-start-po-ssylke-aknc-kor`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g6-novyy-start-po-ssylke-aknc-kor/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-novyy-start-po-ssylke-aknc-kor/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ новый /start: три блока, строка-итог, название из имени — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-novyy-start-tri-bloka-stroka-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g6-novyy-start-tri-bloka-stroka-i/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-novyy-start-tri-bloka-stroka-i/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ носители #232: ссылка в /admin/reviews → правка и оценка с телефона → отозвать — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByTestId('admin-menu').locator('summary') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-admin-menu](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/02-ekran-pered-click-getbytestid-admin-menu.jpg) [02-ekran-pered-click-getbytestid-admin-menu-ves](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/02-ekran-pered-click-getbytestid-admin-menu-ves.jpg) |  |
| 3 | Экран перед «goto» /admin/reviews?old=1 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin-reviews-old-1](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/03-ekran-pered-goto-admin-reviews-old-1.jpg) [03-ekran-pered-goto-admin-reviews-old-1-ves](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/03-ekran-pered-goto-admin-reviews-old-1-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Создать ссылку', exact: true }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: '고치려면 누르세요: 1' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: /^저장/ }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: '의미 4' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [08-ekran-pered-reload-object-object](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/08-ekran-pered-reload-object-object.jpg) [08-ekran-pered-reload-object-object-ves](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/08-ekran-pered-reload-object-object-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: /이전/ }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «goto» /admin/reviews | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-admin-reviews](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/10-ekran-pered-goto-admin-reviews.jpg) [10-ekran-pered-goto-admin-reviews-ves](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/10-ekran-pered-goto-admin-reviews-ves.jpg) |  |
| 11 | Экран перед «click» locator('[data-review-link]').filter({ hasText: 'Т. Е.' }).f | ✅ прошёл | 0.0 с | [11-ekran-pered-click-locator-data-review-li](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/11-ekran-pered-click-locator-data-review-li.jpg) [11-ekran-pered-click-locator-data-review-li-ves](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/11-ekran-pered-click-locator-data-review-li-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g14-nositeli-232-ssylka-v-admin-re/12-konec-gotovogo-testa.jpg) |  |

### ❌ общая ссылка /start: ничего не отмечено → книга RU, страница семьи без корейского — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-obschaya-ssylka-start-nichego`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g10-obschaya-ssylka-start-nichego/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g10-obschaya-ssylka-start-nichego/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ общий код АКНЦ — свой адрес, баланс — кнопка команды — iPhone, вертикально

Роль: центр · папка `iphone/b3-1-g15-obschiy-kod-aknc-svoy-adres-ba`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /admin | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-admin](iphone/b3-1-g15-obschiy-kod-aknc-svoy-adres-ba/01-ekran-pered-goto-admin.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g15-obschiy-kod-aknc-svoy-adres-ba/02-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 3 | Экран перед «goto» /admin/centers/aknc | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin-centers-aknc](iphone/b3-1-g15-obschiy-kod-aknc-svoy-adres-ba/03-ekran-pered-goto-admin-centers-aknc.jpg) [03-ekran-pered-goto-admin-centers-aknc-ves](iphone/b3-1-g15-obschiy-kod-aknc-svoy-adres-ba/03-ekran-pered-goto-admin-centers-aknc-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('admin-center-balance').locator('summary') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-admin-cent](iphone/b3-1-g15-obschiy-kod-aknc-svoy-adres-ba/04-ekran-pered-click-getbytestid-admin-cent.jpg) [04-ekran-pered-click-getbytestid-admin-cent-ves](iphone/b3-1-g15-obschiy-kod-aknc-svoy-adres-ba/04-ekran-pered-click-getbytestid-admin-cent-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('admin-center-balance').getByRole('button') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-admin-cent](iphone/b3-1-g15-obschiy-kod-aknc-svoy-adres-ba/05-ekran-pered-click-getbytestid-admin-cent.jpg) [05-ekran-pered-click-getbytestid-admin-cent-ves](iphone/b3-1-g15-obschiy-kod-aknc-svoy-adres-ba/05-ekran-pered-click-getbytestid-admin-cent-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b3-1-g15-obschiy-kod-aknc-svoy-adres-ba/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/b3-1-g15-obschiy-kod-aknc-svoy-adres-ba/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ один QR на главу → страница голосов главы по порядку; страницы историй остаются — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('listen-chapter') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-listen-cha](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/01-ekran-pered-click-getbytestid-listen-cha.jpg) [01-ekran-pered-click-getbytestid-listen-cha-ves](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/01-ekran-pered-click-getbytestid-listen-cha-ves.jpg) | кнопки ниже 48 px (4): «Апа» 26, «Атам» 26, «Әкем» 26, «Көке» 26 |
| 2 | Экран перед «click» getByRole('button', { name: 'Следующий →' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: /Слушать: 3\. Легенда о колодце/ | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ оплата: код общины, набранный до гидрации, включает «Применить» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-oplata-kod-obschiny-nabrannyy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g11-oplata-kod-obschiny-nabrannyy/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g11-oplata-kod-obschiny-nabrannyy/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ ответили на последний вопрос раздела → «Собираем главу…» → глава без перезагрузки — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-otvetili-na-posledniy-vopros-r`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «goto» /f/…/chapter/roots | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-f-chapter-roots](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/11-ekran-pered-goto-f-chapter-roots.jpg) [11-ekran-pered-goto-f-chapter-roots-ves](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/11-ekran-pered-goto-f-chapter-roots-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](iphone/b3-1-g9-otvetili-na-posledniy-vopros-r/12-konec-gotovogo-testa-ves.jpg) | кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ оферта и возврат — черновики: пометка «ждёт юриста», noindex, ссылки из подвала — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /legal/refund | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-legal-refund](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/01-ekran-pered-goto-legal-refund.jpg) [01-ekran-pered-goto-legal-refund-ves](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/01-ekran-pered-goto-legal-refund-ves.jpg) |  |
| 2 | Экран перед «goto» / | ✅ прошёл | 0.0 с | [02-ekran-pered-goto](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/02-ekran-pered-goto.jpg) [02-ekran-pered-goto-ves](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/02-ekran-pered-goto-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ очень длинный вопрос интервьюера и крупный шрифт: вопрос и «Прослушать» не закрыты — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-pau](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/02-ekran-pered-click-getbytestid-record-pau.jpg) [02-ekran-pered-click-getbytestid-record-pau-ves](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/02-ekran-pered-click-getbytestid-record-pau-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-record-don](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/03-ekran-pered-click-getbytestid-record-don.jpg) [03-ekran-pered-click-getbytestid-record-don-ves](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/03-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('record-again') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-record-aga](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/04-ekran-pered-click-getbytestid-record-aga.jpg) [04-ekran-pered-click-getbytestid-record-aga-ves](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/04-ekran-pered-click-getbytestid-record-aga-ves.jpg) |  |
| 5 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [05-ekran-pered-reload-object-object](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/05-ekran-pered-reload-object-object.jpg) [05-ekran-pered-reload-object-object-ves](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/05-ekran-pered-reload-object-object-ves.jpg) |  |
| 6 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [06-ekran-pered-reload-object-object](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/06-ekran-pered-reload-object-object.jpg) [06-ekran-pered-reload-object-object-ves](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/06-ekran-pered-reload-object-object-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g11-ochen-dlinnyy-vopros-interv-yu/07-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ передача владения целиком: соавтор → «Передать книгу» → ссылка из письма → «Принять книгу» → роли поменялись; удаление аккаунта: владельцу отказ, прежнему — удалён — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-peredacha-vladeniya-celikom-so`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account/books/6f5ad770… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account-books-6f5ad770](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/03-ekran-pered-goto-account-books-6f5ad770.jpg) [03-ekran-pered-goto-account-books-6f5ad770-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/03-ekran-pered-goto-account-books-6f5ad770-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('invite-send') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-invite-sen](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/04-ekran-pered-click-getbytestid-invite-sen.jpg) [04-ekran-pered-click-getbytestid-invite-sen-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/04-ekran-pered-click-getbytestid-invite-sen-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/05-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 6 | Экран перед «click» getByTestId('invite-accept') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-invite-acc](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/06-ekran-pered-click-getbytestid-invite-acc.jpg) |  |
| 7 | Экран перед «goto» /account/books/6f5ad770… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-account-books-6f5ad770](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/07-ekran-pered-goto-account-books-6f5ad770.jpg) [07-ekran-pered-goto-account-books-6f5ad770-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/07-ekran-pered-goto-account-books-6f5ad770-ves.jpg) |  |
| 8 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [08-ekran-pered-reload-object-object](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/08-ekran-pered-reload-object-object.jpg) [08-ekran-pered-reload-object-object-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/08-ekran-pered-reload-object-object-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('transfer-form').getByTestId('transfer-submit') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-transfer-f](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/09-ekran-pered-click-getbytestid-transfer-f.jpg) [09-ekran-pered-click-getbytestid-transfer-f-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/09-ekran-pered-click-getbytestid-transfer-f-ves.jpg) |  |
| 10 | Экран перед «goto» /account/books/6f5ad770… | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-account-books-6f5ad770](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/10-ekran-pered-goto-account-books-6f5ad770.jpg) [10-ekran-pered-goto-account-books-6f5ad770-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/10-ekran-pered-goto-account-books-6f5ad770-ves.jpg) |  |
| 11 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/11-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 12 | Экран перед «click» getByTestId('transfer-switch') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-transfer-s](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/12-ekran-pered-click-getbytestid-transfer-s.jpg) |  |
| 13 | Экран перед «goto» /account/transfer/… | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-account-transfer](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/13-ekran-pered-goto-account-transfer.jpg) [13-ekran-pered-goto-account-transfer-ves](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/13-ekran-pered-goto-account-transfer-ves.jpg) |  |
| 14 | Экран перед «click» getByTestId('transfer-accept') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-transfer-a](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/14-ekran-pered-click-getbytestid-transfer-a.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g7-peredacha-vladeniya-celikom-so/15-konec-gotovogo-testa.jpg) |  |

### ✅ переключатель в шапке: русский по умолчанию → English, выбор запоминается — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-pereklyuchatel-v-shapke-russki`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('site-menu-button') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-site-menu](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/01-ekran-pered-click-getbytestid-site-menu.jpg) [01-ekran-pered-click-getbytestid-site-menu-ves](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/01-ekran-pered-click-getbytestid-site-menu-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('locale-switcher').visible() | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-locale-swi](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/02-ekran-pered-click-getbytestid-locale-swi.jpg) [02-ekran-pered-click-getbytestid-locale-swi-ves](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/02-ekran-pered-click-getbytestid-locale-swi-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-testid="sheet-site-lang"][data-open="true"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-testid-sh](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/03-ekran-pered-click-locator-data-testid-sh.jpg) [03-ekran-pered-click-locator-data-testid-sh-ves](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/03-ekran-pered-click-locator-data-testid-sh-ves.jpg) |  |
| 4 | Экран перед «goto» /pricing | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-pricing](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/04-ekran-pered-goto-pricing.jpg) [04-ekran-pered-goto-pricing-ves](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/04-ekran-pered-goto-pricing-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('site-menu-button') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-site-menu](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/05-ekran-pered-click-getbytestid-site-menu.jpg) [05-ekran-pered-click-getbytestid-site-menu-ves](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/05-ekran-pered-click-getbytestid-site-menu-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('locale-switcher').visible() | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-locale-swi](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/06-ekran-pered-click-getbytestid-locale-swi.jpg) [06-ekran-pered-click-getbytestid-locale-swi-ves](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/06-ekran-pered-click-getbytestid-locale-swi-ves.jpg) |  |
| 7 | Экран перед «click» locator('[data-testid="sheet-site-lang"][data-open="true"]') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-locator-data-testid-sh](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/07-ekran-pered-click-locator-data-testid-sh.jpg) [07-ekran-pered-click-locator-data-testid-sh-ves](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/07-ekran-pered-click-locator-data-testid-sh-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/b3-1-g10-pereklyuchatel-v-shapke-russki/08-konec-gotovogo-testa-ves.jpg) |  |

### ✅ переозвучка → прежняя версия слушается → возврат до подтверждения → прежняя на месте, ссылка родных та же — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/…/audiobook | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f-audiobook](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/01-ekran-pered-goto-f-audiobook.jpg) [01-ekran-pered-goto-f-audiobook-ves](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/01-ekran-pered-goto-f-audiobook-ves.jpg) |  |
| 2 | Экран перед «goto» /listen/audiobook/42f69cf1…?s=TGX | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-listen-audiobook-42f69c](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/02-ekran-pered-goto-listen-audiobook-42f69c.jpg) [02-ekran-pered-goto-listen-audiobook-42f69c-ves](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/02-ekran-pered-goto-listen-audiobook-42f69c-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «goto» /admin/families?source=family&lab=42f69cf1 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-admin-families-source-f](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/04-ekran-pered-goto-admin-families-source-f.jpg) [04-ekran-pered-goto-admin-families-source-f-ves](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/04-ekran-pered-goto-admin-families-source-f-ves.jpg) |  |
| 5 | Экран перед «click» locator('[data-family="42f69cf1…" | ✅ прошёл | 0.0 с | [05-ekran-pered-click-locator-data-family-42](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/05-ekran-pered-click-locator-data-family-42.jpg) [05-ekran-pered-click-locator-data-family-42-ves](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/05-ekran-pered-click-locator-data-family-42-ves.jpg) |  |
| 6 | Экран перед «goto» /f/…/audiobook | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f-audiobook](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/06-ekran-pered-goto-f-audiobook.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g5-pereozvuchka-prezhnyaya-versiy/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ печать: центр доплачивает разницу, счёт один — iPhone, вертикально

Роль: центр · папка `iphone/b3-1-g15-pechat-centr-doplachivaet-razn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g15-pechat-centr-doplachivaet-razn/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «goto» /center/books/b212b6ab… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center-books-b212b6ab](iphone/b3-1-g15-pechat-centr-doplachivaet-razn/02-ekran-pered-goto-center-books-b212b6ab.jpg) |  |
| 3 | Экран перед «click» getByTestId('print-go') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-print-go](iphone/b3-1-g15-pechat-centr-doplachivaet-razn/03-ekran-pered-click-getbytestid-print-go.jpg) [03-ekran-pered-click-getbytestid-print-go-ves](iphone/b3-1-g15-pechat-centr-doplachivaet-razn/03-ekran-pered-click-getbytestid-print-go-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('print-add').locator('button[type=submit]') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-print-add](iphone/b3-1-g15-pechat-centr-doplachivaet-razn/04-ekran-pered-click-getbytestid-print-add.jpg) |  |
| 5 | Экран перед «goto» http://localhost:3000/center/print/new?book=287ba131-55f1-48 | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-http-localhost-3000-cen](iphone/b3-1-g15-pechat-centr-doplachivaet-razn/05-ekran-pered-goto-http-localhost-3000-cen.jpg) [05-ekran-pered-goto-http-localhost-3000-cen-ves](iphone/b3-1-g15-pechat-centr-doplachivaet-razn/05-ekran-pered-goto-http-localhost-3000-cen-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b3-1-g15-pechat-centr-doplachivaet-razn/06-konec-gotovogo-testa.jpg) |  |

### ✅ покупка (мок) → статусы → подтверждение «Книги вслух» → в очереди → плеер — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('ab-confirm-link') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-ab-confirm](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/01-ekran-pered-click-getbytestid-ab-confirm.jpg) [01-ekran-pered-click-getbytestid-ab-confirm-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/01-ekran-pered-click-getbytestid-ab-confirm-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('ab-names-listen') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-ab-names-l](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/02-ekran-pered-click-getbytestid-ab-names-l.jpg) [02-ekran-pered-click-getbytestid-ab-names-l-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/02-ekran-pered-click-getbytestid-ab-names-l-ves.jpg) |  |
| 3 | Экран перед «check» getByTestId('ab-check-chapters').locator('input') | ✅ прошёл | 0.0 с | [03-ekran-pered-check-getbytestid-ab-check-c](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/03-ekran-pered-check-getbytestid-ab-check-c.jpg) [03-ekran-pered-check-getbytestid-ab-check-c-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/03-ekran-pered-check-getbytestid-ab-check-c-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('ab-confirm-go') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-ab-confirm](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/04-ekran-pered-click-getbytestid-ab-confirm.jpg) [04-ekran-pered-click-getbytestid-ab-confirm-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/04-ekran-pered-click-getbytestid-ab-confirm-ves.jpg) |  |
| 5 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/05-ekran-pered-goto-f.jpg) [05-ekran-pered-goto-f-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/05-ekran-pered-goto-f-ves.jpg) |  |
| 6 | Экран перед «goto» /f/…/audiobook | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f-audiobook](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/06-ekran-pered-goto-f-audiobook.jpg) [06-ekran-pered-goto-f-audiobook-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/06-ekran-pered-goto-f-audiobook-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('ab-play') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-ab-play](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/07-ekran-pered-click-getbytestid-ab-play.jpg) [07-ekran-pered-click-getbytestid-ab-play-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/07-ekran-pered-click-getbytestid-ab-play-ves.jpg) |  |
| 8 | Экран перед «goto» /listen/audiobook/4a348702…?s=j-I | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-listen-audiobook-4a3487](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/08-ekran-pered-goto-listen-audiobook-4a3487.jpg) [08-ekran-pered-goto-listen-audiobook-4a3487-ves](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/08-ekran-pered-goto-listen-audiobook-4a3487-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g5-pokupka-mok-statusy-podtverzhd/09-konec-gotovogo-testa.jpg) |  |

### ✅ покупки v3: выбор книги, «Тариф и покупки», допы — 390 / 768 / 1440 — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-checkout](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/01-ekran-pered-goto-checkout.jpg) [01-ekran-pered-goto-checkout-ves](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/01-ekran-pered-goto-checkout-ves.jpg) |  |
| 2 | Экран перед «goto» /extras/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-extras](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/02-ekran-pered-goto-extras.jpg) [02-ekran-pered-goto-extras-ves](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/02-ekran-pered-goto-extras-ves.jpg) |  |
| 3 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-checkout](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/03-ekran-pered-goto-checkout.jpg) |  |
| 4 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-checkout-plan](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/04-ekran-pered-goto-checkout-plan.jpg) [04-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/04-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 5 | Экран перед «goto» /extras/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-extras](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/05-ekran-pered-goto-extras.jpg) [05-ekran-pered-goto-extras-ves](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/05-ekran-pered-goto-extras-ves.jpg) |  |
| 6 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-checkout](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/06-ekran-pered-goto-checkout.jpg) |  |
| 7 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-checkout-plan](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/07-ekran-pered-goto-checkout-plan.jpg) [07-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/07-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 8 | Экран перед «goto» /extras/… | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-extras](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/08-ekran-pered-goto-extras.jpg) [08-ekran-pered-goto-extras-ves](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/08-ekran-pered-goto-extras-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g3-pokupki-v3-vybor-knigi-tarif-i/09-konec-gotovogo-testa.jpg) |  |

### ✅ правка главы: заголовок, исправленный до гидрации, включает «Сохранить» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-pravka-glavy-zagolovok-ispravl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g11-pravka-glavy-zagolovok-ispravl/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g11-pravka-glavy-zagolovok-ispravl/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ правка руками: новое имя в тексте рассказа — в словаре — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-pravka-rukami-novoe-imya-v-tek`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g11-pravka-rukami-novoe-imya-v-tek/01-konec-gotovogo-testa.jpg) |  |

### ✅ приветствие на медленной сети: текст сразу, звук не успел за 1,5 с — без автозапуска, кнопка без скачка экрана — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-privetstvie-na-medlennoy-seti`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-link-name-za](iphone/b3-1-g1-privetstvie-na-medlennoy-seti/01-ekran-pered-click-getbyrole-link-name-za.jpg) [01-ekran-pered-click-getbyrole-link-name-za-ves](iphone/b3-1-g1-privetstvie-na-medlennoy-seti/01-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g1-privetstvie-na-medlennoy-seti/02-konec-gotovogo-testa.jpg) |  |

### ✅ приветствие v3: тёмный экран, текст не под кнопками — 390 / 768 — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g2-privetstvie-v3-temnyy-ekran-te`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g2-privetstvie-v3-temnyy-ekran-te/01-konec-gotovogo-testa.jpg) |  |

### ✅ приветствие: автозапуск в первый заход, второй — «▶ Послушать», «К первому вопросу» — больше не показывается — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-link-name-za](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/01-ekran-pered-click-getbyrole-link-name-za.jpg) [01-ekran-pered-click-getbyrole-link-name-za-ves](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/01-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: '❚❚ Пауза' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/02-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: '▶ Послушать' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «click» getByRole('link', { name: '← К книге' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-link-name-k](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/04-ekran-pered-click-getbyrole-link-name-k.jpg) |  |
| 5 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-link-name-za](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/05-ekran-pered-click-getbyrole-link-name-za.jpg) [05-ekran-pered-click-getbyrole-link-name-za-ves](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/05-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: '▶ Послушать' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/06-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: '❚❚ Пауза' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: '▶ Послушать' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'К первому вопросу' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/09-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 10 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-f](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/10-ekran-pered-goto-f.jpg) [10-ekran-pered-goto-f-ves](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/10-ekran-pered-goto-f-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-link-name-za](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/11-ekran-pered-click-getbyrole-link-name-za.jpg) [11-ekran-pered-click-getbyrole-link-name-za-ves](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/11-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](iphone/b3-1-g1-privetstvie-avtozapusk-v-pervy/12-konec-gotovogo-testa-ves.jpg) |  |

### ✅ приветствие: открыли без жеста (iPhone Safari) — «▶ Послушать», welcome_autoplayed_at не ставится — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-privetstvie-otkryli-bez-zhesta`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: '▶ Послушать' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-privetstvie-otkryli-bez-zhesta/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g1-privetstvie-otkryli-bez-zhesta/02-konec-gotovogo-testa.jpg) |  |

### ✅ приветствия нет у семьи с историей; у семьи без labs — есть (чат 2C-7: у всех) — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist/01-ekran-pered-goto-f.jpg) [01-ekran-pered-goto-f-ves](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist/01-ekran-pered-goto-f-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-za](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist/02-ekran-pered-click-getbyrole-link-name-za.jpg) [02-ekran-pered-click-getbyrole-link-name-za-ves](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist/02-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist/03-konec-gotovogo-testa.jpg) |  |

### ❌ приглашение команды: билет вместо секрета; неверное — обычная форма без ошибки — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-priglashenie-komandy-bilet-vme`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /start?country=KZ&invite=<скрыто> | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-start-country-kz-invite](iphone/b3-1-g6-priglashenie-komandy-bilet-vme/01-ekran-pered-goto-start-country-kz-invite.jpg) [01-ekran-pered-goto-start-country-kz-invite-ves](iphone/b3-1-g6-priglashenie-komandy-bilet-vme/01-ekran-pered-goto-start-country-kz-invite-ves.jpg) |  |
| 2 | Экран перед «check» getByRole('checkbox', { name: 'Казахская' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-priglashenie-komandy-bilet-vme/02-ekran-pered-check-getbyrole-checkbox-nam.jpg) [02-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-priglashenie-komandy-bilet-vme/02-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](iphone/b3-1-g6-priglashenie-komandy-bilet-vme/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-priglashenie-komandy-bilet-vme/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ Проверки: ссылка «текст» (2) и «слова» (1) → пройти с телефона → готово → отозвать — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/reviews | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-reviews](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/02-ekran-pered-goto-admin-reviews.jpg) [02-ekran-pered-goto-admin-reviews-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/02-ekran-pered-goto-admin-reviews-ves.jpg) |  |
| 3 | Экран перед «check» locator('input[name=pair][value="ru-ko"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-check-locator-input-name-pai](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/03-ekran-pered-check-locator-input-name-pai.jpg) [03-ekran-pered-check-locator-input-name-pai-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/03-ekran-pered-check-locator-input-name-pai-ves.jpg) |  |
| 4 | Экран перед «check» locator('[data-material] input[type=checkbox]:not([disabled] | ✅ прошёл | 0.0 с | [04-ekran-pered-check-locator-data-material](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/04-ekran-pered-check-locator-data-material.jpg) [04-ekran-pered-check-locator-data-material-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/04-ekran-pered-check-locator-data-material-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: /Создать ссылку/ }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «goto» /review/<ссылка> | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-review-ssylka](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/06-ekran-pered-goto-review-ssylka.jpg) [06-ekran-pered-goto-review-ssylka-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/06-ekran-pered-goto-review-ssylka-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('review2-start') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-review2-st](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/07-ekran-pered-click-getbytestid-review2-st.jpg) [07-ekran-pered-click-getbytestid-review2-st-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/07-ekran-pered-click-getbytestid-review2-st-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('para-error-0') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-para-error](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/08-ekran-pered-click-getbytestid-para-error.jpg) [08-ekran-pered-click-getbytestid-para-error-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/08-ekran-pered-click-getbytestid-para-error-ves.jpg) |  |
| 9 | Экран перед «click» locator('[data-paragraph="0"] [data-word]').first() | ✅ прошёл | 0.0 с | [09-ekran-pered-click-locator-data-paragraph](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/09-ekran-pered-click-locator-data-paragraph.jpg) [09-ekran-pered-click-locator-data-paragraph-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/09-ekran-pered-click-locator-data-paragraph-ves.jpg) | кнопки ниже 48 px (22): «나의» 21, «부모님은» 21, «블라디보스토크» 21, «근처» 21, «극동에서» 21 |
| 10 | Экран перед «click» getByTestId('reason-meaning') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-reason-mea](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/10-ekran-pered-click-getbytestid-reason-mea.jpg) [10-ekran-pered-click-getbytestid-reason-mea-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/10-ekran-pered-click-getbytestid-reason-mea-ves.jpg) | кнопки ниже 48 px (22): «나의» 21, «부모님은» 21, «블라디보스토크» 21, «근처» 21, «극동에서» 21 |
| 11 | Экран перед «click» getByTestId('fix-add') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-fix-add](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/11-ekran-pered-click-getbytestid-fix-add.jpg) [11-ekran-pered-click-getbytestid-fix-add-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/11-ekran-pered-click-getbytestid-fix-add-ves.jpg) | кнопки ниже 48 px (22): «나의» 21, «부모님은» 21, «블라디보스토크» 21, «근처» 21, «극동에서» 21 |
| 12 | Экран перед «click» getByTestId('para-rewrite-0') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-para-rewri](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/12-ekran-pered-click-getbytestid-para-rewri.jpg) [12-ekran-pered-click-getbytestid-para-rewri-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/12-ekran-pered-click-getbytestid-para-rewri-ves.jpg) | кнопки ниже 48 px (22): «나의» 21, «부모님은» 21, «블라디보스토크» 21, «근처» 21, «극동에서» 21 |
| 13 | Экран перед «click» getByTestId('para-save') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-para-save](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/13-ekran-pered-click-getbytestid-para-save.jpg) [13-ekran-pered-click-getbytestid-para-save-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/13-ekran-pered-click-getbytestid-para-save-ves.jpg) |  |
| 14 | Экран перед «click» getByTestId('para-ok-1') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-para-ok-1](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/14-ekran-pered-click-getbytestid-para-ok-1.jpg) [14-ekran-pered-click-getbytestid-para-ok-1-ves](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/14-ekran-pered-click-getbytestid-para-ok-1-ves.jpg) | кнопки ниже 48 px (22): «나의» 21, «부모님은» 21, «블라디보스토크» 21, «근처» 21, «극동에서» 21 |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g13-proverki-ssylka-tekst-2-i-slov/15-konec-gotovogo-testa.jpg) |  |

### ✅ промокоды: кампания в админке → ссылка → код подставлен на оплате; чужой код — ошибка — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-promokody-kampaniya-v-adminke`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-promokody-kampaniya-v-adminke/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/promo | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-promo](iphone/b3-1-g3-promokody-kampaniya-v-adminke/02-ekran-pered-goto-admin-promo.jpg) [02-ekran-pered-goto-admin-promo-ves](iphone/b3-1-g3-promokody-kampaniya-v-adminke/02-ekran-pered-goto-admin-promo-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('promo-create').getByRole('button', { name: 'Соз | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-promo-crea](iphone/b3-1-g3-promokody-kampaniya-v-adminke/03-ekran-pered-click-getbytestid-promo-crea.jpg) [03-ekran-pered-click-getbytestid-promo-crea-ves](iphone/b3-1-g3-promokody-kampaniya-v-adminke/03-ekran-pered-click-getbytestid-promo-crea-ves.jpg) |  |
| 4 | Экран перед «goto» /checkout/promo/E2EMY2WNCEH | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-checkout-promo-e2emy2wn](iphone/b3-1-g3-promokody-kampaniya-v-adminke/04-ekran-pered-goto-checkout-promo-e2emy2wn.jpg) [04-ekran-pered-goto-checkout-promo-e2emy2wn-ves](iphone/b3-1-g3-promokody-kampaniya-v-adminke/04-ekran-pered-goto-checkout-promo-e2emy2wn-ves.jpg) |  |
| 5 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-checkout](iphone/b3-1-g3-promokody-kampaniya-v-adminke/05-ekran-pered-goto-checkout.jpg) [05-ekran-pered-goto-checkout-ves](iphone/b3-1-g3-promokody-kampaniya-v-adminke/05-ekran-pered-goto-checkout-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('promo-apply') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-promo-appl](iphone/b3-1-g3-promokody-kampaniya-v-adminke/06-ekran-pered-click-getbytestid-promo-appl.jpg) [06-ekran-pered-click-getbytestid-promo-appl-ves](iphone/b3-1-g3-promokody-kampaniya-v-adminke/06-ekran-pered-click-getbytestid-promo-appl-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g3-promokody-kampaniya-v-adminke/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g3-promokody-kampaniya-v-adminke/07-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ✅ путь комиссии: семья → глава → QR → голоса главы → книга — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» locator('#toc-roots a') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-locator-toc-roots-a](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/01-ekran-pered-click-locator-toc-roots-a.jpg) [01-ekran-pered-click-locator-toc-roots-a-ves](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/01-ekran-pered-click-locator-toc-roots-a-ves.jpg) |  |
| 2 | Экран перед «goto» /chapter/<ссылка>?token=… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-chapter-ssylka-token](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/02-ekran-pered-goto-chapter-ssylka-token.jpg) [02-ekran-pered-goto-chapter-ssylka-token-ves](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/02-ekran-pered-goto-chapter-ssylka-token-ves.jpg) | кнопки ниже 48 px (4): «Апа» 26, «Атам» 26, «Әкем» 26, «Көке» 26 |
| 3 | Экран перед «goto» /f/…/chapter/roots | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-f-chapter-roots](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/03-ekran-pered-goto-f-chapter-roots.jpg) [03-ekran-pered-goto-f-chapter-roots-ves](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/03-ekran-pered-goto-f-chapter-roots-ves.jpg) |  |
| 4 | Экран перед «goto» /listen/chapter/<ссылка>/roots?s | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-listen-chapter-ssylka-r](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/04-ekran-pered-goto-listen-chapter-ssylka-r.jpg) [04-ekran-pered-goto-listen-chapter-ssylka-r-ves](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/04-ekran-pered-goto-listen-chapter-ssylka-r-ves.jpg) | кнопки ниже 48 px (4): «Апа» 26, «Атам» 26, «Әкем» 26, «Көке» 26 |
| 5 | Экран перед «click» getByRole('button', { name: 'Следующий →' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «goto» /book/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-book](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/06-ekran-pered-goto-book.jpg) [06-ekran-pered-goto-book-ves](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/06-ekran-pered-goto-book-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g9-put-komissii-sem-ya-glava-qr-g/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ путь платящей семьи: книга → интервью → глава → оплаты и допы → вторая книга → кабинет → админка — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [03-ekran-pered-reload-object-object](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/03-ekran-pered-reload-object-object.jpg) [03-ekran-pered-reload-object-object-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/03-ekran-pered-reload-object-object-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-link-name-za](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/04-ekran-pered-click-getbyrole-link-name-za.jpg) [04-ekran-pered-click-getbyrole-link-name-za-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/04-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/05-ekran-pered-setinputfiles-locator-input.jpg) [05-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/05-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [07-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/07-ekran-pered-setinputfiles-locator-input.jpg) [07-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/07-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [09-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/09-ekran-pered-setinputfiles-locator-input.jpg) [09-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/09-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/12-ekran-pered-click-getbyrole-button-name.jpg) [12-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/12-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 13 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/13-ekran-pered-click-getbyrole-button-name.jpg) [13-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/13-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 14 | Экран перед «click» getByRole('button', { name: 'Пропустить', exact: true }) | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/14-ekran-pered-click-getbyrole-button-name.jpg) [14-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/14-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 15 | Экран перед «goto» /f/…/chapter/roots | ✅ прошёл | 0.0 с | [15-ekran-pered-goto-f-chapter-roots](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/15-ekran-pered-goto-f-chapter-roots.jpg) [15-ekran-pered-goto-f-chapter-roots-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/15-ekran-pered-goto-f-chapter-roots-ves.jpg) |  |
| 16 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [16-ekran-pered-reload-object-object](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/16-ekran-pered-reload-object-object.jpg) [16-ekran-pered-reload-object-object-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/16-ekran-pered-reload-object-object-ves.jpg) |  |
| 17 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [17-ekran-pered-goto-f](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/17-ekran-pered-goto-f.jpg) [17-ekran-pered-goto-f-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/17-ekran-pered-goto-f-ves.jpg) |  |
| 18 | Экран перед «click» getByTestId('tile-extras') | ✅ прошёл | 0.0 с | [18-ekran-pered-click-getbytestid-tile-extra](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/18-ekran-pered-click-getbytestid-tile-extra.jpg) [18-ekran-pered-click-getbytestid-tile-extra-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/18-ekran-pered-click-getbytestid-tile-extra-ves.jpg) |  |
| 19 | Экран перед «click» getByTestId('checkout-extras') | ✅ прошёл | 0.0 с | [19-ekran-pered-click-getbytestid-checkout-e](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/19-ekran-pered-click-getbytestid-checkout-e.jpg) [19-ekran-pered-click-getbytestid-checkout-e-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/19-ekran-pered-click-getbytestid-checkout-e-ves.jpg) |  |
| 20 | Экран перед «click» getByTestId('shop-extras') | ✅ прошёл | 0.0 с | [20-ekran-pered-click-getbytestid-shop-extra](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/20-ekran-pered-click-getbytestid-shop-extra.jpg) [20-ekran-pered-click-getbytestid-shop-extra-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/20-ekran-pered-click-getbytestid-shop-extra-ves.jpg) |  |
| 21 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [21-ekran-pered-goto-checkout-plan](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/21-ekran-pered-goto-checkout-plan.jpg) [21-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/21-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 22 | Экран перед «click» getByTestId('edition-choose-standard').or(locator('[data-tes | ✅ прошёл | 0.0 с | [22-ekran-pered-click-getbytestid-edition-ch](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/22-ekran-pered-click-getbytestid-edition-ch.jpg) [22-ekran-pered-click-getbytestid-edition-ch-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/22-ekran-pered-click-getbytestid-edition-ch-ves.jpg) |  |
| 23 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [23-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/23-ekran-pered-click-getbyrole-button-name.jpg) [23-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/23-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 24 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [24-ekran-pered-goto-checkout-plan](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/24-ekran-pered-goto-checkout-plan.jpg) [24-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/24-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 25 | Экран перед «click» getByTestId('edition-choose-full').or(locator('[data-testid= | ✅ прошёл | 0.0 с | [25-ekran-pered-click-getbytestid-edition-ch](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/25-ekran-pered-click-getbytestid-edition-ch.jpg) [25-ekran-pered-click-getbytestid-edition-ch-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/25-ekran-pered-click-getbytestid-edition-ch-ves.jpg) |  |
| 26 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [26-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/26-ekran-pered-click-getbyrole-button-name.jpg) [26-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/26-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 27 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [27-ekran-pered-goto-checkout-plan](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/27-ekran-pered-goto-checkout-plan.jpg) [27-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/27-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 28 | Экран перед «click» locator('[data-testid="shop-row"][data-row="print-1"]').getB | ✅ прошёл | 0.0 с | [28-ekran-pered-click-locator-data-testid-sh](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/28-ekran-pered-click-locator-data-testid-sh.jpg) [28-ekran-pered-click-locator-data-testid-sh-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/28-ekran-pered-click-locator-data-testid-sh-ves.jpg) |  |
| 29 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [29-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/29-ekran-pered-click-getbyrole-button-name.jpg) [29-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/29-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 30 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [30-ekran-pered-goto-checkout-plan](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/30-ekran-pered-goto-checkout-plan.jpg) [30-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/30-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 31 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [31-ekran-pered-goto-checkout-plan](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/31-ekran-pered-goto-checkout-plan.jpg) [31-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/31-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 32 | Экран перед «click» locator('#tale').getByRole('button', { name: /^Оформить сказ | ✅ прошёл | 0.0 с | [32-ekran-pered-click-locator-tale-getbyrole](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/32-ekran-pered-click-locator-tale-getbyrole.jpg) [32-ekran-pered-click-locator-tale-getbyrole-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/32-ekran-pered-click-locator-tale-getbyrole-ves.jpg) |  |
| 33 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [33-ekran-pered-goto-f](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/33-ekran-pered-goto-f.jpg) [33-ekran-pered-goto-f-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/33-ekran-pered-goto-f-ves.jpg) |  |
| 34 | Экран перед «click» getByTestId('second-book') | ✅ прошёл | 0.0 с | [34-ekran-pered-click-getbytestid-second-boo](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/34-ekran-pered-click-getbytestid-second-boo.jpg) [34-ekran-pered-click-getbytestid-second-boo-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/34-ekran-pered-click-getbytestid-second-boo-ves.jpg) |  |
| 35 | Экран перед «click» getByTestId('start-country-next') | ✅ прошёл | 0.0 с | [35-ekran-pered-click-getbytestid-start-coun](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/35-ekran-pered-click-getbytestid-start-coun.jpg) [35-ekran-pered-click-getbytestid-start-coun-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/35-ekran-pered-click-getbytestid-start-coun-ves.jpg) |  |
| 36 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [36-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/36-ekran-pered-check-getbyrole-checkbox-nam.jpg) [36-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/36-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 37 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [37-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/37-ekran-pered-click-getbyrole-button-name.jpg) [37-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/37-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 38 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [38-ekran-pered-goto-checkout-plan](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/38-ekran-pered-goto-checkout-plan.jpg) [38-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/38-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 39 | Экран перед «click» getByTestId('edition-choose-standard').or(locator('[data-tes | ✅ прошёл | 0.0 с | [39-ekran-pered-click-getbytestid-edition-ch](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/39-ekran-pered-click-getbytestid-edition-ch.jpg) [39-ekran-pered-click-getbytestid-edition-ch-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/39-ekran-pered-click-getbytestid-edition-ch-ves.jpg) |  |
| 40 | Экран перед «click» getByRole('button', { name: 'Оплатить (демо)' }) | ✅ прошёл | 0.0 с | [40-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/40-ekran-pered-click-getbyrole-button-name.jpg) [40-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/40-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 41 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [41-ekran-pered-goto-f](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/41-ekran-pered-goto-f.jpg) [41-ekran-pered-goto-f-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/41-ekran-pered-goto-f-ves.jpg) |  |
| 42 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [42-ekran-pered-goto-f](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/42-ekran-pered-goto-f.jpg) [42-ekran-pered-goto-f-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/42-ekran-pered-goto-f-ves.jpg) |  |
| 43 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [43-ekran-pered-goto-account](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/43-ekran-pered-goto-account.jpg) [43-ekran-pered-goto-account-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/43-ekran-pered-goto-account-ves.jpg) |  |
| 44 | Экран перед «goto» /start?country=KZ&from=… | ✅ прошёл | 0.0 с | [44-ekran-pered-goto-start-country-kz-from](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/44-ekran-pered-goto-start-country-kz-from.jpg) [44-ekran-pered-goto-start-country-kz-from-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/44-ekran-pered-goto-start-country-kz-from-ves.jpg) |  |
| 45 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [45-ekran-pered-goto-account](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/45-ekran-pered-goto-account.jpg) [45-ekran-pered-goto-account-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/45-ekran-pered-goto-account-ves.jpg) |  |
| 46 | Экран перед «click» getByTestId('account-books').locator('li').filter({ hasText: | ✅ прошёл | 0.0 с | [46-ekran-pered-click-getbytestid-account-bo](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/46-ekran-pered-click-getbytestid-account-bo.jpg) [46-ekran-pered-click-getbytestid-account-bo-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/46-ekran-pered-click-getbytestid-account-bo-ves.jpg) |  |
| 47 | Экран перед «click» getByTestId('order').filter({ hasText: /(?<!\d)(?<!\d\s)23\s | ✅ прошёл | 0.0 с | [47-ekran-pered-click-getbytestid-order-filt](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/47-ekran-pered-click-getbytestid-order-filt.jpg) [47-ekran-pered-click-getbytestid-order-filt-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/47-ekran-pered-click-getbytestid-order-filt-ves.jpg) |  |
| 48 | Экран перед «click» getByTestId('order').filter({ hasText: 'Сказка' }).first().g | ✅ прошёл | 0.0 с | [48-ekran-pered-click-getbytestid-order-filt](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/48-ekran-pered-click-getbytestid-order-filt.jpg) [48-ekran-pered-click-getbytestid-order-filt-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/48-ekran-pered-click-getbytestid-order-filt-ves.jpg) |  |
| 49 | Экран перед «click» getByTestId('order').filter({ hasText: 'Сказка' }).first().g | ✅ прошёл | 0.0 с | [49-ekran-pered-click-getbytestid-order-filt](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/49-ekran-pered-click-getbytestid-order-filt.jpg) [49-ekran-pered-click-getbytestid-order-filt-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/49-ekran-pered-click-getbytestid-order-filt-ves.jpg) |  |
| 50 | Экран перед «goto» http://localhost:3000/account/books/540d83af-2102-46db-8ee9- | ✅ прошёл | 0.0 с | [50-ekran-pered-goto-http-localhost-3000-acc](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/50-ekran-pered-goto-http-localhost-3000-acc.jpg) [50-ekran-pered-goto-http-localhost-3000-acc-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/50-ekran-pered-goto-http-localhost-3000-acc-ves.jpg) |  |
| 51 | Экран перед «click» getByTestId('invite-send') | ✅ прошёл | 0.0 с | [51-ekran-pered-click-getbytestid-invite-sen](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/51-ekran-pered-click-getbytestid-invite-sen.jpg) [51-ekran-pered-click-getbytestid-invite-sen-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/51-ekran-pered-click-getbytestid-invite-sen-ves.jpg) |  |
| 52 | Экран перед «goto» http://localhost:3000/account/books/540d83af-2102-46db-8ee9- | ✅ прошёл | 0.0 с | [52-ekran-pered-goto-http-localhost-3000-acc](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/52-ekran-pered-goto-http-localhost-3000-acc.jpg) [52-ekran-pered-goto-http-localhost-3000-acc-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/52-ekran-pered-goto-http-localhost-3000-acc-ves.jpg) |  |
| 53 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [53-ekran-pered-click-getbytestid-auth-send](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/53-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 54 | Экран перед «click» getByTestId('invite-accept') | ✅ прошёл | 0.0 с | [54-ekran-pered-click-getbytestid-invite-acc](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/54-ekran-pered-click-getbytestid-invite-acc.jpg) [54-ekran-pered-click-getbytestid-invite-acc-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/54-ekran-pered-click-getbytestid-invite-acc-ves.jpg) |  |
| 55 | Экран перед «click» getByTestId('account-books').locator('li').filter({ hasText: | ✅ прошёл | 0.0 с | [55-ekran-pered-click-getbytestid-account-bo](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/55-ekran-pered-click-getbytestid-account-bo.jpg) [55-ekran-pered-click-getbytestid-account-bo-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/55-ekran-pered-click-getbytestid-account-bo-ves.jpg) |  |
| 56 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [56-ekran-pered-goto-account](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/56-ekran-pered-goto-account.jpg) [56-ekran-pered-goto-account-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/56-ekran-pered-goto-account-ves.jpg) |  |
| 57 | Экран перед «click» getByTestId('account-books').locator('li').filter({ hasText: | ✅ прошёл | 0.0 с | [57-ekran-pered-click-getbytestid-account-bo](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/57-ekran-pered-click-getbytestid-account-bo.jpg) [57-ekran-pered-click-getbytestid-account-bo-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/57-ekran-pered-click-getbytestid-account-bo-ves.jpg) |  |
| 58 | Экран перед «goto» http://localhost:3000/account/books/540d83af-2102-46db-8ee9- | ✅ прошёл | 0.0 с | [58-ekran-pered-goto-http-localhost-3000-acc](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/58-ekran-pered-goto-http-localhost-3000-acc.jpg) [58-ekran-pered-goto-http-localhost-3000-acc-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/58-ekran-pered-goto-http-localhost-3000-acc-ves.jpg) |  |
| 59 | Экран перед «click» getByTestId('cabinet-members').locator('[data-testid="member | ✅ прошёл | 0.0 с | [59-ekran-pered-click-getbytestid-cabinet-me](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/59-ekran-pered-click-getbytestid-cabinet-me.jpg) [59-ekran-pered-click-getbytestid-cabinet-me-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/59-ekran-pered-click-getbytestid-cabinet-me-ves.jpg) |  |
| 60 | Экран перед «goto» http://localhost:3000/account/books/540d83af-2102-46db-8ee9- | ✅ прошёл | 0.0 с | [60-ekran-pered-goto-http-localhost-3000-acc](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/60-ekran-pered-goto-http-localhost-3000-acc.jpg) [60-ekran-pered-goto-http-localhost-3000-acc-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/60-ekran-pered-goto-http-localhost-3000-acc-ves.jpg) |  |
| 61 | Конец готового теста | ✅ прошёл | 0.0 с | [61-konec-gotovogo-testa](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/61-konec-gotovogo-testa.jpg) [61-konec-gotovogo-testa-ves](iphone/b3-1-g8-put-platyaschey-sem-i-kniga-in/61-konec-gotovogo-testa-ves.jpg) |  |

### ✅ раздел из одних перенесённых кусков: текст куска с пометкой, «Послушать главу» — не «0» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-razdel-iz-odnih-perenesennyh-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g9-razdel-iz-odnih-perenesennyh-k/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g9-razdel-iz-odnih-perenesennyh-k/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ рассказ по-турецки, интерфейс ru: приветствие и запись — tr; «Записали» исчезает; кнопка видна; чип в строке «К книге» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-rasskaz-po-turecki-interfeys-r`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-record](iphone/b3-1-g10-rasskaz-po-turecki-interfeys-r/01-ekran-pered-goto-record.jpg) [01-ekran-pered-goto-record-ves](iphone/b3-1-g10-rasskaz-po-turecki-interfeys-r/01-ekran-pered-goto-record-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('welcome-go') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-welcome-go](iphone/b3-1-g10-rasskaz-po-turecki-interfeys-r/02-ekran-pered-click-getbytestid-welcome-go.jpg) |  |
| 3 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g10-rasskaz-po-turecki-interfeys-r/03-ekran-pered-setinputfiles-locator-input.jpg) [03-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g10-rasskaz-po-turecki-interfeys-r/03-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 4 | Экран перед «goto» /record/…?welcome=done | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-record-welcome-done](iphone/b3-1-g10-rasskaz-po-turecki-interfeys-r/04-ekran-pered-goto-record-welcome-done.jpg) [04-ekran-pered-goto-record-welcome-done-ves](iphone/b3-1-g10-rasskaz-po-turecki-interfeys-r/04-ekran-pered-goto-record-welcome-done-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g10-rasskaz-po-turecki-interfeys-r/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g10-rasskaz-po-turecki-interfeys-r/05-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ рецепт семьи: вопрос и «Прослушать вопрос» видны целиком — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-recept-sem-i-vopros-i-proslush`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('recipe-begin') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-recipe-beg](iphone/b3-1-g11-recept-sem-i-vopros-i-proslush/01-ekran-pered-click-getbytestid-recipe-beg.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g11-recept-sem-i-vopros-i-proslush/02-ekran-pered-click-getbytestid-record-sta.jpg) |  |
| 3 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-record-pau](iphone/b3-1-g11-recept-sem-i-vopros-i-proslush/03-ekran-pered-click-getbytestid-record-pau.jpg) |  |
| 4 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-record-don](iphone/b3-1-g11-recept-sem-i-vopros-i-proslush/04-ekran-pered-click-getbytestid-record-don.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g11-recept-sem-i-vopros-i-proslush/05-konec-gotovogo-testa.jpg) |  |

### ✅ Россия: экран «пока не открылись» без полей; сервер книгу не создаёт — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «selectOption» RU | ✅ прошёл | 0.0 с | [01-ekran-pered-selectoption-ru](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/01-ekran-pered-selectoption-ru.jpg) [01-ekran-pered-selectoption-ru-ves](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/01-ekran-pered-selectoption-ru-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-country-other') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-coun](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/02-ekran-pered-click-getbytestid-start-coun.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ свой вариант: слово в тексте и в словаре; карточек больше нет — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-svoy-variant-slovo-v-tekste-i`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('word-check').getByTestId('word-own-save') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-word-check](iphone/b3-1-g11-svoy-variant-slovo-v-tekste-i/01-ekran-pered-click-getbytestid-word-check.jpg) [01-ekran-pered-click-getbytestid-word-check-ves](iphone/b3-1-g11-svoy-variant-slovo-v-tekste-i/01-ekran-pered-click-getbytestid-word-check-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g11-svoy-variant-slovo-v-tekste-i/02-konec-gotovogo-testa.jpg) |  |

### ✅ семья без согласия (не через /start): запасной экран перед страницей семьи и записью — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-record](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/01-ekran-pered-goto-record.jpg) [01-ekran-pered-goto-record-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/01-ekran-pered-goto-record-ves.jpg) |  |
| 2 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/02-ekran-pered-check-getbyrole-checkbox-nam.jpg) [02-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/02-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Продолжить к записи' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'К первому вопросу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/05-ekran-pered-setinputfiles-locator-input.jpg) [05-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/05-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-f](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/07-ekran-pered-goto-f.jpg) [07-ekran-pered-goto-f-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/07-ekran-pered-goto-f-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/b3-1-g6-sem-ya-bez-soglasiya-ne-cherez/08-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ семья центра: печать −15 % без кода — iPhone, вертикально

Роль: центр · папка `iphone/b3-1-g15-sem-ya-centra-pechat-15-bez-ko`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /checkout/…?plan=print-1 | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-checkout-plan-print-1](iphone/b3-1-g15-sem-ya-centra-pechat-15-bez-ko/01-ekran-pered-goto-checkout-plan-print-1.jpg) [01-ekran-pered-goto-checkout-plan-print-1-ves](iphone/b3-1-g15-sem-ya-centra-pechat-15-bez-ko/01-ekran-pered-goto-checkout-plan-print-1-ves.jpg) |  |
| 2 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-checkout-plan-digital-2](iphone/b3-1-g15-sem-ya-centra-pechat-15-bez-ko/02-ekran-pered-goto-checkout-plan-digital-2.jpg) [02-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/b3-1-g15-sem-ya-centra-pechat-15-bez-ko/02-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 3 | Экран перед «goto» /checkout/…/plan | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-checkout-plan](iphone/b3-1-g15-sem-ya-centra-pechat-15-bez-ko/03-ekran-pered-goto-checkout-plan.jpg) [03-ekran-pered-goto-checkout-plan-ves](iphone/b3-1-g15-sem-ya-centra-pechat-15-bez-ko/03-ekran-pered-goto-checkout-plan-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g15-sem-ya-centra-pechat-15-bez-ko/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b3-1-g15-sem-ya-centra-pechat-15-bez-ko/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ словарь имён: имя, набранное до гидрации, включает «Добавить» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-slovar-imen-imya-nabrannoe-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g11-slovar-imen-imya-nabrannoe-do/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g11-slovar-imen-imya-nabrannoe-do/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ смена языков книги: галочка, поставленная до гидрации, включает «Сменить языки книги» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-smena-yazykov-knigi-galochka-p`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: 'Согласен' }) | ✅ прошёл | 0.0 с |  | снимок не вышел: page.waitForLoadState: Timeout 10000ms exceeded. |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g11-smena-yazykov-knigi-galochka-p/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g11-smena-yazykov-knigi-galochka-p/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ согласие /consent: галочка, поставленная до гидрации, включает «Продолжить к записи» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-soglasie-consent-galochka-post`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с |  | снимок не вышел: page.waitForLoadState: Timeout 10000ms exceeded. |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g11-soglasie-consent-galochka-post/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g11-soglasie-consent-galochka-post/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ согласие на /start по-прежнему обязательно, почта не уходит в запрос создания книги — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-soglasie-na-start-po-prezhnemu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Указать сейчас' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g7-soglasie-na-start-po-prezhnemu/05-konec-gotovogo-testa-ves.jpg) |  |

### ❌ ссылка центра АКНЦ: книга в центре, RU | KR, баннер, код −15 %, первый ответ записан — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-ssylka-centra-aknc-kniga-v-cen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-ssylka-centra-aknc-kniga-v-cen/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](iphone/b3-1-g7-ssylka-centra-aknc-kniga-v-cen/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](iphone/b3-1-g7-ssylka-centra-aknc-kniga-v-cen/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](iphone/b3-1-g7-ssylka-centra-aknc-kniga-v-cen/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](iphone/b3-1-g7-ssylka-centra-aknc-kniga-v-cen/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ страна — до имён; ответ виден в форме, меняется и уходит в запрос создания книги — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «selectOption» getByTestId('start-country') | ✅ прошёл | 0.0 с | [01-ekran-pered-selectoption-getbytestid-sta](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/01-ekran-pered-selectoption-getbytestid-sta.jpg) [01-ekran-pered-selectoption-getbytestid-sta-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/01-ekran-pered-selectoption-getbytestid-sta-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-region-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-regi](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/02-ekran-pered-click-getbytestid-start-regi.jpg) [02-ekran-pered-click-getbytestid-start-regi-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/02-ekran-pered-click-getbytestid-start-regi-ves.jpg) |  |
| 3 | Экран перед «selectOption» getByTestId('start-country') | ✅ прошёл | 0.0 с | [03-ekran-pered-selectoption-getbytestid-sta](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/03-ekran-pered-selectoption-getbytestid-sta.jpg) [03-ekran-pered-selectoption-getbytestid-sta-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/03-ekran-pered-selectoption-getbytestid-sta-ves.jpg) |  |
| 4 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [04-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/04-ekran-pered-check-getbyrole-checkbox-nam.jpg) [04-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/04-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/05-ekran-pered-click-getbytestid-start-emai.jpg) [05-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/05-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g6-strana-do-imen-otvet-viden-v-f/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ страница носителя v2: задание → карточки (👍 ✏️ ❓ пропуск) → итог → почта — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-g13-stranica-nositelya-v2-zadanie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/reviews | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-reviews](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/02-ekran-pered-goto-admin-reviews.jpg) [02-ekran-pered-goto-admin-reviews-ves](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/02-ekran-pered-goto-admin-reviews-ves.jpg) |  |
| 3 | Экран перед «selectOption» kk | ✅ прошёл | 0.0 с | [03-ekran-pered-selectoption-kk](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/03-ekran-pered-selectoption-kk.jpg) [03-ekran-pered-selectoption-kk-ves](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/03-ekran-pered-selectoption-kk-ves.jpg) |  |
| 4 | Экран перед «goto» /review/<ссылка> | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-review-ssylka](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/04-ekran-pered-goto-review-ssylka.jpg) [04-ekran-pered-goto-review-ssylka-ves](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/04-ekran-pered-goto-review-ssylka-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('v2-start') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-v2-start](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/05-ekran-pered-click-getbytestid-v2-start.jpg) |  |
| 6 | Экран перед «click» getByTestId('v2-ok') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-v2-ok](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/06-ekran-pered-click-getbytestid-v2-ok.jpg) |  |
| 7 | Экран перед «click» getByTestId('v2-fix') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-v2-fix](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/07-ekran-pered-click-getbytestid-v2-fix.jpg) |  |
| 8 | Экран перед «check» locator('[data-testid^="v2-voice-"]').first() | ✅ прошёл | 0.0 с | [08-ekran-pered-check-locator-data-testid-v2](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/08-ekran-pered-check-locator-data-testid-v2.jpg) [08-ekran-pered-check-locator-data-testid-v2-ves](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/08-ekran-pered-check-locator-data-testid-v2-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('v2-unclear') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-v2-unclear](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/09-ekran-pered-click-getbytestid-v2-unclear.jpg) |  |
| 10 | Экран перед «click» getByTestId('v2-skip') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-v2-skip](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/10-ekran-pered-click-getbytestid-v2-skip.jpg) |  |
| 11 | Экран перед «click» getByTestId('v2-ok') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-v2-ok](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/11-ekran-pered-click-getbytestid-v2-ok.jpg) |  |
| 12 | Экран перед «click» getByTestId('v2-ok') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-v2-ok](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/12-ekran-pered-click-getbytestid-v2-ok.jpg) |  |
| 13 | Экран перед «click» getByTestId('v2-ok') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-v2-ok](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/13-ekran-pered-click-getbytestid-v2-ok.jpg) |  |
| 14 | Экран перед «click» getByTestId('v2-ok') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-v2-ok](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/14-ekran-pered-click-getbytestid-v2-ok.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g13-stranica-nositelya-v2-zadanie/15-konec-gotovogo-testa.jpg) |  |

### ✅ страница раздела: «Глава 1 · Корни» сплошным текстом RU | KZ; отклонённая глава — рассказами — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-stranica-razdela-glava-1-korni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» locator('#toc-roots a') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-locator-toc-roots-a](iphone/b3-1-g9-stranica-razdela-glava-1-korni/01-ekran-pered-click-locator-toc-roots-a.jpg) [01-ekran-pered-click-locator-toc-roots-a-ves](iphone/b3-1-g9-stranica-razdela-glava-1-korni/01-ekran-pered-click-locator-toc-roots-a-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('chapter-langs').getByRole('tab', { name: 'Қазақ | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-chapter-la](iphone/b3-1-g9-stranica-razdela-glava-1-korni/02-ekran-pered-click-getbytestid-chapter-la.jpg) [02-ekran-pered-click-getbytestid-chapter-la-ves](iphone/b3-1-g9-stranica-razdela-glava-1-korni/02-ekran-pered-click-getbytestid-chapter-la-ves.jpg) | кнопки ниже 48 px (4): «Апа» 26, «Атам» 26, «Әкем» 26, «Көке» 26 |
| 3 | Экран перед «click» getByTestId('chapter-langs').getByRole('tab', { name: 'Русск | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-chapter-la](iphone/b3-1-g9-stranica-razdela-glava-1-korni/03-ekran-pered-click-getbytestid-chapter-la.jpg) [03-ekran-pered-click-getbytestid-chapter-la-ves](iphone/b3-1-g9-stranica-razdela-glava-1-korni/03-ekran-pered-click-getbytestid-chapter-la-ves.jpg) | кнопки ниже 48 px (4): «Апам» 26, «Атам» 26, «Әкем» 26, «Көкем» 26 |
| 4 | Экран перед «goto» /f/…/chapter/childhood | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f-chapter-childhood](iphone/b3-1-g9-stranica-razdela-glava-1-korni/04-ekran-pered-goto-f-chapter-childhood.jpg) [04-ekran-pered-goto-f-chapter-childhood-ves](iphone/b3-1-g9-stranica-razdela-glava-1-korni/04-ekran-pered-goto-f-chapter-childhood-ves.jpg) | кнопки ниже 48 px (4): «Апа» 26, «Атам» 26, «Әкем» 26, «Көке» 26 |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g9-stranica-razdela-glava-1-korni/05-konec-gotovogo-testa.jpg) |  |

### ✅ Т7а (#1037): владелец выпускает новую ссылку — прежняя «устарела», новая открывает книгу — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/03-ekran-pered-goto-account.jpg) [03-ekran-pered-goto-account-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/03-ekran-pered-goto-account-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('account-books').locator('li').filter({ hasText: | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-account-bo](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/04-ekran-pered-click-getbytestid-account-bo.jpg) [04-ekran-pered-click-getbytestid-account-bo-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/04-ekran-pered-click-getbytestid-account-bo-ves.jpg) |  |
| 5 | Экран перед «check» getByTestId('owner-link-confirm') | ✅ прошёл | 0.0 с | [05-ekran-pered-check-getbytestid-owner-link](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/05-ekran-pered-check-getbytestid-owner-link.jpg) [05-ekran-pered-check-getbytestid-owner-link-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/05-ekran-pered-check-getbytestid-owner-link-ves.jpg) |  |
| 6 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/06-ekran-pered-goto-f.jpg) |  |
| 7 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-account](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/07-ekran-pered-goto-account.jpg) [07-ekran-pered-goto-account-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/07-ekran-pered-goto-account-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('account-books').locator('li').filter({ hasText: | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-account-bo](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/08-ekran-pered-click-getbytestid-account-bo.jpg) [08-ekran-pered-click-getbytestid-account-bo-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/08-ekran-pered-click-getbytestid-account-bo-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g7-t7a-1037-vladelec-vypuskaet-no/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ три правки в «Решениях» подряд → одна пересборка главы — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('word-check').first().getByTestId('word-suggesti | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-word-check](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/01-ekran-pered-click-getbytestid-word-check.jpg) [01-ekran-pered-click-getbytestid-word-check-ves](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/01-ekran-pered-click-getbytestid-word-check-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('word-check').first().getByTestId('word-suggesti | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-word-check](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/02-ekran-pered-click-getbytestid-word-check.jpg) [02-ekran-pered-click-getbytestid-word-check-ves](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/02-ekran-pered-click-getbytestid-word-check-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('word-check').first().getByTestId('word-suggesti | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-word-check](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/03-ekran-pered-click-getbytestid-word-check.jpg) [03-ekran-pered-click-getbytestid-word-check-ves](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/03-ekran-pered-click-getbytestid-word-check-ves.jpg) |  |
| 4 | Экран перед «goto» /f/…/chapter/roots | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f-chapter-roots](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/04-ekran-pered-goto-f-chapter-roots.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/05-konec-gotovogo-testa-ves.jpg) | кнопки ниже 48 px (1): «Омани» 26 |

### ✅ уточнение: «Записали.» вместо «Спасибо! Рассказ сохранён.», без служебной связки, плашка исчезает сама — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [05-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/05-ekran-pered-setinputfiles-locator-input.jpg) [05-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/05-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [07-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/07-ekran-pered-setinputfiles-locator-input.jpg) [07-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/07-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/b3-1-g1-utochnenie-zapisali-vmesto-spa/08-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ флаг выключен семье («!books_nav») — ни полоски, ни вопроса; не вошли — лист зовёт войти — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('book-bar-open') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-book-bar-o](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/01-ekran-pered-click-getbytestid-book-bar-o.jpg) [01-ekran-pered-click-getbytestid-book-bar-o-ves](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/01-ekran-pered-click-getbytestid-book-bar-o-ves.jpg) |  |
| 2 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-f](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/02-ekran-pered-goto-f.jpg) [02-ekran-pered-goto-f-ves](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/02-ekran-pered-goto-f-ves.jpg) |  |
| 3 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-record](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/03-ekran-pered-goto-record.jpg) [03-ekran-pered-goto-record-ves](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/03-ekran-pered-goto-record-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b3-1-g12-flag-vyklyuchen-sem-e-books-na/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ флаг выключен этой семье («!account_nav» в labs) — шапка книги как раньше — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/04-ekran-pered-goto-f.jpg) [04-ekran-pered-goto-f-ves](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/04-ekran-pered-goto-f-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g7-flag-vyklyuchen-etoy-sem-e-acc/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ флаги #223: кнопка, нажатая до гидрации, включает флаг семье (#1250) — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-g14-flagi-223-knopka-nazhataya-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-flagi-223-knopka-nazhataya-do/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/families | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-families](iphone/b3-1-g14-flagi-223-knopka-nazhataya-do/02-ekran-pered-goto-admin-families.jpg) [02-ekran-pered-goto-admin-families-ves](iphone/b3-1-g14-flagi-223-knopka-nazhataya-do/02-ekran-pered-goto-admin-families-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-family="0de30000…" | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-family-0d](iphone/b3-1-g14-flagi-223-knopka-nazhataya-do/03-ekran-pered-click-locator-data-family-0d.jpg) [03-ekran-pered-click-locator-data-family-0d-ves](iphone/b3-1-g14-flagi-223-knopka-nazhataya-do/03-ekran-pered-click-locator-data-family-0d-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g14-flagi-223-knopka-nazhataya-do/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b3-1-g14-flagi-223-knopka-nazhataya-do/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ флаги #223: third_lang в /api/health, список флагов и включение семье (labs; чат 2C-7: demo_flag удалён) — iPhone, вертикально

Роль: оператор · папка `iphone/b3-1-g14-flagi-223-third-lang-v-api-hea`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g14-flagi-223-third-lang-v-api-hea/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/families | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-families](iphone/b3-1-g14-flagi-223-third-lang-v-api-hea/02-ekran-pered-goto-admin-families.jpg) [02-ekran-pered-goto-admin-families-ves](iphone/b3-1-g14-flagi-223-third-lang-v-api-hea/02-ekran-pered-goto-admin-families-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-family="0de30000…" | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-family-0d](iphone/b3-1-g14-flagi-223-third-lang-v-api-hea/03-ekran-pered-click-locator-data-family-0d.jpg) [03-ekran-pered-click-locator-data-family-0d-ves](iphone/b3-1-g14-flagi-223-third-lang-v-api-hea/03-ekran-pered-click-locator-data-family-0d-ves.jpg) |  |
| 4 | Экран перед «click» locator('[data-family="0de30000…" | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-data-family-0d](iphone/b3-1-g14-flagi-223-third-lang-v-api-hea/04-ekran-pered-click-locator-data-family-0d.jpg) [04-ekran-pered-click-locator-data-family-0d-ves](iphone/b3-1-g14-flagi-223-third-lang-v-api-hea/04-ekran-pered-click-locator-data-family-0d-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g14-flagi-223-third-lang-v-api-hea/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g14-flagi-223-third-lang-v-api-hea/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ хаб короткий: оглавление со статусами и плитки, текстов глав нет — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-hab-korotkiy-oglavlenie-so-sta`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g9-hab-korotkiy-oglavlenie-so-sta/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g9-hab-korotkiy-oglavlenie-so-sta/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ цена до и после «Да, это наши»: на экране и в заказе одна сумма — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-checkout-plan-digital-2](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/03-ekran-pered-goto-checkout-plan-digital-2.jpg) [03-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/03-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-checkout-p](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/04-ekran-pered-click-getbytestid-checkout-p.jpg) [04-ekran-pered-click-getbytestid-checkout-p-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/04-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 5 | Экран перед «goto» /account/rod | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-account-rod](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/05-ekran-pered-goto-account-rod.jpg) [05-ekran-pered-goto-account-rod-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/05-ekran-pered-goto-account-rod-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('rod-new') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-rod-new](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/06-ekran-pered-click-getbytestid-rod-new.jpg) |  |
| 7 | Экран перед «click» getByTestId('rod-next') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-rod-next](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/07-ekran-pered-click-getbytestid-rod-next.jpg) |  |
| 8 | Экран перед «check» getByTestId('rod-ok') | ✅ прошёл | 0.0 с | [08-ekran-pered-check-getbytestid-rod-ok](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/08-ekran-pered-check-getbytestid-rod-ok.jpg) [08-ekran-pered-check-getbytestid-rod-ok-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/08-ekran-pered-check-getbytestid-rod-ok-ves.jpg) |  |
| 9 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [09-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/09-ekran-pered-check-getbyrole-checkbox-nam.jpg) [09-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/09-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-checkout-plan-digital-2](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/11-ekran-pered-goto-checkout-plan-digital-2.jpg) [11-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/11-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 12 | Экран перед «goto» http://localhost:3000/rod/… | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-http-localhost-3000-rod](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/12-ekran-pered-goto-http-localhost-3000-rod.jpg) [12-ekran-pered-goto-http-localhost-3000-rod-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/12-ekran-pered-goto-http-localhost-3000-rod-ves.jpg) |  |
| 13 | Экран перед «check» getByTestId('rod-ok') | ✅ прошёл | 0.0 с | [13-ekran-pered-check-getbytestid-rod-ok](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/13-ekran-pered-check-getbytestid-rod-ok.jpg) [13-ekran-pered-check-getbytestid-rod-ok-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/13-ekran-pered-check-getbytestid-rod-ok-ves.jpg) |  |
| 14 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [14-ekran-pered-goto-checkout-plan-digital-2](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/14-ekran-pered-goto-checkout-plan-digital-2.jpg) [14-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/14-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/b3-1-g3-cena-do-i-posle-da-eto-nashi-n/15-konec-gotovogo-testa-ves.jpg) |  |

### ✅ цена изменилась на открытом экране: показали новую, без согласия не списали, с согласием — ровно её — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-checkout-p](iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr/01-ekran-pered-click-getbytestid-checkout-p.jpg) [01-ekran-pered-click-getbytestid-checkout-p-ves](iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr/01-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-checkout-p](iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr/02-ekran-pered-click-getbytestid-checkout-p.jpg) [02-ekran-pered-click-getbytestid-checkout-p-ves](iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr/02-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g3-cena-izmenilas-na-otkrytom-ekr/03-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ✅ центры (design_v3): разделы, призыв, без цен центров; 390 / 768 / 1440 — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-centry-design-v3-razdely-prizy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-centry-design-v3-razdely-prizy/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-centry-design-v3-razdely-prizy/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ цены v3: тарифы из каталога, кнопки выбора ведут на /start; 390 / 768 / 1440 — без прокрутки вбок, цены в одну строку — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByText('Что бесплатно?') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytext-chto-besplat](iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno/01-ekran-pered-click-getbytext-chto-besplat.jpg) [01-ekran-pered-click-getbytext-chto-besplat-ves](iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno/01-ekran-pered-click-getbytext-chto-besplat-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ чат 2C-7: «!book_nav» в labs ничего не меняет — хаб и страницы модуля у всех — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-chat-2c-7-book-nav-v-labs-nich`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g9-chat-2c-7-book-nav-v-labs-nich/01-konec-gotovogo-testa.jpg) |  |

### ✅ черновик одной книги не предлагается в другой и уходит в свою — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-don](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/02-ekran-pered-click-getbytestid-record-don.jpg) [02-ekran-pered-click-getbytestid-record-don-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/02-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 3 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-record](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/03-ekran-pered-goto-record.jpg) [03-ekran-pered-goto-record-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/03-ekran-pered-goto-record-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('record-ask-yes') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-record-ask](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/04-ekran-pered-click-getbytestid-record-ask.jpg) [04-ekran-pered-click-getbytestid-record-ask-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/04-ekran-pered-click-getbytestid-record-ask-ves.jpg) |  |
| 5 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-record](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/05-ekran-pered-goto-record.jpg) [05-ekran-pered-goto-record-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/05-ekran-pered-goto-record-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('record-send') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-record-sen](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/06-ekran-pered-click-getbytestid-record-sen.jpg) [06-ekran-pered-click-getbytestid-record-sen-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/06-ekran-pered-click-getbytestid-record-sen-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g12-chernovik-odnoy-knigi-ne-predl/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ чужой адрес без токена → только «На главную» — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-chuzhoy-adres-bez-tokena-tol-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-chuzhoy-adres-bez-tokena-tol-k/01-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ шапка экранов аккаунта: кружок и меню на /account, «Покупках», «Настройках», «Безопасности» и в приглашении — iPhone, вертикально

Роль: владелец · папка `iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «goto» /account | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-account](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/03-ekran-pered-goto-account.jpg) [03-ekran-pered-goto-account-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/03-ekran-pered-goto-account-ves.jpg) |  |
| 4 | Экран перед «goto» /account/orders | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-account-orders](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/04-ekran-pered-goto-account-orders.jpg) [04-ekran-pered-goto-account-orders-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/04-ekran-pered-goto-account-orders-ves.jpg) |  |
| 5 | Экран перед «goto» /account/settings | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-account-settings](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/05-ekran-pered-goto-account-settings.jpg) |  |
| 6 | Экран перед «goto» /account/security | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-account-security](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/06-ekran-pered-goto-account-security.jpg) [06-ekran-pered-goto-account-security-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/06-ekran-pered-goto-account-security-ves.jpg) |  |
| 7 | Экран перед «goto» /account/invite | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-account-invite](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/07-ekran-pered-goto-account-invite.jpg) [07-ekran-pered-goto-account-invite-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/07-ekran-pered-goto-account-invite-ves.jpg) |  |
| 8 | Экран перед «goto» /account/settings | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-account-settings](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/08-ekran-pered-goto-account-settings.jpg) [08-ekran-pered-goto-account-settings-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/08-ekran-pered-goto-account-settings-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('account-nav-avatar') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-account-na](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/09-ekran-pered-click-getbytestid-account-na.jpg) [09-ekran-pered-click-getbytestid-account-na-ves](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/09-ekran-pered-click-getbytestid-account-na-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](iphone/b3-1-g7-shapka-ekranov-akkaunta-kruzho/10-konec-gotovogo-testa.jpg) |  |

### ✅ шапка: «Язык сайта» листом — язык меняется сразу, без перезагрузки; на книгу и голос вопросов не влияет — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('site-menu-button') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-site-menu](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/01-ekran-pered-click-getbytestid-site-menu.jpg) [01-ekran-pered-click-getbytestid-site-menu-ves](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/01-ekran-pered-click-getbytestid-site-menu-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('locale-switcher').visible() | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-locale-swi](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/02-ekran-pered-click-getbytestid-locale-swi.jpg) [02-ekran-pered-click-getbytestid-locale-swi-ves](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/02-ekran-pered-click-getbytestid-locale-swi-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-testid="sheet-site-lang"][data-open="true"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-testid-sh](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/03-ekran-pered-click-locator-data-testid-sh.jpg) [03-ekran-pered-click-locator-data-testid-sh-ves](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/03-ekran-pered-click-locator-data-testid-sh-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('site-menu-button') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-site-menu](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/04-ekran-pered-click-getbytestid-site-menu.jpg) [04-ekran-pered-click-getbytestid-site-menu-ves](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/04-ekran-pered-click-getbytestid-site-menu-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('locale-switcher').visible() | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-locale-swi](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/05-ekran-pered-click-getbytestid-locale-swi.jpg) [05-ekran-pered-click-getbytestid-locale-swi-ves](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/05-ekran-pered-click-getbytestid-locale-swi-ves.jpg) |  |
| 6 | Экран перед «click» locator('[data-testid="sheet-site-lang"][data-open="true"]') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-locator-data-testid-sh](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/06-ekran-pered-click-locator-data-testid-sh.jpg) [06-ekran-pered-click-locator-data-testid-sh-ves](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/06-ekran-pered-click-locator-data-testid-sh-ves.jpg) |  |
| 7 | Экран перед «click» locator('[data-testid="sheet-site-lang"][data-open="true"]') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-locator-data-testid-sh](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/07-ekran-pered-click-locator-data-testid-sh.jpg) [07-ekran-pered-click-locator-data-testid-sh-ves](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/07-ekran-pered-click-locator-data-testid-sh-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/b3-1-g10-shapka-yazyk-sayta-listom-yazy/08-konec-gotovogo-testa-ves.jpg) |  |

### ✅ экран записи: чип «Вопросы» → «По-казахски» → выбор сохранён — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [01-ekran-pered-reload-object-object](iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k/01-ekran-pered-reload-object-object.jpg) [01-ekran-pered-reload-object-object-ves](iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k/01-ekran-pered-reload-object-object-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('record-lang-chip') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-record-lan](iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k/02-ekran-pered-click-getbytestid-record-lan.jpg) [02-ekran-pered-click-getbytestid-record-lan-ves](iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k/02-ekran-pered-click-getbytestid-record-lan-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-testid="sheet-question-lang"][data-open="true | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-testid-sh](iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k/03-ekran-pered-click-locator-data-testid-sh.jpg) [03-ekran-pered-click-locator-data-testid-sh-ves](iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k/03-ekran-pered-click-locator-data-testid-sh-ves.jpg) |  |
| 4 | Экран перед «click» locator('[data-testid="sheet-question-lang"][data-open="true | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-data-testid-sh](iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k/04-ekran-pered-click-locator-data-testid-sh.jpg) [04-ekran-pered-click-locator-data-testid-sh-ves](iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k/04-ekran-pered-click-locator-data-testid-sh-ves.jpg) |  |
| 5 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [05-ekran-pered-reload-object-object](iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k/05-ekran-pered-reload-object-object.jpg) [05-ekran-pered-reload-object-object-ves](iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k/05-ekran-pered-reload-object-object-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/b3-1-g2-ekran-zapisi-chip-voprosy-po-k/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ экраны /review 2.0: 390×844 и 430×932 × ko / kk × текст / слова — iPhone, вертикально

Роль: носитель · папка `iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/reviews | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-reviews](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/02-ekran-pered-goto-admin-reviews.jpg) [02-ekran-pered-goto-admin-reviews-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/02-ekran-pered-goto-admin-reviews-ves.jpg) |  |
| 3 | Экран перед «check» locator('input[name=pair][value="ru-ko"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-check-locator-input-name-pai](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/03-ekran-pered-check-locator-input-name-pai.jpg) [03-ekran-pered-check-locator-input-name-pai-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/03-ekran-pered-check-locator-input-name-pai-ves.jpg) |  |
| 4 | Экран перед «check» locator('[data-material] input[type=checkbox]:not([disabled] | ✅ прошёл | 0.0 с | [04-ekran-pered-check-locator-data-material](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/04-ekran-pered-check-locator-data-material.jpg) [04-ekran-pered-check-locator-data-material-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/04-ekran-pered-check-locator-data-material-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: /Создать ссылку/ }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «goto» /admin/reviews | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-admin-reviews](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/06-ekran-pered-goto-admin-reviews.jpg) [06-ekran-pered-goto-admin-reviews-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/06-ekran-pered-goto-admin-reviews-ves.jpg) |  |
| 7 | Экран перед «goto» /admin/reviews | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-admin-reviews](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/07-ekran-pered-goto-admin-reviews.jpg) [07-ekran-pered-goto-admin-reviews-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/07-ekran-pered-goto-admin-reviews-ves.jpg) |  |
| 8 | Экран перед «check» locator('[data-material] input[type=checkbox]:not([disabled] | ✅ прошёл | 0.0 с | [08-ekran-pered-check-locator-data-material](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/08-ekran-pered-check-locator-data-material.jpg) [08-ekran-pered-check-locator-data-material-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/08-ekran-pered-check-locator-data-material-ves.jpg) |  |
| 9 | Экран перед «check» locator('[data-material] input[type=checkbox]:not([disabled] | ✅ прошёл | 0.0 с | [09-ekran-pered-check-locator-data-material](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/09-ekran-pered-check-locator-data-material.jpg) [09-ekran-pered-check-locator-data-material-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/09-ekran-pered-check-locator-data-material-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: /Создать ссылку/ }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «goto» /admin/reviews | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-admin-reviews](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/11-ekran-pered-goto-admin-reviews.jpg) [11-ekran-pered-goto-admin-reviews-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/11-ekran-pered-goto-admin-reviews-ves.jpg) |  |
| 12 | Экран перед «goto» /admin/reviews | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-admin-reviews](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/12-ekran-pered-goto-admin-reviews.jpg) [12-ekran-pered-goto-admin-reviews-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/12-ekran-pered-goto-admin-reviews-ves.jpg) |  |
| 13 | Экран перед «check» locator('input[name=kind][value="text"]') | ✅ прошёл | 0.0 с | [13-ekran-pered-check-locator-input-name-kin](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/13-ekran-pered-check-locator-input-name-kin.jpg) [13-ekran-pered-check-locator-input-name-kin-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/13-ekran-pered-check-locator-input-name-kin-ves.jpg) |  |
| 14 | Экран перед «check» locator('[data-material] input[type=checkbox]:not([disabled] | ✅ прошёл | 0.0 с | [14-ekran-pered-check-locator-data-material](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/14-ekran-pered-check-locator-data-material.jpg) [14-ekran-pered-check-locator-data-material-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/14-ekran-pered-check-locator-data-material-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/b3-1-g13-ekrany-review-2-0-390-844-i-43/15-konec-gotovogo-testa-ves.jpg) |  |

### ✅ язык рассказа en: вопрос виден целиком до записи и во время — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-yazyk-rasskaza-en-vopros-viden`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g11-yazyk-rasskaza-en-vopros-viden/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g11-yazyk-rasskaza-en-vopros-viden/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g11-yazyk-rasskaza-en-vopros-viden/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g11-yazyk-rasskaza-en-vopros-viden/02-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ язык рассказа kk: вопрос виден целиком до записи и во время — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-yazyk-rasskaza-kk-vopros-viden`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g11-yazyk-rasskaza-kk-vopros-viden/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g11-yazyk-rasskaza-kk-vopros-viden/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g11-yazyk-rasskaza-kk-vopros-viden/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g11-yazyk-rasskaza-kk-vopros-viden/02-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ язык рассказа ko: вопрос виден целиком до записи и во время — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-yazyk-rasskaza-ko-vopros-viden`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g11-yazyk-rasskaza-ko-vopros-viden/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g11-yazyk-rasskaza-ko-vopros-viden/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g11-yazyk-rasskaza-ko-vopros-viden/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g11-yazyk-rasskaza-ko-vopros-viden/02-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ язык рассказа tr: вопрос виден целиком до записи и во время — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-yazyk-rasskaza-tr-vopros-viden`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g11-yazyk-rasskaza-tr-vopros-viden/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g11-yazyk-rasskaza-tr-vopros-viden/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g11-yazyk-rasskaza-tr-vopros-viden/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g11-yazyk-rasskaza-tr-vopros-viden/02-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ язык рассказа uk: вопрос виден целиком до записи и во время — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-yazyk-rasskaza-uk-vopros-viden`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-sta](iphone/b3-1-g11-yazyk-rasskaza-uk-vopros-viden/01-ekran-pered-click-getbytestid-record-sta.jpg) [01-ekran-pered-click-getbytestid-record-sta-ves](iphone/b3-1-g11-yazyk-rasskaza-uk-vopros-viden/01-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g11-yazyk-rasskaza-uk-vopros-viden/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g11-yazyk-rasskaza-uk-vopros-viden/02-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ IP подставляет вариант; расхождение — один вопрос, дальше верим ответу (российский IP не блокирует) — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «selectOption» KZ | ✅ прошёл | 0.0 с | [01-ekran-pered-selectoption-kz](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/01-ekran-pered-selectoption-kz.jpg) [01-ekran-pered-selectoption-kz-ves](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/01-ekran-pered-selectoption-kz-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-country-yes') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-coun](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/02-ekran-pered-click-getbytestid-start-coun.jpg) [02-ekran-pered-click-getbytestid-start-coun-ves](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/02-ekran-pered-click-getbytestid-start-coun-ves.jpg) |  |
| 3 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [03-ekran-pered-reload-object-object](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/03-ekran-pered-reload-object-object.jpg) [03-ekran-pered-reload-object-object-ves](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/03-ekran-pered-reload-object-object-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/04-konec-gotovogo-testa.jpg) |  |

### ✅ kk | en: глава на языках книги, без русского; правка абзаца — ручная правка — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/…/chapter/roots | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f-chapter-roots](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/01-ekran-pered-goto-f-chapter-roots.jpg) [01-ekran-pered-goto-f-chapter-roots-ves](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/01-ekran-pered-goto-f-chapter-roots-ves.jpg) |  |
| 2 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-f](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/02-ekran-pered-goto-f.jpg) [02-ekran-pered-goto-f-ves](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/02-ekran-pered-goto-f-ves.jpg) | кнопки ниже 48 px (2): «Апам» 26, «Көкем» 26 |
| 3 | Экран перед «goto» /f/…/chapter/roots | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-f-chapter-roots](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/03-ekran-pered-goto-f-chapter-roots.jpg) [03-ekran-pered-goto-f-chapter-roots-ves](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/03-ekran-pered-goto-f-chapter-roots-ves.jpg) |  |
| 4 | Экран перед «goto» /f/…/chapter/roots | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f-chapter-roots](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/04-ekran-pered-goto-f-chapter-roots.jpg) [04-ekran-pered-goto-f-chapter-roots-ves](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/04-ekran-pered-goto-f-chapter-roots-ves.jpg) | кнопки ниже 48 px (2): «Апам» 26, «Көкем» 26 |
| 5 | Экран перед «click» getByTestId('chapter-edit').getByTestId('chapter-para-edit-1 | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-chapter-ed](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/05-ekran-pered-click-getbytestid-chapter-ed.jpg) [05-ekran-pered-click-getbytestid-chapter-ed-ves](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/05-ekran-pered-click-getbytestid-chapter-ed-ves.jpg) | кнопки ниже 48 px (2): «Апам» 26, «Көкем» 26 |
| 6 | Экран перед «click» getByTestId('chapter-edit').getByTestId('chapter-edit-save') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-chapter-ed](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/06-ekran-pered-click-getbytestid-chapter-ed.jpg) [06-ekran-pered-click-getbytestid-chapter-ed-ves](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/06-ekran-pered-click-getbytestid-chapter-ed-ves.jpg) | кнопки ниже 48 px (2): «Апам» 26, «Көкем» 26 |
| 7 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [07-ekran-pered-reload-object-object](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/07-ekran-pered-reload-object-object.jpg) [07-ekran-pered-reload-object-object-ves](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/07-ekran-pered-reload-object-object-ves.jpg) | кнопки ниже 48 px (2): «Апам» 26, «Көкем» 26 |
| 8 | Экран перед «click» getByTestId('chapter-langs').first().getByRole('tab', { name | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-chapter-la](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/08-ekran-pered-click-getbytestid-chapter-la.jpg) [08-ekran-pered-click-getbytestid-chapter-la-ves](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/08-ekran-pered-click-getbytestid-chapter-la-ves.jpg) | кнопки ниже 48 px (2): «Апам» 26, «Көкем» 26 |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g9-kk-en-glava-na-yazykah-knigi-b/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ PDF до правки; древо и словарь — «Сохранили — имя обновится…»; глава, KR, рассказ — сразу новое; PDF — отметка до сборки — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/…/tree | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f-tree](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/01-ekran-pered-goto-f-tree.jpg) [01-ekran-pered-goto-f-tree-ves](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/01-ekran-pered-goto-f-tree-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: /^Галя Тэнг/ }).first() | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('dialog').getByRole('button', { name: '✎ Исправить | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-dialog-getby](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/03-ekran-pered-click-getbyrole-dialog-getby.jpg) [03-ekran-pered-click-getbyrole-dialog-getby-ves](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/03-ekran-pered-click-getbyrole-dialog-getby-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('dialog').getByRole('button', { name: 'Сохранить'  | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-dialog-getby](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/04-ekran-pered-click-getbyrole-dialog-getby.jpg) [04-ekran-pered-click-getbyrole-dialog-getby-ves](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/04-ekran-pered-click-getbyrole-dialog-getby-ves.jpg) |  |
| 5 | Экран перед «goto» /f/…/chapter/roots | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-f-chapter-roots](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/05-ekran-pered-goto-f-chapter-roots.jpg) [05-ekran-pered-goto-f-chapter-roots-ves](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/05-ekran-pered-goto-f-chapter-roots-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('chapter-langs').getByRole('tab', { name: '한국어'  | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-chapter-la](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/06-ekran-pered-click-getbytestid-chapter-la.jpg) [06-ekran-pered-click-getbytestid-chapter-la-ves](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/06-ekran-pered-click-getbytestid-chapter-la-ves.jpg) |  |
| 7 | Экран перед «goto» /chapter/<ссылка>?token=… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-chapter-ssylka-token](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/07-ekran-pered-goto-chapter-ssylka-token.jpg) [07-ekran-pered-goto-chapter-ssylka-token-ves](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/07-ekran-pered-goto-chapter-ssylka-token-ves.jpg) |  |
| 8 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [08-ekran-pered-goto-f](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/08-ekran-pered-goto-f.jpg) [08-ekran-pered-goto-f-ves](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/08-ekran-pered-goto-f-ves.jpg) |  |
| 9 | Экран перед «goto» /book/… | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-book](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/09-ekran-pered-goto-book.jpg) [09-ekran-pered-goto-book-ves](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/09-ekran-pered-goto-book-ves.jpg) |  |
| 10 | Экран перед «goto» /book/… | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-book](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/10-ekran-pered-goto-book.jpg) [10-ekran-pered-goto-book-ves](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/10-ekran-pered-goto-book-ves.jpg) |  |
| 11 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-f](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/11-ekran-pered-goto-f.jpg) [11-ekran-pered-goto-f-ves](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/11-ekran-pered-goto-f-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](iphone/b3-1-g11-pdf-do-pravki-drevo-i-slovar-s/12-konec-gotovogo-testa-ves.jpg) |  |

### ✅ PDF v3: снимки страниц тестовых книг RU + KO и RU + KK — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g11-pdf-v3-snimki-stranic-testovyh`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g11-pdf-v3-snimki-stranic-testovyh/01-konec-gotovogo-testa.jpg) |  |

### ✅ PDF: глава-раздел одной главой, остальные рассказы — как раньше — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-pdf-glava-razdel-odnoy-glavoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g9-pdf-glava-razdel-odnoy-glavoy/01-konec-gotovogo-testa.jpg) |  |

### ✅ robots.txt и sitemap.xml — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-robots-txt-i-sitemap-xml`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-robots-txt-i-sitemap-xml/01-konec-gotovogo-testa.jpg) |  |

### ❌ RU + KR по ссылке АКНЦ: как было — снимки /start, /f, согласие — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-ru-kr-po-ssylke-aknc-kak-bylo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g10-ru-kr-po-ssylke-aknc-kak-bylo/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g10-ru-kr-po-ssylke-aknc-kak-bylo/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ RU + KR: первая глава → смена закрыта → «Добавить казахский» → демо-оплата → казахский перевод — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-link-name-za](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/05-ekran-pered-click-getbyrole-link-name-za.jpg) [05-ekran-pered-click-getbyrole-link-name-za-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/05-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |
| 6 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [06-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/06-ekran-pered-setinputfiles-locator-input.jpg) [06-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/06-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «setInputFiles» locator('input[type="file"]') | ✅ прошёл | 0.0 с | [08-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/08-ekran-pered-setinputfiles-locator-input.jpg) [08-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/08-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [10-ekran-pered-goto-f](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/10-ekran-pered-goto-f.jpg) [10-ekran-pered-goto-f-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/10-ekran-pered-goto-f-ves.jpg) |  |
| 11 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [11-ekran-pered-reload-object-object](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/11-ekran-pered-reload-object-object.jpg) [11-ekran-pered-reload-object-object-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/11-ekran-pered-reload-object-object-ves.jpg) |  |
| 12 | Экран перед «click» getByTestId('toc').locator('li:not([data-status="none"]) a') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-toc-locato](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/12-ekran-pered-click-getbytestid-toc-locato.jpg) [12-ekran-pered-click-getbytestid-toc-locato-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/12-ekran-pered-click-getbytestid-toc-locato-ves.jpg) |  |
| 13 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [13-ekran-pered-reload-object-object](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/13-ekran-pered-reload-object-object.jpg) [13-ekran-pered-reload-object-object-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/13-ekran-pered-reload-object-object-ves.jpg) | кнопки ниже 48 px (3): «аппади» 26, «омани» 26, «кукси» 26 |
| 14 | Экран перед «click» getByTestId('lang-add-open') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-lang-add-o](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/14-ekran-pered-click-getbytestid-lang-add-o.jpg) [14-ekran-pered-click-getbytestid-lang-add-o-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/14-ekran-pered-click-getbytestid-lang-add-o-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/b3-1-g10-ru-kr-pervaya-glava-smena-zakr/15-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: /localhost:3000/api/voice/upcoming?session=54152f4c… due to access control checks.
