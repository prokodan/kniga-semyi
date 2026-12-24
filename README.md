# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51665168863
- **Место:** mock
- **Версия продукта:** 6a38482
- **Сценарии с ветки:** z6/b3-3-centr
- **Сценарий × устройство:** 6, прошло 3, не прошло 3

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| ссылка центра АКНЦ: книга в центре, RU \| KR, баннер, код −15 %, первый ответ записан | android | 3. Готовый тест упал | Error: expect(locator).toHaveText(expected) failed Locator: getByTestId('start-summary') Expected: "Рассказ: по-русски, иногда на корё мар · Книга: русский и корейский" Timeout: 20000ms Error: element(s) not found Call log: | android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/03-gotovyy-test-upal-upal.jpg |
| ссылка центра АКНЦ: книга в центре, RU \| KR, баннер, код −15 %, первый ответ записан | desktop | 3. Готовый тест упал | Error: expect(locator).toHaveText(expected) failed Locator: getByTestId('start-summary') Expected: "Рассказ: по-русски, иногда на корё мар · Книга: русский и корейский" Timeout: 20000ms Error: element(s) not found Call log: | desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/03-gotovyy-test-upal-upal.jpg |
| ссылка центра АКНЦ: книга в центре, RU \| KR, баннер, код −15 %, первый ответ записан | iphone | 3. Готовый тест упал | Error: expect(locator).toHaveText(expected) failed Locator: getByTestId('start-summary') Expected: "Рассказ: по-русски, иногда на корё мар · Книга: русский и корейский" Timeout: 20000ms Error: element(s) not found Call log: | iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/03-gotovyy-test-upal-upal.jpg |

## Все шаги

### ✅ «Сообщить о проблеме»: строка в feedback (админка «Операции») и событие, без текста в боте — Телефон Android, вертикально

Роль: ссылка · папка `android/b33-g-aknc-soobschit-o-probleme-stroka-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('feedback-open') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-feedback-o](android/b33-g-aknc-soobschit-o-probleme-stroka-v/01-ekran-pered-click-getbytestid-feedback-o.jpg) [01-ekran-pered-click-getbytestid-feedback-o-ves](android/b33-g-aknc-soobschit-o-probleme-stroka-v/01-ekran-pered-click-getbytestid-feedback-o-ves.jpg) |  |
| 2 | Экран перед «check» getByRole('radio', { name: 'Не открывается или зависает' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbyrole-radio-name-n](android/b33-g-aknc-soobschit-o-probleme-stroka-v/02-ekran-pered-check-getbyrole-radio-name-n.jpg) [02-ekran-pered-check-getbyrole-radio-name-n-ves](android/b33-g-aknc-soobschit-o-probleme-stroka-v/02-ekran-pered-check-getbyrole-radio-name-n-ves.jpg) |  |
| 3 | Экран перед «goto» /admin/feedback | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin-feedback](android/b33-g-aknc-soobschit-o-probleme-stroka-v/03-ekran-pered-goto-admin-feedback.jpg) [03-ekran-pered-goto-admin-feedback-ves](android/b33-g-aknc-soobschit-o-probleme-stroka-v/03-ekran-pered-goto-admin-feedback-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](android/b33-g-aknc-soobschit-o-probleme-stroka-v/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «goto» /admin/feedback | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-admin-feedback](android/b33-g-aknc-soobschit-o-probleme-stroka-v/05-ekran-pered-goto-admin-feedback.jpg) [05-ekran-pered-goto-admin-feedback-ves](android/b33-g-aknc-soobschit-o-probleme-stroka-v/05-ekran-pered-goto-admin-feedback-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](android/b33-g-aknc-soobschit-o-probleme-stroka-v/06-konec-gotovogo-testa.jpg) |  |

### ✅ «Сообщить о проблеме»: строка в feedback (админка «Операции») и событие, без текста в боте — Компьютер

Роль: ссылка · папка `desktop/b33-g-aknc-soobschit-o-probleme-stroka-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('feedback-open') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-feedback-o](desktop/b33-g-aknc-soobschit-o-probleme-stroka-v/01-ekran-pered-click-getbytestid-feedback-o.jpg) [01-ekran-pered-click-getbytestid-feedback-o-ves](desktop/b33-g-aknc-soobschit-o-probleme-stroka-v/01-ekran-pered-click-getbytestid-feedback-o-ves.jpg) |  |
| 2 | Экран перед «check» getByRole('radio', { name: 'Не открывается или зависает' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbyrole-radio-name-n](desktop/b33-g-aknc-soobschit-o-probleme-stroka-v/02-ekran-pered-check-getbyrole-radio-name-n.jpg) [02-ekran-pered-check-getbyrole-radio-name-n-ves](desktop/b33-g-aknc-soobschit-o-probleme-stroka-v/02-ekran-pered-check-getbyrole-radio-name-n-ves.jpg) |  |
| 3 | Экран перед «goto» /admin/feedback | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin-feedback](desktop/b33-g-aknc-soobschit-o-probleme-stroka-v/03-ekran-pered-goto-admin-feedback.jpg) [03-ekran-pered-goto-admin-feedback-ves](desktop/b33-g-aknc-soobschit-o-probleme-stroka-v/03-ekran-pered-goto-admin-feedback-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](desktop/b33-g-aknc-soobschit-o-probleme-stroka-v/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «goto» /admin/feedback | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-admin-feedback](desktop/b33-g-aknc-soobschit-o-probleme-stroka-v/05-ekran-pered-goto-admin-feedback.jpg) [05-ekran-pered-goto-admin-feedback-ves](desktop/b33-g-aknc-soobschit-o-probleme-stroka-v/05-ekran-pered-goto-admin-feedback-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](desktop/b33-g-aknc-soobschit-o-probleme-stroka-v/06-konec-gotovogo-testa.jpg) |  |

