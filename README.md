# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51849781108
- **Место:** mock
- **Версия продукта:** 2230b6d
- **Сценарии с ветки:** z6/f10-progon-partiy
- **Сценарий × устройство:** 42, прошло 41, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| «Решения»: три вопроса со счётчиком, рецепт словами рассказчика, «Как показывать главы» | iphone | 4. Готовый тест упал | Error: expect(locator).toContainText(expected) failed Locator: getByTestId('decisions-page').getByTestId('decision-recipe') Expected substring: "Рецепт семьи: Кукси" Timeout: 20000ms Error: element(s) not found Call log: | iphone/b3-1-g9-resheniya-tri-voprosa-so-schet-popytka-2/04-gotovyy-test-upal-upal.jpg |

## Все шаги

### ✅ «Решения»: расхождение года 1940 → 1941, «Как в рассказе» — анкета по рассказу; «Как показывать главы» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-resheniya-rashozhdenie-goda-19`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('tile-decisions') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-tile-decis](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/01-ekran-pered-click-getbytestid-tile-decis.jpg) [01-ekran-pered-click-getbytestid-tile-decis-ves](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/01-ekran-pered-click-getbytestid-tile-decis-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('fact-profile').locator('summary') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-fact-profi](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/02-ekran-pered-click-getbytestid-fact-profi.jpg) |  |
| 3 | Экран перед «click» locator('[data-testid="view-choice"][data-block="roots"]').l | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-testid-vi](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/03-ekran-pered-click-locator-data-testid-vi.jpg) [03-ekran-pered-click-locator-data-testid-vi-ves](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/03-ekran-pered-click-locator-data-testid-vi-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('fact-profile').getByRole('button', { name: 'Как | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-fact-profi](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/04-ekran-pered-click-getbytestid-fact-profi.jpg) [04-ekran-pered-click-getbytestid-fact-profi-ves](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/04-ekran-pered-click-getbytestid-fact-profi-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g9-resheniya-rashozhdenie-goda-19/05-konec-gotovogo-testa-ves.jpg) |  |

### ❌ «Решения»: три вопроса со счётчиком, рецепт словами рассказчика, «Как показывать главы» — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-resheniya-tri-voprosa-so-schet`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('tile-decisions') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-tile-decis](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/01-ekran-pered-click-getbytestid-tile-decis.jpg) [01-ekran-pered-click-getbytestid-tile-decis-ves](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/01-ekran-pered-click-getbytestid-tile-decis-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('decisions-page').getByTestId('fact-conflict').l | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-decisions](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/02-ekran-pered-click-getbytestid-decisions.jpg) |  |
| 3 | Экран перед «click» getByTestId('decisions-page').getByTestId('fact-unclear').lo | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-decisions](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/03-ekran-pered-click-getbytestid-decisions.jpg) [03-ekran-pered-click-getbytestid-decisions-ves](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/03-ekran-pered-click-getbytestid-decisions-ves.jpg) |  |
| 4 | Готовый тест упал | ❌ упал | 0.0 с | [04-gotovyy-test-upal-upal](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/04-gotovyy-test-upal-upal.jpg) [04-gotovyy-test-upal-upal-ves](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet/04-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ «Решения»: три вопроса со счётчиком, рецепт словами рассказчика, «Как показывать главы» — iPhone, вертикально, попытка 2

Роль: семья · папка `iphone/b3-1-g9-resheniya-tri-voprosa-so-schet-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('tile-decisions') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-tile-decis](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet-popytka-2/01-ekran-pered-click-getbytestid-tile-decis.jpg) [01-ekran-pered-click-getbytestid-tile-decis-ves](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet-popytka-2/01-ekran-pered-click-getbytestid-tile-decis-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('decisions-page').getByTestId('fact-conflict').l | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-decisions](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet-popytka-2/02-ekran-pered-click-getbytestid-decisions.jpg) |  |
| 3 | Экран перед «click» getByTestId('decisions-page').getByTestId('fact-unclear').lo | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-decisions](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet-popytka-2/03-ekran-pered-click-getbytestid-decisions.jpg) [03-ekran-pered-click-getbytestid-decisions-ves](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet-popytka-2/03-ekran-pered-click-getbytestid-decisions-ves.jpg) |  |
| 4 | Готовый тест упал | ❌ упал | 0.0 с | [04-gotovyy-test-upal-upal](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet-popytka-2/04-gotovyy-test-upal-upal.jpg) [04-gotovyy-test-upal-upal-ves](iphone/b3-1-g9-resheniya-tri-voprosa-so-schet-popytka-2/04-gotovyy-test-upal-upal-ves.jpg) |  |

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
| 12 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-record](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/12-ekran-pered-goto-record.jpg) [12-ekran-pered-goto-record-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/12-ekran-pered-goto-record-ves.jpg) |  |
| 13 | Экран перед «goto» /chapter/<ссылка>?token=… | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-chapter-ssylka-token](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/13-ekran-pered-goto-chapter-ssylka-token.jpg) [13-ekran-pered-goto-chapter-ssylka-token-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/13-ekran-pered-goto-chapter-ssylka-token-ves.jpg) |  |
| 14 | Конец готового теста | ✅ прошёл | 0.0 с | [14-konec-gotovogo-testa](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/14-konec-gotovogo-testa.jpg) [14-konec-gotovogo-testa-ves](iphone/b3-1-g2-413-glava-zhdet-utochneniya-ob/14-konec-gotovogo-testa-ves.jpg) |  |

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

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ 2-03 Подсказка про турецкие традиции: нажать и вернуть общие — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция, рассказ по-турецки: подсказка видна, традиции общие | ✅ прошёл | 2.6 с | [01-turciya-rasskaz-po-turecki-podskazka-vid](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid.jpg) [01-turciya-rasskaz-po-turecki-podskazka-vid-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/01-turciya-rasskaz-po-turecki-podskazka-vid-ves.jpg) |  |
| 2 | Нажал подсказку: лист традиций, само ничего не выбралось | ✅ прошёл | 0.1 с | [02-nazhal-podskazku-list-tradiciy-samo-nich](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich.jpg) [02-nazhal-podskazku-list-tradiciy-samo-nich-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/02-nazhal-podskazku-list-tradiciy-samo-nich-ves.jpg) | сразу после нажатия выбрано: general |
| 3 | Закрыл лист без выбора: традиции общие, подсказка на месте | ✅ прошёл | 0.0 с | [03-zakryl-list-bez-vybora-tradicii-obschie](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie.jpg) [03-zakryl-list-bez-vybora-tradicii-obschie-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/03-zakryl-list-bez-vybora-tradicii-obschie-ves.jpg) |  |
| 4 | Подсказка → «Турецкая»: выбрана, подсказки больше нет | ✅ прошёл | 0.6 с | [04-podskazka-tureckaya-vybrana-podskazki-bo](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo.jpg) [04-podskazka-tureckaya-vybrana-podskazki-bo-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/04-podskazka-tureckaya-vybrana-podskazki-bo-ves.jpg) |  |
| 5 | Передумал: вернул общие вопросы, подсказка снова видна | ✅ прошёл | 0.6 с | [05-peredumal-vernul-obschie-voprosy-podskaz](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz.jpg) [05-peredumal-vernul-obschie-voprosy-podskaz-ves](iphone/b3-1-p2-2-03-podskazka-pro-tureckie-tr/05-peredumal-vernul-obschie-voprosy-podskaz-ves.jpg) |  |

### ✅ 2-04 Рассказ по-турецки, традиции корё-сарам — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Турция · по-турецки · корейские традиции | ✅ прошёл | 3.3 с | [01-turciya-po-turecki-koreyskie-tradicii](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii.jpg) [01-turciya-po-turecki-koreyskie-tradicii-ves](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/01-turciya-po-turecki-koreyskie-tradicii-ves.jpg) |  |
| 2 | Книга создана | ✅ прошёл | 0.8 с | [02-kniga-sozdana](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana.jpg) [02-kniga-sozdana-ves](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/02-kniga-sozdana-ves.jpg) |  |
| 3 | Вопрос про праздники: по-турецки, о корейском | ✅ прошёл | 0.4 с | [03-vopros-pro-prazdniki-po-turecki-o-koreys](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys.jpg) [03-vopros-pro-prazdniki-po-turecki-o-koreys-ves](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/03-vopros-pro-prazdniki-po-turecki-o-koreys-ves.jpg) | вопрос: «Ailenizde hangi bayramları kutlardınız — asyandi, hvangap, Hanşik?» |
| 4 | Вопрос про еда: по-турецки, о корейском | ✅ прошёл | 0.5 с | [04-vopros-pro-eda-po-turecki-o-koreyskom](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom.jpg) [04-vopros-pro-eda-po-turecki-o-koreyskom-ves](iphone/b3-1-p2-2-04-rasskaz-po-turecki-tradic/04-vopros-pro-eda-po-turecki-o-koreyskom-ves.jpg) | вопрос: «Evinizde hangi Kore yemekleri pişerdi?» |

### ✅ 2-05 Пять книг с разными традициями: праздники только свои — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | общие вопросы: вопросы о праздниках и еде | ✅ прошёл | 0.8 с | [01-obschie-voprosy-voprosy-o-prazdnikah-i-e](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e.jpg) [01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/01-obschie-voprosy-voprosy-o-prazdnikah-i-e-ves.jpg) | «Какие блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье?» |
| 2 | казахская: вопросы о праздниках и еде | ✅ прошёл | 0.8 с | [02-kazahskaya-voprosy-o-prazdnikah-i-ede](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede.jpg) [02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/02-kazahskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома?» · «Как в вашей семье встречали Наурыз? Какие ещё праздники и той отмечали?» |
| 3 | корё-сарам: вопросы о праздниках и еде | ✅ прошёл | 1.0 с | [03-kore-saram-voprosy-o-prazdnikah-i-ede](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede.jpg) [03-kore-saram-voprosy-o-prazdnikah-i-ede-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/03-kore-saram-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие корейские блюда готовили у вас дома?» · «Какие праздники отмечали в вашей семье — асянди, хвангаб, Ханщи?» |
| 4 | украинская: вопросы о праздниках и еде | ✅ прошёл | 0.8 с | [04-ukrainskaya-voprosy-o-prazdnikah-i-ede](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede.jpg) [04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/04-ukrainskaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — борщ, вареники, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как встречали Святвечір и Рождество, пели ли колядки?» |
| 5 | турецкая: вопросы о праздниках и еде | ✅ прошёл | 0.9 с | [05-tureckaya-voprosy-o-prazdnikah-i-ede](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede.jpg) [05-tureckaya-voprosy-o-prazdnikah-i-ede-ves](iphone/b3-1-p2-2-05-pyat-knig-s-raznymi-tradi/05-tureckaya-voprosy-o-prazdnikah-i-ede-ves.jpg) | «Какие блюда готовили у вас дома — сарму, манты, бёрек, что-то ещё? Кто их готовил?» · «Какие праздники отмечали в вашей семье? Как проходило у вас дома утро Рамазан-байрама или Курбан-байрама?» |

Сайт сообщал:
- ошибка страницы: /localhost:3000/api/media/<ключ> due to access control checks.

### ✅ 2-06 Книга на английском, на казахском и английском, на турецком — iPhone, вертикально

Роль: гость · папка `iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | /start: книга en | ✅ прошёл | 1.0 с | [01-start-kniga-en](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en.jpg) [01-start-kniga-en-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/01-start-kniga-en-ves.jpg) |  |
| 2 | Книга en создана, языки те же | ✅ прошёл | 1.1 с | [02-kniga-en-sozdana-yazyki-te-zhe](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe.jpg) [02-kniga-en-sozdana-yazyki-te-zhe-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/02-kniga-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ English Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом пере |
| 3 | en: глава без русского | ✅ прошёл | 0.2 с | [03-en-glava-bez-russkogo](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo.jpg) [03-en-glava-bez-russkogo-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/03-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Roots» |
| 4 | en: PDF | ✅ прошёл | 0.4 с | [04-en-pdf](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf.jpg) [04-en-pdf-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-en-pdf-ves.jpg) [04-pdf-str-01](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/04-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 5 | en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 6 | /start: книга kk + en | ✅ прошёл | 1.0 с | [06-start-kniga-kk-en](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en.jpg) [06-start-kniga-kk-en-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/06-start-kniga-kk-en-ves.jpg) |  |
| 7 | Книга kk + en создана, языки те же | ✅ прошёл | 0.9 с | [07-kniga-kk-en-sozdana-yazyki-te-zhe](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe.jpg) [07-kniga-kk-en-sozdana-yazyki-te-zhe-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/07-kniga-kk-en-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ Қазақша \| English Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски,  |
| 8 | kk + en: глава без русского | ✅ прошёл | 0.3 с | [08-kk-en-glava-bez-russkogo](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo.jpg) [08-kk-en-glava-bez-russkogo-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/08-kk-en-glava-bez-russkogo-ves.jpg) | заголовок главы: «Тамырлар Roots» |
| 9 | kk + en: PDF | ✅ прошёл | 0.2 с | [09-kk-en-pdf](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf.jpg) [09-kk-en-pdf-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-kk-en-pdf-ves.jpg) [09-pdf-str-01](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-01.jpg) [09-pdf-str-02](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-02.jpg) [09-pdf-str-03](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-03.jpg) [09-pdf-str-04](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-04.jpg) [09-pdf-str-05](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-05.jpg) [09-pdf-str-06](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/09-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 10 | kk + en: в PDF нет русского текста | ✅ прошёл | 0.0 с |  | кириллица в PDF: нет |
| 11 | /start: книга tr | ✅ прошёл | 0.8 с | [11-start-kniga-tr](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr.jpg) [11-start-kniga-tr-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/11-start-kniga-tr-ves.jpg) |  |
| 12 | Книга tr создана, языки те же | ✅ прошёл | 1.0 с | [12-kniga-tr-sozdana-yazyki-te-zhe](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe.jpg) [12-kniga-tr-sozdana-yazyki-te-zhe-ves](iphone/b3-1-p2-2-06-kniga-na-angliyskom-na-ka/12-kniga-tr-sozdana-yazyki-te-zhe-ves.jpg) | «Языки книги»: Языки книги Глава всегда по-русски, рядом — перевод. Цена одна для любого варианта. Важно. После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык. ✓ Türkçe Русский и корейский глава по-русски, рядом перевод на корейский Русский и казахский глава по-русски, рядом перев; дальше турецкую книгу не вести: база не принимает главу на турецком (проверяет П-16) |

### ✅ 2-07 2-13 Книга без флагов языков: добавить язык и править абзац нельзя, чипа нет — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | До главы: только русский, с корейским, с казахским | ✅ прошёл | 0.3 с | [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka.jpg) [01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/01-do-glavy-tol-ko-russkiy-s-koreyskim-s-ka-ves.jpg) | варианты: Русский и корейский глава по-русски, рядом перевод на корейский \| Русский и казахский глава по-русски, рядом перевод на казахский \| ✓ Только русский без перевода |
| 2 | Запись без lang_live: чипа «Вопросы: …» нет | ✅ прошёл | 0.3 с | [02-zapis-bez-lang-live-chipa-voprosy-net](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net.jpg) [02-zapis-bez-lang-live-chipa-voprosy-net-ves](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/02-zapis-bez-lang-live-chipa-voprosy-net-ves.jpg) |  |
| 3 | После главы: листа «+ Добавить язык» нет | ✅ прошёл | 0.1 с | [03-posle-glavy-lista-dobavit-yazyk-net](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net.jpg) [03-posle-glavy-lista-dobavit-yazyk-net-ves](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/03-posle-glavy-lista-dobavit-yazyk-net-ves.jpg) | блок языков: Ещё один язык книги Главы останутся как есть, рядом появится ещё один перевод. Добавить казахский 4 900 ₸ Добавить корейский 4 900 ₸ |
| 4 | Глава: правки абзаца нет | ✅ прошёл | 0.1 с | [04-glava-pravki-abzaca-net](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net.jpg) [04-glava-pravki-abzaca-net-ves](iphone/b3-1-p2-2-07-2-13-kniga-bez-flagov-yaz/04-glava-pravki-abzaca-net-ves.jpg) |  |
| 5 | Прямой запрос на английский и турецкий — отказ | ✅ прошёл | 0.1 с |  | en: ответ 400; tr: ответ 400 |

### ✅ 2-14 Смена языков до первой главы, закрыто после — iPhone, вертикально

Роль: ссылка · папка `iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Выбрал «Русский и казахский»: экран согласия, без галочки нельзя | ✅ прошёл | 0.5 с | [01-vybral-russkiy-i-kazahskiy-ekran-soglasi](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi.jpg) [01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/01-vybral-russkiy-i-kazahskiy-ekran-soglasi-ves.jpg) |  |
| 2 | Галочка и «Сменить языки книги»: на странице книги новая пара | ✅ прошёл | 0.2 с | [02-galochka-i-smenit-yazyki-knigi-na-strani](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani.jpg) [02-galochka-i-smenit-yazyki-knigi-na-strani-ves](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/02-galochka-i-smenit-yazyki-knigi-na-strani-ves.jpg) |  |
| 3 | Вопросы записи открываются на языке рассказчика | ✅ прошёл | 0.3 с | [03-voprosy-zapisi-otkryvayutsya-na-yazyke-r](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-voprosy-zapisi-otkryvayutsya-na-yazyke-r.jpg) [03-voprosy-zapisi-otkryvayutsya-na-yazyke-r-ves](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/03-voprosy-zapisi-otkryvayutsya-na-yazyke-r-ves.jpg) | вопрос: «Где вы родились? Где тогда жила ваша семья?» |
| 4 | После первой главы: выбора нет, глава на двух языках, запрос отклонён | ✅ прошёл | 0.5 с | [04-posle-pervoy-glavy-vybora-net-glava-na-d](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d.jpg) [04-posle-pervoy-glavy-vybora-net-glava-na-d-ves](iphone/b3-1-p2-2-14-smena-yazykov-do-pervoy-g/04-posle-pervoy-glavy-vybora-net-glava-na-d-ves.jpg) | заголовок раздела: «Корни»; на странице: В Книга: Вымышленная Мария ▾ Сохранить книгу ← Оглавление Русский Қазақша ГЛАВА 1 Корни Дом у реки Мы жили в доме у реки. Утром пахло хлебом. Папа чинил лодку. Поправить главу › Рассказы главы — каждый можно открыть, послушать и поправить имена и даты: Откуда мы читать → ▶ Послушайте эту главу голосом рассказчика Все голоса главы по порядку · 1 рассказ Выбрать книгу ← Оглавление |

### ✅ 2-33 Показывать главу рассказами и обратно: глава, PDF, правка цела — iPhone, вертикально

Роль: соавтор · папка `iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Правка абзаца | ✅ прошёл | 1.0 с | [01-pravka-abzaca](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca.jpg) [01-pravka-abzaca-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/01-pravka-abzaca-ves.jpg) |  |
| 2 | «Рассказами»: выбор принят | ✅ прошёл | 0.6 с | [02-rasskazami-vybor-prinyat](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat.jpg) [02-rasskazami-vybor-prinyat-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/02-rasskazami-vybor-prinyat-ves.jpg) |  |
| 3 | Глава показана рассказами | ✅ прошёл | 0.1 с | [03-glava-pokazana-rasskazami](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami.jpg) [03-glava-pokazana-rasskazami-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/03-glava-pokazana-rasskazami-ves.jpg) | состояние раздела: stories |
| 4 | PDF: рассказами | ✅ прошёл | 0.2 с | [04-pdf-rasskazami](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami.jpg) [04-pdf-rasskazami-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-rasskazami-ves.jpg) [04-pdf-str-01](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-01.jpg) [04-pdf-str-02](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-02.jpg) [04-pdf-str-03](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-03.jpg) [04-pdf-str-04](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-04.jpg) [04-pdf-str-05](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-05.jpg) [04-pdf-str-06](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/04-pdf-str-06.jpg) | сборка: ответ 200, страниц 6, глав 1; PDF: страниц 6 |
| 5 | В PDF рассказы, а не глава | ✅ прошёл | 0.0 с |  | рассказ «Лодка деда»: есть; абзац главы: нет |
| 6 | «Главой»: вернул | ✅ прошёл | 0.5 с | [06-glavoy-vernul](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul.jpg) [06-glavoy-vernul-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/06-glavoy-vernul-ves.jpg) |  |
| 7 | Глава снова одним текстом, правка цела | ✅ прошёл | 0.1 с | [07-glava-snova-odnim-tekstom-pravka-cela](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela.jpg) [07-glava-snova-odnim-tekstom-pravka-cela-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/07-glava-snova-odnim-tekstom-pravka-cela-ves.jpg) |  |
| 8 | PDF: главой | ✅ прошёл | 0.2 с | [08-pdf-glavoy](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy.jpg) [08-pdf-glavoy-ves](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-glavoy-ves.jpg) [08-pdf-str-01](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-01.jpg) [08-pdf-str-02](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-02.jpg) [08-pdf-str-03](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-03.jpg) [08-pdf-str-04](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-04.jpg) [08-pdf-str-05](iphone/b3-1-p2-2-33-pokazyvat-glavu-rasskazam/08-pdf-str-05.jpg) | сборка: ответ 200, страниц 5, глав 1; PDF: страниц 5 |
| 9 | В PDF глава с правкой | ✅ прошёл | 0.0 с |  | вокруг правки: рассказчикаНаведитекамерутелефонанакодМыжиливдомеуреки.Утромпахлопирогами.Папачиниллодку.4КНИГАСЕМЬИ |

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
| 2 | Экран перед «click» getByRole('tab', { name: 'Русский' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-tab-name-rus](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/02-ekran-pered-click-getbyrole-tab-name-rus.jpg) [02-ekran-pered-click-getbyrole-tab-name-rus-ves](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/02-ekran-pered-click-getbyrole-tab-name-rus-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('tab', { name: '한국어' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-tab-name](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/03-ekran-pered-click-getbyrole-tab-name.jpg) [03-ekran-pered-click-getbyrole-tab-name-ves](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/03-ekran-pered-click-getbyrole-tab-name-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b3-1-g9-demo-ru-kr-razvorot-ru-kr-kak/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Закрытый показ: центры и Род видит только список — iPhone, вертикально

Роль: владелец · папка `iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Список пуст, как сразу после включения: не видит никто | ✅ прошёл | 1.0 с | [01-spisok-pust-kak-srazu-posle-vklyucheniya](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/01-spisok-pust-kak-srazu-posle-vklyucheniya.jpg) [01-spisok-pust-kak-srazu-posle-vklyucheniya-ves](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/01-spisok-pust-kak-srazu-posle-vklyucheniya-ves.jpg) |  |
| 2 | Свой аккаунт в списке: центры — ещё нет, Род — ещё нет | ✅ прошёл | 0.7 с | [02-svoy-akkaunt-v-spiske-centry-esche-net-r](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/02-svoy-akkaunt-v-spiske-centry-esche-net-r.jpg) [02-svoy-akkaunt-v-spiske-centry-esche-net-r-ves](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/02-svoy-akkaunt-v-spiske-centry-esche-net-r-ves.jpg) |  |
| 3 | Чужой аккаунт и гость по-прежнему не видят | ✅ прошёл | 0.8 с | [03-chuzhoy-akkaunt-i-gost-po-prezhnemu-ne-v](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/03-chuzhoy-akkaunt-i-gost-po-prezhnemu-ne-v.jpg) [03-chuzhoy-akkaunt-i-gost-po-prezhnemu-ne-v-ves](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/03-chuzhoy-akkaunt-i-gost-po-prezhnemu-ne-v-ves.jpg) |  |
| 4 | Быстрый откат: убрали из списка — следующий же экран закрыт | ✅ прошёл | 0.8 с | [04-bystryy-otkat-ubrali-iz-spiska-sleduyusc](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/04-bystryy-otkat-ubrali-iz-spiska-sleduyusc.jpg) [04-bystryy-otkat-ubrali-iz-spiska-sleduyusc-ves](iphone/f10-partii-zakrytyy-pokaz-centry-i-rod-vi/04-bystryy-otkat-ubrali-iz-spiska-sleduyusc-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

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

### ✅ Набор партии: включённое видно, следующее — нет — iPhone, вертикально

Роль: семья · папка `iphone/f10-partii-nabor-partii-vklyuchennoe-vidn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сайт работает ровно с этим набором | ✅ прошёл | 0.0 с | [01-sayt-rabotaet-rovno-s-etim-naborom](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/01-sayt-rabotaet-rovno-s-etim-naborom.jpg) | чего не хватает из настроек: "готов к запуску: нет, не хватает: сайт: APP_ORIGIN, сайт: PROD_URL, accounts_v1: MAIL_DRIVER, accounts_v1: SMTP_URL, accounts_v1: MAIL_FROM, landing_v3: APP_ORIGIN" |
| 2 | Старт: вопрос о стране первым — есть | ✅ прошёл | 0.8 с | [02-start-vopros-o-strane-pervym-est](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/02-start-vopros-o-strane-pervym-est.jpg) [02-start-vopros-o-strane-pervym-est-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/02-start-vopros-o-strane-pervym-est-ves.jpg) |  |
| 3 | Старт: короткая форма — есть | ✅ прошёл | 0.2 с | [03-start-korotkaya-forma-est](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/03-start-korotkaya-forma-est.jpg) [03-start-korotkaya-forma-est-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/03-start-korotkaya-forma-est-ves.jpg) |  |
| 4 | Сайт по-английски — есть | ✅ прошёл | 0.0 с | [04-sayt-po-angliyski-est](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/04-sayt-po-angliyski-est.jpg) [04-sayt-po-angliyski-est-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/04-sayt-po-angliyski-est-ves.jpg) |  |
| 5 | Книга: две ссылки, рассказчику и родным — есть | ✅ прошёл | 0.7 с | [05-kniga-dve-ssylki-rasskazchiku-i-rodnym-e](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/05-kniga-dve-ssylki-rasskazchiku-i-rodnym-e.jpg) [05-kniga-dve-ssylki-rasskazchiku-i-rodnym-e-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/05-kniga-dve-ssylki-rasskazchiku-i-rodnym-e-ves.jpg) |  |
| 6 | Оформление: три версии книги — есть | ✅ прошёл | 0.7 с | [06-oformlenie-tri-versii-knigi-est](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/06-oformlenie-tri-versii-knigi-est.jpg) [06-oformlenie-tri-versii-knigi-est-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/06-oformlenie-tri-versii-knigi-est-ves.jpg) |  |
| 7 | Оформление: промокод — есть | ✅ прошёл | 0.2 с | [07-oformlenie-promokod-est](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/07-oformlenie-promokod-est.jpg) [07-oformlenie-promokod-est-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/07-oformlenie-promokod-est-ves.jpg) |  |
| 8 | Аккаунт: «Мои книги» с полоской — есть | ✅ прошёл | 0.1 с | [08-akkaunt-moi-knigi-s-poloskoy-est](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/08-akkaunt-moi-knigi-s-poloskoy-est.jpg) [08-akkaunt-moi-knigi-s-poloskoy-est-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/08-akkaunt-moi-knigi-s-poloskoy-est-ves.jpg) |  |
| 9 | Аккаунт: «Заказы» и «Настройки» — есть; «Как связаны книги» — есть | ✅ прошёл | 0.8 с | [09-akkaunt-zakazy-i-nastroyki-est-kak-svyaz](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/09-akkaunt-zakazy-i-nastroyki-est-kak-svyaz.jpg) |  |
| 10 | Одной книге: две ссылки включаются и выключаются поимённо | ✅ прошёл | 1.4 с | [10-odnoy-knige-dve-ssylki-vklyuchayutsya-i](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/10-odnoy-knige-dve-ssylki-vklyuchayutsya-i.jpg) [10-odnoy-knige-dve-ssylki-vklyuchayutsya-i-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/10-odnoy-knige-dve-ssylki-vklyuchayutsya-i-ves.jpg) |  |
| 11 | Одной книге: версии и промокод включаются поимённо | ✅ прошёл | 0.7 с | [11-odnoy-knige-versii-i-promokod-vklyuchayu](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/11-odnoy-knige-versii-i-promokod-vklyuchayu.jpg) [11-odnoy-knige-versii-i-promokod-vklyuchayu-ves](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/11-odnoy-knige-versii-i-promokod-vklyuchayu-ves.jpg) |  |
| 12 | Только всем: «Мои книги» и «Заказы» имя у одной книги не включает | ✅ прошёл | 0.2 с | [12-tol-ko-vsem-moi-knigi-i-zakazy-imya-u-od](iphone/f10-partii-nabor-partii-vklyuchennoe-vidn/12-tol-ko-vsem-moi-knigi-i-zakazy-imya-u-od.jpg) |  |

### ✅ один QR на главу → страница голосов главы по порядку; страницы историй остаются — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('listen-chapter') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-listen-cha](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/01-ekran-pered-click-getbytestid-listen-cha.jpg) [01-ekran-pered-click-getbytestid-listen-cha-ves](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/01-ekran-pered-click-getbytestid-listen-cha-ves.jpg) | кнопки ниже 48 px (4): «Апа» 26, «Атам» 26, «Әкем» 26, «Көке» 26 |
| 2 | Экран перед «click» getByRole('button', { name: 'Следующий →' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: /Слушать: 3\. Легенда о колодце/ | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/b3-1-g9-odin-qr-na-glavu-stranica-golo/04-konec-gotovogo-testa-ves.jpg) |  |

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

### ✅ приветствие v3: тёмный экран, текст не под кнопками — 390 / 768 — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g2-privetstvie-v3-temnyy-ekran-te`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g2-privetstvie-v3-temnyy-ekran-te/01-konec-gotovogo-testa.jpg) |  |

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

### ✅ Путь семьи: главная, рассказ, глава, оплата, PDF — iPhone, вертикально

Роль: семья · папка `iphone/proba-put-sem-i-glavnaya-rasskaz-gla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Открыть главную | ✅ прошёл | 0.4 с | [01-otkryt-glavnuyu](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/01-otkryt-glavnuyu.jpg) [01-otkryt-glavnuyu-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/01-otkryt-glavnuyu-ves.jpg) |  |
| 2 | Создать книгу | ✅ прошёл | 0.5 с | [02-sozdat-knigu](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/02-sozdat-knigu.jpg) [02-sozdat-knigu-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/02-sozdat-knigu-ves.jpg) |  |
| 3 | Открыть первый вопрос | ✅ прошёл | 0.3 с | [03-otkryt-pervyy-vopros](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/03-otkryt-pervyy-vopros.jpg) [03-otkryt-pervyy-vopros-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/03-otkryt-pervyy-vopros-ves.jpg) |  |
| 4 | Отправить рассказ | ✅ прошёл | 1.0 с | [04-otpravit-rasskaz](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/04-otpravit-rasskaz.jpg) [04-otpravit-rasskaz-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/04-otpravit-rasskaz-ves.jpg) |  |
| 5 | Дождаться следующего вопроса | ✅ прошёл | 0.0 с | [05-dozhdat-sya-sleduyuschego-voprosa](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/05-dozhdat-sya-sleduyuschego-voprosa.jpg) [05-dozhdat-sya-sleduyuschego-voprosa-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/05-dozhdat-sya-sleduyuschego-voprosa-ves.jpg) |  |
| 6 | Открыть раздел с рассказом | ✅ прошёл | 0.6 с | [06-otkryt-razdel-s-rasskazom](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/06-otkryt-razdel-s-rasskazom.jpg) [06-otkryt-razdel-s-rasskazom-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/06-otkryt-razdel-s-rasskazom-ves.jpg) |  |
| 7 | Прочитать рассказ, рядом QR голоса | ✅ прошёл | 0.5 с | [07-prochitat-rasskaz-ryadom-qr-golosa](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/07-prochitat-rasskaz-ryadom-qr-golosa.jpg) [07-prochitat-rasskaz-ryadom-qr-golosa-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/07-prochitat-rasskaz-ryadom-qr-golosa-ves.jpg) |  |
| 8 | Выбрать тариф | ✅ прошёл | 0.2 с | [08-vybrat-tarif](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/08-vybrat-tarif.jpg) [08-vybrat-tarif-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/08-vybrat-tarif-ves.jpg) |  |
| 9 | Оплатить (демо) | ✅ прошёл | 0.1 с | [09-oplatit-demo](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/09-oplatit-demo.jpg) [09-oplatit-demo-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/09-oplatit-demo-ves.jpg) |  |
| 10 | Собрать и открыть PDF | ✅ прошёл | 3.5 с | [10-sobrat-i-otkryt-pdf](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-sobrat-i-otkryt-pdf.jpg) [10-sobrat-i-otkryt-pdf-ves](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-sobrat-i-otkryt-pdf-ves.jpg) [10-pdf-str-01](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-01.jpg) [10-pdf-str-02](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-02.jpg) [10-pdf-str-03](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-03.jpg) [10-pdf-str-04](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-04.jpg) [10-pdf-str-05](iphone/proba-put-sem-i-glavnaya-rasskaz-gla/10-pdf-str-05.jpg) | PDF: страниц 5 |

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

### ✅ Семья и рассказчик — iPhone, вертикально

Роль: семья · папка `iphone/b5-semya-sem-ya-i-rasskazchik`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Семья: Главная | ✅ прошёл | 0.5 с | [01-sem-ya-glavnaya](iphone/b5-semya-sem-ya-i-rasskazchik/01-sem-ya-glavnaya.jpg) [01-sem-ya-glavnaya-ves](iphone/b5-semya-sem-ya-i-rasskazchik/01-sem-ya-glavnaya-ves.jpg) | ВИДНО {"zagolovki":["Голос старших — в книге, которую передают дальше","↓Из голоса — в главу, из главы — в книгу","↓1. Голос","↓2. Глава","↓3. Книга","↓Языки","↓Вся жизнь — от корней до слов внукам","↓Главы от первого лица","↓QR-код с голосом","↓Древо семьи","↓Наказ внукам","↓Истории принадлежат семье","↓Шифрование ключом семьи","↓Видят только свои","↓Голос — только с согласия","↓Первая глава — бесплатно, книга от 12 900 ₸","↓Живой архив голосов общины","↓Вопросы и ответы","↓Начните с одной истории"],"knopki":["Меню","Язык сайта: Русский▾","↓Нужно ли регистрироваться?+","↓Что, если старшему трудно с телефоном?+","↓Сколько времени это занимает?+","↓На каких языках будет книга?+","↓Кто увидит записи?+","↓Можно ли получить настоящую книгу?+"],"ssylki":["Книга семьи","Начать","Как это работает","Языки","Для центров","Цены","Создать книгу","Войти","Создать книгу семьи","Как это работает","↓Смотреть цены →","↓Для центров →","↓Начать книгу","↓Цены","↓Центрам","↓Контакты","↓Оферта","↓Возврат","↓Политика конфиденциальности"],"polya":[],"slov":400,"ekranov":10.4} |
| 2 | Семья: Страна рассказчика | ✅ прошёл | 0.2 с | [02-sem-ya-strana-rasskazchika](iphone/b5-semya-sem-ya-i-rasskazchik/02-sem-ya-strana-rasskazchika.jpg) [02-sem-ya-strana-rasskazchika-ves](iphone/b5-semya-sem-ya-i-rasskazchik/02-sem-ya-strana-rasskazchika-ves.jpg) | ВИДНО {"zagolovki":["Создадим книгу"],"knopki":["Язык сайта: Русский▾","Дальше"],"ssylki":["Книга семьи — на главную","↓Политика конфиденциальности"],"polya":["select-one: Где живёт рассказчик?КазахстанРоссияКыргызстанУзбекистанРесп"],"slov":42,"ekranov":1.2}; страна по умолчанию оставлена KZ |
| 3 | Семья: Форма книги | ✅ прошёл | 0.0 с | [03-sem-ya-forma-knigi](iphone/b5-semya-sem-ya-i-rasskazchik/03-sem-ya-forma-knigi.jpg) [03-sem-ya-forma-knigi-ves](iphone/b5-semya-sem-ya-i-rasskazchik/03-sem-ya-forma-knigi-ves.jpg) | ВИДНО {"zagolovki":["Создадим книгу"],"knopki":["Язык сайта: Русский▾","↓Изменить: Языки и традиции","↓Казахская семья? Добавьте традиции","↓Год и место рождения, фото, дата подарка (можно пропустить)","↓Создать книгу"],"ssylki":["Книга семьи — на главную","↓Изменить","↓Политикой конфиденциальности","↓обработкой данных","↓Политика конфиденциальности"],"polya":["text*: Имя, как зовут в семье","↓email: Ваша почтаПришлём код — книга сохранится в ваш аккаунт и не ","↓text: Как назовём книгу?","↓text: Год рождения","↓text: Где родились","↓date: Когда хотите подарить книгу? (можно пропустить)","↓checkbox: Рассказчик (рассказчица) знает, что его (её) рассказ записыв"],"slov":138,"ekranov":3.5} |
| 4 | Семья: форма заполнена | ✅ прошёл | 0.0 с | [04-sem-ya-forma-zapolnena](iphone/b5-semya-sem-ya-i-rasskazchik/04-sem-ya-forma-zapolnena.jpg) [04-sem-ya-forma-zapolnena-ves](iphone/b5-semya-sem-ya-i-rasskazchik/04-sem-ya-forma-zapolnena-ves.jpg) |  |
| 5 | Семья: Код из письма | ✅ прошёл | 0.1 с | [05-sem-ya-kod-iz-pis-ma](iphone/b5-semya-sem-ya-i-rasskazchik/05-sem-ya-kod-iz-pis-ma.jpg) [05-sem-ya-kod-iz-pis-ma-ves](iphone/b5-semya-sem-ya-i-rasskazchik/05-sem-ya-kod-iz-pis-ma-ves.jpg) | ВИДНО {"zagolovki":["Создадим книгу"],"knopki":["Язык сайта: Русский▾","↓Войти","↓Отправить ещё раз через 60 с","↓Другая почта"],"ssylki":["Книга семьи — на главную","↓Подтвердить позже — открыть книгу","↓Политика конфиденциальности"],"polya":["↓text*: Код из письма"],"slov":78,"ekranov":2} |
| 6 | Семья: Книга создана | ✅ прошёл | 0.1 с | [06-sem-ya-kniga-sozdana](iphone/b5-semya-sem-ya-i-rasskazchik/06-sem-ya-kniga-sozdana.jpg) [06-sem-ya-kniga-sozdana-ves](iphone/b5-semya-sem-ya-i-rasskazchik/06-sem-ya-kniga-sozdana-ves.jpg) | ВИДНО {"zagolovki":["Ф10 простота iphone 51849781108","Книга создана ✓","↓Оглавление","↓Языки книги"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Мой аккаунт","Выйти","Отправить рассказчику","Скопировать","↓Отправить родным","↓Скопировать","↓Добавить фото рассказчика","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","Мои книги","Покупки","Настройки","↓Сравнить версии книги","↓Записать первый рассказ","↓Словарьлюди, места, слова","↓Древокто кому кем приходится","↓Книга PDFсобрать и скачать","↓Сказки и историималышам и постарше","↓Тариф и покупкикнига, печать, языки, сказка","↓Пригласить родныхзаписывать вместе","↓Подарок: история для самых маленькихОткроется, когда книга будет запис","↓Русский и корейскийглава по-русски, рядом перевод на корейский","↓Русский и казахскийглава по-русски, рядом перевод на казахский","↓Политика конфиденциальности"],"polya":[],"slov":218,"ekranov":5.4} |
| 7 | Семья: ссылка отправлена | ✅ прошёл | 0.0 с | [07-sem-ya-ssylka-otpravlena](iphone/b5-semya-sem-ya-i-rasskazchik/07-sem-ya-ssylka-otpravlena.jpg) [07-sem-ya-ssylka-otpravlena-ves](iphone/b5-semya-sem-ya-i-rasskazchik/07-sem-ya-ssylka-otpravlena-ves.jpg) |  |
| 8 | Рассказчик: Ссылка от дочери: приветствие | ✅ прошёл | 0.2 с | [08-rasskazchik-ssylka-ot-docheri-privetstvi](iphone/b5-semya-sem-ya-i-rasskazchik/08-rasskazchik-ssylka-ot-docheri-privetstvi.jpg) [08-rasskazchik-ssylka-ot-docheri-privetstvi-ves](iphone/b5-semya-sem-ya-i-rasskazchik/08-rasskazchik-ssylka-ot-docheri-privetstvi-ves.jpg) | ВИДНО {"zagolovki":["Здравствуйте, Вымышленная Мария!"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","❚❚ Пауза","К первому вопросу"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":53,"ekranov":1.3} |
| 9 | Рассказчик: Вопрос 1 | ✅ прошёл | 0.0 с | [09-rasskazchik-vopros-1](iphone/b5-semya-sem-ya-i-rasskazchik/09-rasskazchik-vopros-1.jpg) [09-rasskazchik-vopros-1-ves](iphone/b5-semya-sem-ya-i-rasskazchik/09-rasskazchik-vopros-1-ves.jpg) | ВИДНО {"zagolovki":["Где вы родились? Где тогда жила ваша семья?"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Изменить язык вопросов. Сейчас: русский","🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":51,"ekranov":1.8} |
| 10 | Рассказчик: идёт запись | ✅ прошёл | 0.0 с | [10-rasskazchik-idet-zapis](iphone/b5-semya-sem-ya-i-rasskazchik/10-rasskazchik-idet-zapis.jpg) [10-rasskazchik-idet-zapis-ves](iphone/b5-semya-sem-ya-i-rasskazchik/10-rasskazchik-idet-zapis-ves.jpg) |  |
| 11 | Рассказчик: запись готова, проверить и отправить | ✅ прошёл | 0.0 с | [11-rasskazchik-zapis-gotova-proverit-i-otpr](iphone/b5-semya-sem-ya-i-rasskazchik/11-rasskazchik-zapis-gotova-proverit-i-otpr.jpg) [11-rasskazchik-zapis-gotova-proverit-i-otpr-ves](iphone/b5-semya-sem-ya-i-rasskazchik/11-rasskazchik-zapis-gotova-proverit-i-otpr-ves.jpg) |  |
| 12 | Рассказчик: сразу после отправки | ✅ прошёл | 0.0 с | [12-rasskazchik-srazu-posle-otpravki](iphone/b5-semya-sem-ya-i-rasskazchik/12-rasskazchik-srazu-posle-otpravki.jpg) [12-rasskazchik-srazu-posle-otpravki-ves](iphone/b5-semya-sem-ya-i-rasskazchik/12-rasskazchik-srazu-posle-otpravki-ves.jpg) |  |
| 13 | Рассказчик: Вопрос 2 | ✅ прошёл | 0.0 с | [13-rasskazchik-vopros-2](iphone/b5-semya-sem-ya-i-rasskazchik/13-rasskazchik-vopros-2.jpg) [13-rasskazchik-vopros-2-ves](iphone/b5-semya-sem-ya-i-rasskazchik/13-rasskazchik-vopros-2-ves.jpg) | ВИДНО {"zagolovki":["Были ли у вас братья и сёстры? Сколько вас было, как их звали?"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Изменить язык вопросов. Сейчас: русский","🔊 Прослушать вопрос","↓Понятно","Начать запись","↓или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":61,"ekranov":2} |
| 14 | Рассказчик: Вопрос 3 | ✅ прошёл | 0.0 с | [14-rasskazchik-vopros-3](iphone/b5-semya-sem-ya-i-rasskazchik/14-rasskazchik-vopros-3.jpg) [14-rasskazchik-vopros-3-ves](iphone/b5-semya-sem-ya-i-rasskazchik/14-rasskazchik-vopros-3-ves.jpg) | ВИДНО {"zagolovki":["Расскажите о вашей маме. Какой она была?"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Изменить язык вопросов. Сейчас: русский","🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":56,"ekranov":1.8} |
| 15 | Рассказчик: Уточнение 4 | ✅ прошёл | 0.0 с | [15-rasskazchik-utochnenie-4](iphone/b5-semya-sem-ya-i-rasskazchik/15-rasskazchik-utochnenie-4.jpg) [15-rasskazchik-utochnenie-4-ves](iphone/b5-semya-sem-ya-i-rasskazchik/15-rasskazchik-utochnenie-4-ves.jpg) | ВИДНО {"zagolovki":["Вы называли её омани, а как её звали по имени?"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Изменить язык вопросов. Сейчас: русский","🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":55,"ekranov":1.8} |
| 16 | Рассказчик: Вопрос 5 | ✅ прошёл | 0.0 с | [16-rasskazchik-vopros-5](iphone/b5-semya-sem-ya-i-rasskazchik/16-rasskazchik-vopros-5.jpg) [16-rasskazchik-vopros-5-ves](iphone/b5-semya-sem-ya-i-rasskazchik/16-rasskazchik-vopros-5-ves.jpg) | ВИДНО {"zagolovki":["А каким был ваш папа? Что вы о нём помните?"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Изменить язык вопросов. Сейчас: русский","🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":58,"ekranov":1.8} |
| 17 | Рассказчик: Уточнение 6 | ✅ прошёл | 0.0 с | [17-rasskazchik-utochnenie-6](iphone/b5-semya-sem-ya-i-rasskazchik/17-rasskazchik-utochnenie-6.jpg) [17-rasskazchik-utochnenie-6-ves](iphone/b5-semya-sem-ya-i-rasskazchik/17-rasskazchik-utochnenie-6-ves.jpg) | ВИДНО {"zagolovki":["Вы называли его аппади, а как его звали по имени?"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Изменить язык вопросов. Сейчас: русский","🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":55,"ekranov":1.8} |
| 18 | Рассказчик: Вопрос 7 | ✅ прошёл | 0.0 с | [18-rasskazchik-vopros-7](iphone/b5-semya-sem-ya-i-rasskazchik/18-rasskazchik-vopros-7.jpg) [18-rasskazchik-vopros-7-ves](iphone/b5-semya-sem-ya-i-rasskazchik/18-rasskazchik-vopros-7-ves.jpg) | ВИДНО {"zagolovki":["Что вы знаете о своих бабушках и дедушках?"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Изменить язык вопросов. Сейчас: русский","🔊 Прослушать вопрос","↓Понятно","Начать запись","или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":56,"ekranov":1.8} |
| 19 | Рассказчик: Вопрос 8 | ✅ прошёл | 0.0 с | [19-rasskazchik-vopros-8](iphone/b5-semya-sem-ya-i-rasskazchik/19-rasskazchik-vopros-8.jpg) [19-rasskazchik-vopros-8-ves](iphone/b5-semya-sem-ya-i-rasskazchik/19-rasskazchik-vopros-8-ves.jpg) | ВИДНО {"zagolovki":["Какие истории о прошлом вашей семьи рассказывали вам родители, бабушки"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Изменить язык вопросов. Сейчас: русский","🔊 Прослушать вопрос","↓Понятно","Начать запись","↓или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":60,"ekranov":1.9} |
| 20 | Рассказчик: Глава записана, на сегодня всё | ✅ прошёл | 0.0 с | [20-rasskazchik-glava-zapisana-na-segodnya-v](iphone/b5-semya-sem-ya-i-rasskazchik/20-rasskazchik-glava-zapisana-na-segodnya-v.jpg) [20-rasskazchik-glava-zapisana-na-segodnya-v-ves](iphone/b5-semya-sem-ya-i-rasskazchik/20-rasskazchik-glava-zapisana-na-segodnya-v-ves.jpg) | ВИДНО {"zagolovki":["Глава «Корни» записана"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Изменить язык вопросов. Сейчас: русский","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге","↓Посмотреть главу «Корни»","↓Войти как владелец"],"polya":[],"slov":58,"ekranov":1.5}; ИТОГ Рассказчик \| экранов 10 \| нажатий 25 \| полей 0 \| решений 17; СЧЁТ {"e":"Ссылка от дочери: приветствие","n":["К первому вопросу"],"p":[],"r":[]}; СЧЁТ {"e":"Вопрос 1","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Вопрос 2","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Вопрос 3","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Уточнение 4","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Вопрос 5","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Уточнение 6","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Вопрос 7","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Вопрос 8","n":["Начать запись","Готово","Отправить рассказ"],"p":[],"r":["ответить, пропустить или позже","отправить, послушать или записать заново"]}; СЧЁТ {"e":"Глава записана, на сегодня всё","n":[],"p":[],"r":["закончить на сегодня или посмотреть главу"]} |
| 21 | Семья: Книга после «Корней» | ✅ прошёл | 0.2 с | [21-sem-ya-kniga-posle-korney](iphone/b5-semya-sem-ya-i-rasskazchik/21-sem-ya-kniga-posle-korney.jpg) [21-sem-ya-kniga-posle-korney-ves](iphone/b5-semya-sem-ya-i-rasskazchik/21-sem-ya-kniga-posle-korney-ves.jpg) | ВИДНО {"zagolovki":["Ф10 простота iphone 51849781108","↓Оглавление","↓Языки книги"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Мой аккаунт","Выйти","Добавить фото рассказчика","↓+ Добавить язык","↓Отправить рассказчику","↓Скопировать","↓Отправить родным","↓Скопировать","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","Мои книги","Покупки","Настройки","Сравнить версии книги","Продолжить запись","↓1Корнирассказами","↓Решениявопросов нет","↓Словарьлюди, места, слова","↓Древокто кому кем приходится","↓Книга PDFсобрать и скачать","↓Сказки и историималышам и постарше","↓Тариф и покупкикнига, печать, языки, сказка","↓Пригласить родныхзаписывать вместе","↓Подарок: история для самых маленькихОткроется, когда книга будет запис","↓Политика конфиденциальности"],"polya":[],"slov":174,"ekranov":4.8} |
| 22 | Семья: Раздел «Корни» | ✅ прошёл | 0.2 с | [22-sem-ya-razdel-korni](iphone/b5-semya-sem-ya-i-rasskazchik/22-sem-ya-razdel-korni.jpg) [22-sem-ya-razdel-korni-ves](iphone/b5-semya-sem-ya-i-rasskazchik/22-sem-ya-razdel-korni-ves.jpg) | ВИДНО {"zagolovki":["Корни"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Мой аккаунт","Выйти"],"ssylki":["Книга семьи — на главную","Мои книги","Покупки","Настройки","← Оглавление","Кукси у печкичитать →","↓Выбрать книгу","↓← Оглавление"],"polya":[],"slov":40,"ekranov":1.4} |
| 23 | Семья: Версия и оплата | ✅ прошёл | 0.1 с | [23-sem-ya-versiya-i-oplata](iphone/b5-semya-sem-ya-i-rasskazchik/23-sem-ya-versiya-i-oplata.jpg) [23-sem-ya-versiya-i-oplata-ves](iphone/b5-semya-sem-ya-i-rasskazchik/23-sem-ya-versiya-i-oplata-ves.jpg) | ВИДНО {"zagolovki":["Какой будет ваша книга?","↓Скоро"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Мой аккаунт","Выйти","↓Печатная книга — от 39 900 ₸","↓Код общины или промокод","↓Применить","↓Применить","↓Подарок и что появится позже","Оплатить (демо)"],"ssylki":["Книга семьи — на главную","Мои книги","Покупки","Настройки","← К книге","↓Языки книги, аудиокнига и сказка →"],"polya":["radio: Короткая12 900 ₸5 главоколо 16 вопросовдо 1 ч записиГлавные ","↓radio: СоветуемСтандарт14 900 ₸8 главоколо 28 вопросов1–2 ч записиГ","↓radio: Полная16 900 ₸8 глав + 2 главы родныхоколо 40 вопросов2–3,5 ","↓radio: Стандарт39 900 ₸Настоящая книга в руки + цифровая версия","↓radio: Подарочная59 900 ₸Подарочное издание в твёрдой обложке — к ю","↓text: Код общины (если есть)","↓text: Промокод"],"slov":110,"ekranov":3.7} |
| 24 | Семья: Книга после оплаты | ✅ прошёл | 0.1 с | [24-sem-ya-kniga-posle-oplaty](iphone/b5-semya-sem-ya-i-rasskazchik/24-sem-ya-kniga-posle-oplaty.jpg) [24-sem-ya-kniga-posle-oplaty-ves](iphone/b5-semya-sem-ya-i-rasskazchik/24-sem-ya-kniga-posle-oplaty-ves.jpg) | ВИДНО {"zagolovki":["Ф10 простота iphone 51849781108","Спасибо! Оплата прошла","↓Оглавление","↓Языки книги"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Мой аккаунт","Выйти","↓Добавить фото рассказчика","↓+ Добавить язык","↓Отправить рассказчику","↓Скопировать","↓Отправить родным","↓Скопировать","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","Мои книги","Покупки","Настройки","Посмотреть дополнения","↓Хотите полнее?+2 000 ₸ — «Внуки спрашивают» и «Голоса семьи»","↓Продолжить запись","↓1Корнирассказами","↓Решениявопросов нет","↓Словарьлюди, места, слова","↓Древокто кому кем приходится","↓Книга PDFсобрать и скачать","↓Сказки и историималышам и постарше","↓Тариф и покупкикнига, печать, языки, сказка","↓Пригласить родныхзаписывать вместе","↓Подарок: история для самых маленькихОткроется, когда книга будет запис","↓Записать книгу для ещё одного родственникаВторая книга — со скидкой 20","↓Политика конфиденциальности"],"polya":[],"slov":210,"ekranov":5.6} |
| 25 | Семья: PDF собирается сам | ✅ прошёл | 0.0 с | [25-sem-ya-pdf-sobiraetsya-sam](iphone/b5-semya-sem-ya-i-rasskazchik/25-sem-ya-pdf-sobiraetsya-sam.jpg) [25-sem-ya-pdf-sobiraetsya-sam-ves](iphone/b5-semya-sem-ya-i-rasskazchik/25-sem-ya-pdf-sobiraetsya-sam-ves.jpg) |  |
| 26 | Семья: PDF собрался сам | ✅ прошёл | 3.3 с | [26-sem-ya-pdf-sobralsya-sam](iphone/b5-semya-sem-ya-i-rasskazchik/26-sem-ya-pdf-sobralsya-sam.jpg) [26-sem-ya-pdf-sobralsya-sam-ves](iphone/b5-semya-sem-ya-i-rasskazchik/26-sem-ya-pdf-sobralsya-sam-ves.jpg) | ВИДНО {"zagolovki":["Б5 Вымышленная Мария"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Мой аккаунт","Выйти","↓Пересобрать с новыми главами"],"ssylki":["Книга семьи — на главную","Мои книги","Покупки","Настройки","← Ф10 простота iphone 51849781108","↓Открыть книгу (PDF)","↓Скачать PDF"],"polya":[],"slov":41,"ekranov":1.6}; ИТОГ Семья \| экранов 10 \| нажатий 10 \| полей 3 \| решений 10; СЧЁТ {"e":"Главная","n":["Начать"],"p":[],"r":[]}; СЧЁТ {"e":"Страна рассказчика","n":["Дальше"],"p":[],"r":["где живёт рассказчик"]}; СЧЁТ {"e":"Форма книги","n":["☑ рассказчик знает о записи","Создать книгу"],"p":["имя рассказчика","почта"],"r":["кто рассказчик","подходит ли подбор языков и традиций","почта сейчас или позже"]}; СЧЁТ {"e":"Код из письма","n":[],"p":["код из письма"],"r":[]}; СЧЁТ {"e":"Книга создана","n":["Отправить рассказчику"],"p":[],"r":["записывать самой или отправить ссылку"]}; СЧЁТ {"e":"Книга после «Корней»","n":["1 Корни рассказами"],"p":[],"r":["что делать дальше"]}; СЧЁТ {"e":"Раздел «Корни»","n":["Выбрать книгу"],"p":[],"r":["продолжать ли"]}; СЧЁТ {"e":"Версия и оплата","n":["Оплатить (демо)"],"p":[],"r":["версия книги","цифра или печать"]}; СЧЁТ {"e":"Книга после оплаты","n":["Книга PDF"],"p":[],"r":["что делать дальше"]}; СЧЁТ {"e":"PDF собрался сам","n":["Открыть книгу (PDF)"],"p":[],"r":[]} |
| 27 | Рассказчик вернулся: Ссылка второй раз: сразу вопрос | ✅ прошёл | 0.3 с | [27-rasskazchik-vernulsya-ssylka-vtoroy-raz](iphone/b5-semya-sem-ya-i-rasskazchik/27-rasskazchik-vernulsya-ssylka-vtoroy-raz.jpg) [27-rasskazchik-vernulsya-ssylka-vtoroy-raz-ves](iphone/b5-semya-sem-ya-i-rasskazchik/27-rasskazchik-vernulsya-ssylka-vtoroy-raz-ves.jpg) | ВИДНО {"zagolovki":["Каким был дом, в котором вы росли?"],"knopki":["Книга: Б5 Вымышленная Мария. Перейти в другую книгу","Изменить язык вопросов. Сейчас: русский","🔊 Прослушать вопрос","↓Понятно","Начать запись","↓или загрузить запись из диктофона","↓Пропустить","↓Вернуться позже","↓Сообщить о проблеме"],"ssylki":["Книга семьи — на главную","← К книге"],"polya":[],"slov":58,"ekranov":2}; ИТОГ Рассказчик вернулся \| экранов 1 \| нажатий 1 \| полей 0 \| решений 1; СЧЁТ {"e":"Ссылка второй раз: сразу вопрос","n":["Начать запись"],"p":[],"r":["ответить, пропустить или позже"]} |

### ✅ страница раздела: «Глава 1 · Корни» сплошным текстом RU | KZ; отклонённая глава — рассказами — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-stranica-razdela-glava-1-korni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» locator('#toc-roots a') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-locator-toc-roots-a](iphone/b3-1-g9-stranica-razdela-glava-1-korni/01-ekran-pered-click-locator-toc-roots-a.jpg) [01-ekran-pered-click-locator-toc-roots-a-ves](iphone/b3-1-g9-stranica-razdela-glava-1-korni/01-ekran-pered-click-locator-toc-roots-a-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('chapter-langs').getByRole('tab', { name: 'Қазақ | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-chapter-la](iphone/b3-1-g9-stranica-razdela-glava-1-korni/02-ekran-pered-click-getbytestid-chapter-la.jpg) [02-ekran-pered-click-getbytestid-chapter-la-ves](iphone/b3-1-g9-stranica-razdela-glava-1-korni/02-ekran-pered-click-getbytestid-chapter-la-ves.jpg) | кнопки ниже 48 px (4): «Апа» 26, «Атам» 26, «Әкем» 26, «Көке» 26 |
| 3 | Экран перед «click» getByTestId('chapter-langs').getByRole('tab', { name: 'Русск | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-chapter-la](iphone/b3-1-g9-stranica-razdela-glava-1-korni/03-ekran-pered-click-getbytestid-chapter-la.jpg) [03-ekran-pered-click-getbytestid-chapter-la-ves](iphone/b3-1-g9-stranica-razdela-glava-1-korni/03-ekran-pered-click-getbytestid-chapter-la-ves.jpg) | кнопки ниже 48 px (4): «Апам» 26, «Атам» 26, «Әкем» 26, «Көкем» 26 |
| 4 | Экран перед «goto» /f/…/chapter/childhood | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f-chapter-childhood](iphone/b3-1-g9-stranica-razdela-glava-1-korni/04-ekran-pered-goto-f-chapter-childhood.jpg) [04-ekran-pered-goto-f-chapter-childhood-ves](iphone/b3-1-g9-stranica-razdela-glava-1-korni/04-ekran-pered-goto-f-chapter-childhood-ves.jpg) | кнопки ниже 48 px (4): «Апа» 26, «Атам» 26, «Әкем» 26, «Көке» 26 |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g9-stranica-razdela-glava-1-korni/05-konec-gotovogo-testa.jpg) |  |

### ✅ три правки в «Решениях» подряд → одна пересборка главы — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('word-check').first().getByTestId('word-suggesti | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-word-check](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/01-ekran-pered-click-getbytestid-word-check.jpg) [01-ekran-pered-click-getbytestid-word-check-ves](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/01-ekran-pered-click-getbytestid-word-check-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('word-check').first().getByTestId('word-suggesti | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-word-check](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/02-ekran-pered-click-getbytestid-word-check.jpg) [02-ekran-pered-click-getbytestid-word-check-ves](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/02-ekran-pered-click-getbytestid-word-check-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('word-check').first().getByTestId('word-suggesti | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-word-check](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/03-ekran-pered-click-getbytestid-word-check.jpg) [03-ekran-pered-click-getbytestid-word-check-ves](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/03-ekran-pered-click-getbytestid-word-check-ves.jpg) |  |
| 4 | Экран перед «goto» /f/…/chapter/roots | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-f-chapter-roots](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/04-ekran-pered-goto-f-chapter-roots.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/b3-1-g9-tri-pravki-v-resheniyah-podrya/05-konec-gotovogo-testa-ves.jpg) | кнопки ниже 48 px (1): «Омани» 26 |

### ✅ хаб короткий: оглавление со статусами и плитки, текстов глав нет — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-hab-korotkiy-oglavlenie-so-sta`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g9-hab-korotkiy-oglavlenie-so-sta/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/b3-1-g9-hab-korotkiy-oglavlenie-so-sta/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ чат 2C-7: «!book_nav» в labs ничего не меняет — хаб и страницы модуля у всех — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-chat-2c-7-book-nav-v-labs-nich`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g9-chat-2c-7-book-nav-v-labs-nich/01-konec-gotovogo-testa.jpg) |  |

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

### ✅ PDF: глава-раздел одной главой, остальные рассказы — как раньше — iPhone, вертикально

Роль: семья · папка `iphone/b3-1-g9-pdf-glava-razdel-odnoy-glavoy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/b3-1-g9-pdf-glava-razdel-odnoy-glavoy/01-konec-gotovogo-testa.jpg) |  |
