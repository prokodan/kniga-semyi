# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51849774427
- **Место:** mock
- **Версия продукта:** 2230b6d
- **Сценарии с ветки:** z6/f10-progon-partiy
- **Сценарий × устройство:** 50, прошло 41, не прошло 9

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| второе согласие: карточка в книге → отдельная пустая галочка → согласие есть → отозвали | iphone | 1. Готовый тест упал | Error: expect(locator).toHaveAttribute(expected) failed Locator: getByTestId('hub-abroad') Expected: "none" Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-g6-vtoroe-soglasie-kartochka-v-kn-popytka-2/01-gotovyy-test-upal-upal.jpg |
| главная v3 (Ф4): «Языки» — шесть названий с «включён»; на 360 и 390 все видны сразу, без прокрутки внутри блока | iphone | 1. Готовый тест упал | Error: expect(locator).toHaveText(expected) failed Locator: locator('section#langs').getByRole('listitem') Timeout: 20000ms - Expected  - 5 + Received  + 0 Array [ | iphone/b3-1-g6-glavnaya-v3-f4-yazyki-shest-na-popytka-2/01-gotovyy-test-upal-upal.jpg |
| главная v3: при prefers-reduced-motion ничего не движется, без него — волна и цикл идут | iphone | 1. Готовый тест упал | Error: expect(received).toEqual(expected) // deep equality - Expected  - 3 + Received  + 1 - Array [ -   "running", - ] | iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce-popytka-2/01-gotovyy-test-upal-upal.jpg |
| главная: что это, три шага, цены, вопросы; кнопки ведут на /start и /login | iphone | 2. Готовый тест упал | Error: expect(locator).toHaveAttribute(expected) failed Locator: getByTestId('home-v3-centers').getByRole('link', { name: 'Войти' }) Expected: "/center" Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce-popytka-2/02-gotovyy-test-upal-upal.jpg |
| голос родного: «Готово» отправляет само; без согласия отсчёта нет; потерянный ответ — голос один | iphone | 1. Готовый тест упал | Error: page.apply: url: expected string, got undefined | iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya-popytka-2/01-gotovyy-test-upal-upal.jpg |
| демо: оплата (демо) → допы → сказка | iphone | 1. Готовый тест упал | Test timeout of 480000ms exceeded. | iphone/b3-1-g1-demo-oplata-demo-dopy-skazka-popytka-2/01-gotovyy-test-upal-upal.jpg |
| Древо: из рассказов — главы, «Ещё в рассказах», родство | iphone | 10. 3-31 Порядок в ряду постоянный | page.goto: Target page, context or browser has been closed | нет |
| Древо: из рассказов — главы, «Ещё в рассказах», родство | iphone | 11. 3-31 3-32 PDF с древом | apiRequestContext.post: Test timeout of 720000ms exceeded. | нет |
| Древо: из рассказов — главы, «Ещё в рассказах», родство | iphone | 12. 3-30 kin_phrases и tree_order выключены | page.goto: Target page, context or browser has been closed | нет |
| приветствия нет у семьи с историей; у семьи без labs — есть (чат 2C-7: у всех) | iphone | — | упал до первого шага или между шагами | iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist-popytka-2 |
| центры (design_v3): разделы, призыв, без цен центров; 390 / 768 / 1440 | iphone | 1. Готовый тест упал | Error: expect(locator).toBeVisible() failed Locator: getByRole('heading', { name: 'Ссылка для семей' }) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-g6-centry-design-v3-razdely-prizy-popytka-2/01-gotovyy-test-upal-upal.jpg |

## Все шаги

### ✅ «Готово» → 10 секунд на «Отменить»; закрытая вкладка рассказ не теряет — iPhone, вертикально

Роль: рассказчик · папка `iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отменить' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Записать заново' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [11-ekran-pered-reload-object-object](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/11-ekran-pered-reload-object-object.jpg) [11-ekran-pered-reload-object-object-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/11-ekran-pered-reload-object-object-ves.jpg) |  |
| 12 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/12-ekran-pered-click-getbyrole-button-name.jpg) [12-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/12-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 13 | Конец готового теста | ✅ прошёл | 0.0 с | [13-konec-gotovogo-testa](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/13-konec-gotovogo-testa.jpg) [13-konec-gotovogo-testa-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/13-konec-gotovogo-testa-ves.jpg) |  |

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
| 8 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g6-start-bez-galochki-nel-zya-pol/09-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ #2076: ответ потерялся, страницу перезагрузили, нажали ещё раз — та же книга, а не вторая — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-2076-otvet-poteryalsya-stranic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/05-ekran-pered-click-getbytestid-start-emai.jpg) [05-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/05-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/07-konec-gotovogo-testa.jpg) [07-konec-gotovogo-testa-ves](iphone/b3-1-g6-2076-otvet-poteryalsya-stranic/07-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #2080: «Позже» под почтой, нажатое до гидрации, не теряется — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-2080-pozzhe-pod-pochtoy-nazhat/03-konec-gotovogo-testa-ves.jpg) |  |

### ❌ второе согласие: карточка в книге → отдельная пустая галочка → согласие есть → отозвали — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-vtoroe-soglasie-kartochka-v-kn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g6-vtoroe-soglasie-kartochka-v-kn/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-vtoroe-soglasie-kartochka-v-kn/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ второе согласие: карточка в книге → отдельная пустая галочка → согласие есть → отозвали — iPhone, вертикально, попытка 2

Роль: гость · папка `iphone/b3-1-g6-vtoroe-soglasie-kartochka-v-kn-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g6-vtoroe-soglasie-kartochka-v-kn-popytka-2/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-vtoroe-soglasie-kartochka-v-kn-popytka-2/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ вход от АКНЦ (?pack=koryo) остаётся прежним первым экраном — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-vhod-ot-aknc-pack-koryo-ostaet`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-vhod-ot-aknc-pack-koryo-ostaet/01-konec-gotovogo-testa.jpg) |  |

### ❌ главная v3 (Ф4): «Языки» — шесть названий с «включён»; на 360 и 390 все видны сразу, без прокрутки внутри блока — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-f4-yazyki-shest-na`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g6-glavnaya-v3-f4-yazyki-shest-na/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-glavnaya-v3-f4-yazyki-shest-na/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ главная v3 (Ф4): «Языки» — шесть названий с «включён»; на 360 и 390 все видны сразу, без прокрутки внутри блока — iPhone, вертикально, попытка 2

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-f4-yazyki-shest-na-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g6-glavnaya-v3-f4-yazyki-shest-na-popytka-2/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-glavnaya-v3-f4-yazyki-shest-na-popytka-2/01-gotovyy-test-upal-upal-ves.jpg) |  |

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

