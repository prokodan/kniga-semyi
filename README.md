# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51865744885
- **Место:** mock
- **Версия продукта:** 0f2409d
- **Сценарии с ветки:** z6/fk2-progon-3
- **Сценарий × устройство:** 78, прошло 77, не прошло 1

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| полки с панелью «Расскажите свою историю» → читалка → список → «Показ 2.0» | ipad | 3. Готовый тест упал | Error: expect(received).toBeLessThanOrEqual(expected) Expected: <= 33 Received:    374.09375 | ipad/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s-popytka-2/03-gotovyy-test-upal-upal.jpg |

## Все шаги

### ✅ ?classic=1 — прежний список (запасной вход), обычный адрес — полки — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-archive-classic-1-prezhniy-spisok-zapa`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive](ipad/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/02-ekran-pered-goto-kiosk-archive.jpg) [02-ekran-pered-goto-kiosk-archive-ves](ipad/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/02-ekran-pered-goto-kiosk-archive-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('link', { name: 'Списком' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-link-name-sp](ipad/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/03-ekran-pered-click-getbyrole-link-name-sp.jpg) [03-ekran-pered-click-getbyrole-link-name-sp-ves](ipad/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/03-ekran-pered-click-getbyrole-link-name-sp-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('link', { name: 'Полками' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-link-name-po](ipad/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/04-ekran-pered-click-getbyrole-link-name-po.jpg) [04-ekran-pered-click-getbyrole-link-name-po-ves](ipad/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/04-ekran-pered-click-getbyrole-link-name-po-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](ipad/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](ipad/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ ?classic=1 — прежний список (запасной вход), обычный адрес — полки — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive](ipad-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/02-ekran-pered-goto-kiosk-archive.jpg) [02-ekran-pered-goto-kiosk-archive-ves](ipad-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/02-ekran-pered-goto-kiosk-archive-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('link', { name: 'Списком' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-link-name-sp](ipad-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/03-ekran-pered-click-getbyrole-link-name-sp.jpg) [03-ekran-pered-click-getbyrole-link-name-sp-ves](ipad-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/03-ekran-pered-click-getbyrole-link-name-sp-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('link', { name: 'Полками' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-link-name-po](ipad-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/04-ekran-pered-click-getbyrole-link-name-po.jpg) [04-ekran-pered-click-getbyrole-link-name-po-ves](ipad-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/04-ekran-pered-click-getbyrole-link-name-po-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](ipad-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](ipad-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ ?classic=1 — прежний список (запасной вход), обычный адрес — полки — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive](tablet-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/02-ekran-pered-goto-kiosk-archive.jpg) [02-ekran-pered-goto-kiosk-archive-ves](tablet-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/02-ekran-pered-goto-kiosk-archive-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('link', { name: 'Списком' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-link-name-sp](tablet-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/03-ekran-pered-click-getbyrole-link-name-sp.jpg) [03-ekran-pered-click-getbyrole-link-name-sp-ves](tablet-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/03-ekran-pered-click-getbyrole-link-name-sp-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('link', { name: 'Полками' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-link-name-po](tablet-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/04-ekran-pered-click-getbyrole-link-name-po.jpg) [04-ekran-pered-click-getbyrole-link-name-po-ves](tablet-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/04-ekran-pered-click-getbyrole-link-name-po-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](tablet-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](tablet-land/b33-g-k-archive-classic-1-prezhniy-spisok-zapa/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ «Показ»: свои книги с согласием, касание не прерывает, выход — по коду; отозвали — книга исчезла — iPad, вертикально

Роль: планшет · папка `ipad/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('kiosk-home-show') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-kiosk-home](ipad/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/01-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 2 | Экран перед «click» locator('[data-show2]') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-locator-data-show2](ipad/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/02-ekran-pered-click-locator-data-show2.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-mode-exit') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-mode](ipad/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/03-ekran-pered-click-getbytestid-kiosk-mode.jpg) |  |
| 4 | Экран перед «goto» /kiosk | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-kiosk](ipad/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/04-ekran-pered-goto-kiosk.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](ipad/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/05-konec-gotovogo-testa.jpg) |  |

### ✅ «Показ»: свои книги с согласием, касание не прерывает, выход — по коду; отозвали — книга исчезла — iPad, горизонтально

Роль: планшет · папка `ipad-land/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('kiosk-home-show') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-kiosk-home](ipad-land/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/01-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 2 | Экран перед «click» locator('[data-show2]') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-locator-data-show2](ipad-land/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/02-ekran-pered-click-locator-data-show2.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-mode-exit') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-mode](ipad-land/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/03-ekran-pered-click-getbytestid-kiosk-mode.jpg) |  |
| 4 | Экран перед «goto» /kiosk | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-kiosk](ipad-land/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/04-ekran-pered-goto-kiosk.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](ipad-land/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/05-konec-gotovogo-testa.jpg) |  |

### ✅ «Показ»: свои книги с согласием, касание не прерывает, выход — по коду; отозвали — книга исчезла — Планшет Android, горизонтально

Роль: планшет · папка `tablet-land/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('kiosk-home-show') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-kiosk-home](tablet-land/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/01-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 2 | Экран перед «click» locator('[data-show2]') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-locator-data-show2](tablet-land/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/02-ekran-pered-click-locator-data-show2.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-mode-exit') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-mode](tablet-land/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/03-ekran-pered-click-getbytestid-kiosk-mode.jpg) |  |
| 4 | Экран перед «goto» /kiosk | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-kiosk](tablet-land/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/04-ekran-pered-goto-kiosk.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](tablet-land/b33-g-k-show-pokaz-svoi-knigi-s-soglasiem-k/05-konec-gotovogo-testa.jpg) |  |

### ✅ «Чтение»: книгу листают; без касаний — вопрос и полка; отозвали — книга закрылась — iPad, вертикально

Роль: планшет · папка `ipad/b33-g-k-show-chtenie-knigu-listayut-bez-kas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» locator('button[data-shelf-book="df18338e-9311-45c8-97c2-bf2 | ✅ прошёл | 0.0 с | [01-ekran-pered-click-locator-button-data-sh](ipad/b33-g-k-show-chtenie-knigu-listayut-bez-kas/01-ekran-pered-click-locator-button-data-sh.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Да, читаю' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-show-chtenie-knigu-listayut-bez-kas/02-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 3 | Экран перед «goto» /kiosk/read?tempo=0.1 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-read-tempo-0-1](ipad/b33-g-k-show-chtenie-knigu-listayut-bez-kas/03-ekran-pered-goto-kiosk-read-tempo-0-1.jpg) |  |
| 4 | Экран перед «click» locator('button[data-shelf-book="a647ab4a-bbde-4b93-b68d-5ed | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-button-data-sh](ipad/b33-g-k-show-chtenie-knigu-listayut-bez-kas/04-ekran-pered-click-locator-button-data-sh.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](ipad/b33-g-k-show-chtenie-knigu-listayut-bez-kas/05-konec-gotovogo-testa.jpg) |  |

### ✅ «Чтение»: книгу листают; без касаний — вопрос и полка; отозвали — книга закрылась — iPad, горизонтально

Роль: планшет · папка `ipad-land/b33-g-k-show-chtenie-knigu-listayut-bez-kas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» locator('button[data-shelf-book="fe48eac6-bde3-4afd-a6c8-e33 | ✅ прошёл | 0.0 с | [01-ekran-pered-click-locator-button-data-sh](ipad-land/b33-g-k-show-chtenie-knigu-listayut-bez-kas/01-ekran-pered-click-locator-button-data-sh.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Да, читаю' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-show-chtenie-knigu-listayut-bez-kas/02-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 3 | Экран перед «goto» /kiosk/read?tempo=0.1 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-read-tempo-0-1](ipad-land/b33-g-k-show-chtenie-knigu-listayut-bez-kas/03-ekran-pered-goto-kiosk-read-tempo-0-1.jpg) |  |
| 4 | Экран перед «click» locator('button[data-shelf-book="31e629b8-fa63-469a-9d00-9e9 | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-button-data-sh](ipad-land/b33-g-k-show-chtenie-knigu-listayut-bez-kas/04-ekran-pered-click-locator-button-data-sh.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](ipad-land/b33-g-k-show-chtenie-knigu-listayut-bez-kas/05-konec-gotovogo-testa.jpg) |  |

### ✅ «Чтение»: книгу листают; без касаний — вопрос и полка; отозвали — книга закрылась — Планшет Android, горизонтально

Роль: планшет · папка `tablet-land/b33-g-k-show-chtenie-knigu-listayut-bez-kas`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» locator('button[data-shelf-book="49906e66-3955-4a9e-9092-86e | ✅ прошёл | 0.0 с | [01-ekran-pered-click-locator-button-data-sh](tablet-land/b33-g-k-show-chtenie-knigu-listayut-bez-kas/01-ekran-pered-click-locator-button-data-sh.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Да, читаю' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-show-chtenie-knigu-listayut-bez-kas/02-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 3 | Экран перед «goto» /kiosk/read?tempo=0.1 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-read-tempo-0-1](tablet-land/b33-g-k-show-chtenie-knigu-listayut-bez-kas/03-ekran-pered-goto-kiosk-read-tempo-0-1.jpg) |  |
| 4 | Экран перед «click» locator('button[data-shelf-book="5af3a8a5-d0c3-4c77-bd4e-e78 | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-button-data-sh](tablet-land/b33-g-k-show-chtenie-knigu-listayut-bez-kas/04-ekran-pered-click-locator-button-data-sh.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](tablet-land/b33-g-k-show-chtenie-knigu-listayut-bez-kas/05-konec-gotovogo-testa.jpg) |  |

### ✅ без «да» книгу не создаёт и прямой запрос; без планшета — вход закрыт — iPad, вертикально

Роль: волонтёр · папка `ipad/b33-g-k-start-bez-da-knigu-ne-sozdaet-i-prya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](ipad/b33-g-k-start-bez-da-knigu-ne-sozdaet-i-prya/01-konec-gotovogo-testa.jpg) |  |

### ✅ без «да» книгу не создаёт и прямой запрос; без планшета — вход закрыт — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-g-k-start-bez-da-knigu-ne-sozdaet-i-prya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](ipad-land/b33-g-k-start-bez-da-knigu-ne-sozdaet-i-prya/01-konec-gotovogo-testa.jpg) |  |

### ✅ без «да» книгу не создаёт и прямой запрос; без планшета — вход закрыт — Планшет Android, горизонтально