### ✅ «Сообщить о проблеме»: строка в feedback (админка «Операции») и событие, без текста в боте — iPhone, вертикально

Роль: ссылка · папка `iphone/b33-g-aknc-soobschit-o-probleme-stroka-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('feedback-open') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-feedback-o](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/01-ekran-pered-click-getbytestid-feedback-o.jpg) [01-ekran-pered-click-getbytestid-feedback-o-ves](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/01-ekran-pered-click-getbytestid-feedback-o-ves.jpg) |  |
| 2 | Экран перед «check» getByRole('radio', { name: 'Не открывается или зависает' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbyrole-radio-name-n](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/02-ekran-pered-check-getbyrole-radio-name-n.jpg) [02-ekran-pered-check-getbyrole-radio-name-n-ves](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/02-ekran-pered-check-getbyrole-radio-name-n-ves.jpg) |  |
| 3 | Экран перед «goto» /admin/feedback | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin-feedback](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/03-ekran-pered-goto-admin-feedback.jpg) [03-ekran-pered-goto-admin-feedback-ves](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/03-ekran-pered-goto-admin-feedback-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «goto» /admin/feedback | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-admin-feedback](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/05-ekran-pered-goto-admin-feedback.jpg) [05-ekran-pered-goto-admin-feedback-ves](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/05-ekran-pered-goto-admin-feedback-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/b33-g-aknc-soobschit-o-probleme-stroka-v/06-konec-gotovogo-testa.jpg) |  |

### ❌ ссылка центра АКНЦ: книга в центре, RU | KR, баннер, код −15 %, первый ответ записан — Телефон Android, вертикально

Роль: ссылка · папка `android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ ссылка центра АКНЦ: книга в центре, RU | KR, баннер, код −15 %, первый ответ записан — Телефон Android, вертикально, попытка 2

Роль: ссылка · папка `android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](android/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ ссылка центра АКНЦ: книга в центре, RU | KR, баннер, код −15 %, первый ответ записан — Компьютер

Роль: ссылка · папка `desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ ссылка центра АКНЦ: книга в центре, RU | KR, баннер, код −15 %, первый ответ записан — Компьютер, попытка 2

Роль: ссылка · папка `desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](desktop/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ ссылка центра АКНЦ: книга в центре, RU | KR, баннер, код −15 %, первый ответ записан — iPhone, вертикально

Роль: ссылка · папка `iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ ссылка центра АКНЦ: книга в центре, RU | KR, баннер, код −15 %, первый ответ записан — iPhone, вертикально, попытка 2

Роль: ссылка · папка `iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /center | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/02-ekran-pered-goto-center.jpg) [02-ekran-pered-goto-center-ves](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/02-ekran-pered-goto-center-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](iphone/b33-g-aknc-ssylka-centra-aknc-kniga-v-cen-popytka-2/03-gotovyy-test-upal-upal-ves.jpg) |  |