### ❌ главная v3: при prefers-reduced-motion ничего не движется, без него — волна и цикл идут — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ главная v3: при prefers-reduced-motion ничего не движется, без него — волна и цикл идут — iPhone, вертикально, попытка 2

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce-popytka-2/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-glavnaya-v3-pri-prefers-reduce-popytka-2/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ главная v3: разделы, цена — одна строка из каталога — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-v3-razdely-cena-odna`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('site-menu-button') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-site-menu](iphone/b3-1-g6-glavnaya-v3-razdely-cena-odna/01-ekran-pered-click-getbytestid-site-menu.jpg) [01-ekran-pered-click-getbytestid-site-menu-ves](iphone/b3-1-g6-glavnaya-v3-razdely-cena-odna/01-ekran-pered-click-getbytestid-site-menu-ves.jpg) |  |
| 2 | Экран перед «click» getByText('Нужно ли регистрироваться?') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytext-nuzhno-li-re](iphone/b3-1-g6-glavnaya-v3-razdely-cena-odna/02-ekran-pered-click-getbytext-nuzhno-li-re.jpg) [02-ekran-pered-click-getbytext-nuzhno-li-re-ves](iphone/b3-1-g6-glavnaya-v3-razdely-cena-odna/02-ekran-pered-click-getbytext-nuzhno-li-re-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-v3-razdely-cena-odna/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-v3-razdely-cena-odna/03-konec-gotovogo-testa-ves.jpg) |  |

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

### ❌ главная: что это, три шага, цены, вопросы; кнопки ведут на /start и /login — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('site-menu-button') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-site-menu](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/01-ekran-pered-click-getbytestid-site-menu.jpg) [01-ekran-pered-click-getbytestid-site-menu-ves](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/01-ekran-pered-click-getbytestid-site-menu-ves.jpg) |  |
| 2 | Готовый тест упал | ❌ упал | 0.0 с | [02-gotovyy-test-upal-upal](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/02-gotovyy-test-upal-upal.jpg) [02-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce/02-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ главная: что это, три шага, цены, вопросы; кнопки ведут на /start и /login — iPhone, вертикально, попытка 2

Роль: гость · папка `iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('site-menu-button') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-site-menu](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce-popytka-2/01-ekran-pered-click-getbytestid-site-menu.jpg) [01-ekran-pered-click-getbytestid-site-menu-ves](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce-popytka-2/01-ekran-pered-click-getbytestid-site-menu-ves.jpg) |  |
| 2 | Готовый тест упал | ❌ упал | 0.0 с | [02-gotovyy-test-upal-upal](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce-popytka-2/02-gotovyy-test-upal-upal.jpg) [02-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-glavnaya-chto-eto-tri-shaga-ce-popytka-2/02-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ главная: data-design="v3", favicon / apple-touch-icon / manifest из public/brand — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-glavnaya-data-design-v3-favico`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-glavnaya-data-design-v3-favico/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-glavnaya-data-design-v3-favico/01-konec-gotovogo-testa-ves.jpg) |  |

### ❌ голос родного: «Готово» отправляет само; без согласия отсчёта нет; потерянный ответ — голос один — iPhone, вертикально

Роль: рассказчик · папка `iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya/01-gotovyy-test-upal-upal.jpg) |  |

### ❌ голос родного: «Готово» отправляет само; без согласия отсчёта нет; потерянный ответ — голос один — iPhone, вертикально, попытка 2

Роль: рассказчик · папка `iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya-popytka-2/01-gotovyy-test-upal-upal.jpg) |  |

### ✅ демо: книга PDF — открыть, скачать, пересобрать — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-demo-kniga-pdf-otkryt-skachat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Пересобрать с новыми главами' } | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-demo-kniga-pdf-otkryt-skachat/01-ekran-pered-click-getbyrole-button-name.jpg) [01-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-demo-kniga-pdf-otkryt-skachat/01-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g1-demo-kniga-pdf-otkryt-skachat/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g1-demo-kniga-pdf-otkryt-skachat/02-konec-gotovogo-testa-ves.jpg) |  |

### ❌ демо: оплата (демо) → допы → сказка — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-demo-oplata-demo-dopy-skazka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ демо: оплата (демо) → допы → сказка — iPhone, вертикально, попытка 2

Роль: семья · папка `iphone/b3-1-g1-demo-oplata-demo-dopy-skazka-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka-popytka-2/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g1-demo-oplata-demo-dopy-skazka-popytka-2/01-gotovyy-test-upal-upal-ves.jpg) |  |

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

