# Осмотр: есть упавшие шаги

- **Прогон:** https://github.com/prokodan/kniga-semyi/actions/runs/51771006730
- **Место:** mock
- **Версия продукта:** 585ee33
- **Сценарии с ветки:** z6/pr0-progon
- **Сценарий × устройство:** 32, прошло 25, не прошло 7

## Не прошло

| Сценарий | Устройство | Шаг | Что случилось | Снимок |
| --- | --- | --- | --- | --- |
| «Готово» → 10 секунд на «Отменить»; закрытая вкладка рассказ не теряет | iphone | 9. Готовый тест упал | Error: expect(locator).toContainText(expected) failed Locator: getByTestId('record-auto') Expected substring: "Отправляем…" Timeout: 20000ms Error: element(s) not found Call log: | iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/09-gotovyy-test-upal-upal.jpg |
| голос родного: «Готово» отправляет само; без согласия отсчёта нет; потерянный ответ — голос один | iphone | 3. Готовый тест упал | Test timeout of 480000ms exceeded. | iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya/03-gotovyy-test-upal-upal.jpg |
| голос родного: запись цела после закрытия вкладки, но только с новым согласием; отправленная не всплывает | iphone | 5. Готовый тест упал | Error: expect(locator).toBeVisible() failed Locator: getByTestId('record-auto') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/05-gotovyy-test-upal-upal.jpg |
| короткая запись ждёт человека; обычная уходит сама, и экран идёт дальше | iphone | 11. Готовый тест упал | Error: expect(locator).toBeVisible() failed Locator: getByTestId('record-auto') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/11-gotovyy-test-upal-upal.jpg |
| нет сети и потерянный ответ: запись цела, повтор не создаёт второй рассказ | iphone | 8. Готовый тест упал | Error: expect(locator).toBeVisible() failed Locator: getByTestId('record-auto') Expected: visible Timeout: 20000ms Error: element(s) not found Call log: | iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/08-gotovyy-test-upal-upal.jpg |
| Оплата: ответ не пришёл — второй раз платить не зовём | iphone | 1. Сервер принял оплату, ответ потерялся | expect(locator).toContainText(expected) failed Locator: locator('main') Expected substring: "Дольше обычного" Received string:    "Это демонстрация оплаты. Деньги не списываются, данные карты не нужны — после нажатия заказ сразу будет отмечен «оплачено (демо)».Цифровая книгаКороткая12 900 ₸5 главоко | iphone/n1-novoe-oplata-otvet-ne-prishel-vtoroy/01-server-prinyal-oplatu-otvet-poteryalsya-upal.jpg |
| Рассказчик и читатель: ни цен, ни чужих кнопок | iphone | — | упал до первого шага или между шагами | iphone/n1-novoe-rasskazchik-i-chitatel-ni-cen |

## Все шаги

### ✅ «Голоса и вопросы внуков»: одна строка, один экран с обеими ссылками — iPhone, вертикально

