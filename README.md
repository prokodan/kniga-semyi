# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51775962394
- **Место:** mock
- **Версия продукта:** 12462d5
- **Сценарии с ветки:** z6/pr0-progon
- **Сценарий × устройство:** 13, прошло 12, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| #614 сказки в «Проверке глав и сказок»: план «Сказки 2.0» и результат проверки кода — только команде | desktop | 3. Готовый тест упал | Error: expect(locator).toBeVisible() failed Locator: getByText(/Планов прошло проверку кода: \d+ из \d+/) Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | desktop/b33-g-admin-614-skazki-v-proverke-glav-i-s/03-gotovyy-test-upal-upal.jpg |

## Все шаги

### ✅ «Сегодня» → «Тестовые инструменты»: «Собрать заново» спрашивает и пересобирает тестовую семью — Компьютер

Роль: PIN-админки · папка `desktop/b33-g-admin-segodnya-testovye-instrumenty`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-segodnya-testovye-instrumenty/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByTestId('admin-nav').getByRole('link', { name: 'Настройк | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-admin-nav](desktop/b33-g-admin-segodnya-testovye-instrumenty/02-ekran-pered-click-getbytestid-admin-nav.jpg) |  |
| 3 | Экран перед «click» getByTestId('tools-reset').locator('summary') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-tools-rese](desktop/b33-g-admin-segodnya-testovye-instrumenty/03-ekran-pered-click-getbytestid-tools-rese.jpg) [03-ekran-pered-click-getbytestid-tools-rese-ves](desktop/b33-g-admin-segodnya-testovye-instrumenty/03-ekran-pered-click-getbytestid-tools-rese-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](desktop/b33-g-admin-segodnya-testovye-instrumenty/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](desktop/b33-g-admin-segodnya-testovye-instrumenty/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ /admin/ai: расход и провайдеры в mock — Компьютер

Роль: PIN-админки · папка `desktop/b33-g-admin-admin-ai-rashod-i-provaydery-v`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /admin | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-admin](desktop/b33-g-admin-admin-ai-rashod-i-provaydery-v/01-ekran-pered-goto-admin.jpg) |  |
| 2 | Экран перед «goto» /admin/ai | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-ai](desktop/b33-g-admin-admin-ai-rashod-i-provaydery-v/02-ekran-pered-goto-admin-ai.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](desktop/b33-g-admin-admin-ai-rashod-i-provaydery-v/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](desktop/b33-g-admin-admin-ai-rashod-i-provaydery-v/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ /admin/families: все семьи, главы, книга, цена; демо — по имени и со ссылками (#201, А1е) — Компьютер

Роль: PIN-админки · папка `desktop/b33-g-admin-admin-families-vse-sem-i-glavy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-admin-families-vse-sem-i-glavy/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByTestId('admin-nav').getByRole('link', { name: 'Семьи',  | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-admin-nav](desktop/b33-g-admin-admin-families-vse-sem-i-glavy/02-ekran-pered-click-getbytestid-admin-nav.jpg) |  |
| 3 | Экран перед «click» getByTestId('admin-nav-items').getByRole('link', { name: 'Вс | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-admin-nav](desktop/b33-g-admin-admin-families-vse-sem-i-glavy/03-ekran-pered-click-getbytestid-admin-nav.jpg) [03-ekran-pered-click-getbytestid-admin-nav-ves](desktop/b33-g-admin-admin-families-vse-sem-i-glavy/03-ekran-pered-click-getbytestid-admin-nav-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('navigation', { name: 'Источник семьи' }).getByRol | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-navigation-n](desktop/b33-g-admin-admin-families-vse-sem-i-glavy/04-ekran-pered-click-getbyrole-navigation-n.jpg) [04-ekran-pered-click-getbyrole-navigation-n-ves](desktop/b33-g-admin-admin-families-vse-sem-i-glavy/04-ekran-pered-click-getbyrole-navigation-n-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](desktop/b33-g-admin-admin-families-vse-sem-i-glavy/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](desktop/b33-g-admin-admin-families-vse-sem-i-glavy/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #447 сборщик глав: шаги /api/cron/assemble пишут book_chapters, /admin/chapters показывает итог — Компьютер

Роль: PIN-админки · папка `desktop/b33-g-admin-447-sborschik-glav-shagi-api-c`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-447-sborschik-glav-shagi-api-c/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByTestId('admin-nav').getByRole('link', { name: 'Книги',  | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-admin-nav](desktop/b33-g-admin-447-sborschik-glav-shagi-api-c/02-ekran-pered-click-getbytestid-admin-nav.jpg) |  |
| 3 | Экран перед «click» getByTestId('admin-nav-items').getByRole('link', { name: 'Пр | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-admin-nav](desktop/b33-g-admin-447-sborschik-glav-shagi-api-c/03-ekran-pered-click-getbytestid-admin-nav.jpg) [03-ekran-pered-click-getbytestid-admin-nav-ves](desktop/b33-g-admin-447-sborschik-glav-shagi-api-c/03-ekran-pered-click-getbytestid-admin-nav-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](desktop/b33-g-admin-447-sborschik-glav-shagi-api-c/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](desktop/b33-g-admin-447-sborschik-glav-shagi-api-c/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ #464 / #497 «Собрать главы семьи сейчас»: кнопка /admin/chapters запускает все разделы семьи тем же путём, что таймер — Компьютер

Роль: PIN-админки · папка `desktop/b33-g-admin-464-497-sobrat-glavy-sem-i-sey`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-464-497-sobrat-glavy-sem-i-sey/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/chapters | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-chapters](desktop/b33-g-admin-464-497-sobrat-glavy-sem-i-sey/02-ekran-pered-goto-admin-chapters.jpg) |  |
| 3 | Экран перед «selectOption» 0de30000… | ✅ прошёл | 0.0 с | [03-ekran-pered-selectoption-0de30000](desktop/b33-g-admin-464-497-sobrat-glavy-sem-i-sey/03-ekran-pered-selectoption-0de30000.jpg) [03-ekran-pered-selectoption-0de30000-ves](desktop/b33-g-admin-464-497-sobrat-glavy-sem-i-sey/03-ekran-pered-selectoption-0de30000-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](desktop/b33-g-admin-464-497-sobrat-glavy-sem-i-sey/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](desktop/b33-g-admin-464-497-sobrat-glavy-sem-i-sey/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](desktop/b33-g-admin-464-497-sobrat-glavy-sem-i-sey/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](desktop/b33-g-admin-464-497-sobrat-glavy-sem-i-sey/05-konec-gotovogo-testa-ves.jpg) |  |

### ❌ #614 сказки в «Проверке глав и сказок»: план «Сказки 2.0» и результат проверки кода — только команде — Компьютер

Роль: PIN-админки · папка `desktop/b33-g-admin-614-skazki-v-proverke-glav-i-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-614-skazki-v-proverke-glav-i-s/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/tales | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-tales](desktop/b33-g-admin-614-skazki-v-proverke-glav-i-s/02-ekran-pered-goto-admin-tales.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](desktop/b33-g-admin-614-skazki-v-proverke-glav-i-s/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](desktop/b33-g-admin-614-skazki-v-proverke-glav-i-s/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ А1б: ссылка семьи только хэшем; «Перевыпустить ссылку» → новая один раз, старая «устарела», access_log — Компьютер

Роль: PIN-админки · папка `desktop/b33-g-admin-a1b-ssylka-sem-i-tol-ko-heshem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /admin | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-admin](desktop/b33-g-admin-a1b-ssylka-sem-i-tol-ko-heshem/01-ekran-pered-goto-admin.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-a1b-ssylka-sem-i-tol-ko-heshem/02-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 3 | Экран перед «goto» /admin/families?source=family | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-admin-families-source-f](desktop/b33-g-admin-a1b-ssylka-sem-i-tol-ko-heshem/03-ekran-pered-goto-admin-families-source-f.jpg) |  |
| 4 | Экран перед «click» locator('[data-family="8b98fd9a…" | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-data-family-8b](desktop/b33-g-admin-a1b-ssylka-sem-i-tol-ko-heshem/04-ekran-pered-click-locator-data-family-8b.jpg) [04-ekran-pered-click-locator-data-family-8b-ves](desktop/b33-g-admin-a1b-ssylka-sem-i-tol-ko-heshem/04-ekran-pered-click-locator-data-family-8b-ves.jpg) |  |
| 5 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-record](desktop/b33-g-admin-a1b-ssylka-sem-i-tol-ko-heshem/05-ekran-pered-goto-record.jpg) |  |
| 6 | Экран перед «goto» /f/… | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-f](desktop/b33-g-admin-a1b-ssylka-sem-i-tol-ko-heshem/06-ekran-pered-goto-f.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](desktop/b33-g-admin-a1b-ssylka-sem-i-tol-ko-heshem/07-konec-gotovogo-testa.jpg) |  |

### ✅ А1е: /admin без имён и ссылок — псевдоним; «Показать данные семьи» с причиной → access_log, имя и ссылки на 15 мин — Компьютер

Роль: PIN-админки · папка `desktop/b33-g-admin-a1e-admin-bez-imen-i-ssylok-ps`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-a1e-admin-bez-imen-i-ssylok-ps/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/families?source=family | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-families-source-f](desktop/b33-g-admin-a1e-admin-bez-imen-i-ssylok-ps/02-ekran-pered-goto-admin-families-source-f.jpg) |  |
| 3 | Экран перед «click» locator('[data-family="5ff8ad9d…" | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-family-5f](desktop/b33-g-admin-a1e-admin-bez-imen-i-ssylok-ps/03-ekran-pered-click-locator-data-family-5f.jpg) [03-ekran-pered-click-locator-data-family-5f-ves](desktop/b33-g-admin-a1e-admin-bez-imen-i-ssylok-ps/03-ekran-pered-click-locator-data-family-5f-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Скрыть сейчас' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-a1e-admin-bez-imen-i-ssylok-ps/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](desktop/b33-g-admin-a1e-admin-bez-imen-i-ssylok-ps/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](desktop/b33-g-admin-a1e-admin-bez-imen-i-ssylok-ps/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](desktop/b33-g-admin-a1e-admin-bez-imen-i-ssylok-ps/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Изменения: было / стало, «Одобрить» неактивна с причиной, «Отклонить» → История — Компьютер

Роль: лаборатория · папка `desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/quality/changes?pair=ru-kk&id=fa26305a-2453-4ad1-925c | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-quality-changes-p](desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit/02-ekran-pered-goto-admin-quality-changes-p.jpg) |  |
| 3 | Экран перед «click» locator('#p-fa26305a').getByTestId('reject-reopen') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-p-fa26305a-get](desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit/03-ekran-pered-click-locator-p-fa26305a-get.jpg) [03-ekran-pered-click-locator-p-fa26305a-get-ves](desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit/03-ekran-pered-click-locator-p-fa26305a-get-ves.jpg) |  |
| 4 | Экран перед «click» locator('#p-fa26305a').getByTestId('reject-no') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-p-fa26305a-get](desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit/04-ekran-pered-click-locator-p-fa26305a-get.jpg) [04-ekran-pered-click-locator-p-fa26305a-get-ves](desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit/04-ekran-pered-click-locator-p-fa26305a-get-ves.jpg) |  |
| 5 | Экран перед «click» locator('#p-fa26305a').getByTestId('reject-reopen') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-locator-p-fa26305a-get](desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit/05-ekran-pered-click-locator-p-fa26305a-get.jpg) [05-ekran-pered-click-locator-p-fa26305a-get-ves](desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit/05-ekran-pered-click-locator-p-fa26305a-get-ves.jpg) |  |
| 6 | Экран перед «click» locator('#p-fa26305a').getByTestId('reject-yes') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-locator-p-fa26305a-get](desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit/06-ekran-pered-click-locator-p-fa26305a-get.jpg) [06-ekran-pered-click-locator-p-fa26305a-get-ves](desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit/06-ekran-pered-click-locator-p-fa26305a-get-ves.jpg) |  |
| 7 | Экран перед «goto» /admin/quality/changes?view=past&pair=ru-kk&id=fa26305a-2453 | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-admin-quality-changes-v](desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit/07-ekran-pered-goto-admin-quality-changes-v.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](desktop/b33-g-qch-izmeneniya-bylo-stalo-odobrit/08-konec-gotovogo-testa.jpg) |  |