Роль: волонтёр · папка `tablet-land/b33-g-k-start-bez-da-knigu-ne-sozdaet-i-prya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](tablet-land/b33-g-k-start-bez-da-knigu-ne-sozdaet-i-prya/01-konec-gotovogo-testa.jpg) |  |

### ✅ в архиве — есть; на карточке старейшины и в «Показе 2.0» — нет — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-v3-v-arhive-est-na-kartochke-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-v3-v-arhive-est-na-kartochke-star/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?idle=1 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-idle-1](ipad/b33-g-k-v3-v-arhive-est-na-kartochke-star/02-ekran-pered-goto-kiosk-archive-idle-1.jpg) [02-ekran-pered-goto-kiosk-archive-idle-1-ves](ipad/b33-g-k-v3-v-arhive-est-na-kartochke-star/02-ekran-pered-goto-kiosk-archive-idle-1-ves.jpg) |  |
| 3 | Экран перед «goto» /kiosk/new?country=KZ&idle=1 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-new-country-kz-id](ipad/b33-g-k-v3-v-arhive-est-na-kartochke-star/03-ekran-pered-goto-kiosk-new-country-kz-id.jpg) |  |
| 4 | Экран перед «goto» /kiosk/archive/show2?idle=1&tempo=0.1 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-kiosk-archive-show2-idl](ipad/b33-g-k-v3-v-arhive-est-na-kartochke-star/04-ekran-pered-goto-kiosk-archive-show2-idl.jpg) [04-ekran-pered-goto-kiosk-archive-show2-idl-ves](ipad/b33-g-k-v3-v-arhive-est-na-kartochke-star/04-ekran-pered-goto-kiosk-archive-show2-idl-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](ipad/b33-g-k-v3-v-arhive-est-na-kartochke-star/05-konec-gotovogo-testa.jpg) |  |

### ✅ в архиве — есть; на карточке старейшины и в «Показе 2.0» — нет — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-v3-v-arhive-est-na-kartochke-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?idle=1 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-idle-1](ipad-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/02-ekran-pered-goto-kiosk-archive-idle-1.jpg) [02-ekran-pered-goto-kiosk-archive-idle-1-ves](ipad-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/02-ekran-pered-goto-kiosk-archive-idle-1-ves.jpg) |  |
| 3 | Экран перед «goto» /kiosk/new?country=KZ&idle=1 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-new-country-kz-id](ipad-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/03-ekran-pered-goto-kiosk-new-country-kz-id.jpg) [03-ekran-pered-goto-kiosk-new-country-kz-id-ves](ipad-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/03-ekran-pered-goto-kiosk-new-country-kz-id-ves.jpg) |  |
| 4 | Экран перед «goto» /kiosk/archive/show2?idle=1&tempo=0.1 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-kiosk-archive-show2-idl](ipad-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/04-ekran-pered-goto-kiosk-archive-show2-idl.jpg) [04-ekran-pered-goto-kiosk-archive-show2-idl-ves](ipad-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/04-ekran-pered-goto-kiosk-archive-show2-idl-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](ipad-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/05-konec-gotovogo-testa.jpg) |  |

### ✅ в архиве — есть; на карточке старейшины и в «Показе 2.0» — нет — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-v3-v-arhive-est-na-kartochke-star`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?idle=1 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-idle-1](tablet-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/02-ekran-pered-goto-kiosk-archive-idle-1.jpg) [02-ekran-pered-goto-kiosk-archive-idle-1-ves](tablet-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/02-ekran-pered-goto-kiosk-archive-idle-1-ves.jpg) |  |
| 3 | Экран перед «goto» /kiosk/new?country=KZ&idle=1 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-new-country-kz-id](tablet-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/03-ekran-pered-goto-kiosk-new-country-kz-id.jpg) [03-ekran-pered-goto-kiosk-new-country-kz-id-ves](tablet-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/03-ekran-pered-goto-kiosk-new-country-kz-id-ves.jpg) |  |
| 4 | Экран перед «goto» /kiosk/archive/show2?idle=1&tempo=0.1 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-kiosk-archive-show2-idl](tablet-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/04-ekran-pered-goto-kiosk-archive-show2-idl.jpg) [04-ekran-pered-goto-kiosk-archive-show2-idl-ves](tablet-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/04-ekran-pered-goto-kiosk-archive-show2-idl-ves.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](tablet-land/b33-g-k-v3-v-arhive-est-na-kartochke-star/05-konec-gotovogo-testa.jpg) |  |