Роль: рассказчик и родные · папка `iphone/n1-rodnye-golosa-i-voprosy-vnukov-odna-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /f/…/kin | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-f-kin](iphone/n1-rodnye-golosa-i-voprosy-vnukov-odna-s/01-ekran-pered-goto-f-kin.jpg) [01-ekran-pered-goto-f-kin-ves](iphone/n1-rodnye-golosa-i-voprosy-vnukov-odna-s/01-ekran-pered-goto-f-kin-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/n1-rodnye-golosa-i-voprosy-vnukov-odna-s/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/n1-rodnye-golosa-i-voprosy-vnukov-odna-s/02-konec-gotovogo-testa-ves.jpg) |  |

### ❌ «Готово» → 10 секунд на «Отменить»; закрытая вкладка рассказ не теряет — iPhone, вертикально

Роль: рассказчик · папка `iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('link', { name: 'Записать первый рассказ' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-link-name-za](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/05-ekran-pered-click-getbyrole-link-name-za.jpg) [05-ekran-pered-click-getbyrole-link-name-za-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/05-ekran-pered-click-getbyrole-link-name-za-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('record-auto-cancel') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-record-aut](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/08-ekran-pered-click-getbytestid-record-aut.jpg) [08-ekran-pered-click-getbytestid-record-aut-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/08-ekran-pered-click-getbytestid-record-aut-ves.jpg) |  |
| 9 | Готовый тест упал | ❌ упал | 0.0 с | [09-gotovyy-test-upal-upal](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/09-gotovyy-test-upal-upal.jpg) [09-gotovyy-test-upal-upal-ves](iphone/n1-gotovo-gotovo-10-sekund-na-otmenit-za/09-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ /start: лист «Книга для внуков» — 1 / 2 касания и превью разворота — iPhone, вертикально

Роль: владелец · папка `iphone/n1-start-start-list-kniga-dlya-vnukov-1`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-start-fit](iphone/n1-start-start-list-kniga-dlya-vnukov-1/01-ekran-pered-click-getbytestid-start-fit.jpg) [01-ekran-pered-click-getbytestid-start-fit-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/01-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-row-book-change') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-row](iphone/n1-start-start-list-kniga-dlya-vnukov-1/02-ekran-pered-click-getbytestid-start-row.jpg) [02-ekran-pered-click-getbytestid-start-row-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/02-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-sheet-book](iphone/n1-start-start-list-kniga-dlya-vnukov-1/03-ekran-pered-click-getbytestid-sheet-book.jpg) [03-ekran-pered-click-getbytestid-sheet-book-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/03-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-kk') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-sheet-book](iphone/n1-start-start-list-kniga-dlya-vnukov-1/04-ekran-pered-click-getbytestid-sheet-book.jpg) [04-ekran-pered-click-getbytestid-sheet-book-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/04-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-sheet-book](iphone/n1-start-start-list-kniga-dlya-vnukov-1/05-ekran-pered-click-getbytestid-sheet-book.jpg) [05-ekran-pered-click-getbytestid-sheet-book-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/05-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-sheet-book](iphone/n1-start-start-list-kniga-dlya-vnukov-1/06-ekran-pered-click-getbytestid-sheet-book.jpg) [06-ekran-pered-click-getbytestid-sheet-book-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/06-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('sheet-book-done') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-sheet-book](iphone/n1-start-start-list-kniga-dlya-vnukov-1/07-ekran-pered-click-getbytestid-sheet-book.jpg) [07-ekran-pered-click-getbytestid-sheet-book-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/07-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-start-fit](iphone/n1-start-start-list-kniga-dlya-vnukov-1/08-ekran-pered-click-getbytestid-start-fit.jpg) [08-ekran-pered-click-getbytestid-start-fit-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/08-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 9 | Экран перед «click» getByTestId('start-row-book-change') | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbytestid-start-row](iphone/n1-start-start-list-kniga-dlya-vnukov-1/09-ekran-pered-click-getbytestid-start-row.jpg) [09-ekran-pered-click-getbytestid-start-row-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/09-ekran-pered-click-getbytestid-start-row-ves.jpg) |  |
| 10 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-sheet-book](iphone/n1-start-start-list-kniga-dlya-vnukov-1/10-ekran-pered-click-getbytestid-sheet-book.jpg) [10-ekran-pered-click-getbytestid-sheet-book-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/10-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 11 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-kk') | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbytestid-sheet-book](iphone/n1-start-start-list-kniga-dlya-vnukov-1/11-ekran-pered-click-getbytestid-sheet-book.jpg) [11-ekran-pered-click-getbytestid-sheet-book-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/11-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 12 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [12-ekran-pered-click-getbytestid-sheet-book](iphone/n1-start-start-list-kniga-dlya-vnukov-1/12-ekran-pered-click-getbytestid-sheet-book.jpg) [12-ekran-pered-click-getbytestid-sheet-book-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/12-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 13 | Экран перед «click» getByTestId('sheet-book-any').getByTestId('book-lang-ru') | ✅ прошёл | 0.0 с | [13-ekran-pered-click-getbytestid-sheet-book](iphone/n1-start-start-list-kniga-dlya-vnukov-1/13-ekran-pered-click-getbytestid-sheet-book.jpg) [13-ekran-pered-click-getbytestid-sheet-book-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/13-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 14 | Экран перед «click» getByTestId('sheet-book-done') | ✅ прошёл | 0.0 с | [14-ekran-pered-click-getbytestid-sheet-book](iphone/n1-start-start-list-kniga-dlya-vnukov-1/14-ekran-pered-click-getbytestid-sheet-book.jpg) [14-ekran-pered-click-getbytestid-sheet-book-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/14-ekran-pered-click-getbytestid-sheet-book-ves.jpg) |  |
| 15 | Конец готового теста | ✅ прошёл | 0.0 с | [15-konec-gotovogo-testa](iphone/n1-start-start-list-kniga-dlya-vnukov-1/15-konec-gotovogo-testa.jpg) [15-konec-gotovogo-testa-ves](iphone/n1-start-start-list-kniga-dlya-vnukov-1/15-konec-gotovogo-testa-ves.jpg) |  |

### ✅ абзац главы: чужая правка, нет связи, слишком длинный — текст остаётся в поле — iPhone, вертикально

Роль: владелец · папка `iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('chapter-edit').locator('summary') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-chapter-ed](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/01-ekran-pered-click-getbytestid-chapter-ed.jpg) [01-ekran-pered-click-getbytestid-chapter-ed-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/01-ekran-pered-click-getbytestid-chapter-ed-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('chapter-edit').getByTestId('chapter-edit-save') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-chapter-ed](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/02-ekran-pered-click-getbytestid-chapter-ed.jpg) [02-ekran-pered-click-getbytestid-chapter-ed-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/02-ekran-pered-click-getbytestid-chapter-ed-ves.jpg) |  |
| 3 | Экран перед «close» [object Object] | ✅ прошёл | 0.0 с | [03-ekran-pered-close-object-object](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/03-ekran-pered-close-object-object.jpg) [03-ekran-pered-close-object-object-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/03-ekran-pered-close-object-object-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('chapter-edit').getByTestId('chapter-edit-save') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-chapter-ed](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/04-ekran-pered-click-getbytestid-chapter-ed.jpg) [04-ekran-pered-click-getbytestid-chapter-ed-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/04-ekran-pered-click-getbytestid-chapter-ed-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('chapter-edit').getByRole('button', { name: 'Отм | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-chapter-ed](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/05-ekran-pered-click-getbytestid-chapter-ed.jpg) [05-ekran-pered-click-getbytestid-chapter-ed-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/05-ekran-pered-click-getbytestid-chapter-ed-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('chapter-edit').getByTestId('chapter-edit-elsewh | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-chapter-ed](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/06-ekran-pered-click-getbytestid-chapter-ed.jpg) [06-ekran-pered-click-getbytestid-chapter-ed-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/06-ekran-pered-click-getbytestid-chapter-ed-ves.jpg) |  |
| 7 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [07-ekran-pered-reload-object-object](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/07-ekran-pered-reload-object-object.jpg) [07-ekran-pered-reload-object-object-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/07-ekran-pered-reload-object-object-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/n1-pravki-abzac-glavy-chuzhaya-pravka-ne/08-konec-gotovogo-testa-ves.jpg) |  |

### ✅ версия и оплата на одном экране, 1280 px — iPhone, вертикально

Роль: владелец · папка `iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('checkout-fold-print').locator('summary') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-checkout-f](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/01-ekran-pered-click-getbytestid-checkout-f.jpg) [01-ekran-pered-click-getbytestid-checkout-f-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/01-ekran-pered-click-getbytestid-checkout-f-ves.jpg) |  |
| 2 | Экран перед «check» locator('input[name="plan"][value="digital-1"]') | ✅ прошёл | 0.0 с | [02-ekran-pered-check-locator-input-name-pla](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/02-ekran-pered-check-locator-input-name-pla.jpg) [02-ekran-pered-check-locator-input-name-pla-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/02-ekran-pered-check-locator-input-name-pla-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('checkout-fold-codes').locator('summary') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-checkout-f](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/03-ekran-pered-click-getbytestid-checkout-f.jpg) [03-ekran-pered-click-getbytestid-checkout-f-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/03-ekran-pered-click-getbytestid-checkout-f-ves.jpg) |  |
| 4 | Экран перед «click» locator('#community-code + button') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-locator-community-code](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/04-ekran-pered-click-locator-community-code.jpg) [04-ekran-pered-click-locator-community-code-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/04-ekran-pered-click-locator-community-code-ves.jpg) |  |
| 5 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-checkout-p](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/05-ekran-pered-click-getbytestid-checkout-p.jpg) [05-ekran-pered-click-getbytestid-checkout-p-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/05-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 6 | Экран перед «goto» /checkout/…?from=book | ✅ прошёл | 0.0 с | [06-ekran-pered-goto-checkout-from-book](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/06-ekran-pered-goto-checkout-from-book.jpg) [06-ekran-pered-goto-checkout-from-book-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/06-ekran-pered-goto-checkout-from-book-ves.jpg) |  |
| 7 | Экран перед «goto» /checkout/… | ✅ прошёл | 0.0 с | [07-ekran-pered-goto-checkout](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/07-ekran-pered-goto-checkout.jpg) [07-ekran-pered-goto-checkout-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/07-ekran-pered-goto-checkout-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/n1-oplata-versiya-i-oplata-na-odnom-ekra/08-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 400 (Bad Request)

### ❌ голос родного: «Готово» отправляет само; без согласия отсчёта нет; потерянный ответ — голос один — iPhone, вертикально

Роль: рассказчик · папка `iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «selectOption» granddaughter | ✅ прошёл | 0.0 с | [01-ekran-pered-selectoption-granddaughter](iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya/01-ekran-pered-selectoption-granddaughter.jpg) [01-ekran-pered-selectoption-granddaughter-ves](iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya/01-ekran-pered-selectoption-granddaughter-ves.jpg) |  |
| 2 | Экран перед «check» getByTestId('voice-agree') | ✅ прошёл | 0.0 с | [02-ekran-pered-check-getbytestid-voice-agre](iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya/02-ekran-pered-check-getbytestid-voice-agre.jpg) [02-ekran-pered-check-getbytestid-voice-agre-ves](iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya/02-ekran-pered-check-getbytestid-voice-agre-ves.jpg) |  |
| 3 | Готовый тест упал | ❌ упал | 0.0 с | [03-gotovyy-test-upal-upal](iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya/03-gotovyy-test-upal-upal.jpg) [03-gotovyy-test-upal-upal-ves](iphone/n1-gotovo-golos-rodnogo-gotovo-otpravlya/03-gotovyy-test-upal-upal-ves.jpg) |  |

### ❌ голос родного: запись цела после закрытия вкладки, но только с новым согласием; отправленная не всплывает — iPhone, вертикально

Роль: владелец · папка `iphone/n1-pravki-golos-rodnogo-zapis-cela-posle`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «selectOption» granddaughter | ✅ прошёл | 0.0 с | [01-ekran-pered-selectoption-granddaughter](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/01-ekran-pered-selectoption-granddaughter.jpg) [01-ekran-pered-selectoption-granddaughter-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/01-ekran-pered-selectoption-granddaughter-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/02-ekran-pered-click-getbyrole-button-name.jpg) [02-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/02-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('record-auto-cancel') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-record-aut](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/04-ekran-pered-click-getbytestid-record-aut.jpg) [04-ekran-pered-click-getbytestid-record-aut-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/04-ekran-pered-click-getbytestid-record-aut-ves.jpg) |  |
| 5 | Готовый тест упал | ❌ упал | 0.0 с | [05-gotovyy-test-upal-upal](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/05-gotovyy-test-upal-upal.jpg) [05-gotovyy-test-upal-upal-ves](iphone/n1-pravki-golos-rodnogo-zapis-cela-posle/05-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ каждый из шести языков: страница на своём языке, а из словарей скачан только свой — iPhone, вертикально

Роль: рассказчик и родные · папка `iphone/n1-rodnye-kazhdyy-iz-shesti-yazykov-stra`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/n1-rodnye-kazhdyy-iz-shesti-yazykov-stra/01-konec-gotovogo-testa.jpg) |  |

### ✅ книга с владельцем: последний ответ главы → «на сегодня всё» и кнопка к главе — iPhone, вертикально

Роль: рассказчик и родные · папка `iphone/n1-rodnye-kniga-s-vladel-cem-posledniy-o`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('record-skip') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-record-ski](iphone/n1-rodnye-kniga-s-vladel-cem-posledniy-o/01-ekran-pered-click-getbytestid-record-ski.jpg) [01-ekran-pered-click-getbytestid-record-ski-ves](iphone/n1-rodnye-kniga-s-vladel-cem-posledniy-o/01-ekran-pered-click-getbytestid-record-ski-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/n1-rodnye-kniga-s-vladel-cem-posledniy-o/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/n1-rodnye-kniga-s-vladel-cem-posledniy-o/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ код из письма входит сам после шестой цифры; неверный — одна попытка, дальше кнопка — iPhone, вертикально

Роль: семья · папка `iphone/n1-vpered-kod-iz-pis-ma-vhodit-sam-posle`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/n1-vpered-kod-iz-pis-ma-vhodit-sam-posle/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/n1-vpered-kod-iz-pis-ma-vhodit-sam-posle/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/n1-vpered-kod-iz-pis-ma-vhodit-sam-posle/02-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 401 (Unauthorized)

### ✅ код на почту: отказ сервера слышит диктор, текст стоит над кнопкой — iPhone, вертикально

Роль: семья · папка `iphone/n2-svyaz-kod-na-pochtu-otkaz-servera-sl`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/n2-svyaz-kod-na-pochtu-otkaz-servera-sl/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/n2-svyaz-kod-na-pochtu-otkaz-servera-sl/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/n2-svyaz-kod-na-pochtu-otkaz-servera-sl/02-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- ответ 500: POST /api/auth/code
- консоль: Failed to load resource: the server responded with a status of 500 (Internal Server Error)

### ✅ код на почту: сервер молчит — говорим об этом и даём выход — iPhone, вертикально

Роль: семья · папка `iphone/n2-svyaz-kod-na-pochtu-server-molchit-g`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/n2-svyaz-kod-na-pochtu-server-molchit-g/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/n2-svyaz-kod-na-pochtu-server-molchit-g/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/n2-svyaz-kod-na-pochtu-server-molchit-g/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Кончился бюджет ИИ: «Соберём чуть позже» — iPhone, вертикально

Роль: семья · папка `iphone/n1-novoe-konchilsya-byudzhet-ii-soberem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран ожидания говорит, что нажимать ничего не нужно, и кнопки перезапуска нет | ✅ прошёл | 25.4 с | [01-ekran-ozhidaniya-govorit-chto-nazhimat-n](iphone/n1-novoe-konchilsya-byudzhet-ii-soberem/01-ekran-ozhidaniya-govorit-chto-nazhimat-n.jpg) |  |

### ❌ короткая запись ждёт человека; обычная уходит сама, и экран идёт дальше — iPhone, вертикально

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
| 10 | Экран перед «click» getByTestId('record-auto-cancel') | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbytestid-record-aut](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/10-ekran-pered-click-getbytestid-record-aut.jpg) [10-ekran-pered-click-getbytestid-record-aut-ves](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/10-ekran-pered-click-getbytestid-record-aut-ves.jpg) |  |
| 11 | Готовый тест упал | ❌ упал | 0.0 с | [11-gotovyy-test-upal-upal](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/11-gotovyy-test-upal-upal.jpg) [11-gotovyy-test-upal-upal-ves](iphone/n1-gotovo-korotkaya-zapis-zhdet-chelovek/11-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ короткая форма: нужное на виду, необязательное свёрнуто, книга создаётся — iPhone, вертикально

Роль: владелец · папка `iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('start-more').locator('summary') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-start-more](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/03-ekran-pered-click-getbytestid-start-more.jpg) [03-ekran-pered-click-getbytestid-start-more-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/03-ekran-pered-click-getbytestid-start-more-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('start-more').locator('summary') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-start-more](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/04-ekran-pered-click-getbytestid-start-more.jpg) [04-ekran-pered-click-getbytestid-start-more-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/04-ekran-pered-click-getbytestid-start-more-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [06-ekran-pered-reload-object-object](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/06-ekran-pered-reload-object-object.jpg) [06-ekran-pered-reload-object-object-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/06-ekran-pered-reload-object-object-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('start-fit-change') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-start-fit](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/07-ekran-pered-click-getbytestid-start-fit.jpg) [07-ekran-pered-click-getbytestid-start-fit-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/07-ekran-pered-click-getbytestid-start-fit-ves.jpg) |  |
| 8 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [08-ekran-pered-check-getbyrole-checkbox-nam](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/08-ekran-pered-check-getbyrole-checkbox-nam.jpg) [08-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/08-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 9 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [09-ekran-pered-click-getbyrole-button-name](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/09-ekran-pered-click-getbyrole-button-name.jpg) [09-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/09-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 10 | Конец готового теста | ✅ прошёл | 0.0 с | [10-konec-gotovogo-testa](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/10-konec-gotovogo-testa.jpg) [10-konec-gotovogo-testa-ves](iphone/n1-start-korotkaya-forma-nuzhnoe-na-vid/10-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: An invalid form control with name='birthYear' is not focusable.

### ✅ медленный интернет: кнопка сразу говорит «Сохраняем…», второй раз не нажимается, ширина прежняя — iPhone, вертикально

Роль: семья · папка `iphone/n2-svyaz-medlennyy-internet-knopka-sraz`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/n2-svyaz-medlennyy-internet-knopka-sraz/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «click» getByTestId('settings-name-save') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-settings-n](iphone/n2-svyaz-medlennyy-internet-knopka-sraz/02-ekran-pered-click-getbytestid-settings-n.jpg) [02-ekran-pered-click-getbytestid-settings-n-ves](iphone/n2-svyaz-medlennyy-internet-knopka-sraz/02-ekran-pered-click-getbytestid-settings-n-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('settings-name-save') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-settings-n](iphone/n2-svyaz-medlennyy-internet-knopka-sraz/03-ekran-pered-click-getbytestid-settings-n.jpg) [03-ekran-pered-click-getbytestid-settings-n-ves](iphone/n2-svyaz-medlennyy-internet-knopka-sraz/03-ekran-pered-click-getbytestid-settings-n-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/n2-svyaz-medlennyy-internet-knopka-sraz/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/n2-svyaz-medlennyy-internet-knopka-sraz/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ Меньше движения: экраны семьи не мигают и не едут — iPhone, вертикально

Роль: семья · папка `iphone/n1-novoe-men-she-dvizheniya-ekrany-sem`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Главная: бесконечных анимаций нет | ✅ прошёл | 2.5 с | [01-glavnaya-beskonechnyh-animaciy-net](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/01-glavnaya-beskonechnyh-animaciy-net.jpg) [01-glavnaya-beskonechnyh-animaciy-net-ves](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/01-glavnaya-beskonechnyh-animaciy-net-ves.jpg) |  |
| 2 | Книга: бесконечных анимаций нет | ✅ прошёл | 2.2 с | [02-kniga-beskonechnyh-animaciy-net](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/02-kniga-beskonechnyh-animaciy-net.jpg) [02-kniga-beskonechnyh-animaciy-net-ves](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/02-kniga-beskonechnyh-animaciy-net-ves.jpg) |  |
| 3 | Запись: бесконечных анимаций нет | ✅ прошёл | 2.1 с | [03-zapis-beskonechnyh-animaciy-net](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/03-zapis-beskonechnyh-animaciy-net.jpg) [03-zapis-beskonechnyh-animaciy-net-ves](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/03-zapis-beskonechnyh-animaciy-net-ves.jpg) |  |
| 4 | Ожидание главы: бесконечных анимаций нет | ✅ прошёл | 2.1 с | [04-ozhidanie-glavy-beskonechnyh-animaciy-ne](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/04-ozhidanie-glavy-beskonechnyh-animaciy-ne.jpg) [04-ozhidanie-glavy-beskonechnyh-animaciy-ne-ves](iphone/n1-novoe-men-she-dvizheniya-ekrany-sem/04-ozhidanie-glavy-beskonechnyh-animaciy-ne-ves.jpg) |  |

### ❌ нет сети и потерянный ответ: запись цела, повтор не создаёт второй рассказ — iPhone, вертикально

Роль: рассказчик · папка `iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «check» getByRole('checkbox', { name: /знает, что (его\|её\|его \(её\) | ✅ прошёл | 0.0 с | [01-ekran-pered-check-getbyrole-checkbox-nam](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/01-ekran-pered-check-getbyrole-checkbox-nam.jpg) [01-ekran-pered-check-getbyrole-checkbox-nam-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/01-ekran-pered-check-getbyrole-checkbox-nam-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('start-email-later') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-start-emai](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/02-ekran-pered-click-getbytestid-start-emai.jpg) [02-ekran-pered-click-getbytestid-start-emai-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/02-ekran-pered-click-getbytestid-start-emai-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Создать книгу' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/04-ekran-pered-reload-object-object.jpg) [04-ekran-pered-reload-object-object-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/04-ekran-pered-reload-object-object-ves.jpg) |  |
| 5 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/05-ekran-pered-click-getbyrole-button-name.jpg) [05-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/05-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByTestId('record-auto-cancel') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbytestid-record-aut](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/07-ekran-pered-click-getbytestid-record-aut.jpg) [07-ekran-pered-click-getbytestid-record-aut-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/07-ekran-pered-click-getbytestid-record-aut-ves.jpg) |  |
| 8 | Готовый тест упал | ❌ упал | 0.0 с | [08-gotovyy-test-upal-upal](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/08-gotovyy-test-upal-upal.jpg) [08-gotovyy-test-upal-upal-ves](iphone/n1-gotovo-net-seti-i-poteryannyy-otvet-z/08-gotovyy-test-upal-upal-ves.jpg) |  |

### ✅ обрыв связи: причина над кнопкой, введённое на месте, «Попробовать ещё раз» сохраняет — iPhone, вертикально

Роль: семья · папка `iphone/n2-svyaz-obryv-svyazi-prichina-nad-knop`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('auth-send') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-auth-send](iphone/n2-svyaz-obryv-svyazi-prichina-nad-knop/01-ekran-pered-click-getbytestid-auth-send.jpg) |  |
| 2 | Экран перед «click» getByTestId('settings-name-save') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-settings-n](iphone/n2-svyaz-obryv-svyazi-prichina-nad-knop/02-ekran-pered-click-getbytestid-settings-n.jpg) [02-ekran-pered-click-getbytestid-settings-n-ves](iphone/n2-svyaz-obryv-svyazi-prichina-nad-knop/02-ekran-pered-click-getbytestid-settings-n-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('settings-name-save') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-settings-n](iphone/n2-svyaz-obryv-svyazi-prichina-nad-knop/03-ekran-pered-click-getbytestid-settings-n.jpg) [03-ekran-pered-click-getbytestid-settings-n-ves](iphone/n2-svyaz-obryv-svyazi-prichina-nad-knop/03-ekran-pered-click-getbytestid-settings-n-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/n2-svyaz-obryv-svyazi-prichina-nad-knop/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/n2-svyaz-obryv-svyazi-prichina-nad-knop/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ оплата без сети и с кодом общины; после оплаты — сразу в книгу — iPhone, вертикально

Роль: владелец · папка `iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-checkout-p](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/01-ekran-pered-click-getbytestid-checkout-p.jpg) [01-ekran-pered-click-getbytestid-checkout-p-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/01-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-checkout-p](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/02-ekran-pered-click-getbytestid-checkout-p.jpg) [02-ekran-pered-click-getbytestid-checkout-p-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/02-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('hub-paid-more') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-hub-paid-m](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/03-ekran-pered-click-getbytestid-hub-paid-m.jpg) [03-ekran-pered-click-getbytestid-hub-paid-m-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/03-ekran-pered-click-getbytestid-hub-paid-m-ves.jpg) |  |
| 4 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [04-ekran-pered-goto-checkout-plan-digital-2](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/04-ekran-pered-goto-checkout-plan-digital-2.jpg) [04-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/04-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 5 | Экран перед «goto» /checkout/…?plan=digital-2 | ✅ прошёл | 0.0 с | [05-ekran-pered-goto-checkout-plan-digital-2](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/05-ekran-pered-goto-checkout-plan-digital-2.jpg) [05-ekran-pered-goto-checkout-plan-digital-2-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/05-ekran-pered-goto-checkout-plan-digital-2-ves.jpg) |  |
| 6 | Экран перед «click» getByTestId('checkout-fold-codes').locator('summary') | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbytestid-checkout-f](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/06-ekran-pered-click-getbytestid-checkout-f.jpg) [06-ekran-pered-click-getbytestid-checkout-f-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/06-ekran-pered-click-getbytestid-checkout-f-ves.jpg) |  |
| 7 | Экран перед «click» locator('#community-code + button') | ✅ прошёл | 0.0 с | [07-ekran-pered-click-locator-community-code](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/07-ekran-pered-click-locator-community-code.jpg) [07-ekran-pered-click-locator-community-code-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/07-ekran-pered-click-locator-community-code-ves.jpg) |  |
| 8 | Конец готового теста | ✅ прошёл | 0.0 с | [08-konec-gotovogo-testa](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/08-konec-gotovogo-testa.jpg) [08-konec-gotovogo-testa-ves](iphone/n1-oplata-oplata-bez-seti-i-s-kodom-obsc/08-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: WebKit encountered an internal error

### ❌ Оплата: ответ не пришёл — второй раз платить не зовём — iPhone, вертикально

Роль: семья · папка `iphone/n1-novoe-oplata-otvet-ne-prishel-vtoroy`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Сервер принял оплату, ответ потерялся | ❌ упал | 20.5 с | [01-server-prinyal-oplatu-otvet-poteryalsya-upal](iphone/n1-novoe-oplata-otvet-ne-prishel-vtoroy/01-server-prinyal-oplatu-otvet-poteryalsya-upal.jpg) [01-server-prinyal-oplatu-otvet-poteryalsya-upal-ves](iphone/n1-novoe-oplata-otvet-ne-prishel-vtoroy/01-server-prinyal-oplatu-otvet-poteryalsya-upal-ves.jpg) |  |
| 2 | Заказ один, и страница книги его показывает | ✅ прошёл | 0.3 с | [02-zakaz-odin-i-stranica-knigi-ego-pokazyva](iphone/n1-novoe-oplata-otvet-ne-prishel-vtoroy/02-zakaz-odin-i-stranica-knigi-ego-pokazyva.jpg) [02-zakaz-odin-i-stranica-knigi-ego-pokazyva-ves](iphone/n1-novoe-oplata-otvet-ne-prishel-vtoroy/02-zakaz-odin-i-stranica-knigi-ego-pokazyva-ves.jpg) | В Книга: Вымышленная Мария ▾ Сохранить книгу КНИГА СЕМЬИ ПР0 ответ не пришёл iphone 51771006730 В 📷 Вымышленная Мария Глава 1 из 5 · Версия книги — «Короткая» Хотите полнее? +2 000 ₸ — ещё 3 главы Записано рассказов: 0 Записать первый рассказ Тестовый запуск: оплата демо, деньги не списываются. Есл |

### ✅ первый PDF собирается сам; готовый при новом открытии сам не пересобирается — iPhone, вертикально

Роль: семья · папка `iphone/n1-vpered-pervyy-pdf-sobiraetsya-sam-got`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [01-ekran-pered-reload-object-object](iphone/n1-vpered-pervyy-pdf-sobiraetsya-sam-got/01-ekran-pered-reload-object-object.jpg) [01-ekran-pered-reload-object-object-ves](iphone/n1-vpered-pervyy-pdf-sobiraetsya-sam-got/01-ekran-pered-reload-object-object-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/n1-vpered-pervyy-pdf-sobiraetsya-sam-got/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/n1-vpered-pervyy-pdf-sobiraetsya-sam-got/02-konec-gotovogo-testa-ves.jpg) |  |

### ✅ печать по ссылке открыта сразу — iPhone, вертикально

Роль: владелец · папка `iphone/n1-oplata-pechat-po-ssylke-otkryta-srazu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/n1-oplata-pechat-po-ssylke-otkryta-srazu/01-konec-gotovogo-testa.jpg) [01-konec-gotovogo-testa-ves](iphone/n1-oplata-pechat-po-ssylke-otkryta-srazu/01-konec-gotovogo-testa-ves.jpg) |  |

### ✅ печать: адрес до оплаты, в базе — шифртекст; цифровая книга адреса не просит — iPhone, вертикально

Роль: владелец · папка `iphone/n1-oplata-pechat-adres-do-oplaty-v-baze`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /checkout/…?plan=print-1 | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-checkout-plan-print-1](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/01-ekran-pered-goto-checkout-plan-print-1.jpg) [01-ekran-pered-goto-checkout-plan-print-1-ves](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/01-ekran-pered-goto-checkout-plan-print-1-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-checkout-p](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/02-ekran-pered-click-getbytestid-checkout-p.jpg) [02-ekran-pered-click-getbytestid-checkout-p-ves](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/02-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('checkout-pay') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-checkout-p](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/03-ekran-pered-click-getbytestid-checkout-p.jpg) [03-ekran-pered-click-getbytestid-checkout-p-ves](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/03-ekran-pered-click-getbytestid-checkout-p-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/n1-oplata-pechat-adres-do-oplaty-v-baze/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ После оплаты: сразу книга, ожидание банка, адрес печати в кабинете — iPhone, вертикально

Роль: владелец · папка `iphone/n1-novoe-posle-oplaty-srazu-kniga-ozhid`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Вернулись из банка на страницу книги: «Спасибо, оплата прошла» | ✅ прошёл | 0.5 с | [01-vernulis-iz-banka-na-stranicu-knigi-spas](iphone/n1-novoe-posle-oplaty-srazu-kniga-ozhid/01-vernulis-iz-banka-na-stranicu-knigi-spas.jpg) |  |
| 2 | Адрес сохранён: кабинет его не показывает, говорит только «есть» | ✅ прошёл | 0.2 с | [02-adres-sohranen-kabinet-ego-ne-pokazyvaet](iphone/n1-novoe-posle-oplaty-srazu-kniga-ozhid/02-adres-sohranen-kabinet-ego-ne-pokazyvaet.jpg) |  |
| 3 | Адреса нет (заказ до ремонта): просьба на виду, форма открыта, сохраняется | ✅ прошёл | 0.4 с | [03-adresa-net-zakaz-do-remonta-pros-ba-na-v](iphone/n1-novoe-posle-oplaty-srazu-kniga-ozhid/03-adresa-net-zakaz-do-remonta-pros-ba-na-v.jpg) |  |
| 4 | Банк ещё не ответил: «Ждём подтверждения банка», а не «оплачено» | ✅ прошёл | 0.2 с | [04-bank-esche-ne-otvetil-zhdem-podtverzhden](iphone/n1-novoe-posle-oplaty-srazu-kniga-ozhid/04-bank-esche-ne-otvetil-zhdem-podtverzhden.jpg) |  |

### ✅ пустая глава — без «Выбрать книгу»: там зовут записывать — iPhone, вертикально

Роль: семья · папка `iphone/n1-vpered-pustaya-glava-bez-vybrat-knigu`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Конец готового теста | ✅ прошёл | 0.0 с | [01-konec-gotovogo-testa](iphone/n1-vpered-pustaya-glava-bez-vybrat-knigu/01-konec-gotovogo-testa.jpg) |  |

### ✅ рассказ → следующий рассказ → следующая глава → «Выбрать книгу»; правка имён — на прежнем месте — iPhone, вертикально

Роль: семья · папка `iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /chapter/<ссылка>?token=… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-chapter-00000000-0000-4](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/01-ekran-pered-goto-chapter-00000000-0000-4.jpg) |  |
| 2 | Экран перед «click» getByTestId('next-story') | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-next-story](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/02-ekran-pered-click-getbytestid-next-story.jpg) [02-ekran-pered-click-getbytestid-next-story-ves](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/02-ekran-pered-click-getbytestid-next-story-ves.jpg) |  |
| 3 | Экран перед «click» getByTestId('next-story') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbytestid-next-story](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/03-ekran-pered-click-getbytestid-next-story.jpg) [03-ekran-pered-click-getbytestid-next-story-ves](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/03-ekran-pered-click-getbytestid-next-story-ves.jpg) |  |
| 4 | Экран перед «click» getByTestId('choose-book') | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbytestid-choose-boo](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/04-ekran-pered-click-getbytestid-choose-boo.jpg) |  |
| 5 | Конец готового теста | ✅ прошёл | 0.0 с | [05-konec-gotovogo-testa](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/05-konec-gotovogo-testa.jpg) [05-konec-gotovogo-testa-ves](iphone/n1-vpered-rasskaz-sleduyuschiy-rasskaz-s/05-konec-gotovogo-testa-ves.jpg) |  |

### ✅ рассказ: «Уйти без сохранения?» на ссылке и «Назад»; чужая правка — выбор, а не затирание — iPhone, вертикально

Роль: владелец · папка `iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByRole('link', { name: /Исправить имена/ }) | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbyrole-link-name-is](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/01-ekran-pered-click-getbyrole-link-name-is.jpg) [01-ekran-pered-click-getbyrole-link-name-is-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/01-ekran-pered-click-getbyrole-link-name-is-ves.jpg) |  |
| 2 | Экран перед «click» getByRole('link', { name: 'Отменить' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-link-name-ot](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/02-ekran-pered-click-getbyrole-link-name-ot.jpg) [02-ekran-pered-click-getbyrole-link-name-ot-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/02-ekran-pered-click-getbyrole-link-name-ot-ves.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Сохранить', exact: true }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/03-ekran-pered-click-getbyrole-button-name.jpg) [03-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/03-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 4 | Экран перед «click» getByRole('button', { name: 'Да, сохранить' }) | ✅ прошёл | 0.0 с | [04-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/04-ekran-pered-click-getbyrole-button-name.jpg) [04-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/04-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 5 | Экран перед «close» [object Object] | ✅ прошёл | 0.0 с | [05-ekran-pered-close-object-object](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/05-ekran-pered-close-object-object.jpg) [05-ekran-pered-close-object-object-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/05-ekran-pered-close-object-object-ves.jpg) |  |
| 6 | Экран перед «click» getByRole('button', { name: 'Сохранить', exact: true }) | ✅ прошёл | 0.0 с | [06-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/06-ekran-pered-click-getbyrole-button-name.jpg) [06-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/06-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 7 | Экран перед «click» getByRole('button', { name: 'Да, сохранить' }) | ✅ прошёл | 0.0 с | [07-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/07-ekran-pered-click-getbyrole-button-name.jpg) [07-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/07-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 8 | Экран перед «click» getByTestId('draft-conflict').getByRole('button', { name: 'С | ✅ прошёл | 0.0 с | [08-ekran-pered-click-getbytestid-draft-conf](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/08-ekran-pered-click-getbytestid-draft-conf.jpg) [08-ekran-pered-click-getbytestid-draft-conf-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/08-ekran-pered-click-getbytestid-draft-conf-ves.jpg) |  |
| 9 | Экран перед «goto» /draft/<ссылка>?token=… | ✅ прошёл | 0.0 с | [09-ekran-pered-goto-draft-00000000-0000-400](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/09-ekran-pered-goto-draft-00000000-0000-400.jpg) [09-ekran-pered-goto-draft-00000000-0000-400-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/09-ekran-pered-goto-draft-00000000-0000-400-ves.jpg) |  |
| 10 | Экран перед «click» getByRole('button', { name: 'Сохранить', exact: true }) | ✅ прошёл | 0.0 с | [10-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/10-ekran-pered-click-getbyrole-button-name.jpg) [10-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/10-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 11 | Экран перед «click» getByRole('button', { name: 'Да, сохранить' }) | ✅ прошёл | 0.0 с | [11-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/11-ekran-pered-click-getbyrole-button-name.jpg) [11-ekran-pered-click-getbyrole-button-name-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/11-ekran-pered-click-getbyrole-button-name-ves.jpg) |  |
| 12 | Конец готового теста | ✅ прошёл | 0.0 с | [12-konec-gotovogo-testa](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/12-konec-gotovogo-testa.jpg) [12-konec-gotovogo-testa-ves](iphone/n1-pravki-rasskaz-uyti-bez-sohraneniya-n/12-konec-gotovogo-testa-ves.jpg) |  |

Сайт сообщал:
- консоль: Failed to load resource: the server responded with a status of 409 (Conflict)

### ❌ Рассказчик и читатель: ни цен, ни чужих кнопок — iPhone, вертикально

Роль: рассказчик, читатель · папка `iphone/n1-novoe-rasskazchik-i-chitatel-ni-cen`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |

### ✅ рецепт: закрыли вкладку до отправки → запись на месте; «Пропустить» переспрашивает — iPhone, вертикально

Роль: владелец · папка `iphone/n1-pravki-recept-zakryli-vkladku-do-otpr`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('recipe-begin') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-recipe-beg](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/01-ekran-pered-click-getbytestid-recipe-beg.jpg) |  |
| 2 | Экран перед «click» getByRole('button', { name: 'Начать запись' }) | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/02-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 3 | Экран перед «click» getByRole('button', { name: 'Готово' }) | ✅ прошёл | 0.0 с | [03-ekran-pered-click-getbyrole-button-name](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/03-ekran-pered-click-getbyrole-button-name.jpg) |  |
| 4 | Экран перед «reload» [object Object] | ✅ прошёл | 0.0 с | [04-ekran-pered-reload-object-object](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/04-ekran-pered-reload-object-object.jpg) |  |
| 5 | Экран перед «click» getByTestId('recipe-skip') | ✅ прошёл | 0.0 с | [05-ekran-pered-click-getbytestid-recipe-ski](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/05-ekran-pered-click-getbytestid-recipe-ski.jpg) [05-ekran-pered-click-getbytestid-recipe-ski-ves](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/05-ekran-pered-click-getbytestid-recipe-ski-ves.jpg) |  |
| 6 | Конец готового теста | ✅ прошёл | 0.0 с | [06-konec-gotovogo-testa](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/06-konec-gotovogo-testa.jpg) [06-konec-gotovogo-testa-ves](iphone/n1-pravki-recept-zakryli-vkladku-do-otpr/06-konec-gotovogo-testa-ves.jpg) |  |

### ✅ смена языка на лету докачивает один словарь и не перезагружает страницу — iPhone, вертикально

Роль: рассказчик и родные · папка `iphone/n1-rodnye-smena-yazyka-na-letu-dokachiva`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «click» getByTestId('site-menu-button') | ✅ прошёл | 0.0 с | [01-ekran-pered-click-getbytestid-site-menu](iphone/n1-rodnye-smena-yazyka-na-letu-dokachiva/01-ekran-pered-click-getbytestid-site-menu.jpg) [01-ekran-pered-click-getbytestid-site-menu-ves](iphone/n1-rodnye-smena-yazyka-na-letu-dokachiva/01-ekran-pered-click-getbytestid-site-menu-ves.jpg) |  |
| 2 | Экран перед «click» getByTestId('locale-switcher').visible() | ✅ прошёл | 0.0 с | [02-ekran-pered-click-getbytestid-locale-swi](iphone/n1-rodnye-smena-yazyka-na-letu-dokachiva/02-ekran-pered-click-getbytestid-locale-swi.jpg) [02-ekran-pered-click-getbytestid-locale-swi-ves](iphone/n1-rodnye-smena-yazyka-na-letu-dokachiva/02-ekran-pered-click-getbytestid-locale-swi-ves.jpg) |  |
| 3 | Экран перед «click» locator('[data-testid="sheet-site-lang"][data-open="true"]') | ✅ прошёл | 0.0 с | [03-ekran-pered-click-locator-data-testid-sh](iphone/n1-rodnye-smena-yazyka-na-letu-dokachiva/03-ekran-pered-click-locator-data-testid-sh.jpg) [03-ekran-pered-click-locator-data-testid-sh-ves](iphone/n1-rodnye-smena-yazyka-na-letu-dokachiva/03-ekran-pered-click-locator-data-testid-sh-ves.jpg) |  |
| 4 | Конец готового теста | ✅ прошёл | 0.0 с | [04-konec-gotovogo-testa](iphone/n1-rodnye-smena-yazyka-na-letu-dokachiva/04-konec-gotovogo-testa.jpg) [04-konec-gotovogo-testa-ves](iphone/n1-rodnye-smena-yazyka-na-letu-dokachiva/04-konec-gotovogo-testa-ves.jpg) |  |

### ✅ страница книги: ссылка рассказчику ведёт к вопросам, ссылка родным — в книгу — iPhone, вертикально

Роль: рассказчик и родные · папка `iphone/n1-rodnye-stranica-knigi-ssylka-rasskazc`

| № | Шаг | Итог | Время | Снимки | Замечания |
| --- | --- | --- | --- | --- | --- |
| 1 | Экран перед «goto» /record/… | ✅ прошёл | 0.0 с | [01-ekran-pered-goto-record](iphone/n1-rodnye-stranica-knigi-ssylka-rasskazc/01-ekran-pered-goto-record.jpg) [01-ekran-pered-goto-record-ves](iphone/n1-rodnye-stranica-knigi-ssylka-rasskazc/01-ekran-pered-goto-record-ves.jpg) |  |
| 2 | Конец готового теста | ✅ прошёл | 0.0 с | [02-konec-gotovogo-testa](iphone/n1-rodnye-stranica-knigi-ssylka-rasskazc/02-konec-gotovogo-testa.jpg) [02-konec-gotovogo-testa-ves](iphone/n1-rodnye-stranica-knigi-ssylka-rasskazc/02-konec-gotovogo-testa-ves.jpg) |  |