### ❌ Древо: из рассказов — главы, «Ещё в рассказах», родство — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 1.3 с |  |  |
| 2 | 3-N01 Чужие муж и жена: не на древе, ждут в «Ещё в рассказах» | ✅ прошёл | 0.4 с | [02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z.jpg) [02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z-ves.jpg) |  |
| 3 | 3-29 Составное родство на древе | ✅ прошёл | 0.2 с | [03-3-29-sostavnoe-rodstvo-na-dreve](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-sostavnoe-rodstvo-na-dreve.jpg) [03-3-29-sostavnoe-rodstvo-na-dreve-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/03-3-29-sostavnoe-rodstvo-na-dreve-ves.jpg) | Айша: А Айша ПЛЕМЯННИЦА; Рустам: Р Рустам ВНУЧАТЫЙ ПЛЕМЯННИК; Эдуард: Э Эдуард БРАТ СУПРУГА; ниже: раздела «Ещё в рассказах» нет |
| 4 | 3-29 Списком: кто кем приходится | ✅ прошёл | 0.1 с | [04-3-29-spiskom-kto-kem-prihoditsya](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-29-spiskom-kto-kem-prihoditsya.jpg) [04-3-29-spiskom-kto-kem-prihoditsya-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/04-3-29-spiskom-kto-kem-prihoditsya-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 Э Эдуард брат супруга ДЕТИ Б Белова Юлия племянница · 1965 А Айша племянница О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 ВНУКИ Р Рустам внучатый племянник М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |
| 5 | 3-23 Человек из «Ещё в рассказах»: «Поставить на древо» | ✅ прошёл | 0.3 с | [05-3-23-chelovek-iz-esche-v-rasskazah-posta](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-chelovek-iz-esche-v-rasskazah-posta.jpg) [05-3-23-chelovek-iz-esche-v-rasskazah-posta-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/05-3-23-chelovek-iz-esche-v-rasskazah-posta-ves.jpg) | роль: мама |
| 6 | 3-23 «Поставить» | ✅ прошёл | 0.3 с | [06-3-23-postavit](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit.jpg) [06-3-23-postavit-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/06-3-23-postavit-ves.jpg) |  |
| 7 | 3-23 «Поставить на место» у стоящего | ✅ прошёл | 1.0 с | [07-3-23-postavit-na-mesto-u-stoyaschego](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-23-postavit-na-mesto-u-stoyaschego.jpg) [07-3-23-postavit-na-mesto-u-stoyaschego-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/07-3-23-postavit-na-mesto-u-stoyaschego-ves.jpg) |  |
| 8 | 3-28 «Вспоминают в главах»: глава и человек в ней | ✅ прошёл | 0.8 с | [08-3-28-vspominayut-v-glavah-glava-i-chelov](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-vspominayut-v-glavah-glava-i-chelov.jpg) [08-3-28-vspominayut-v-glavah-glava-i-chelov-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche/08-3-28-vspominayut-v-glavah-glava-i-chelov-ves.jpg) |  |
| 9 | 3-28 «Записать историю …»: старт с именем | ✅ прошёл | 712.3 с |  | кнопка: Записать историю жены →; имя в старте: поле ещё не показано |
| 10 | 3-31 Порядок в ряду постоянный | ❌ упал | 0.0 с |  |  |
| 11 | 3-31 3-32 PDF с древом | ❌ упал | 0.0 с |  |  |
| 12 | 3-30 kin_phrases и tree_order выключены | ❌ упал | 0.0 с |  |  |

### ❌ Древо: из рассказов — главы, «Ещё в рассказах», родство — iPhone, вертикально, попытка 2

Роль: владелец · папка `iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 1.1 с |  |  |
| 2 | 3-N01 Чужие муж и жена: не на древе, ждут в «Ещё в рассказах» | ✅ прошёл | 0.4 с | [02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z.jpg) [02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/02-3-n01-chuzhie-muzh-i-zhena-ne-na-dreve-z-ves.jpg) |  |
| 3 | 3-29 Составное родство на древе | ✅ прошёл | 0.2 с | [03-3-29-sostavnoe-rodstvo-na-dreve](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/03-3-29-sostavnoe-rodstvo-na-dreve.jpg) [03-3-29-sostavnoe-rodstvo-na-dreve-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/03-3-29-sostavnoe-rodstvo-na-dreve-ves.jpg) | Айша: А Айша ПЛЕМЯННИЦА; Рустам: Р Рустам ВНУЧАТЫЙ ПЛЕМЯННИК; Эдуард: Э Эдуард БРАТ СУПРУГА; ниже: раздела «Ещё в рассказах» нет |
| 4 | 3-29 Списком: кто кем приходится | ✅ прошёл | 0.1 с | [04-3-29-spiskom-kto-kem-prihoditsya](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/04-3-29-spiskom-kto-kem-prihoditsya.jpg) [04-3-29-spiskom-kto-kem-prihoditsya-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/04-3-29-spiskom-kto-kem-prihoditsya-ves.jpg) | РАССКАЗЧИК И СЕМЬЯ Б Белова Нонна сестра · 1937 С Семён брат О Орлов Пётр Назарович 📖 книга · 1940 О Орлова Тамара жена · 1943 Э Эдуард брат супруга ДЕТИ Б Белова Юлия племянница · 1965 А Айша племянница О Орлов Денис Петрович сын · 1968 К Ксения Орлова невестка · 1970 О Орлова Лидия дочь · 1973 ВНУКИ Р Рустам внучатый племянник М Марк Орлов внук · 1998 Г Гусев Ян внук · 2001 |
| 5 | 3-23 Человек из «Ещё в рассказах»: «Поставить на древо» | ✅ прошёл | 0.3 с | [05-3-23-chelovek-iz-esche-v-rasskazah-posta](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/05-3-23-chelovek-iz-esche-v-rasskazah-posta.jpg) [05-3-23-chelovek-iz-esche-v-rasskazah-posta-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/05-3-23-chelovek-iz-esche-v-rasskazah-posta-ves.jpg) | роль: мама |
| 6 | 3-23 «Поставить» | ✅ прошёл | 0.2 с | [06-3-23-postavit](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/06-3-23-postavit.jpg) [06-3-23-postavit-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/06-3-23-postavit-ves.jpg) |  |
| 7 | 3-23 «Поставить на место» у стоящего | ✅ прошёл | 1.0 с | [07-3-23-postavit-na-mesto-u-stoyaschego](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/07-3-23-postavit-na-mesto-u-stoyaschego.jpg) [07-3-23-postavit-na-mesto-u-stoyaschego-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/07-3-23-postavit-na-mesto-u-stoyaschego-ves.jpg) |  |
| 8 | 3-28 «Вспоминают в главах»: глава и человек в ней | ✅ прошёл | 0.8 с | [08-3-28-vspominayut-v-glavah-glava-i-chelov](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/08-3-28-vspominayut-v-glavah-glava-i-chelov.jpg) [08-3-28-vspominayut-v-glavah-glava-i-chelov-ves](iphone/b32-drevo-drevo-iz-rasskazov-glavy-esche-popytka-2/08-3-28-vspominayut-v-glavah-glava-i-chelov-ves.jpg) |  |
| 9 | 3-28 «Записать историю …»: старт с именем | ✅ прошёл | 712.7 с |  | кнопка: Записать историю жены →; имя в старте: поле ещё не показано |
| 10 | 3-31 Порядок в ряду постоянный | ❌ упал | 0.0 с |  |  |
| 11 | 3-31 3-32 PDF с древом | ❌ упал | 0.0 с |  |  |
| 12 | 3-30 kin_phrases и tree_order выключены | ❌ упал | 0.0 с |  |  |

### ✅ Древо: правки людей — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-drevo-pravki-lyudey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга бабушки с людьми | ✅ прошёл | 1.2 с |  |  |
| 2 | 3-20 Карточка человека | ✅ прошёл | 1.0 с | [02-3-20-kartochka-cheloveka](iphone/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka.jpg) [02-3-20-kartochka-cheloveka-ves](iphone/b32-drevo-drevo-pravki-lyudey/02-3-20-kartochka-cheloveka-ves.jpg) |  |
| 3 | 3-20 «Исправить»: поля, «Отмена» ничего не меняет | ✅ прошёл | 0.6 с | [03-3-20-ispravit-polya-otmena-nichego-ne-me](iphone/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me.jpg) [03-3-20-ispravit-polya-otmena-nichego-ne-me-ves](iphone/b32-drevo-drevo-pravki-lyudey/03-3-20-ispravit-polya-otmena-nichego-ne-me-ves.jpg) |  |
| 4 | 3-20 Заполнить все поля | ✅ прошёл | 0.2 с | [04-3-20-zapolnit-vse-polya](iphone/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya.jpg) [04-3-20-zapolnit-vse-polya-ves](iphone/b32-drevo-drevo-pravki-lyudey/04-3-20-zapolnit-vse-polya-ves.jpg) | поля «По-корейски» нет: в книге не выбран корейский |
| 5 | 3-20 «Сохранить»: видно на карточке и древе | ✅ прошёл | 0.5 с | [05-3-20-sohranit-vidno-na-kartochke-i-dreve](iphone/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve.jpg) [05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves](iphone/b32-drevo-drevo-pravki-lyudey/05-3-20-sohranit-vidno-na-kartochke-i-dreve-ves.jpg) |  |
| 6 | 3-21 Год 1700 | ✅ прошёл | 3.1 с | [06-3-21-god-1700](iphone/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700.jpg) [06-3-21-god-1700-ves](iphone/b32-drevo-drevo-pravki-lyudey/06-3-21-god-1700-ves.jpg) | на экране: ; лист открыт: true |
| 7 | 3-21 Умер раньше, чем родился | ✅ прошёл | 3.0 с | [07-3-21-umer-ran-she-chem-rodilsya](iphone/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya.jpg) [07-3-21-umer-ran-she-chem-rodilsya-ves](iphone/b32-drevo-drevo-pravki-lyudey/07-3-21-umer-ran-she-chem-rodilsya-ves.jpg) | на экране: ; лист открыт: true |
| 8 | 3-21 Пустое имя | ✅ прошёл | 3.1 с | [08-3-21-pustoe-imya](iphone/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya.jpg) [08-3-21-pustoe-imya-ves](iphone/b32-drevo-drevo-pravki-lyudey/08-3-21-pustoe-imya-ves.jpg) | на экране: ; лист открыт: true |
| 9 | 3-21 Место длиннее 80 знаков | ✅ прошёл | 3.0 с | [09-3-21-mesto-dlinnee-80-znakov](iphone/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov.jpg) [09-3-21-mesto-dlinnee-80-znakov-ves](iphone/b32-drevo-drevo-pravki-lyudey/09-3-21-mesto-dlinnee-80-znakov-ves.jpg) | в поле знаков: 80; на экране: ✓ Сохранили |
| 10 | 3-24 «Добавить» спит, пока нет имени, роли и «для кого» | ✅ прошёл | 0.3 с | [10-3-24-dobavit-spit-poka-net-imeni-roli-i](iphone/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i.jpg) [10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves](iphone/b32-drevo-drevo-pravki-lyudey/10-3-24-dobavit-spit-poka-net-imeni-roli-i-ves.jpg) |  |
| 11 | 3-24 Добавить сына: на древе, поля пусты | ✅ прошёл | 0.2 с | [11-3-24-dobavit-syna-na-dreve-polya-pusty](iphone/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty.jpg) [11-3-24-dobavit-syna-na-dreve-polya-pusty-ves](iphone/b32-drevo-drevo-pravki-lyudey/11-3-24-dobavit-syna-na-dreve-polya-pusty-ves.jpg) |  |
| 12 | 3-24 Такой уже есть: отказ | ✅ прошёл | 2.1 с | [12-3-24-takoy-uzhe-est-otkaz](iphone/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz.jpg) [12-3-24-takoy-uzhe-est-otkaz-ves](iphone/b32-drevo-drevo-pravki-lyudey/12-3-24-takoy-uzhe-est-otkaz-ves.jpg) | на экране: «Мельник Остап» уже есть — найдите на древе или в «Ещё в рассказах» и нажмите «Поставить на место» |
| 13 | 3-22 «Это тот же человек…»: выбрать второго | ✅ прошёл | 0.8 с | [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo](iphone/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo.jpg) [13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves](iphone/b32-drevo-drevo-pravki-lyudey/13-3-22-eto-tot-zhe-chelovek-vybrat-vtorogo-ves.jpg) |  |
| 14 | 3-22 «Объединить» → «Да, это один человек» | ✅ прошёл | 0.5 с | [14-3-22-ob-edinit-da-eto-odin-chelovek](iphone/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek.jpg) [14-3-22-ob-edinit-da-eto-odin-chelovek-ves](iphone/b32-drevo-drevo-pravki-lyudey/14-3-22-ob-edinit-da-eto-odin-chelovek-ves.jpg) |  |
| 15 | 3-25 Добавить фото | ✅ прошёл | 0.9 с | [15-3-25-dobavit-foto](iphone/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto.jpg) [15-3-25-dobavit-foto-ves](iphone/b32-drevo-drevo-pravki-lyudey/15-3-25-dobavit-foto-ves.jpg) |  |
| 16 | 3-25 «Другое фото» и «Убрать фото» на карточке | ✅ прошёл | 1.3 с | [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch](iphone/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch.jpg) [16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves](iphone/b32-drevo-drevo-pravki-lyudey/16-3-25-drugoe-foto-i-ubrat-foto-na-kartoch-ves.jpg) |  |
| 17 | 3-25 Файл не картинка: понятный отказ | ✅ прошёл | 2.0 с | [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz](iphone/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz.jpg) [17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves](iphone/b32-drevo-drevo-pravki-lyudey/17-3-25-fayl-ne-kartinka-ponyatnyy-otkaz-ves.jpg) |  |
| 18 | 3-25 «Убрать фото» | ✅ прошёл | 0.3 с | [18-3-25-ubrat-foto](iphone/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto.jpg) [18-3-25-ubrat-foto-ves](iphone/b32-drevo-drevo-pravki-lyudey/18-3-25-ubrat-foto-ves.jpg) |  |
| 19 | 3-27 Читатель открывает карточку на древе | ✅ прошёл | 1.8 с | [19-3-27-chitatel-otkryvaet-kartochku-na-dre](iphone/b32-drevo-drevo-pravki-lyudey/19-3-27-chitatel-otkryvaet-kartochku-na-dre.jpg) [19-3-27-chitatel-otkryvaet-kartochku-na-dre-ves](iphone/b32-drevo-drevo-pravki-lyudey/19-3-27-chitatel-otkryvaet-kartochku-na-dre-ves.jpg) |  |
| 20 | 3-27 Только смотреть | ✅ прошёл | 0.1 с | [20-3-27-tol-ko-smotret](iphone/b32-drevo-drevo-pravki-lyudey/20-3-27-tol-ko-smotret.jpg) [20-3-27-tol-ko-smotret-ves](iphone/b32-drevo-drevo-pravki-lyudey/20-3-27-tol-ko-smotret-ves.jpg) |  |
| 21 | 3-17 Читатель у пустого древа: без «вручную» | ✅ прошёл | 1.1 с | [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn](iphone/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn.jpg) [21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-ves](iphone/b32-drevo-drevo-pravki-lyudey/21-3-17-chitatel-u-pustogo-dreva-bez-vruchn-ves.jpg) |  |

### ✅ Древо: пустое и первая глава — iPhone, вертикально

Роль: рассказчик · папка `iphone/b32-drevo-drevo-pustoe-i-pervaya-glava`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Новая книга | ✅ прошёл | 2.5 с |  |  |
| 2 | 3-17 Древо без глав | ✅ прошёл | 0.6 с | [02-3-17-drevo-bez-glav](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav.jpg) [02-3-17-drevo-bez-glav-ves](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/02-3-17-drevo-bez-glav-ves.jpg) | сказано про первую главу: 1; карточек на древе: 1 |
| 3 | 3-16 Записать первую главу | ✅ прошёл | 3.5 с | [03-3-16-zapisat-pervuyu-glavu](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu.jpg) [03-3-16-zapisat-pervuyu-glavu-ves](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/03-3-16-zapisat-pervuyu-glavu-ves.jpg) |  |
| 4 | 3-16 Люди из главы на древе | ✅ прошёл | 0.7 с | [04-3-16-lyudi-iz-glavy-na-dreve](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve.jpg) [04-3-16-lyudi-iz-glavy-na-dreve-ves](iphone/b32-drevo-drevo-pustoe-i-pervaya-glava/04-3-16-lyudi-iz-glavy-na-dreve-ves.jpg) | на древе: Ф Ф10 Вымышленная Мария 📖 КНИГА · А Аппади ПАПА · О Омани МАМА |

### ✅ Древо: смотреть и двигать — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-drevo-smotret-i-dvigat`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Большая семья, 40 человек | ✅ прошёл | 3.5 с |  |  |
| 2 | 3-18 Древо открылось | ✅ прошёл | 0.6 с | [02-3-18-drevo-otkrylos](iphone/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos.jpg) [02-3-18-drevo-otkrylos-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/02-3-18-drevo-otkrylos-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 44, «Показать ещё 1: семья Цой Игорь Владисла» 44, «Показать ещё 3: семья Цой Александра Кон» 44, «Показать ещё 1: семья Цой Борис Констант» 44, «Показать ещё 3: семья Ахметжанов Ерлан С» 44 |
| 3 | 3-18 «Всё древо» | ✅ прошёл | 0.2 с | [03-3-18-vse-drevo](iphone/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo.jpg) [03-3-18-vse-drevo-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/03-3-18-vse-drevo-ves.jpg) | кнопки ниже 48 px (33): «Цой Валентин Владиславович, рассказчик, » 36, «Цой Владислав Константинович, папа, 1931» 36, «Ахметжанова Айгерим Серикбаевна, мама, 1» 36, «Ким Елизавета Александровна, жена, 1960» 36, «Цой Анастасия Валентиновна, дочь, 1982» 36 |
| 4 | 3-18 «Крупнее» дважды | ✅ прошёл | 0.4 с | [04-3-18-krupnee-dvazhdy](iphone/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy.jpg) [04-3-18-krupnee-dvazhdy-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/04-3-18-krupnee-dvazhdy-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 17, «Показать ещё 1: семья Цой Игорь Владисла» 17, «Показать ещё 3: семья Цой Александра Кон» 17, «Показать ещё 1: семья Цой Борис Констант» 17, «Показать ещё 3: семья Ахметжанов Ерлан С» 17 |
| 5 | 3-18 Двигать пальцем | ✅ прошёл | 0.1 с | [05-3-18-dvigat-pal-cem](iphone/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem.jpg) [05-3-18-dvigat-pal-cem-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/05-3-18-dvigat-pal-cem-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 17, «Показать ещё 1: семья Цой Игорь Владисла» 17, «Показать ещё 3: семья Цой Александра Кон» 17, «Показать ещё 1: семья Цой Борис Констант» 17, «Показать ещё 3: семья Ахметжанов Ерлан С» 17 |
| 6 | 3-18 «Мельче» | ✅ прошёл | 0.2 с | [06-3-18-mel-che](iphone/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che.jpg) [06-3-18-mel-che-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/06-3-18-mel-che-ves.jpg) | кнопки ниже 48 px (33): «Цой Валентин Владиславович, рассказчик, » 46, «Цой Владислав Константинович, папа, 1931» 46, «Ахметжанова Айгерим Серикбаевна, мама, 1» 46, «Ким Елизавета Александровна, жена, 1960» 46, «Цой Анастасия Валентиновна, дочь, 1982» 46 |
| 7 | 3-18 «К рассказчику»: рассказчик в окне | ✅ прошёл | 0.9 с | [07-3-18-k-rasskazchiku-rasskazchik-v-okne](iphone/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne.jpg) [07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/07-3-18-k-rasskazchiku-rasskazchik-v-okne-ves.jpg) | кнопки ниже 48 px (5): «Показать ещё 3: семья Цой Наталья Владис» 44, «Показать ещё 1: семья Цой Игорь Владисла» 44, «Показать ещё 3: семья Цой Александра Кон» 44, «Показать ещё 1: семья Цой Борис Констант» 44, «Показать ещё 3: семья Ахметжанов Ерлан С» 44 |
| 8 | 3-19 «+ ещё N» раскрывает ветку | ✅ прошёл | 0.1 с | [08-3-19-esche-n-raskryvaet-vetku](iphone/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku.jpg) [08-3-19-esche-n-raskryvaet-vetku-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/08-3-19-esche-n-raskryvaet-vetku-ves.jpg) | свёрнутых веток: 5, карточек: 28; кнопки ниже 48 px (4): «Показать ещё 1: семья Цой Игорь Владисла» 45, «Показать ещё 3: семья Цой Александра Кон» 45, «Показать ещё 1: семья Цой Борис Констант» 45, «Показать ещё 3: семья Ахметжанов Ерлан С» 45 |
| 9 | 3-19 «покажите всех»: столько же, сколько в списке | ✅ прошёл | 0.4 с | [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko](iphone/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko.jpg) [09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/09-3-19-pokazhite-vseh-stol-ko-zhe-skol-ko-ves.jpg) | на древе 39, в списке 39, людей в базе 40 |
| 10 | 3-18 Карточка открывается из списка | ✅ прошёл | 0.5 с | [10-3-18-kartochka-otkryvaetsya-iz-spiska](iphone/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska.jpg) [10-3-18-kartochka-otkryvaetsya-iz-spiska-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/10-3-18-kartochka-otkryvaetsya-iz-spiska-ves.jpg) |  |
| 11 | 3-32 PDF: страницы древа большой семьи | ✅ прошёл | 0.5 с | [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i](iphone/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i.jpg) [11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves](iphone/b32-drevo-drevo-smotret-i-dvigat/11-3-32-pdf-stranicy-dreva-bol-shoy-sem-i-ves.jpg) [11-pdf-str-01](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-01.jpg) [11-pdf-str-02](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-02.jpg) [11-pdf-str-03](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-03.jpg) [11-pdf-str-04](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-04.jpg) [11-pdf-str-05](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-05.jpg) [11-pdf-str-06](iphone/b32-drevo-drevo-smotret-i-dvigat/11-pdf-str-06.jpg) | PDF: страниц 6 |

### ✅ запись (RU + KR): закрыли вкладку посреди записи → запись цела; «Пропустить» не сбрасывает запись — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [06-ekran-pered-reload-object-object](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/06-ekran-pered-reload-object-object.jpg) [06-ekran-pered-reload-object-object-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/06-ekran-pered-reload-object-object-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [08-ekran-pered-reload-object-object](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/08-ekran-pered-reload-object-object.jpg) [08-ekran-pered-reload-object-object-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/08-ekran-pered-reload-object-object-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: 'Пропустить' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Экран перед «click» getByRole('alertdialog', { name: 'Запись не отправлена' }).g | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbyrole-alertdialog](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/12-ekran-pered-click-getbyrole-alertdialog.jpg) [12-ekran-pered-click-getbyrole-alertdialog-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/12-ekran-pered-click-getbyrole-alertdialog-ves.jpg) |  |
| 13 | Экран перед «click» getByRole('button', { name: 'Пропустить' }) | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/13-ekran-pered-click-getbyrole-button-name.jpg) [13-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/13-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 14 | Экран перед «click» getByRole('alertdialog', { name: 'Запись не отправлена' }).g | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbyrole-alertdialog](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/14-ekran-pered-click-getbyrole-alertdialog.jpg) [14-ekran-pered-click-getbyrole-alertdialog-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/14-ekran-pered-click-getbyrole-alertdialog-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/b3-1-g1-zapis-ru-kr-zakryli-vkladku-po/15-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ошибка страницы: ttp://localhost:3000/48ea6f54… due to access control checks.

### ✅ запись v3: тёмный экран, вопрос крупно, круглая кнопка внизу, пульс и волна — 390 / 768 — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Пауза' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Продолжить' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](iphone/b3-1-g1-zapis-v3-temnyy-ekran-vopros-k/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ контакты: почта поддержки и реквизиты — пометка «ждут» — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-kontakty-pochta-podderzhki-i-r`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-kontakty-pochta-podderzhki-i-r/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g6-kontakty-pochta-podderzhki-i-r/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ короткая запись ждёт человека; обычная уходит сама, и экран идёт дальше — iPhone, вертикально

Роль: рассказчик · папка `iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Записать заново' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/10-konec-gotovogo-testa.jpg) [10-konec-gotovogo-testa-ves](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/10-konec-gotovogo-testa-ves.jpg) |  |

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

### ✅ нет сети и потерянный ответ: запись цела, повтор не создаёт второй рассказ — iPhone, вертикально

Роль: рассказчик · папка `iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Отправить рассказ' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/08-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ✅ оферта и возврат — черновики: пометка «ждёт юриста», noindex, ссылки из подвала — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /legal/refund | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-legal-refund](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/01-ekran-pered-goto-legal-refund.jpg) [01-ekran-pered-goto-legal-refund-ves](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/01-ekran-pered-goto-legal-refund-ves.jpg) |  |
| 2 | Экран перед «goto» / | ✅ прошёл | 0.0 с | [02-ekran-pered-goto](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/02-ekran-pered-goto.jpg) [02-ekran-pered-goto-ves](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/02-ekran-pered-goto-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-oferta-i-vozvrat-chernoviki-po/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ пол рассказчика на /start, фото рассказчика на странице семьи → и на древе — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-pol-rasskazchika-na-start-foto`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» locator('label').filter({ hasText: 'Женщина' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-locator-label-filter-h](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/01-ekran-pered-click-locator-label-filter-h.jpg) [01-ekran-pered-click-locator-label-filter-h-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/01-ekran-pered-click-locator-label-filter-h-ves.jpg) |  |
| 2 | Экран перед «setInputFiles» locator('input[name="photoFile"]') | ✅ прошёл | 0.0 с | [02-ekran-pered-setinputfiles-locator-input](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/02-ekran-pered-setinputfiles-locator-input.jpg) [02-ekran-pered-setinputfiles-locator-input-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/02-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 3 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [03-ekran-pered-check-getbyrole-checkbox-nam](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/03-ekran-pered-check-getbyrole-checkbox-nam.jpg) [03-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/03-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-start-emai](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/04-ekran-pered-click-getbytestid-start-emai.jpg) [04-ekran-pered-click-getbytestid-start-emai-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/04-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Добавить фото рассказчика' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «goto» /f/…/tree | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-f-tree](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/07-ekran-pered-goto-f-tree.jpg) [07-ekran-pered-goto-f-tree-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/07-ekran-pered-goto-f-tree-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/b3-1-g6-pol-rasskazchika-na-start-foto/08-konec-gotovogo-testa-ves.jpg) |  |

### ✅ приветствие на медленной сети: текст сразу, звук не успел за 1,5 с — без автозапуска, кнопка без скачка экрана — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-privetstvie-na-medlennoy-seti`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-link-name-za](iphone/b3-1-g1-privetstvie-na-medlennoy-seti/01-ekran-pered-click-getbyrole-link-name-za.jpg) [01-ekran-pered-click-getbyrole-link-name-za-ves](iphone/b3-1-g1-privetstvie-na-medlennoy-seti/01-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g1-privetstvie-na-medlennoy-seti/02-konec-gotovogo-testa.jpg) |  |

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

### ❌ приветствия нет у семьи с историей; у семьи без labs — есть (чат 2C-7: у всех) — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist/01-ekran-pered-goto-f.jpg) [01-ekran-pered-goto-f-ves](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist/01-ekran-pered-goto-f-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-za](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist/02-ekran-pered-click-getbyrole-link-name-za.jpg) [02-ekran-pered-click-getbyrole-link-name-za-ves](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist/02-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist/03-gotovyy-test-upal-upal.jpg) |  |

### ⏱ приветствия нет у семьи с историей; у семьи без labs — есть (чат 2C-7: у всех) — iPhone, вертикально, попытка 2

Роль: семья · папка `iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist-popytka-2/01-ekran-pered-goto-f.jpg) [01-ekran-pered-goto-f-ves](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist-popytka-2/01-ekran-pered-goto-f-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-za](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist-popytka-2/02-ekran-pered-click-getbyrole-link-name-za.jpg) [02-ekran-pered-click-getbyrole-link-name-za-ves](iphone/b3-1-g1-privetstviya-net-u-sem-i-s-ist-popytka-2/02-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |

### ✅ Россия: экран «пока не открылись» без полей; сервер книгу не создаёт — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «selectOption» RU | ✅ прошёл | 0.0 с | [01-ekran-pered-selectoption-ru](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/01-ekran-pered-selectoption-ru.jpg) [01-ekran-pered-selectoption-ru-ves](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/01-ekran-pered-selectoption-ru-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-country-other') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-coun](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/02-ekran-pered-click-getbytestid-start-coun.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](iphone/b3-1-g6-rossiya-ekran-poka-ne-otkrylis/03-konec-gotovogo-testa-ves.jpg) |  |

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

### ✅ Фото рассказчика: страница книги и древо — iPhone, вертикально

Роль: владелец · папка `iphone/b32-drevo-foto-rasskazchika-stranica-kni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Книга с людьми | ✅ прошёл | 1.0 с |  |  |
| 2 | 3-26 Фото рассказчика на странице книги | ✅ прошёл | 0.5 с | [02-3-26-foto-rasskazchika-na-stranice-knigi](iphone/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi.jpg) [02-3-26-foto-rasskazchika-na-stranice-knigi-ves](iphone/b32-drevo-foto-rasskazchika-stranica-kni/02-3-26-foto-rasskazchika-na-stranice-knigi-ves.jpg) |  |
| 3 | 3-26 То же фото у рассказчика на древе | ✅ прошёл | 0.4 с | [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve](iphone/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve.jpg) [03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves](iphone/b32-drevo-foto-rasskazchika-stranica-kni/03-3-26-to-zhe-foto-u-rasskazchika-na-dreve-ves.jpg) |  |
| 4 | 3-26 Файл не картинка: понятный отказ на странице книги | ✅ прошёл | 0.3 с | [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na](iphone/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na.jpg) [04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves](iphone/b32-drevo-foto-rasskazchika-stranica-kni/04-3-26-fayl-ne-kartinka-ponyatnyy-otkaz-na-ves.jpg) |  |

### ❌ центры (design_v3): разделы, призыв, без цен центров; 390 / 768 / 1440 — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-centry-design-v3-razdely-prizy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g6-centry-design-v3-razdely-prizy/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-centry-design-v3-razdely-prizy/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ центры (design_v3): разделы, призыв, без цен центров; 390 / 768 / 1440 — iPhone, вертикально, попытка 2

Роль: гость · папка `iphone/b3-1-g6-centry-design-v3-razdely-prizy-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Готовый тест упал | ❌ упал | 0.0 с | [01-gotovyy-test-upal-upal](iphone/b3-1-g6-centry-design-v3-razdely-prizy-popytka-2/01-gotovyy-test-upal-upal.jpg) [01-gotovyy-test-upal-upal-ves](iphone/b3-1-g6-centry-design-v3-razdely-prizy-popytka-2/01-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ цены v3: тарифы из каталога, кнопки выбора ведут на /start; 390 / 768 / 1440 — без прокрутки вбок, цены в одну строку — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByText('Что бесплатно?') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytext-chto-besplat](iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno/01-ekran-pered-click-getbytext-chto-besplat.jpg) [01-ekran-pered-click-getbytext-chto-besplat-ves](iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno/01-ekran-pered-click-getbytext-chto-besplat-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/b3-1-g6-ceny-v3-tarify-iz-kataloga-kno/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ чужой адрес без токена → только «На главную» — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-chuzhoy-adres-bez-tokena-tol-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-chuzhoy-adres-bez-tokena-tol-k/01-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ IP подставляет вариант; расхождение — один вопрос, дальше верим ответу (российский IP не блокирует) — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «selectOption» KZ | ✅ прошёл | 0.0 с | [01-ekran-pered-selectoption-kz](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/01-ekran-pered-selectoption-kz.jpg) [01-ekran-pered-selectoption-kz-ves](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/01-ekran-pered-selectoption-kz-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-country-yes') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-coun](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/02-ekran-pered-click-getbytestid-start-coun.jpg) [02-ekran-pered-click-getbytestid-start-coun-ves](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/02-ekran-pered-click-getbytestid-start-coun-ves.jpg) |  |
| 3 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [03-ekran-pered-reload-object-object](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/03-ekran-pered-reload-object-object.jpg) [03-ekran-pered-reload-object-object-ves](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/03-ekran-pered-reload-object-object-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g6-ip-podstavlyaet-variant-rashoz/04-konec-gotovogo-testa.jpg) |  |

### ✅ robots.txt и sitemap.xml — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-g6-robots-txt-i-sitemap-xml`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g6-robots-txt-i-sitemap-xml/01-konec-gotovogo-testa.jpg) |  |