### ✅ Находки: правка носителя → разбор → находка по промпту → «Собрать правку» — Компьютер

Роль: лаборатория · папка `desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/quality/checks | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-quality-checks](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/02-ekran-pered-goto-admin-quality-checks.jpg) |  |
| 3 | Экран перед «check» locator('input[name=pair][value="ru-kk"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-check-locator-input-name-pai](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/03-ekran-pered-check-locator-input-name-pai.jpg) [03-ekran-pered-check-locator-input-name-pai-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/03-ekran-pered-check-locator-input-name-pai-ves.jpg) |  |
| 4 | Экран перед «check» locator('input[name=kind][value="text"]') | ✅ прошёл | 0.0 с | [04-ekran-pered-check-locator-input-name-kin](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/04-ekran-pered-check-locator-input-name-kin.jpg) [04-ekran-pered-check-locator-input-name-kin-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/04-ekran-pered-check-locator-input-name-kin-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: /Создать ссылку/ }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «goto» /review/<ссылка> | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-review-ssylka](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/06-ekran-pered-goto-review-ssylka.jpg) [06-ekran-pered-goto-review-ssylka-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/06-ekran-pered-goto-review-ssylka-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('review2-start') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-review2-st](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/07-ekran-pered-click-getbytestid-review2-st.jpg) [07-ekran-pered-click-getbytestid-review2-st-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/07-ekran-pered-click-getbytestid-review2-st-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('para-error-0') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-para-error](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/08-ekran-pered-click-getbytestid-para-error.jpg) [08-ekran-pered-click-getbytestid-para-error-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/08-ekran-pered-click-getbytestid-para-error-ves.jpg) |  |
| 9 | Экран перед «click» locator('[data-paragraph="0"] [data-word]').first() | ✅ прошёл | 0.0 с | [09-ekran-pered-click-locator-data-paragraph](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/09-ekran-pered-click-locator-data-paragraph.jpg) [09-ekran-pered-click-locator-data-paragraph-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/09-ekran-pered-click-locator-data-paragraph-ves.jpg) | кнопки ниже 48 px (63): «1948» 21, «жылы» 21, «жоқ» 21, «1947» 21, «жылы» 21 |
| 10 | Экран перед «click» getByTestId('reason-natural') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-reason-nat](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/10-ekran-pered-click-getbytestid-reason-nat.jpg) [10-ekran-pered-click-getbytestid-reason-nat-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/10-ekran-pered-click-getbytestid-reason-nat-ves.jpg) | кнопки ниже 48 px (63): «1948» 21, «жылы» 21, «жоқ» 21, «1947» 21, «жылы» 21 |
| 11 | Экран перед «click» getByTestId('fix-add') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-fix-add](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/11-ekran-pered-click-getbytestid-fix-add.jpg) [11-ekran-pered-click-getbytestid-fix-add-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/11-ekran-pered-click-getbytestid-fix-add-ves.jpg) | кнопки ниже 48 px (63): «1948» 21, «жылы» 21, «жоқ» 21, «1947» 21, «жылы» 21 |
| 12 | Экран перед «click» getByTestId('review2-finish') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-review2-fi](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/12-ekran-pered-click-getbytestid-review2-fi.jpg) [12-ekran-pered-click-getbytestid-review2-fi-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/12-ekran-pered-click-getbytestid-review2-fi-ves.jpg) | кнопки ниже 48 px (63): «1948» 21, «жылы» 21, «жоқ» 21, «1947» 21, «жылы» 21 |
| 13 | Экран перед «goto» /admin/languages/decisions?view=list&pair=ru-kk | ✅ прошёл | 0.0 с | [13-ekran-pered-goto-admin-languages-decisio](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/13-ekran-pered-goto-admin-languages-decisio.jpg) |  |
| 14 | Экран перед «click» getByTestId('digest-now') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-digest-now](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/14-ekran-pered-click-getbytestid-digest-now.jpg) [14-ekran-pered-click-getbytestid-digest-now-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/14-ekran-pered-click-getbytestid-digest-now-ves.jpg) |  |
| 15 | Экран перед «click» getByTestId('propose-prompt') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-propose-pr](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/15-ekran-pered-click-getbytestid-propose-pr.jpg) [15-ekran-pered-click-getbytestid-propose-pr-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/15-ekran-pered-click-getbytestid-propose-pr-ves.jpg) |  |
| 16 | Экран перед «goto» /admin/languages/decisions?view=list&pair=ru-kk | ✅ прошёл | 0.0 с | [16-ekran-pered-goto-admin-languages-decisio](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/16-ekran-pered-goto-admin-languages-decisio.jpg) [16-ekran-pered-goto-admin-languages-decisio-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/16-ekran-pered-goto-admin-languages-decisio-ves.jpg) |  |
| 17 | Экран перед «click» locator('[data-finding-card]').filter({ hasText: 'түзету-iph | ✅ прошёл | 0.0 с | [17-ekran-pered-click-locator-data-finding-c](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/17-ekran-pered-click-locator-data-finding-c.jpg) [17-ekran-pered-click-locator-data-finding-c-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/17-ekran-pered-click-locator-data-finding-c-ves.jpg) |  |
| 18 | Экран перед «click» getByTestId('propose-ru-kk') | ✅ прошёл | 0.0 с | [18-ekran-pered-click-getbytestid-propose-ru](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/18-ekran-pered-click-getbytestid-propose-ru.jpg) [18-ekran-pered-click-getbytestid-propose-ru-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/18-ekran-pered-click-getbytestid-propose-ru-ves.jpg) |  |
| 19 | Конец готового теста | ✅ прошёл | 0.0 с | [19-konec-gotovogo-testa](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/19-konec-gotovogo-testa.jpg) [19-konec-gotovogo-testa-ves](desktop/b33-g-qfi-nahodki-pravka-nositelya-razbo/19-konec-gotovogo-testa-ves.jpg) |  |

### ✅ носители #232: ссылка в /admin/reviews → правка и оценка с телефона → отозвать — Компьютер

Роль: PIN-админки · папка `desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByTestId('admin-nav').getByRole('link', { name: 'Языки',  | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-admin-nav](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/02-ekran-pered-click-getbytestid-admin-nav.jpg) |  |
| 3 | Экран перед «click» getByTestId('admin-nav-items').getByRole('link', { name: 'За | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-admin-nav](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/03-ekran-pered-click-getbytestid-admin-nav.jpg) |  |
| 4 | Экран перед «goto» /admin/reviews?old=1 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-admin-reviews-old-1](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/04-ekran-pered-goto-admin-reviews-old-1.jpg) [04-ekran-pered-goto-admin-reviews-old-1-ves](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/04-ekran-pered-goto-admin-reviews-old-1-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Создать ссылку', exact: true }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: '고치려면 누르세요: 1' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: /^저장/ }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: '의미 4' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [09-ekran-pered-reload-object-object](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/09-ekran-pered-reload-object-object.jpg) [09-ekran-pered-reload-object-object-ves](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/09-ekran-pered-reload-object-object-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: /이전/ }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «goto» /admin/reviews | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-admin-reviews](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/11-ekran-pered-goto-admin-reviews.jpg) [11-ekran-pered-goto-admin-reviews-ves](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/11-ekran-pered-goto-admin-reviews-ves.jpg) |  |
| 12 | Экран перед «click» locator('[data-review-link]').filter({ hasText: 'Т. Е.' }).f | ✅ прошёл | 0.0 с | [12-ekran-pered-click-locator-data-review-li](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/12-ekran-pered-click-locator-data-review-li.jpg) [12-ekran-pered-click-locator-data-review-li-ves](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/12-ekran-pered-click-locator-data-review-li-ves.jpg) |  |
| 13 | Конец готового теста | ✅ прошёл | 0.0 с | [13-konec-gotovogo-testa](desktop/b33-g-admin-nositeli-232-ssylka-v-admin-re/13-konec-gotovogo-testa.jpg) |  |

### ✅ флаги #223: кнопка, нажатая до гидрации, включает флаг семье (#1250) — Компьютер

Роль: PIN-админки · папка `desktop/b33-g-admin-flagi-223-knopka-nazhataya-do`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-flagi-223-knopka-nazhataya-do/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/families | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-families](desktop/b33-g-admin-flagi-223-knopka-nazhataya-do/02-ekran-pered-goto-admin-families.jpg) |  |
| 3 | Экран перед «click» locator('[data-family="0de30000…" | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-family-0d](desktop/b33-g-admin-flagi-223-knopka-nazhataya-do/03-ekran-pered-click-locator-data-family-0d.jpg) [03-ekran-pered-click-locator-data-family-0d-ves](desktop/b33-g-admin-flagi-223-knopka-nazhataya-do/03-ekran-pered-click-locator-data-family-0d-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](desktop/b33-g-admin-flagi-223-knopka-nazhataya-do/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](desktop/b33-g-admin-flagi-223-knopka-nazhataya-do/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ флаги #223: third_lang в /api/health, список флагов и включение семье (labs; чат 2C-7: demo_flag удалён) — Компьютер

Роль: PIN-админки · папка `desktop/b33-g-admin-flagi-223-third-lang-v-api-hea`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](desktop/b33-g-admin-flagi-223-third-lang-v-api-hea/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /admin/families | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-admin-families](desktop/b33-g-admin-flagi-223-third-lang-v-api-hea/02-ekran-pered-goto-admin-families.jpg) |  |
| 3 | Экран перед «click» locator('[data-family="0de30000…" | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-family-0d](desktop/b33-g-admin-flagi-223-third-lang-v-api-hea/03-ekran-pered-click-locator-data-family-0d.jpg) [03-ekran-pered-click-locator-data-family-0d-ves](desktop/b33-g-admin-flagi-223-third-lang-v-api-hea/03-ekran-pered-click-locator-data-family-0d-ves.jpg) |  |
| 4 | Экран перед «click» locator('[data-family="0de30000…" | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-data-family-0d](desktop/b33-g-admin-flagi-223-third-lang-v-api-hea/04-ekran-pered-click-locator-data-family-0d.jpg) [04-ekran-pered-click-locator-data-family-0d-ves](desktop/b33-g-admin-flagi-223-third-lang-v-api-hea/04-ekran-pered-click-locator-data-family-0d-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](desktop/b33-g-admin-flagi-223-third-lang-v-api-hea/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](desktop/b33-g-admin-flagi-223-third-lang-v-api-hea/05-konec-gotovogo-testa-ves.jpg) |  |