### ✅ заставка без анимации — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-v3-zastavka-bez-animacii`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-v3-zastavka-bez-animacii/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/queue?idle=1 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-queue-idle-1](ipad/b33-g-k-v3-zastavka-bez-animacii/02-ekran-pered-goto-kiosk-queue-idle-1.jpg) [02-ekran-pered-goto-kiosk-queue-idle-1-ves](ipad/b33-g-k-v3-zastavka-bez-animacii/02-ekran-pered-goto-kiosk-queue-idle-1-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](ipad/b33-g-k-v3-zastavka-bez-animacii/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](ipad/b33-g-k-v3-zastavka-bez-animacii/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ заставка без анимации — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-v3-zastavka-bez-animacii`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-v3-zastavka-bez-animacii/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/queue?idle=1 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-queue-idle-1](ipad-land/b33-g-k-v3-zastavka-bez-animacii/02-ekran-pered-goto-kiosk-queue-idle-1.jpg) [02-ekran-pered-goto-kiosk-queue-idle-1-ves](ipad-land/b33-g-k-v3-zastavka-bez-animacii/02-ekran-pered-goto-kiosk-queue-idle-1-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](ipad-land/b33-g-k-v3-zastavka-bez-animacii/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](ipad-land/b33-g-k-v3-zastavka-bez-animacii/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ заставка без анимации — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-v3-zastavka-bez-animacii`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-v3-zastavka-bez-animacii/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/queue?idle=1 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-queue-idle-1](tablet-land/b33-g-k-v3-zastavka-bez-animacii/02-ekran-pered-goto-kiosk-queue-idle-1.jpg) [02-ekran-pered-goto-kiosk-queue-idle-1-ves](tablet-land/b33-g-k-v3-zastavka-bez-animacii/02-ekran-pered-goto-kiosk-queue-idle-1-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](tablet-land/b33-g-k-v3-zastavka-bez-animacii/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](tablet-land/b33-g-k-v3-zastavka-bez-animacii/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ идёт ≥ 2 книг подряд без ошибок консоли; «‹» «›» листают, не выходят и не останавливают показ — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077620 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-show2-boo](ipad/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/02-ekran-pered-goto-kiosk-archive-show2-boo.jpg) [02-ekran-pered-goto-kiosk-archive-show2-boo-ves](ipad/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/02-ekran-pered-goto-kiosk-archive-show2-boo-ves.jpg) |  |
| 3 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077620 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-archive-show2-boo](ipad/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/03-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Предыдущая страница' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077620 | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-kiosk-archive-show2-boo](ipad/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/06-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](ipad/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/07-konec-gotovogo-testa.jpg) |  |

### ✅ идёт ≥ 2 книг подряд без ошибок консоли; «‹» «›» листают, не выходят и не останавливают показ — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077620 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-show2-boo](ipad-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/02-ekran-pered-goto-kiosk-archive-show2-boo.jpg) [02-ekran-pered-goto-kiosk-archive-show2-boo-ves](ipad-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/02-ekran-pered-goto-kiosk-archive-show2-boo-ves.jpg) |  |
| 3 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077620 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-archive-show2-boo](ipad-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/03-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Предыдущая страница' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](ipad-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/06-konec-gotovogo-testa.jpg) |  |

### ✅ идёт ≥ 2 книг подряд без ошибок консоли; «‹» «›» листают, не выходят и не останавливают показ — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077620 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-show2-boo](tablet-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/02-ekran-pered-goto-kiosk-archive-show2-boo.jpg) [02-ekran-pered-goto-kiosk-archive-show2-boo-ves](tablet-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/02-ekran-pered-goto-kiosk-archive-show2-boo-ves.jpg) |  |
| 3 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077620 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-archive-show2-boo](tablet-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/03-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/04-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Предыдущая страница' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077620 | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-kiosk-archive-show2-boo](tablet-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/06-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 7 | Конец готового теста | ✅ прошёл | 0.0 с | [07-konec-gotovogo-testa](tablet-land/b33-g-k-archive-idet-2-knig-podryad-bez-oshibo/07-konec-gotovogo-testa.jpg) |  |

### ✅ кабинет центра: PIN, набранный до гидрации, включает «Войти» — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-pin-kabinet-centra-pin-nabrannyy-d`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-pin-kabinet-centra-pin-nabrannyy-d/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](ipad/b33-g-k-pin-kabinet-centra-pin-nabrannyy-d/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](ipad/b33-g-k-pin-kabinet-centra-pin-nabrannyy-d/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ кабинет центра: PIN, набранный до гидрации, включает «Войти» — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-pin-kabinet-centra-pin-nabrannyy-d`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-pin-kabinet-centra-pin-nabrannyy-d/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](ipad-land/b33-g-k-pin-kabinet-centra-pin-nabrannyy-d/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](ipad-land/b33-g-k-pin-kabinet-centra-pin-nabrannyy-d/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ кабинет центра: PIN, набранный до гидрации, включает «Войти» — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-pin-kabinet-centra-pin-nabrannyy-d`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-pin-kabinet-centra-pin-nabrannyy-d/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](tablet-land/b33-g-k-pin-kabinet-centra-pin-nabrannyy-d/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](tablet-land/b33-g-k-pin-kabinet-centra-pin-nabrannyy-d/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Картинка не открылась: название центра, просьба о другом снимке, «memoroots» словом — iPad, вертикально

Роль: волонтёр · папка `ipad/b33-g-k-start-kartinka-ne-otkrylas-nazvanie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /kiosk/new | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-kiosk-new](ipad/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/01-ekran-pered-goto-kiosk-new.jpg) |  |
| 2 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-kiosk-coun](ipad/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/02-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 3 | Экран перед «setInputFiles» locator('input[name="photoFile"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-setinputfiles-locator-input](ipad/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/03-ekran-pered-setinputfiles-locator-input.jpg) [03-ekran-pered-setinputfiles-locator-input-ves](ipad/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/03-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](ipad/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](ipad/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/04-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Картинка не открылась: название центра, просьба о другом снимке, «memoroots» словом — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /kiosk/new | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-kiosk-new](ipad-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/01-ekran-pered-goto-kiosk-new.jpg) |  |
| 2 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-kiosk-coun](ipad-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/02-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 3 | Экран перед «setInputFiles» locator('input[name="photoFile"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-setinputfiles-locator-input](ipad-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/03-ekran-pered-setinputfiles-locator-input.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](ipad-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](ipad-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/04-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ Картинка не открылась: название центра, просьба о другом снимке, «memoroots» словом — Планшет Android, горизонтально

Роль: волонтёр · папка `tablet-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /kiosk/new | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-kiosk-new](tablet-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/01-ekran-pered-goto-kiosk-new.jpg) |  |
| 2 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-kiosk-coun](tablet-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/02-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 3 | Экран перед «setInputFiles» locator('input[name="photoFile"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-setinputfiles-locator-input](tablet-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/03-ekran-pered-setinputfiles-locator-input.jpg) [03-ekran-pered-setinputfiles-locator-input-ves](tablet-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/03-ekran-pered-setinputfiles-locator-input-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](tablet-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](tablet-land/b33-g-k-start-kartinka-ne-otkrylas-nazvanie/04-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_FAILED
- консоль: Failed to load resource: the server responded with a status of 404 (Not Found)

### ✅ киоск на телефоне: вопрос вырос уже во время записи — «Готово» на экране; прокрутил человек — место не меняем — iPad, вертикально

Роль: волонтёр · папка `ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/02-ekran-pered-click-getbyrole-link-name-no.jpg) [02-ekran-pered-click-getbyrole-link-name-no-ves](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/02-ekran-pered-click-getbyrole-link-name-no-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-coun](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/03-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: '+ Я новый волонтёр' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «check» getByRole('checkbox', { name: /рассказ записывается/ }) | ✅ прошёл | 0.0 с | [06-ekran-pered-check-getbyrole-checkbox-nam](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/06-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-record-sta](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/08-ekran-pered-click-getbytestid-record-sta.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](ipad/b33-g-k-question-kiosk-na-telefone-vopros-vyros/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ киоск на телефоне: вопрос вырос уже во время записи — «Готово» на экране; прокрутил человек — место не меняем — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/02-ekran-pered-click-getbyrole-link-name-no.jpg) [02-ekran-pered-click-getbyrole-link-name-no-ves](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/02-ekran-pered-click-getbyrole-link-name-no-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-coun](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/03-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: '+ Я новый волонтёр' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «check» getByRole('checkbox', { name: /рассказ записывается/ }) | ✅ прошёл | 0.0 с | [06-ekran-pered-check-getbyrole-checkbox-nam](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/06-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-record-sta](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/08-ekran-pered-click-getbytestid-record-sta.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](ipad-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ киоск на телефоне: вопрос вырос уже во время записи — «Готово» на экране; прокрутил человек — место не меняем — Планшет Android, горизонтально

Роль: волонтёр · папка `tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/02-ekran-pered-click-getbyrole-link-name-no.jpg) [02-ekran-pered-click-getbyrole-link-name-no-ves](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/02-ekran-pered-click-getbyrole-link-name-no-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-coun](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/03-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: '+ Я новый волонтёр' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «check» getByRole('checkbox', { name: /рассказ записывается/ }) | ✅ прошёл | 0.0 с | [06-ekran-pered-check-getbyrole-checkbox-nam](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/06-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-record-sta](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/08-ekran-pered-click-getbytestid-record-sta.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](tablet-land/b33-g-k-question-kiosk-na-telefone-vopros-vyros/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ киоск: вопрос виден целиком во всех состояниях записи — очень длинный — iPad, вертикально

Роль: волонтёр · папка `ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/02-ekran-pered-click-getbyrole-link-name-no.jpg) [02-ekran-pered-click-getbyrole-link-name-no-ves](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/02-ekran-pered-click-getbyrole-link-name-no-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-coun](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/03-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: '+ Я новый волонтёр' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «check» getByRole('checkbox', { name: /рассказ записывается/ }) | ✅ прошёл | 0.0 с | [06-ekran-pered-check-getbyrole-checkbox-nam](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/06-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-record-sta](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/08-ekran-pered-click-getbytestid-record-sta.jpg) [08-ekran-pered-click-getbytestid-record-sta-ves](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/08-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-record-pau](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/09-ekran-pered-click-getbytestid-record-pau.jpg) [09-ekran-pered-click-getbytestid-record-pau-ves](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/09-ekran-pered-click-getbytestid-record-pau-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-record-don](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/10-ekran-pered-click-getbytestid-record-don.jpg) [10-ekran-pered-click-getbytestid-record-don-ves](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/10-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 11 | Конец готового теста | ✅ прошёл | 0.0 с | [11-konec-gotovogo-testa](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/11-konec-gotovogo-testa.jpg) [11-konec-gotovogo-testa-ves](ipad/b33-g-k-question-kiosk-vopros-viden-celikom-vo/11-konec-gotovogo-testa-ves.jpg) |  |

### ✅ киоск: вопрос виден целиком во всех состояниях записи — очень длинный — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/02-ekran-pered-click-getbyrole-link-name-no.jpg) [02-ekran-pered-click-getbyrole-link-name-no-ves](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/02-ekran-pered-click-getbyrole-link-name-no-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-coun](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/03-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: '+ Я новый волонтёр' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «check» getByRole('checkbox', { name: /рассказ записывается/ }) | ✅ прошёл | 0.0 с | [06-ekran-pered-check-getbyrole-checkbox-nam](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/06-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-record-sta](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/08-ekran-pered-click-getbytestid-record-sta.jpg) [08-ekran-pered-click-getbytestid-record-sta-ves](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/08-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-record-pau](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/09-ekran-pered-click-getbytestid-record-pau.jpg) [09-ekran-pered-click-getbytestid-record-pau-ves](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/09-ekran-pered-click-getbytestid-record-pau-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-record-don](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/10-ekran-pered-click-getbytestid-record-don.jpg) [10-ekran-pered-click-getbytestid-record-don-ves](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/10-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 11 | Конец готового теста | ✅ прошёл | 0.0 с | [11-konec-gotovogo-testa](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/11-konec-gotovogo-testa.jpg) [11-konec-gotovogo-testa-ves](ipad-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/11-konec-gotovogo-testa-ves.jpg) |  |

### ✅ киоск: вопрос виден целиком во всех состояниях записи — очень длинный — Планшет Android, горизонтально

Роль: волонтёр · папка `tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/02-ekran-pered-click-getbyrole-link-name-no.jpg) [02-ekran-pered-click-getbyrole-link-name-no-ves](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/02-ekran-pered-click-getbyrole-link-name-no-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-coun](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/03-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: '+ Я новый волонтёр' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «check» getByRole('checkbox', { name: /рассказ записывается/ }) | ✅ прошёл | 0.0 с | [06-ekran-pered-check-getbyrole-checkbox-nam](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/06-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByTestId('record-start') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-record-sta](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/08-ekran-pered-click-getbytestid-record-sta.jpg) [08-ekran-pered-click-getbytestid-record-sta-ves](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/08-ekran-pered-click-getbytestid-record-sta-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('record-pause') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-record-pau](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/09-ekran-pered-click-getbytestid-record-pau.jpg) [09-ekran-pered-click-getbytestid-record-pau-ves](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/09-ekran-pered-click-getbytestid-record-pau-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('record-done') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-record-don](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/10-ekran-pered-click-getbytestid-record-don.jpg) [10-ekran-pered-click-getbytestid-record-don-ves](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/10-ekran-pered-click-getbytestid-record-don-ves.jpg) |  |
| 11 | Конец готового теста | ✅ прошёл | 0.0 с | [11-konec-gotovogo-testa](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/11-konec-gotovogo-testa.jpg) [11-konec-gotovogo-testa-ves](tablet-land/b33-g-k-question-kiosk-vopros-viden-celikom-vo/11-konec-gotovogo-testa-ves.jpg) |  |

### ✅ киоск: PIN → старейшина → согласие → запись → очередь — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie/02-ekran-pered-click-getbyrole-link-name-no.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «check» getByRole('checkbox', { name: /передать записи в архив АКНЦ/ | ✅ прошёл | 0.0 с | [04-ekran-pered-check-getbyrole-checkbox-nam](ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie/04-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie/06-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Сохранить рассказ' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Завершить' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie/09-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 10 | Экран перед «click» getByRole('link', { name: 'Очередь дня' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-link-name-oc](ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie/10-ekran-pered-click-getbyrole-link-name-oc.jpg) |  |
| 11 | Конец готового теста | ✅ прошёл | 0.0 с | [11-konec-gotovogo-testa](ipad/b33-g-k-old-kiosk-pin-stareyshina-soglasie/11-konec-gotovogo-testa.jpg) |  |

### ✅ киоск: PIN → старейшина → согласие → запись → очередь — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/02-ekran-pered-click-getbyrole-link-name-no.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «check» getByRole('checkbox', { name: /передать записи в архив АКНЦ/ | ✅ прошёл | 0.0 с | [04-ekran-pered-check-getbyrole-checkbox-nam](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/04-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/06-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Сохранить рассказ' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Завершить' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/09-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 10 | Экран перед «click» getByRole('link', { name: 'Очередь дня' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-link-name-oc](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/10-ekran-pered-click-getbyrole-link-name-oc.jpg) |  |
| 11 | Конец готового теста | ✅ прошёл | 0.0 с | [11-konec-gotovogo-testa](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/11-konec-gotovogo-testa.jpg) [11-konec-gotovogo-testa-ves](ipad-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/11-konec-gotovogo-testa-ves.jpg) |  |

### ✅ киоск: PIN → старейшина → согласие → запись → очередь — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: '+ Новый старейшина' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-no](tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/02-ekran-pered-click-getbyrole-link-name-no.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Дальше — согласие и запись' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «check» getByRole('checkbox', { name: /передать записи в архив АКНЦ/ | ✅ прошёл | 0.0 с | [04-ekran-pered-check-getbyrole-checkbox-nam](tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/04-ekran-pered-check-getbyrole-checkbox-nam.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Дальше — к вопросам' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/06-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Завершить' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Экран перед «click» getByRole('link', { name: 'Очередь дня' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-link-name-oc](tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/09-ekran-pered-click-getbyrole-link-name-oc.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/10-konec-gotovogo-testa.jpg) [10-konec-gotovogo-testa-ves](tablet-land/b33-g-k-old-kiosk-pin-stareyshina-soglasie/10-konec-gotovogo-testa-ves.jpg) |  |

### ✅ киоск: PIN, набранный до гидрации, включает «Войти» — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-pin-kiosk-pin-nabrannyy-do-gidraci`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-pin-kiosk-pin-nabrannyy-do-gidraci/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](ipad/b33-g-k-pin-kiosk-pin-nabrannyy-do-gidraci/02-konec-gotovogo-testa.jpg) |  |

### ✅ киоск: PIN, набранный до гидрации, включает «Войти» — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-pin-kiosk-pin-nabrannyy-do-gidraci`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-pin-kiosk-pin-nabrannyy-do-gidraci/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](ipad-land/b33-g-k-pin-kiosk-pin-nabrannyy-do-gidraci/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](ipad-land/b33-g-k-pin-kiosk-pin-nabrannyy-do-gidraci/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ киоск: PIN, набранный до гидрации, включает «Войти» — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-pin-kiosk-pin-nabrannyy-do-gidraci`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти', exact: true }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-pin-kiosk-pin-nabrannyy-do-gidraci/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](tablet-land/b33-g-k-pin-kiosk-pin-nabrannyy-do-gidraci/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](tablet-land/b33-g-k-pin-kiosk-pin-nabrannyy-do-gidraci/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ клавиша в самый миг появления заставки не теряется — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?idle=3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-idle-3](ipad/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/02-ekran-pered-goto-kiosk-archive-idle-3.jpg) [02-ekran-pered-goto-kiosk-archive-idle-3-ves](ipad/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/02-ekran-pered-goto-kiosk-archive-idle-3-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](ipad/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/03-konec-gotovogo-testa.jpg) |  |

### ✅ клавиша в самый миг появления заставки не теряется — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?idle=3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-idle-3](ipad-land/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/02-ekran-pered-goto-kiosk-archive-idle-3.jpg) [02-ekran-pered-goto-kiosk-archive-idle-3-ves](ipad-land/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/02-ekran-pered-goto-kiosk-archive-idle-3-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](ipad-land/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](ipad-land/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ клавиша в самый миг появления заставки не теряется — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?idle=3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-idle-3](tablet-land/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/02-ekran-pered-goto-kiosk-archive-idle-3.jpg) [02-ekran-pered-goto-kiosk-archive-idle-3-ves](tablet-land/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/02-ekran-pered-goto-kiosk-archive-idle-3-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](tablet-land/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/03-konec-gotovogo-testa.jpg) [03-konec-gotovogo-testa-ves](tablet-land/b33-g-k-v3-klavisha-v-samyy-mig-poyavleni/03-konec-gotovogo-testa-ves.jpg) |  |

### ✅ планшет центра: подключение, код, запись, конец дня, пауза, отключение — iPad, вертикально

Роль: волонтёр · папка `ipad/b33-g-k-tablet-planshet-centra-podklyuchenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «goto» /center/volunteers | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center-volunteers](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/02-ekran-pered-goto-center-volunteers.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Добавить волонтёра' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «goto» /center/tablets | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-center-tablets](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/04-ekran-pered-goto-center-tablets.jpg) [04-ekran-pered-goto-center-tablets-ves](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/04-ekran-pered-goto-center-tablets-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Добавить планшет' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByTestId('kiosk-connect') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-kiosk-conn](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/06-ekran-pered-click-getbytestid-kiosk-conn.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Подключить' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Начать' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Экран перед «click» getByTestId('kiosk-langs').getByRole('button', { name: 'Қаза | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-kiosk-lang](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/09-ekran-pered-click-getbytestid-kiosk-lang.jpg) |  |
| 10 | Экран перед «click» getByTestId('kiosk-langs').getByRole('button', { name: 'Русс | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-kiosk-lang](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/10-ekran-pered-click-getbytestid-kiosk-lang.jpg) |  |
| 11 | Экран перед «goto» /kiosk/queue | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-kiosk-queue](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/11-ekran-pered-goto-kiosk-queue.jpg) |  |
| 12 | Экран перед «goto» /kiosk/new | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-kiosk-new](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/12-ekran-pered-goto-kiosk-new.jpg) |  |
| 13 | Экран перед «click» getByTestId('kiosk-home-record') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-kiosk-home](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/13-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 14 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-kiosk-code](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/14-ekran-pered-click-getbytestid-kiosk-code.jpg) |  |
| 15 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-kiosk-code](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/15-ekran-pered-click-getbytestid-kiosk-code.jpg) |  |
| 16 | Экран перед «goto» /kiosk | ✅ прошёл | 0.0 с | [16-ekran-pered-goto-kiosk](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/16-ekran-pered-goto-kiosk.jpg) |  |
| 17 | Экран перед «goto» /kiosk/session/0e2e7db4… | ✅ прошёл | 0.0 с | [17-ekran-pered-goto-kiosk-session-0e2e7db4](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/17-ekran-pered-goto-kiosk-session-0e2e7db4.jpg) |  |
| 18 | Экран перед «check» getByRole('checkbox').first() | ✅ прошёл | 0.0 с | [18-ekran-pered-check-getbyrole-checkbox-fir](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/18-ekran-pered-check-getbyrole-checkbox-fir.jpg) |  |
| 19 | Экран перед «click» getByTestId('kiosk-consent-next') | ✅ прошёл | 0.0 с | [19-ekran-pered-click-getbytestid-kiosk-cons](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/19-ekran-pered-click-getbytestid-kiosk-cons.jpg) |  |
| 20 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [20-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/20-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 21 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [21-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/21-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 22 | Экран перед «click» getByRole('button', { name: 'Сохранить рассказ' }) | ✅ прошёл | 0.0 с | [22-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/22-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 23 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [23-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/23-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 24 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [24-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/24-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 25 | Экран перед «click» getByTestId('kiosk-finish') | ✅ прошёл | 0.0 с | [25-ekran-pered-click-getbytestid-kiosk-fini](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/25-ekran-pered-click-getbytestid-kiosk-fini.jpg) |  |
| 26 | Экран перед «click» getByTestId('kiosk-done-close') | ✅ прошёл | 0.0 с | [26-ekran-pered-click-getbytestid-kiosk-done](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/26-ekran-pered-click-getbytestid-kiosk-done.jpg) |  |
| 27 | Экран перед «click» getByTestId('kiosk-end-day') | ✅ прошёл | 0.0 с | [27-ekran-pered-click-getbytestid-kiosk-end](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/27-ekran-pered-click-getbytestid-kiosk-end.jpg) |  |
| 28 | Экран перед «click» getByTestId('kiosk-end-day-yes') | ✅ прошёл | 0.0 с | [28-ekran-pered-click-getbytestid-kiosk-end](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/28-ekran-pered-click-getbytestid-kiosk-end.jpg) |  |
| 29 | Экран перед «click» getByTestId('kiosk-home-record') | ✅ прошёл | 0.0 с | [29-ekran-pered-click-getbytestid-kiosk-home](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/29-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 30 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [30-ekran-pered-click-getbytestid-kiosk-code](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/30-ekran-pered-click-getbytestid-kiosk-code.jpg) |  |
| 31 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [31-ekran-pered-click-getbytestid-kiosk-code](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/31-ekran-pered-click-getbytestid-kiosk-code.jpg) |  |
| 32 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [32-ekran-pered-click-getbytestid-kiosk-code](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/32-ekran-pered-click-getbytestid-kiosk-code.jpg) |  |
| 33 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [33-ekran-pered-click-getbytestid-kiosk-code](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/33-ekran-pered-click-getbytestid-kiosk-code.jpg) |  |
| 34 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [34-ekran-pered-click-getbytestid-kiosk-code](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/34-ekran-pered-click-getbytestid-kiosk-code.jpg) |  |
| 35 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [35-ekran-pered-reload-object-object](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/35-ekran-pered-reload-object-object.jpg) |  |
| 36 | Экран перед «goto» /center/tablets | ✅ прошёл | 0.0 с | [36-ekran-pered-goto-center-tablets](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/36-ekran-pered-goto-center-tablets.jpg) |  |
| 37 | Экран перед «click» getByTestId('tablet-list').locator('li').filter({ hasText: ' | ✅ прошёл | 0.0 с | [37-ekran-pered-click-getbytestid-tablet-lis](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/37-ekran-pered-click-getbytestid-tablet-lis.jpg) [37-ekran-pered-click-getbytestid-tablet-lis-ves](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/37-ekran-pered-click-getbytestid-tablet-lis-ves.jpg) |  |
| 38 | Экран перед «click» getByTestId('tablet-list').locator('li').filter({ hasText: ' | ✅ прошёл | 0.0 с | [38-ekran-pered-click-getbytestid-tablet-lis](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/38-ekran-pered-click-getbytestid-tablet-lis.jpg) [38-ekran-pered-click-getbytestid-tablet-lis-ves](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/38-ekran-pered-click-getbytestid-tablet-lis-ves.jpg) |  |
| 39 | Экран перед «goto» /kiosk | ✅ прошёл | 0.0 с | [39-ekran-pered-goto-kiosk](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/39-ekran-pered-goto-kiosk.jpg) |  |
| 40 | Конец готового теста | ✅ прошёл | 0.0 с | [40-konec-gotovogo-testa](ipad/b33-g-k-tablet-planshet-centra-podklyuchenie/40-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ планшет центра: подключение, код, запись, конец дня, пауза, отключение — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «goto» /center/volunteers | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center-volunteers](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/02-ekran-pered-goto-center-volunteers.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Добавить волонтёра' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «goto» /center/tablets | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-center-tablets](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/04-ekran-pered-goto-center-tablets.jpg) [04-ekran-pered-goto-center-tablets-ves](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/04-ekran-pered-goto-center-tablets-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Добавить планшет' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByTestId('kiosk-connect') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-kiosk-conn](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/06-ekran-pered-click-getbytestid-kiosk-conn.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Подключить' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Начать' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Экран перед «click» getByTestId('kiosk-langs').getByRole('button', { name: 'Қаза | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-kiosk-lang](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/09-ekran-pered-click-getbytestid-kiosk-lang.jpg) |  |
| 10 | Экран перед «click» getByTestId('kiosk-langs').getByRole('button', { name: 'Русс | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-kiosk-lang](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/10-ekran-pered-click-getbytestid-kiosk-lang.jpg) |  |
| 11 | Экран перед «goto» /kiosk/queue | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-kiosk-queue](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/11-ekran-pered-goto-kiosk-queue.jpg) |  |
| 12 | Экран перед «goto» /kiosk/new | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-kiosk-new](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/12-ekran-pered-goto-kiosk-new.jpg) |  |
| 13 | Экран перед «click» getByTestId('kiosk-home-record') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-kiosk-home](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/13-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 14 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-kiosk-code](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/14-ekran-pered-click-getbytestid-kiosk-code.jpg) |  |
| 15 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-kiosk-code](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/15-ekran-pered-click-getbytestid-kiosk-code.jpg) [15-ekran-pered-click-getbytestid-kiosk-code-ves](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/15-ekran-pered-click-getbytestid-kiosk-code-ves.jpg) |  |
| 16 | Экран перед «goto» /kiosk | ✅ прошёл | 0.0 с | [16-ekran-pered-goto-kiosk](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/16-ekran-pered-goto-kiosk.jpg) |  |
| 17 | Экран перед «goto» /kiosk/session/0e382426… | ✅ прошёл | 0.0 с | [17-ekran-pered-goto-kiosk-session-0e382426](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/17-ekran-pered-goto-kiosk-session-0e382426.jpg) |  |
| 18 | Экран перед «check» getByRole('checkbox').first() | ✅ прошёл | 0.0 с | [18-ekran-pered-check-getbyrole-checkbox-fir](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/18-ekran-pered-check-getbyrole-checkbox-fir.jpg) |  |
| 19 | Экран перед «click» getByTestId('kiosk-consent-next') | ✅ прошёл | 0.0 с | [19-ekran-pered-click-getbytestid-kiosk-cons](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/19-ekran-pered-click-getbytestid-kiosk-cons.jpg) |  |
| 20 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [20-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/20-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 21 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [21-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/21-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 22 | Экран перед «click» getByRole('button', { name: 'Сохранить рассказ' }) | ✅ прошёл | 0.0 с | [22-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/22-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 23 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [23-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/23-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 24 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [24-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/24-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 25 | Экран перед «click» getByTestId('kiosk-finish') | ✅ прошёл | 0.0 с | [25-ekran-pered-click-getbytestid-kiosk-fini](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/25-ekran-pered-click-getbytestid-kiosk-fini.jpg) |  |
| 26 | Экран перед «click» getByTestId('kiosk-done-close') | ✅ прошёл | 0.0 с | [26-ekran-pered-click-getbytestid-kiosk-done](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/26-ekran-pered-click-getbytestid-kiosk-done.jpg) |  |
| 27 | Экран перед «click» getByTestId('kiosk-end-day') | ✅ прошёл | 0.0 с | [27-ekran-pered-click-getbytestid-kiosk-end](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/27-ekran-pered-click-getbytestid-kiosk-end.jpg) |  |
| 28 | Экран перед «click» getByTestId('kiosk-end-day-yes') | ✅ прошёл | 0.0 с | [28-ekran-pered-click-getbytestid-kiosk-end](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/28-ekran-pered-click-getbytestid-kiosk-end.jpg) |  |
| 29 | Экран перед «click» getByTestId('kiosk-home-record') | ✅ прошёл | 0.0 с | [29-ekran-pered-click-getbytestid-kiosk-home](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/29-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 30 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [30-ekran-pered-click-getbytestid-kiosk-code](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/30-ekran-pered-click-getbytestid-kiosk-code.jpg) |  |
| 31 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [31-ekran-pered-click-getbytestid-kiosk-code](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/31-ekran-pered-click-getbytestid-kiosk-code.jpg) [31-ekran-pered-click-getbytestid-kiosk-code-ves](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/31-ekran-pered-click-getbytestid-kiosk-code-ves.jpg) |  |
| 32 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [32-ekran-pered-click-getbytestid-kiosk-code](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/32-ekran-pered-click-getbytestid-kiosk-code.jpg) [32-ekran-pered-click-getbytestid-kiosk-code-ves](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/32-ekran-pered-click-getbytestid-kiosk-code-ves.jpg) |  |
| 33 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [33-ekran-pered-click-getbytestid-kiosk-code](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/33-ekran-pered-click-getbytestid-kiosk-code.jpg) [33-ekran-pered-click-getbytestid-kiosk-code-ves](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/33-ekran-pered-click-getbytestid-kiosk-code-ves.jpg) |  |
| 34 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [34-ekran-pered-click-getbytestid-kiosk-code](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/34-ekran-pered-click-getbytestid-kiosk-code.jpg) [34-ekran-pered-click-getbytestid-kiosk-code-ves](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/34-ekran-pered-click-getbytestid-kiosk-code-ves.jpg) |  |
| 35 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [35-ekran-pered-reload-object-object](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/35-ekran-pered-reload-object-object.jpg) |  |
| 36 | Экран перед «goto» /center/tablets | ✅ прошёл | 0.0 с | [36-ekran-pered-goto-center-tablets](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/36-ekran-pered-goto-center-tablets.jpg) |  |
| 37 | Экран перед «click» getByTestId('tablet-list').locator('li').filter({ hasText: ' | ✅ прошёл | 0.0 с | [37-ekran-pered-click-getbytestid-tablet-lis](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/37-ekran-pered-click-getbytestid-tablet-lis.jpg) [37-ekran-pered-click-getbytestid-tablet-lis-ves](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/37-ekran-pered-click-getbytestid-tablet-lis-ves.jpg) |  |
| 38 | Экран перед «click» getByTestId('tablet-list').locator('li').filter({ hasText: ' | ✅ прошёл | 0.0 с | [38-ekran-pered-click-getbytestid-tablet-lis](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/38-ekran-pered-click-getbytestid-tablet-lis.jpg) [38-ekran-pered-click-getbytestid-tablet-lis-ves](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/38-ekran-pered-click-getbytestid-tablet-lis-ves.jpg) |  |
| 39 | Экран перед «goto» /kiosk | ✅ прошёл | 0.0 с | [39-ekran-pered-goto-kiosk](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/39-ekran-pered-goto-kiosk.jpg) |  |
| 40 | Конец готового теста | ✅ прошёл | 0.0 с | [40-konec-gotovogo-testa](ipad-land/b33-g-k-tablet-planshet-centra-podklyuchenie/40-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ планшет центра: подключение, код, запись, конец дня, пауза, отключение — Планшет Android, горизонтально

Роль: волонтёр · папка `tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «goto» /center/volunteers | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-center-volunteers](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/02-ekran-pered-goto-center-volunteers.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Добавить волонтёра' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «goto» /center/tablets | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-center-tablets](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/04-ekran-pered-goto-center-tablets.jpg) [04-ekran-pered-goto-center-tablets-ves](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/04-ekran-pered-goto-center-tablets-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Добавить планшет' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/05-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 6 | Экран перед «click» getByTestId('kiosk-connect') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-kiosk-conn](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/06-ekran-pered-click-getbytestid-kiosk-conn.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Подключить' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/07-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Начать' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Экран перед «click» getByTestId('kiosk-langs').getByRole('button', { name: 'Қаза | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-kiosk-lang](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/09-ekran-pered-click-getbytestid-kiosk-lang.jpg) |  |
| 10 | Экран перед «click» getByTestId('kiosk-langs').getByRole('button', { name: 'Русс | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-kiosk-lang](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/10-ekran-pered-click-getbytestid-kiosk-lang.jpg) |  |
| 11 | Экран перед «goto» /kiosk/queue | ✅ прошёл | 0.0 с | [11-ekran-pered-goto-kiosk-queue](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/11-ekran-pered-goto-kiosk-queue.jpg) |  |
| 12 | Экран перед «goto» /kiosk/new | ✅ прошёл | 0.0 с | [12-ekran-pered-goto-kiosk-new](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/12-ekran-pered-goto-kiosk-new.jpg) |  |
| 13 | Экран перед «click» getByTestId('kiosk-home-record') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-kiosk-home](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/13-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 14 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-kiosk-code](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/14-ekran-pered-click-getbytestid-kiosk-code.jpg) |  |
| 15 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-kiosk-code](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/15-ekran-pered-click-getbytestid-kiosk-code.jpg) [15-ekran-pered-click-getbytestid-kiosk-code-ves](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/15-ekran-pered-click-getbytestid-kiosk-code-ves.jpg) |  |
| 16 | Экран перед «goto» /kiosk | ✅ прошёл | 0.0 с | [16-ekran-pered-goto-kiosk](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/16-ekran-pered-goto-kiosk.jpg) |  |
| 17 | Экран перед «goto» /kiosk/session/0db4aafd… | ✅ прошёл | 0.0 с | [17-ekran-pered-goto-kiosk-session-0db4aafd](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/17-ekran-pered-goto-kiosk-session-0db4aafd.jpg) |  |
| 18 | Экран перед «check» getByRole('checkbox').first() | ✅ прошёл | 0.0 с | [18-ekran-pered-check-getbyrole-checkbox-fir](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/18-ekran-pered-check-getbyrole-checkbox-fir.jpg) |  |
| 19 | Экран перед «click» getByTestId('kiosk-consent-next') | ✅ прошёл | 0.0 с | [19-ekran-pered-click-getbytestid-kiosk-cons](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/19-ekran-pered-click-getbytestid-kiosk-cons.jpg) |  |
| 20 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [20-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/20-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 21 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [21-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/21-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 22 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [22-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/22-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 23 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [23-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/23-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 24 | Экран перед «click» getByTestId('kiosk-finish') | ✅ прошёл | 0.0 с | [24-ekran-pered-click-getbytestid-kiosk-fini](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/24-ekran-pered-click-getbytestid-kiosk-fini.jpg) |  |
| 25 | Экран перед «click» getByTestId('kiosk-done-close') | ✅ прошёл | 0.0 с | [25-ekran-pered-click-getbytestid-kiosk-done](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/25-ekran-pered-click-getbytestid-kiosk-done.jpg) |  |
| 26 | Экран перед «click» getByTestId('kiosk-end-day') | ✅ прошёл | 0.0 с | [26-ekran-pered-click-getbytestid-kiosk-end](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/26-ekran-pered-click-getbytestid-kiosk-end.jpg) |  |
| 27 | Экран перед «click» getByTestId('kiosk-end-day-yes') | ✅ прошёл | 0.0 с | [27-ekran-pered-click-getbytestid-kiosk-end](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/27-ekran-pered-click-getbytestid-kiosk-end.jpg) |  |
| 28 | Экран перед «click» getByTestId('kiosk-home-record') | ✅ прошёл | 0.0 с | [28-ekran-pered-click-getbytestid-kiosk-home](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/28-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 29 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [29-ekran-pered-click-getbytestid-kiosk-code](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/29-ekran-pered-click-getbytestid-kiosk-code.jpg) |  |
| 30 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [30-ekran-pered-click-getbytestid-kiosk-code](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/30-ekran-pered-click-getbytestid-kiosk-code.jpg) [30-ekran-pered-click-getbytestid-kiosk-code-ves](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/30-ekran-pered-click-getbytestid-kiosk-code-ves.jpg) |  |
| 31 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [31-ekran-pered-click-getbytestid-kiosk-code](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/31-ekran-pered-click-getbytestid-kiosk-code.jpg) [31-ekran-pered-click-getbytestid-kiosk-code-ves](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/31-ekran-pered-click-getbytestid-kiosk-code-ves.jpg) |  |
| 32 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [32-ekran-pered-click-getbytestid-kiosk-code](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/32-ekran-pered-click-getbytestid-kiosk-code.jpg) [32-ekran-pered-click-getbytestid-kiosk-code-ves](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/32-ekran-pered-click-getbytestid-kiosk-code-ves.jpg) |  |
| 33 | Экран перед «click» getByTestId('kiosk-code-go') | ✅ прошёл | 0.0 с | [33-ekran-pered-click-getbytestid-kiosk-code](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/33-ekran-pered-click-getbytestid-kiosk-code.jpg) [33-ekran-pered-click-getbytestid-kiosk-code-ves](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/33-ekran-pered-click-getbytestid-kiosk-code-ves.jpg) |  |
| 34 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [34-ekran-pered-reload-object-object](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/34-ekran-pered-reload-object-object.jpg) |  |
| 35 | Экран перед «goto» /center/tablets | ✅ прошёл | 0.0 с | [35-ekran-pered-goto-center-tablets](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/35-ekran-pered-goto-center-tablets.jpg) |  |
| 36 | Экран перед «click» getByTestId('tablet-list').locator('li').filter({ hasText: ' | ✅ прошёл | 0.0 с | [36-ekran-pered-click-getbytestid-tablet-lis](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/36-ekran-pered-click-getbytestid-tablet-lis.jpg) [36-ekran-pered-click-getbytestid-tablet-lis-ves](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/36-ekran-pered-click-getbytestid-tablet-lis-ves.jpg) |  |
| 37 | Экран перед «click» getByTestId('tablet-list').locator('li').filter({ hasText: ' | ✅ прошёл | 0.0 с | [37-ekran-pered-click-getbytestid-tablet-lis](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/37-ekran-pered-click-getbytestid-tablet-lis.jpg) [37-ekran-pered-click-getbytestid-tablet-lis-ves](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/37-ekran-pered-click-getbytestid-tablet-lis-ves.jpg) |  |
| 38 | Экран перед «goto» /kiosk | ✅ прошёл | 0.0 с | [38-ekran-pered-goto-kiosk](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/38-ekran-pered-goto-kiosk.jpg) |  |
| 39 | Конец готового теста | ✅ прошёл | 0.0 с | [39-konec-gotovogo-testa](tablet-land/b33-g-k-tablet-planshet-centra-podklyuchenie/39-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
- консоль: Failed to load resource: the server responded with a status of 429 (Too Many Requests)

### ✅ поворот телефона с открытой книгой: та же страница, «‹» «›» работают; закрытие — плавно на полку — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?tempo=0.3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-tempo-0-3](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/02-ekran-pered-goto-kiosk-archive-tempo-0-3.jpg) [02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-shelf-book="00000000-0000-4000-8000-000007762 | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-shelf-boo](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/03-ekran-pered-click-locator-data-shelf-boo.jpg) [03-ekran-pered-click-locator-data-shelf-boo-ves](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/03-ekran-pered-click-locator-data-shelf-boo-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Предыдущая страница' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'О рассказчике' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Закрыть' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: /Назад к полкам/ }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](ipad/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/12-konec-gotovogo-testa-ves.jpg) |  |

### ✅ поворот телефона с открытой книгой: та же страница, «‹» «›» работают; закрытие — плавно на полку — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?tempo=0.3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-tempo-0-3](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/02-ekran-pered-goto-kiosk-archive-tempo-0-3.jpg) [02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-shelf-book="00000000-0000-4000-8000-000007762 | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-shelf-boo](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/03-ekran-pered-click-locator-data-shelf-boo.jpg) [03-ekran-pered-click-locator-data-shelf-boo-ves](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/03-ekran-pered-click-locator-data-shelf-boo-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Предыдущая страница' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'О рассказчике' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Закрыть' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: /Назад к полкам/ }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](ipad-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/12-konec-gotovogo-testa-ves.jpg) |  |

### ✅ поворот телефона с открытой книгой: та же страница, «‹» «›» работают; закрытие — плавно на полку — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?tempo=0.3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-tempo-0-3](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/02-ekran-pered-goto-kiosk-archive-tempo-0-3.jpg) [02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-shelf-book="00000000-0000-4000-8000-000007762 | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-shelf-boo](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/03-ekran-pered-click-locator-data-shelf-boo.jpg) [03-ekran-pered-click-locator-data-shelf-boo-ves](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/03-ekran-pered-click-locator-data-shelf-boo-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Предыдущая страница' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'О рассказчике' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Закрыть' }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: /Назад к полкам/ }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](tablet-land/b33-g-k-archive-povorot-telefona-s-otkrytoy-kn/12-konec-gotovogo-testa-ves.jpg) |  |

### ✅ показ 2.0: полка → зум → листание → назад к полке; касание — выход в архив — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive](ipad/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/02-ekran-pered-goto-kiosk-archive.jpg) [02-ekran-pered-goto-kiosk-archive-ves](ipad/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/02-ekran-pered-goto-kiosk-archive-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('link', { name: /Показ 2\.0/ }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-link-name-po](ipad/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/03-ekran-pered-click-getbyrole-link-name-po.jpg) [03-ekran-pered-click-getbyrole-link-name-po-ves](ipad/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/03-ekran-pered-click-getbyrole-link-name-po-ves.jpg) |  |
| 4 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-kiosk-archive-show2-boo](ipad/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/04-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 5 | Экран перед «click» locator('[data-show2]') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-locator-data-show2](ipad/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/05-ekran-pered-click-locator-data-show2.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](ipad/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](ipad/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ показ 2.0: полка → зум → листание → назад к полке; касание — выход в архив — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive](ipad-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/02-ekran-pered-goto-kiosk-archive.jpg) [02-ekran-pered-goto-kiosk-archive-ves](ipad-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/02-ekran-pered-goto-kiosk-archive-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('link', { name: /Показ 2\.0/ }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-link-name-po](ipad-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/03-ekran-pered-click-getbyrole-link-name-po.jpg) [03-ekran-pered-click-getbyrole-link-name-po-ves](ipad-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/03-ekran-pered-click-getbyrole-link-name-po-ves.jpg) |  |
| 4 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-kiosk-archive-show2-boo](ipad-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/04-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 5 | Экран перед «click» locator('[data-show2]') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-locator-data-show2](ipad-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/05-ekran-pered-click-locator-data-show2.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](ipad-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](ipad-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ показ 2.0: полка → зум → листание → назад к полке; касание — выход в архив — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive](tablet-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/02-ekran-pered-goto-kiosk-archive.jpg) [02-ekran-pered-goto-kiosk-archive-ves](tablet-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/02-ekran-pered-goto-kiosk-archive-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('link', { name: /Показ 2\.0/ }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-link-name-po](tablet-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/03-ekran-pered-click-getbyrole-link-name-po.jpg) [03-ekran-pered-click-getbyrole-link-name-po-ves](tablet-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/03-ekran-pered-click-getbyrole-link-name-po-ves.jpg) |  |
| 4 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-kiosk-archive-show2-boo](tablet-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/04-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 5 | Экран перед «click» locator('[data-show2]') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-locator-data-show2](tablet-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/05-ekran-pered-click-locator-data-show2.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](tablet-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](tablet-land/b33-g-k-show2-pokaz-2-0-polka-zum-listanie-n/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ показ 2.0: чужая книга не попадает в показ — ни на полку, ни в HTML, ни по ?book= — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-show2-boo](ipad/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/02-ekran-pered-goto-kiosk-archive-show2-boo.jpg) [02-ekran-pered-goto-kiosk-archive-show2-boo-ves](ipad/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/02-ekran-pered-goto-kiosk-archive-show2-boo-ves.jpg) |  |
| 3 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-archive-show2-boo](ipad/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/03-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 4 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-kiosk-archive-show2-boo](ipad/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/04-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](ipad/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/05-konec-gotovogo-testa.jpg) |  |

### ✅ показ 2.0: чужая книга не попадает в показ — ни на полку, ни в HTML, ни по ?book= — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-show2-boo](ipad-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/02-ekran-pered-goto-kiosk-archive-show2-boo.jpg) [02-ekran-pered-goto-kiosk-archive-show2-boo-ves](ipad-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/02-ekran-pered-goto-kiosk-archive-show2-boo-ves.jpg) |  |
| 3 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-archive-show2-boo](ipad-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/03-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 4 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-kiosk-archive-show2-boo](ipad-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/04-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](ipad-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/05-konec-gotovogo-testa.jpg) |  |

### ✅ показ 2.0: чужая книга не попадает в показ — ни на полку, ни в HTML, ни по ?book= — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-show2-boo](tablet-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/02-ekran-pered-goto-kiosk-archive-show2-boo.jpg) [02-ekran-pered-goto-kiosk-archive-show2-boo-ves](tablet-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/02-ekran-pered-goto-kiosk-archive-show2-boo-ves.jpg) |  |
| 3 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-archive-show2-boo](tablet-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/03-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 4 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-kiosk-archive-show2-boo](tablet-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/04-ekran-pered-goto-kiosk-archive-show2-boo.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](tablet-land/b33-g-k-show2-pokaz-2-0-chuzhaya-kniga-ne-po/05-konec-gotovogo-testa.jpg) |  |

### ✅ показ 2.0: prefers-reduced-motion — без зума и перелистывания, затуханием — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-show2-boo](ipad/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti/02-ekran-pered-goto-kiosk-archive-show2-boo.jpg) [02-ekran-pered-goto-kiosk-archive-show2-boo-ves](ipad/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti/02-ekran-pered-goto-kiosk-archive-show2-boo-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](ipad/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti/03-konec-gotovogo-testa.jpg) |  |

### ✅ показ 2.0: prefers-reduced-motion — без зума и перелистывания, затуханием — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-show2-boo](ipad-land/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti/02-ekran-pered-goto-kiosk-archive-show2-boo.jpg) [02-ekran-pered-goto-kiosk-archive-show2-boo-ves](ipad-land/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti/02-ekran-pered-goto-kiosk-archive-show2-boo-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](ipad-land/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti/03-konec-gotovogo-testa.jpg) |  |

### ✅ показ 2.0: prefers-reduced-motion — без зума и перелистывания, затуханием — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive/show2?book=00000000-0000-4000-8000-0000077610 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-show2-boo](tablet-land/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti/02-ekran-pered-goto-kiosk-archive-show2-boo.jpg) [02-ekran-pered-goto-kiosk-archive-show2-boo-ves](tablet-land/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti/02-ekran-pered-goto-kiosk-archive-show2-boo-ves.jpg) |  |
| 3 | Конец готового теста | ✅ прошёл | 0.0 с | [03-konec-gotovogo-testa](tablet-land/b33-g-k-show2-pokaz-2-0-prefers-reduced-moti/03-konec-gotovogo-testa.jpg) |  |

### ✅ полки → книга → разворот → «‹» «›» → «О рассказчике» → назад к полкам — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?tempo=0.3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-tempo-0-3](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/02-ekran-pered-goto-kiosk-archive-tempo-0-3.jpg) [02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-shelf-book="00000000-0000-4000-8000-000007762 | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-shelf-boo](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/03-ekran-pered-click-locator-data-shelf-boo.jpg) [03-ekran-pered-click-locator-data-shelf-boo-ves](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/03-ekran-pered-click-locator-data-shelf-boo-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'О рассказчике' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» locator('[data-about]').getByRole('button', { name: 'Закрыть | ✅ прошёл | 0.0 с | [06-ekran-pered-click-locator-data-about-get](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/06-ekran-pered-click-locator-data-about-get.jpg) [06-ekran-pered-click-locator-data-about-get-ves](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/06-ekran-pered-click-locator-data-about-get-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: /Назад к полкам/ }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](ipad/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/08-konec-gotovogo-testa-ves.jpg) |  |

### ✅ полки → книга → разворот → «‹» «›» → «О рассказчике» → назад к полкам — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?tempo=0.3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-tempo-0-3](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/02-ekran-pered-goto-kiosk-archive-tempo-0-3.jpg) [02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-shelf-book="00000000-0000-4000-8000-000007762 | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-shelf-boo](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/03-ekran-pered-click-locator-data-shelf-boo.jpg) [03-ekran-pered-click-locator-data-shelf-boo-ves](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/03-ekran-pered-click-locator-data-shelf-boo-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'О рассказчике' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» locator('[data-about]').getByRole('button', { name: 'Закрыть | ✅ прошёл | 0.0 с | [06-ekran-pered-click-locator-data-about-get](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/06-ekran-pered-click-locator-data-about-get.jpg) [06-ekran-pered-click-locator-data-about-get-ves](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/06-ekran-pered-click-locator-data-about-get-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: /Назад к полкам/ }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](ipad-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/08-konec-gotovogo-testa-ves.jpg) |  |

### ✅ полки → книга → разворот → «‹» «›» → «О рассказчике» → назад к полкам — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?tempo=0.3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-tempo-0-3](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/02-ekran-pered-goto-kiosk-archive-tempo-0-3.jpg) [02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-shelf-book="00000000-0000-4000-8000-000007762 | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-shelf-boo](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/03-ekran-pered-click-locator-data-shelf-boo.jpg) [03-ekran-pered-click-locator-data-shelf-boo-ves](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/03-ekran-pered-click-locator-data-shelf-boo-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'О рассказчике' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» locator('[data-about]').getByRole('button', { name: 'Закрыть | ✅ прошёл | 0.0 с | [06-ekran-pered-click-locator-data-about-get](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/06-ekran-pered-click-locator-data-about-get.jpg) [06-ekran-pered-click-locator-data-about-get-ves](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/06-ekran-pered-click-locator-data-about-get-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: /Назад к полкам/ }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](tablet-land/b33-g-k-archive-polki-kniga-razvorot-o-rasskaz/08-konec-gotovogo-testa-ves.jpg) |  |

### ❌ полки с панелью «Расскажите свою историю» → читалка → список → «Показ 2.0» — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: 'Архив', exact: true }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-ar](ipad/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/02-ekran-pered-click-getbyrole-link-name-ar.jpg) [02-ekran-pered-click-getbyrole-link-name-ar-ves](ipad/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/02-ekran-pered-click-getbyrole-link-name-ar-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](ipad/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/03-gotovyy-test-upal-upal.jpg) |  |

### ❌ полки с панелью «Расскажите свою историю» → читалка → список → «Показ 2.0» — iPad, вертикально, попытка 2

Роль: PIN-киоск · папка `ipad/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s-popytka-2`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s-popytka-2/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: 'Архив', exact: true }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-ar](ipad/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s-popytka-2/02-ekran-pered-click-getbyrole-link-name-ar.jpg) [02-ekran-pered-click-getbyrole-link-name-ar-ves](ipad/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s-popytka-2/02-ekran-pered-click-getbyrole-link-name-ar-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](ipad/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s-popytka-2/03-gotovyy-test-upal-upal.jpg) |  |

### ✅ полки с панелью «Расскажите свою историю» → читалка → список → «Показ 2.0» — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: 'Архив', exact: true }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-ar](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/02-ekran-pered-click-getbyrole-link-name-ar.jpg) [02-ekran-pered-click-getbyrole-link-name-ar-ves](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/02-ekran-pered-click-getbyrole-link-name-ar-ves.jpg) |  |
| 3 | Экран перед «goto» /kiosk/archive?tempo=0.1 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-archive-tempo-0-1](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/03-ekran-pered-goto-kiosk-archive-tempo-0-1.jpg) [03-ekran-pered-goto-kiosk-archive-tempo-0-1-ves](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/03-ekran-pered-goto-kiosk-archive-tempo-0-1-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('kiosk-shelf-book').first() | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-kiosk-shel](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/04-ekran-pered-click-getbytestid-kiosk-shel.jpg) [04-ekran-pered-click-getbytestid-kiosk-shel-ves](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/04-ekran-pered-click-getbytestid-kiosk-shel-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: /Назад к полкам/ }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «goto» /kiosk/archive?classic=1 | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-kiosk-archive-classic-1](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/06-ekran-pered-goto-kiosk-archive-classic-1.jpg) [06-ekran-pered-goto-kiosk-archive-classic-1-ves](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/06-ekran-pered-goto-kiosk-archive-classic-1-ves.jpg) |  |
| 7 | Экран перед «goto» /kiosk/archive/show2?tempo=0.1 | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-kiosk-archive-show2-tem](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/07-ekran-pered-goto-kiosk-archive-show2-tem.jpg) [07-ekran-pered-goto-kiosk-archive-show2-tem-ves](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/07-ekran-pered-goto-kiosk-archive-show2-tem-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: '✕ Выйти' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](ipad-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ полки с панелью «Расскажите свою историю» → читалка → список → «Показ 2.0» — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: 'Архив', exact: true }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-ar](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/02-ekran-pered-click-getbyrole-link-name-ar.jpg) [02-ekran-pered-click-getbyrole-link-name-ar-ves](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/02-ekran-pered-click-getbyrole-link-name-ar-ves.jpg) |  |
| 3 | Экран перед «goto» /kiosk/archive?tempo=0.1 | ✅ прошёл | 0.0 с | [03-ekran-pered-goto-kiosk-archive-tempo-0-1](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/03-ekran-pered-goto-kiosk-archive-tempo-0-1.jpg) [03-ekran-pered-goto-kiosk-archive-tempo-0-1-ves](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/03-ekran-pered-goto-kiosk-archive-tempo-0-1-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('kiosk-shelf-book').first() | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-kiosk-shel](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/04-ekran-pered-click-getbytestid-kiosk-shel.jpg) [04-ekran-pered-click-getbytestid-kiosk-shel-ves](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/04-ekran-pered-click-getbytestid-kiosk-shel-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: /Назад к полкам/ }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «goto» /kiosk/archive?classic=1 | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-kiosk-archive-classic-1](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/06-ekran-pered-goto-kiosk-archive-classic-1.jpg) [06-ekran-pered-goto-kiosk-archive-classic-1-ves](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/06-ekran-pered-goto-kiosk-archive-classic-1-ves.jpg) |  |
| 7 | Экран перед «goto» /kiosk/archive/show2?tempo=0.1 | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-kiosk-archive-show2-tem](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/07-ekran-pered-goto-kiosk-archive-show2-tem.jpg) [07-ekran-pered-goto-kiosk-archive-show2-tem-ves](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/07-ekran-pered-goto-kiosk-archive-show2-tem-ves.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: '✕ Выйти' }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Конец готового теста | ✅ прошёл | 0.0 с | [09-konec-gotovogo-testa](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/09-konec-gotovogo-testa.jpg) [09-konec-gotovogo-testa-ves](tablet-land/b33-g-k-v3-polki-s-panel-yu-rasskazhite-s/09-konec-gotovogo-testa-ves.jpg) |  |

### ✅ свайп листает с поворотом страницы; короткий — страница возвращается — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-archive-svayp-listaet-s-povorotom-stra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-svayp-listaet-s-povorotom-stra/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?tempo=0.3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-tempo-0-3](ipad/b33-g-k-archive-svayp-listaet-s-povorotom-stra/02-ekran-pered-goto-kiosk-archive-tempo-0-3.jpg) [02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves](ipad/b33-g-k-archive-svayp-listaet-s-povorotom-stra/02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-shelf-book="00000000-0000-4000-8000-000007762 | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-shelf-boo](ipad/b33-g-k-archive-svayp-listaet-s-povorotom-stra/03-ekran-pered-click-locator-data-shelf-boo.jpg) [03-ekran-pered-click-locator-data-shelf-boo-ves](ipad/b33-g-k-archive-svayp-listaet-s-povorotom-stra/03-ekran-pered-click-locator-data-shelf-boo-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](ipad/b33-g-k-archive-svayp-listaet-s-povorotom-stra/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](ipad/b33-g-k-archive-svayp-listaet-s-povorotom-stra/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ свайп листает с поворотом страницы; короткий — страница возвращается — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?tempo=0.3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-tempo-0-3](ipad-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/02-ekran-pered-goto-kiosk-archive-tempo-0-3.jpg) [02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves](ipad-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-shelf-book="00000000-0000-4000-8000-000007762 | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-shelf-boo](ipad-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/03-ekran-pered-click-locator-data-shelf-boo.jpg) [03-ekran-pered-click-locator-data-shelf-boo-ves](ipad-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/03-ekran-pered-click-locator-data-shelf-boo-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](ipad-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](ipad-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ свайп листает с поворотом страницы; короткий — страница возвращается — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?tempo=0.3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-tempo-0-3](tablet-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/02-ekran-pered-goto-kiosk-archive-tempo-0-3.jpg) [02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves](tablet-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-shelf-book="00000000-0000-4000-8000-000007762 | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-shelf-boo](tablet-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/03-ekran-pered-click-locator-data-shelf-boo.jpg) [03-ekran-pered-click-locator-data-shelf-boo-ves](tablet-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/03-ekran-pered-click-locator-data-shelf-boo-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](tablet-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](tablet-land/b33-g-k-archive-svayp-listaet-s-povorotom-stra/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Согласия: книга появляется только после последнего ответа — iPad, вертикально

Роль: волонтёр · папка `ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('kiosk-new-person') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-kiosk-new](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/01-ekran-pered-click-getbytestid-kiosk-new.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Дальше', exact: true }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('start-no') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-start-no](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/03-ekran-pered-click-getbytestid-start-no.jpg) |  |
| 4 | Экран перед «click» getByTestId('start-home') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-start-home](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/04-ekran-pered-click-getbytestid-start-home.jpg) |  |
| 5 | Экран перед «click» getByTestId('kiosk-new-person') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-kiosk-new](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/05-ekran-pered-click-getbytestid-kiosk-new.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Дальше', exact: true }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-back') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-back](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/07-ekran-pered-click-getbytestid-start-back.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Дальше', exact: true }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «goBack» [object Object] | ✅ прошёл | 0.0 с | [09-ekran-pered-goback-object-object](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/09-ekran-pered-goback-object-object.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Дальше', exact: true }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-start-yes](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/11-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 12 | Экран перед «goBack» [object Object] | ✅ прошёл | 0.0 с | [12-ekran-pered-goback-object-object](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/12-ekran-pered-goback-object-object.jpg) |  |
| 13 | Экран перед «click» getByTestId('start-no') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-start-no](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/13-ekran-pered-click-getbytestid-start-no.jpg) |  |
| 14 | Экран перед «goBack» [object Object] | ✅ прошёл | 0.0 с | [14-ekran-pered-goback-object-object](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/14-ekran-pered-goback-object-object.jpg) |  |
| 15 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-start-yes](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/15-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 16 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [16-ekran-pered-click-getbytestid-start-yes](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/16-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 17 | Экран перед «click» getByTestId('start-no') | ✅ прошёл | 0.0 с | [17-ekran-pered-click-getbytestid-start-no](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/17-ekran-pered-click-getbytestid-start-no.jpg) [17-ekran-pered-click-getbytestid-start-no-ves](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/17-ekran-pered-click-getbytestid-start-no-ves.jpg) |  |
| 18 | Экран перед «click» getByTestId('start-retry') | ✅ прошёл | 0.0 с | [18-ekran-pered-click-getbytestid-start-retr](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/18-ekran-pered-click-getbytestid-start-retr.jpg) |  |
| 19 | Экран перед «goBack» [object Object] | ✅ прошёл | 0.0 с | [19-ekran-pered-goback-object-object](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/19-ekran-pered-goback-object-object.jpg) |  |
| 20 | Экран перед «goto» /kiosk/new | ✅ прошёл | 0.0 с | [20-ekran-pered-goto-kiosk-new](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/20-ekran-pered-goto-kiosk-new.jpg) |  |
| 21 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [21-ekran-pered-click-getbytestid-kiosk-coun](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/21-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 22 | Экран перед «click» locator('main form button[type="submit"]').last() | ✅ прошёл | 0.0 с | [22-ekran-pered-click-locator-main-form-butt](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/22-ekran-pered-click-locator-main-form-butt.jpg) [22-ekran-pered-click-locator-main-form-butt-ves](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/22-ekran-pered-click-locator-main-form-butt-ves.jpg) |  |
| 23 | Конец готового теста | ✅ прошёл | 0.0 с | [23-konec-gotovogo-testa](ipad/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/23-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ Согласия: книга появляется только после последнего ответа — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('kiosk-new-person') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-kiosk-new](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/01-ekran-pered-click-getbytestid-kiosk-new.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Дальше', exact: true }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/02-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 3 | Экран перед «click» getByTestId('start-no') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-start-no](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/03-ekran-pered-click-getbytestid-start-no.jpg) |  |
| 4 | Экран перед «click» getByTestId('start-home') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-start-home](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/04-ekran-pered-click-getbytestid-start-home.jpg) |  |
| 5 | Экран перед «click» getByTestId('kiosk-new-person') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-kiosk-new](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/05-ekran-pered-click-getbytestid-kiosk-new.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Дальше', exact: true }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/06-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-back') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-back](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/07-ekran-pered-click-getbytestid-start-back.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Дальше', exact: true }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/08-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 9 | Экран перед «goBack» [object Object] | ✅ прошёл | 0.0 с | [09-ekran-pered-goback-object-object](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/09-ekran-pered-goback-object-object.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Дальше', exact: true }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/10-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 11 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-start-yes](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/11-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 12 | Экран перед «goBack» [object Object] | ✅ прошёл | 0.0 с | [12-ekran-pered-goback-object-object](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/12-ekran-pered-goback-object-object.jpg) |  |
| 13 | Экран перед «click» getByTestId('start-no') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-start-no](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/13-ekran-pered-click-getbytestid-start-no.jpg) |  |
| 14 | Экран перед «goBack» [object Object] | ✅ прошёл | 0.0 с | [14-ekran-pered-goback-object-object](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/14-ekran-pered-goback-object-object.jpg) |  |
| 15 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-start-yes](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/15-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 16 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [16-ekran-pered-click-getbytestid-start-yes](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/16-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 17 | Экран перед «click» getByTestId('start-no') | ✅ прошёл | 0.0 с | [17-ekran-pered-click-getbytestid-start-no](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/17-ekran-pered-click-getbytestid-start-no.jpg) [17-ekran-pered-click-getbytestid-start-no-ves](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/17-ekran-pered-click-getbytestid-start-no-ves.jpg) |  |
| 18 | Экран перед «click» getByTestId('start-retry') | ✅ прошёл | 0.0 с | [18-ekran-pered-click-getbytestid-start-retr](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/18-ekran-pered-click-getbytestid-start-retr.jpg) [18-ekran-pered-click-getbytestid-start-retr-ves](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/18-ekran-pered-click-getbytestid-start-retr-ves.jpg) |  |
| 19 | Экран перед «goBack» [object Object] | ✅ прошёл | 0.0 с | [19-ekran-pered-goback-object-object](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/19-ekran-pered-goback-object-object.jpg) |  |
| 20 | Экран перед «goto» /kiosk/new | ✅ прошёл | 0.0 с | [20-ekran-pered-goto-kiosk-new](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/20-ekran-pered-goto-kiosk-new.jpg) |  |
| 21 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [21-ekran-pered-click-getbytestid-kiosk-coun](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/21-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 22 | Экран перед «click» locator('main form button[type="submit"]').last() | ✅ прошёл | 0.0 с | [22-ekran-pered-click-locator-main-form-butt](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/22-ekran-pered-click-locator-main-form-butt.jpg) |  |
| 23 | Конец готового теста | ✅ прошёл | 0.0 с | [23-konec-gotovogo-testa](ipad-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/23-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ Согласия: книга появляется только после последнего ответа — Планшет Android, горизонтально

Роль: волонтёр · папка `tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('kiosk-new-person') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-kiosk-new](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/01-ekran-pered-click-getbytestid-kiosk-new.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Дальше', exact: true }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('start-no') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-start-no](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/03-ekran-pered-click-getbytestid-start-no.jpg) |  |
| 4 | Экран перед «click» getByTestId('start-home') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-start-home](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/04-ekran-pered-click-getbytestid-start-home.jpg) |  |
| 5 | Экран перед «click» getByTestId('kiosk-new-person') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-kiosk-new](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/05-ekran-pered-click-getbytestid-kiosk-new.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Дальше', exact: true }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-back') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-back](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/07-ekran-pered-click-getbytestid-start-back.jpg) |  |
| 8 | Экран перед «click» getByRole('button', { name: 'Дальше', exact: true }) | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/08-ekran-pered-click-getbyrole-button-name.jpg) [08-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/08-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 9 | Экран перед «goBack» [object Object] | ✅ прошёл | 0.0 с | [09-ekran-pered-goback-object-object](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/09-ekran-pered-goback-object-object.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Дальше', exact: true }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-start-yes](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/11-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 12 | Экран перед «goBack» [object Object] | ✅ прошёл | 0.0 с | [12-ekran-pered-goback-object-object](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/12-ekran-pered-goback-object-object.jpg) |  |
| 13 | Экран перед «click» getByTestId('start-no') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-start-no](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/13-ekran-pered-click-getbytestid-start-no.jpg) |  |
| 14 | Экран перед «goBack» [object Object] | ✅ прошёл | 0.0 с | [14-ekran-pered-goback-object-object](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/14-ekran-pered-goback-object-object.jpg) |  |
| 15 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-start-yes](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/15-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 16 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [16-ekran-pered-click-getbytestid-start-yes](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/16-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 17 | Экран перед «click» getByTestId('start-no') | ✅ прошёл | 0.0 с | [17-ekran-pered-click-getbytestid-start-no](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/17-ekran-pered-click-getbytestid-start-no.jpg) [17-ekran-pered-click-getbytestid-start-no-ves](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/17-ekran-pered-click-getbytestid-start-no-ves.jpg) |  |
| 18 | Экран перед «click» getByTestId('start-retry') | ✅ прошёл | 0.0 с | [18-ekran-pered-click-getbytestid-start-retr](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/18-ekran-pered-click-getbytestid-start-retr.jpg) [18-ekran-pered-click-getbytestid-start-retr-ves](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/18-ekran-pered-click-getbytestid-start-retr-ves.jpg) |  |
| 19 | Экран перед «goBack» [object Object] | ✅ прошёл | 0.0 с | [19-ekran-pered-goback-object-object](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/19-ekran-pered-goback-object-object.jpg) |  |
| 20 | Экран перед «goto» /kiosk/new | ✅ прошёл | 0.0 с | [20-ekran-pered-goto-kiosk-new](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/20-ekran-pered-goto-kiosk-new.jpg) |  |
| 21 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [21-ekran-pered-click-getbytestid-kiosk-coun](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/21-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 22 | Экран перед «click» locator('main form button[type="submit"]').last() | ✅ прошёл | 0.0 с | [22-ekran-pered-click-locator-main-form-butt](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/22-ekran-pered-click-locator-main-form-butt.jpg) [22-ekran-pered-click-locator-main-form-butt-ves](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/22-ekran-pered-click-locator-main-form-butt-ves.jpg) |  |
| 23 | Конец готового теста | ✅ прошёл | 0.0 с | [23-konec-gotovogo-testa](tablet-land/b33-g-k-start-soglasiya-kniga-poyavlyaetsya/23-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: net::ERR_FAILED

### ✅ Язык, выбранный кнопкой на планшете: и вопросы на нём — iPad, вертикально

Роль: волонтёр · папка `ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('kiosk-langs').getByRole('button', { name: '한국어' | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-kiosk-lang](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/01-ekran-pered-click-getbytestid-kiosk-lang.jpg) |  |
| 2 | Экран перед «click» getByTestId('kiosk-home-record') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-kiosk-home](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/02-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-new-person') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-new](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/03-ekran-pered-click-getbytestid-kiosk-new.jpg) |  |
| 4 | Экран перед «click» locator('main form button[type="submit"]').last() | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-main-form-butt](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/04-ekran-pered-click-locator-main-form-butt.jpg) [04-ekran-pered-click-locator-main-form-butt-ves](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/04-ekran-pered-click-locator-main-form-butt-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-start-yes](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/05-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 6 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-start-yes](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/06-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-yes](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/07-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 8 | Экран перед «click» getByTestId('kiosk-finish') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-kiosk-fini](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/08-ekran-pered-click-getbytestid-kiosk-fini.jpg) |  |
| 9 | Экран перед «click» getByTestId('kiosk-done-close') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-kiosk-done](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/09-ekran-pered-click-getbytestid-kiosk-done.jpg) |  |
| 10 | Экран перед «click» getByTestId('kiosk-langs').getByRole('button', { name: 'Engl | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-kiosk-lang](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/10-ekran-pered-click-getbytestid-kiosk-lang.jpg) |  |
| 11 | Экран перед «click» getByTestId('kiosk-home-record') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-kiosk-home](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/11-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 12 | Экран перед «click» getByTestId('kiosk-new-person') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-kiosk-new](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/12-ekran-pered-click-getbytestid-kiosk-new.jpg) |  |
| 13 | Экран перед «click» locator('main form button[type="submit"]').last() | ✅ прошёл | 0.0 с | [13-ekran-pered-click-locator-main-form-butt](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/13-ekran-pered-click-locator-main-form-butt.jpg) [13-ekran-pered-click-locator-main-form-butt-ves](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/13-ekran-pered-click-locator-main-form-butt-ves.jpg) |  |
| 14 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-start-yes](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/14-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 15 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-start-yes](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/15-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 16 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [16-ekran-pered-click-getbytestid-start-yes](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/16-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 17 | Экран перед «click» getByTestId('kiosk-finish') | ✅ прошёл | 0.0 с | [17-ekran-pered-click-getbytestid-kiosk-fini](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/17-ekran-pered-click-getbytestid-kiosk-fini.jpg) |  |
| 18 | Экран перед «click» getByTestId('kiosk-done-close') | ✅ прошёл | 0.0 с | [18-ekran-pered-click-getbytestid-kiosk-done](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/18-ekran-pered-click-getbytestid-kiosk-done.jpg) |  |
| 19 | Конец готового теста | ✅ прошёл | 0.0 с | [19-konec-gotovogo-testa](ipad/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/19-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ Язык, выбранный кнопкой на планшете: и вопросы на нём — iPad, горизонтально

Роль: волонтёр · папка `ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('kiosk-langs').getByRole('button', { name: '한국어' | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-kiosk-lang](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/01-ekran-pered-click-getbytestid-kiosk-lang.jpg) |  |
| 2 | Экран перед «click» getByTestId('kiosk-home-record') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-kiosk-home](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/02-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-new-person') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-new](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/03-ekran-pered-click-getbytestid-kiosk-new.jpg) |  |
| 4 | Экран перед «click» getByTestId('kiosk-country-next') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-kiosk-coun](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/04-ekran-pered-click-getbytestid-kiosk-coun.jpg) |  |
| 5 | Экран перед «click» locator('main form button[type="submit"]').last() | ✅ прошёл | 0.0 с | [05-ekran-pered-click-locator-main-form-butt](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/05-ekran-pered-click-locator-main-form-butt.jpg) |  |
| 6 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-start-yes](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/06-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-yes](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/07-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 8 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-start-yes](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/08-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 9 | Экран перед «click» getByTestId('kiosk-finish') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-kiosk-fini](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/09-ekran-pered-click-getbytestid-kiosk-fini.jpg) |  |
| 10 | Экран перед «click» getByTestId('kiosk-done-close') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-kiosk-done](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/10-ekran-pered-click-getbytestid-kiosk-done.jpg) |  |
| 11 | Экран перед «click» getByTestId('kiosk-langs').getByRole('button', { name: 'Engl | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-kiosk-lang](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/11-ekran-pered-click-getbytestid-kiosk-lang.jpg) |  |
| 12 | Экран перед «click» getByTestId('kiosk-home-record') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-kiosk-home](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/12-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 13 | Экран перед «click» getByTestId('kiosk-new-person') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-kiosk-new](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/13-ekran-pered-click-getbytestid-kiosk-new.jpg) |  |
| 14 | Экран перед «click» locator('main form button[type="submit"]').last() | ✅ прошёл | 0.0 с | [14-ekran-pered-click-locator-main-form-butt](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/14-ekran-pered-click-locator-main-form-butt.jpg) |  |
| 15 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-start-yes](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/15-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 16 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [16-ekran-pered-click-getbytestid-start-yes](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/16-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 17 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [17-ekran-pered-click-getbytestid-start-yes](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/17-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 18 | Экран перед «click» getByTestId('kiosk-finish') | ✅ прошёл | 0.0 с | [18-ekran-pered-click-getbytestid-kiosk-fini](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/18-ekran-pered-click-getbytestid-kiosk-fini.jpg) |  |
| 19 | Экран перед «click» getByTestId('kiosk-done-close') | ✅ прошёл | 0.0 с | [19-ekran-pered-click-getbytestid-kiosk-done](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/19-ekran-pered-click-getbytestid-kiosk-done.jpg) |  |
| 20 | Конец готового теста | ✅ прошёл | 0.0 с | [20-konec-gotovogo-testa](ipad-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/20-konec-gotovogo-testa.jpg) |  |

Сайт сообщал:
- ошибка страницы: ResizeObserver loop completed with undelivered notifications.

### ✅ Язык, выбранный кнопкой на планшете: и вопросы на нём — Планшет Android, горизонтально

Роль: волонтёр · папка `tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('kiosk-langs').getByRole('button', { name: '한국어' | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-kiosk-lang](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/01-ekran-pered-click-getbytestid-kiosk-lang.jpg) |  |
| 2 | Экран перед «click» getByTestId('kiosk-home-record') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-kiosk-home](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/02-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-new-person') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-new](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/03-ekran-pered-click-getbytestid-kiosk-new.jpg) |  |
| 4 | Экран перед «click» locator('main form button[type="submit"]').last() | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-main-form-butt](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/04-ekran-pered-click-locator-main-form-butt.jpg) [04-ekran-pered-click-locator-main-form-butt-ves](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/04-ekran-pered-click-locator-main-form-butt-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-start-yes](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/05-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 6 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-start-yes](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/06-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-yes](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/07-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 8 | Экран перед «click» getByTestId('kiosk-finish') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-kiosk-fini](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/08-ekran-pered-click-getbytestid-kiosk-fini.jpg) |  |
| 9 | Экран перед «click» getByTestId('kiosk-done-close') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-kiosk-done](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/09-ekran-pered-click-getbytestid-kiosk-done.jpg) |  |
| 10 | Экран перед «click» getByTestId('kiosk-langs').getByRole('button', { name: 'Engl | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-kiosk-lang](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/10-ekran-pered-click-getbytestid-kiosk-lang.jpg) |  |
| 11 | Экран перед «click» getByTestId('kiosk-home-record') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-kiosk-home](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/11-ekran-pered-click-getbytestid-kiosk-home.jpg) |  |
| 12 | Экран перед «click» getByTestId('kiosk-new-person') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-kiosk-new](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/12-ekran-pered-click-getbytestid-kiosk-new.jpg) |  |
| 13 | Экран перед «click» locator('main form button[type="submit"]').last() | ✅ прошёл | 0.0 с | [13-ekran-pered-click-locator-main-form-butt](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/13-ekran-pered-click-locator-main-form-butt.jpg) [13-ekran-pered-click-locator-main-form-butt-ves](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/13-ekran-pered-click-locator-main-form-butt-ves.jpg) |  |
| 14 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-start-yes](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/14-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 15 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [15-ekran-pered-click-getbytestid-start-yes](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/15-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 16 | Экран перед «click» getByTestId('start-yes') | ✅ прошёл | 0.0 с | [16-ekran-pered-click-getbytestid-start-yes](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/16-ekran-pered-click-getbytestid-start-yes.jpg) |  |
| 17 | Экран перед «click» getByTestId('kiosk-finish') | ✅ прошёл | 0.0 с | [17-ekran-pered-click-getbytestid-kiosk-fini](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/17-ekran-pered-click-getbytestid-kiosk-fini.jpg) |  |
| 18 | Экран перед «click» getByTestId('kiosk-done-close') | ✅ прошёл | 0.0 с | [18-ekran-pered-click-getbytestid-kiosk-done](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/18-ekran-pered-click-getbytestid-kiosk-done.jpg) |  |
| 19 | Конец готового теста | ✅ прошёл | 0.0 с | [19-konec-gotovogo-testa](tablet-land/b33-g-k-start-yazyk-vybrannyy-knopkoy-na-pla/19-konec-gotovogo-testa.jpg) |  |

### ✅ memoroots на тёмном, медленная анимация; касание — заставка уходит, экран тот же — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-v3-memoroots-na-temnom-medlennaya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-v3-memoroots-na-temnom-medlennaya/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/queue?idle=2 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-queue-idle-2](ipad/b33-g-k-v3-memoroots-na-temnom-medlennaya/02-ekran-pered-goto-kiosk-queue-idle-2.jpg) [02-ekran-pered-goto-kiosk-queue-idle-2-ves](ipad/b33-g-k-v3-memoroots-na-temnom-medlennaya/02-ekran-pered-goto-kiosk-queue-idle-2-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-idle') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-idle](ipad/b33-g-k-v3-memoroots-na-temnom-medlennaya/03-ekran-pered-click-getbytestid-kiosk-idle.jpg) [03-ekran-pered-click-getbytestid-kiosk-idle-ves](ipad/b33-g-k-v3-memoroots-na-temnom-medlennaya/03-ekran-pered-click-getbytestid-kiosk-idle-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](ipad/b33-g-k-v3-memoroots-na-temnom-medlennaya/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](ipad/b33-g-k-v3-memoroots-na-temnom-medlennaya/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ memoroots на тёмном, медленная анимация; касание — заставка уходит, экран тот же — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-v3-memoroots-na-temnom-medlennaya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/queue?idle=2 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-queue-idle-2](ipad-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/02-ekran-pered-goto-kiosk-queue-idle-2.jpg) [02-ekran-pered-goto-kiosk-queue-idle-2-ves](ipad-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/02-ekran-pered-goto-kiosk-queue-idle-2-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-idle') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-idle](ipad-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/03-ekran-pered-click-getbytestid-kiosk-idle.jpg) [03-ekran-pered-click-getbytestid-kiosk-idle-ves](ipad-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/03-ekran-pered-click-getbytestid-kiosk-idle-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](ipad-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](ipad-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ memoroots на тёмном, медленная анимация; касание — заставка уходит, экран тот же — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-v3-memoroots-na-temnom-medlennaya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/queue?idle=2 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-queue-idle-2](tablet-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/02-ekran-pered-goto-kiosk-queue-idle-2.jpg) [02-ekran-pered-goto-kiosk-queue-idle-2-ves](tablet-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/02-ekran-pered-goto-kiosk-queue-idle-2-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('kiosk-idle') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-kiosk-idle](tablet-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/03-ekran-pered-click-getbytestid-kiosk-idle.jpg) [03-ekran-pered-click-getbytestid-kiosk-idle-ves](tablet-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/03-ekran-pered-click-getbytestid-kiosk-idle-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](tablet-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](tablet-land/b33-g-k-v3-memoroots-na-temnom-medlennaya/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ prefers-reduced-motion — без поворота страниц, затуханием — iPad, вертикально

Роль: PIN-киоск · папка `ipad/b33-g-k-archive-prefers-reduced-motion-bez-pov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-prefers-reduced-motion-bez-pov/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?tempo=0.3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-tempo-0-3](ipad/b33-g-k-archive-prefers-reduced-motion-bez-pov/02-ekran-pered-goto-kiosk-archive-tempo-0-3.jpg) [02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves](ipad/b33-g-k-archive-prefers-reduced-motion-bez-pov/02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-shelf-book="00000000-0000-4000-8000-000007762 | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-shelf-boo](ipad/b33-g-k-archive-prefers-reduced-motion-bez-pov/03-ekran-pered-click-locator-data-shelf-boo.jpg) [03-ekran-pered-click-locator-data-shelf-boo-ves](ipad/b33-g-k-archive-prefers-reduced-motion-bez-pov/03-ekran-pered-click-locator-data-shelf-boo-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-prefers-reduced-motion-bez-pov/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-prefers-reduced-motion-bez-pov/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: /Назад к полкам/ }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad/b33-g-k-archive-prefers-reduced-motion-bez-pov/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](ipad/b33-g-k-archive-prefers-reduced-motion-bez-pov/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](ipad/b33-g-k-archive-prefers-reduced-motion-bez-pov/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](ipad/b33-g-k-archive-prefers-reduced-motion-bez-pov/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ prefers-reduced-motion — без поворота страниц, затуханием — iPad, горизонтально

Роль: PIN-киоск · папка `ipad-land/b33-g-k-archive-prefers-reduced-motion-bez-pov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?tempo=0.3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-tempo-0-3](ipad-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/02-ekran-pered-goto-kiosk-archive-tempo-0-3.jpg) [02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves](ipad-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-shelf-book="00000000-0000-4000-8000-000007762 | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-shelf-boo](ipad-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/03-ekran-pered-click-locator-data-shelf-boo.jpg) [03-ekran-pered-click-locator-data-shelf-boo-ves](ipad-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/03-ekran-pered-click-locator-data-shelf-boo-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: /Назад к полкам/ }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](ipad-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](ipad-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](ipad-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](ipad-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ prefers-reduced-motion — без поворота страниц, затуханием — Планшет Android, горизонтально

Роль: PIN-киоск · папка `tablet-land/b33-g-k-archive-prefers-reduced-motion-bez-pov`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('button', { name: 'Войти' }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/01-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 2 | Экран перед «goto» /kiosk/archive?tempo=0.3 | ✅ прошёл | 0.0 с | [02-ekran-pered-goto-kiosk-archive-tempo-0-3](tablet-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/02-ekran-pered-goto-kiosk-archive-tempo-0-3.jpg) [02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves](tablet-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/02-ekran-pered-goto-kiosk-archive-tempo-0-3-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-shelf-book="00000000-0000-4000-8000-000007762 | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-shelf-boo](tablet-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/03-ekran-pered-click-locator-data-shelf-boo.jpg) [03-ekran-pered-click-locator-data-shelf-boo-ves](tablet-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/03-ekran-pered-click-locator-data-shelf-boo-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Следующая страница' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: /Назад к полкам/ }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](tablet-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](tablet-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](tablet-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](tablet-land/b33-g-k-archive-prefers-reduced-motion-bez-pov/06-konec-gotovogo-testa-ves.jpg) |  |
